from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.database import get_db_connection
from app.schemas import EmployeeResponse

router = APIRouter(prefix="/api/employees", tags=["employees"])

@router.get("", response_model=List[EmployeeResponse])
def get_all_employees():
    conn = get_db_connection()
    try:
        cur = conn.execute("SELECT * FROM employees ORDER BY name ASC")
        rows = cur.fetchall()
        
        employees = []
        for r in rows:
            emp_id = r["id"]
            # get skills
            scur = conn.execute("SELECT skill_name FROM employee_skills WHERE employee_id = ?", (emp_id,))
            skills = [s["skill_name"] for s in scur.fetchall()]
            
            # get leave balances
            lcur = conn.execute("SELECT leave_type, available_days FROM leave_balances WHERE employee_id = ?", (emp_id,))
            balances = {l["leave_type"]: l["available_days"] for l in lcur.fetchall()}
            
            employees.append(EmployeeResponse(
                id=emp_id,
                name=r["name"],
                email=r["email"],
                department=r["department"],
                branch=r["branch"] or "Main Campus",
                role=r["role"] or "Employee",
                avatar=r["avatar"] or r["name"][0],
                shift_type=r["shift_type"] or "Morning",
                weekly_hours=r["weekly_hours"] or 40.0,
                current_workload=r["current_workload"] or 0.70,
                skills=skills,
                leave_balances=balances
            ))
        return employees
    finally:
        conn.close()

@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: str):
    conn = get_db_connection()
    try:
        cur = conn.execute("SELECT * FROM employees WHERE id = ?", (employee_id,))
        r = cur.fetchone()
        if not r:
            raise HTTPException(status_code=404, detail="Employee not found")
            
        scur = conn.execute("SELECT skill_name FROM employee_skills WHERE employee_id = ?", (employee_id,))
        skills = [s["skill_name"] for s in scur.fetchall()]
        
        lcur = conn.execute("SELECT leave_type, available_days FROM leave_balances WHERE employee_id = ?", (employee_id,))
        balances = {l["leave_type"]: l["available_days"] for l in lcur.fetchall()}
        
        return EmployeeResponse(
            id=r["id"],
            name=r["name"],
            email=r["email"],
            department=r["department"],
            branch=r["branch"] or "Main Campus",
            role=r["role"] or "Employee",
            avatar=r["avatar"] or r["name"][0],
            shift_type=r["shift_type"] or "Morning",
            weekly_hours=r["weekly_hours"] or 40.0,
            current_workload=r["current_workload"] or 0.70,
            skills=skills,
            leave_balances=balances
        )
    finally:
        conn.close()

@router.get("/{employee_id}/notifications")
def get_employee_notifications(employee_id: str):
    conn = get_db_connection()
    try:
        cur = conn.execute(
            """
            SELECT id, title, message, notification_type, is_read, created_at
            FROM notifications
            WHERE recipient_id = ?
            ORDER BY created_at DESC LIMIT 20
            """,
            (employee_id,)
        )
        return [dict(r) for r in cur.fetchall()]
    finally:
        conn.close()

@router.post("/{employee_id}/notifications/{notification_id}/read")
def mark_notification_read(employee_id: str, notification_id: str):
    conn = get_db_connection()
    try:
        conn.execute("UPDATE notifications SET is_read = TRUE WHERE id = ? AND recipient_id = ?", (notification_id, employee_id))
        conn.commit()
        return {"success": True}
    finally:
        conn.close()
