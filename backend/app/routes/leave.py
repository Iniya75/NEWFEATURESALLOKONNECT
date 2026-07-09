import uuid
import json
from datetime import datetime, date
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from app.database import get_db_connection
from app.schemas import LeaveApplyRequest, LeaveDecisionRequest, LeaveResponse, AIVerificationResult
from app.services.ai_engine import AILeaveEngine

router = APIRouter(prefix="/api/leave", tags=["leave"])

@router.get("", response_model=List[LeaveResponse])
def get_leave_requests(employee_id: Optional[str] = None, status: Optional[str] = None):
    conn = get_db_connection()
    try:
        query = """
            SELECT lr.*, e.name as emp_name, r.name as rep_name
            FROM leave_requests lr
            JOIN employees e ON lr.employee_id = e.id
            LEFT JOIN employees r ON lr.recommended_replacement_id = r.id
            WHERE 1=1
        """
        params = []
        if employee_id:
            query += " AND lr.employee_id = ?"
            params.append(employee_id)
        if status:
            query += " AND lr.status LIKE ?"
            params.append(f"%{status}%")
        
        query += " ORDER BY lr.created_at DESC"
        cur = conn.execute(query, params)
        rows = cur.fetchall()

        results = []
        for r in rows:
            ai_summary = None
            if r["ai_verification_summary"]:
                try:
                    ai_summary = json.loads(r["ai_verification_summary"])
                except Exception:
                    pass

            results.append(LeaveResponse(
                id=r["id"],
                employee_id=r["employee_id"],
                employee_name=r["emp_name"],
                leave_type=r["leave_type"],
                start_date=r["start_date"],
                end_date=r["end_date"],
                reason=r["reason"] or "",
                status=r["status"],
                ai_verification_summary=ai_summary,
                recommended_replacement_id=r["recommended_replacement_id"],
                assigned_replacement_id=r["assigned_replacement_id"],
                replacement_name=r["rep_name"],
                coverage_status=r["coverage_status"],
                created_at=r["created_at"]
            ))
        return results
    finally:
        conn.close()

@router.post("/apply", response_model=LeaveResponse)
def apply_for_leave(request: LeaveApplyRequest):
    conn = get_db_connection()
    try:
        # Get employee info
        cur = conn.execute("SELECT * FROM employees WHERE id = ?", (request.employee_id,))
        emp = cur.fetchone()
        if not emp:
            raise HTTPException(status_code=404, detail="Employee not found")

        # Get employee skills
        scur = conn.execute("SELECT skill_name FROM employee_skills WHERE employee_id = ?", (request.employee_id,))
        emp_skills = [s["skill_name"] for s in scur.fetchall()]
        emp_dict = dict(emp)
        emp_dict["skills"] = emp_skills

        # Get leave balance
        lcur = conn.execute(
            "SELECT available_days FROM leave_balances WHERE employee_id = ? AND leave_type = ?",
            (request.employee_id, request.leave_type)
        )
        brow = lcur.fetchone()
        balance = brow["available_days"] if brow else 0.0

        # Get team members in same department
        tcur = conn.execute("SELECT * FROM employees WHERE department = ?", (emp["department"],))
        team_rows = tcur.fetchall()
        team_members = []
        for tr in team_rows:
            t_dict = dict(tr)
            tscur = conn.execute("SELECT skill_name FROM employee_skills WHERE employee_id = ?", (tr["id"],))
            t_dict["skills"] = [s["skill_name"] for s in tscur.fetchall()]
            team_members.append(t_dict)

        # Get existing leaves in department
        ecur = conn.execute(
            """
            SELECT lr.*, e.department FROM leave_requests lr
            JOIN employees e ON lr.employee_id = e.id
            WHERE e.department = ?
            """,
            (emp["department"],)
        )
        existing_leaves = [dict(er) for er in ecur.fetchall()]

        # --- Run AI Verification & Recommendation ---
        ai_result = AILeaveEngine.verify_leave_and_recommend(
            employee=emp_dict,
            leave_type=request.leave_type,
            start_date=request.start_date,
            end_date=request.end_date,
            leave_balance=balance,
            team_members=team_members,
            existing_leaves=existing_leaves
        )

        leave_id = str(uuid.uuid4())
        rec_id = ai_result.recommended_replacement.id if ai_result.recommended_replacement else None
        
        status = "Pending Manager Approval" if ai_result.balance_ok else "Rejected — Insufficient Balance"

        conn.execute(
            """
            INSERT INTO leave_requests (
                id, employee_id, leave_type, start_date, end_date, reason,
                supporting_document, status, ai_verification_summary,
                recommended_replacement_id, coverage_status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                leave_id, request.employee_id, request.leave_type, request.start_date, request.end_date,
                request.reason, request.supporting_document, status, json.dumps(ai_result.dict()),
                rec_id, ai_result.coverage_status
            )
        )

        # Step 6: Smart Notifications
        # Notify Manager
        conn.execute(
            """
            INSERT INTO notifications (id, recipient_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4()), "mgr_1", # Manager ID or admin
                f"New Leave Request from {emp['name']}",
                f"{emp['name']} requested {request.leave_type} ({request.start_date} to {request.end_date}). AI verification complete: {ai_result.coverage_status}. Recommended Replacement: {ai_result.recommended_replacement.name if ai_result.recommended_replacement else 'None'}.",
                "coverage_alert"
            )
        )

        # Notify Employee
        conn.execute(
            """
            INSERT INTO notifications (id, recipient_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4()), request.employee_id,
                "Leave Request Submitted & Verified",
                f"Your request for {request.leave_type} ({request.start_date} – {request.end_date}) has undergone AI verification and is forwarded to your manager for final approval.",
                "leave_applied"
            )
        )

        conn.commit()

        return LeaveResponse(
            id=leave_id,
            employee_id=request.employee_id,
            employee_name=emp["name"],
            leave_type=request.leave_type,
            start_date=request.start_date,
            end_date=request.end_date,
            reason=request.reason,
            status=status,
            ai_verification_summary=ai_result,
            recommended_replacement_id=rec_id,
            replacement_name=ai_result.recommended_replacement.name if ai_result.recommended_replacement else None,
            coverage_status=ai_result.coverage_status,
            created_at=datetime.now().isoformat()
        )
    finally:
        conn.close()

@router.post("/{leave_id}/decide", response_model=LeaveResponse)
def decide_leave_request(leave_id: str, request: LeaveDecisionRequest):
    conn = get_db_connection()
    try:
        cur = conn.execute("SELECT * FROM leave_requests WHERE id = ?", (leave_id,))
        lreq = cur.fetchone()
        if not lreq:
            raise HTTPException(status_code=404, detail="Leave request not found")

        emp_cur = conn.execute("SELECT * FROM employees WHERE id = ?", (lreq["employee_id"],))
        emp = emp_cur.fetchone()

        new_status = request.decision # "Approved" or "Rejected"
        assigned_rep = request.assigned_replacement_id or lreq["recommended_replacement_id"]

        if new_status == "Approved":
            new_status = "Approved — Coverage Arranged"
            
            # Step 5: Automatic Schedule Update & Leave Balance Deduction
            # Deduct leave days
            try:
                d1 = datetime.strptime(lreq["start_date"], "%Y-%m-%d")
                d2 = datetime.strptime(lreq["end_date"], "%Y-%m-%d")
                days = (d2 - d1).days + 1
            except Exception:
                days = 2

            conn.execute(
                """
                UPDATE leave_balances SET available_days = available_days - ?
                WHERE employee_id = ? AND leave_type = ?
                """,
                (days, lreq["employee_id"], lreq["leave_type"])
            )

            # Update shift schedules
            conn.execute(
                """
                INSERT INTO shift_schedules (id, employee_id, shift_date, shift_type, status, original_employee_id)
                VALUES (?, ?, ?, ?, 'On Leave', NULL)
                """,
                (str(uuid.uuid4()), lreq["employee_id"], lreq["start_date"], emp["shift_type"])
            )

            if assigned_rep:
                rep_cur = conn.execute("SELECT name FROM employees WHERE id = ?", (assigned_rep,))
                rep_row = rep_cur.fetchone()
                rep_name = rep_row["name"] if rep_row else "Replacement"

                conn.execute(
                    """
                    INSERT INTO shift_schedules (id, employee_id, shift_date, shift_type, status, original_employee_id)
                    VALUES (?, ?, ?, ?, 'Replaced Coverage', ?)
                    """,
                    (str(uuid.uuid4()), assigned_rep, lreq["start_date"], emp["shift_type"], lreq["employee_id"])
                )

                # Notify replacement employee (Step 6)
                conn.execute(
                    """
                    INSERT INTO notifications (id, recipient_id, title, message, notification_type)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        str(uuid.uuid4()), assigned_rep,
                        "New Shift Assigned (Coverage Request)",
                        f"You have been assigned to cover {emp['name']}'s {emp['shift_type']} shift on {lreq['start_date']} – {lreq['end_date']}. Please confirm your availability.",
                        "replacement_assigned"
                    )
                )
            
            # Notify Employee (Step 6)
            conn.execute(
                """
                INSERT INTO notifications (id, recipient_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    str(uuid.uuid4()), lreq["employee_id"],
                    "🎉 Leave Approved",
                    f"Your leave request ({lreq['leave_type']}, {lreq['start_date']} to {lreq['end_date']}) has been approved. Replacement has been assigned and your shift calendar is automatically updated.",
                    "leave_approved"
                )
            )
        else:
            new_status = "Rejected by Manager"
            conn.execute(
                """
                INSERT INTO notifications (id, recipient_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    str(uuid.uuid4()), lreq["employee_id"],
                    "Leave Request Update",
                    f"Your leave request for {lreq['start_date']} to {lreq['end_date']} has been reviewed and declined by your manager.",
                    "leave_applied"
                )
            )

        conn.execute(
            """
            UPDATE leave_requests
            SET status = ?, assigned_replacement_id = ?, manager_approved_by = ?
            WHERE id = ?
            """,
            (new_status, assigned_rep, request.manager_id, leave_id)
        )
        conn.commit()

        # Return updated request
        return get_leave_requests(employee_id=None, status=None)[0]
    finally:
        conn.close()

@router.post("/{leave_id}/confirm-replacement")
def confirm_replacement(leave_id: str, replacement_id: str):
    conn = get_db_connection()
    try:
        conn.execute("UPDATE leave_requests SET replacement_confirmed = TRUE WHERE id = ?", (leave_id,))
        
        # Notify manager
        conn.execute(
            """
            INSERT INTO notifications (id, recipient_id, title, message, notification_type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                str(uuid.uuid4()), "mgr_1",
                "✅ Coverage Confirmed Successfully",
                f"Assigned replacement has confirmed the shift coverage for leave #{leave_id[:8]}. No staffing shortage detected.",
                "coverage_alert"
            )
        )
        conn.commit()
        return {"success": True, "message": "Replacement coverage confirmed successfully."}
    finally:
        conn.close()
