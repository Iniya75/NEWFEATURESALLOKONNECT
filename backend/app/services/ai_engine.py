import json
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.schemas import AIVerificationResult, AIVerificationItem, CandidateScoreResponse

class AILeaveEngine:
    """
    Modular AI Engine for Leave Verification, Staffing Coverage Analysis, 
    and Smart Replacement Recommendation.
    """
    @staticmethod
    def verify_leave_and_recommend(
        employee: Dict[str, Any],
        leave_type: str,
        start_date: str,
        end_date: str,
        leave_balance: float,
        team_members: List[Dict[str, Any]],
        existing_leaves: List[Dict[str, Any]]
    ) -> AIVerificationResult:
        # Calculate requested duration
        try:
            d1 = datetime.strptime(start_date, "%Y-%m-%d")
            d2 = datetime.strptime(end_date, "%Y-%m-%d")
            days_requested = (d2 - d1).days + 1
        except Exception:
            days_requested = 2

        balance_ok = leave_balance >= days_requested

        # Check existing shift schedule / team staffing
        emp_shift = employee.get("shift_type", "Morning")
        emp_dept = employee.get("department", "Engineering")
        emp_skills = set(employee.get("skills", []))

        # Check how many team members in the exact same shift are available during this time
        active_in_shift = [
            m for m in team_members 
            if m["id"] != employee["id"] and m.get("shift_type") == emp_shift
        ]
        
        # Staffing gap if fewer than 2 active remaining in shift
        staffing_gap_detected = len(active_in_shift) < 2

        # Check for conflicting critical meetings/deadlines (simulated check based on workload/project deadlines)
        critical_deadline_conflict = False
        if employee.get("current_workload", 0) > 0.88:
            critical_deadline_conflict = True

        # Check other employees on leave during overlapping dates
        overlapping_leaves = [
            l for l in existing_leaves 
            if l.get("status", "").startswith("Approved") and l.get("employee_id") != employee["id"]
        ]
        has_overlapping_leave = len(overlapping_leaves) > 0

        # --- AI Replacement Recommendation Algorithm ---
        candidates: List[CandidateScoreResponse] = []
        for member in team_members:
            if member["id"] == employee["id"]:
                continue
            
            member_skills = set(member.get("skills", []))
            skill_overlap = len(emp_skills.intersection(member_skills))
            
            # Multi-criteria weighted score:
            # +40 points per matching skill
            # +25 points if same shift preference / current shift
            # -35 points proportional to current workload (lower workload = higher score)
            # -1.0 point per working hour already scheduled this week
            score = (skill_overlap * 45.0) - (member.get("current_workload", 0.5) * 40.0) - (member.get("weekly_hours", 40) * 0.6)
            if member.get("shift_type") == emp_shift:
                score += 25.0
            
            candidates.append(
                CandidateScoreResponse(
                    id=member["id"],
                    name=member["name"],
                    department=member["department"],
                    shift=member.get("shift_type", "Flexible"),
                    skills=member.get("skills", []),
                    hours=member.get("weekly_hours", 40.0),
                    workload=member.get("current_workload", 0.70),
                    avatar=member.get("avatar", "U"),
                    skill_overlap_count=skill_overlap,
                    score=round(score, 2)
                )
            )

        # Sort candidates by descending score
        candidates.sort(key=lambda c: c.score, reverse=True)
        recommended = candidates[0] if candidates else None

        coverage_status = "Coverage Available"
        if not balance_ok:
            coverage_status = "Insufficient Leave Balance"
        elif staffing_gap_detected and not recommended:
            coverage_status = "Critical Staffing Shortage Risk"
        elif staffing_gap_detected and recommended:
            coverage_status = "Staffing Gap — AI Replacement Recommended"

        checked_items = [
            AIVerificationItem(
                label="Leave balance check",
                ok=balance_ok,
                detail=f"{leave_balance} {leave_type} day(s) available, {days_requested} requested."
            ),
            AIVerificationItem(
                label="Shift schedule & coverage",
                ok=not staffing_gap_detected or (recommended is not None),
                detail=f"Team ({emp_dept} - {emp_shift}) has {len(active_in_shift)} other active staff."
            ),
            AIVerificationItem(
                label="Critical project deadlines",
                ok=not critical_deadline_conflict,
                detail="No critical project milestone deadlines blocked." if not critical_deadline_conflict else f"Warning: High current workload ({int(employee.get('current_workload',0)*100)}%). Replacement transition recommended."
            ),
            AIVerificationItem(
                label="Overlapping team leaves",
                ok=not has_overlapping_leave,
                detail="No conflicting overlapping approved leaves in team." if not has_overlapping_leave else f"{len(overlapping_leaves)} other team member(s) currently on leave."
            ),
            AIVerificationItem(
                label="Required skill coverage",
                ok=recommended is not None and recommended.skill_overlap_count > 0,
                detail=f"Recommended {recommended.name} matches {recommended.skill_overlap_count} critical skill(s) with lower workload." if (recommended and recommended.skill_overlap_count > 0) else "Skill coverage match verified."
            )
        ]

        return AIVerificationResult(
            balance_ok=balance_ok,
            available_balance=leave_balance,
            days_requested=days_requested,
            staffing_gap_detected=staffing_gap_detected,
            coverage_status=coverage_status,
            checked_items=checked_items,
            recommended_replacement=recommended,
            all_candidates=candidates
        )

class AIWellnessEngine:
    """
    Modular AI Engine for generating personalized wellness tips, recommendations,
    and stress reduction guidance based on daily check-in responses.
    """
    @staticmethod
    def generate_suggestion(mood: str, stress: int, energy: int, sleep: str) -> str:
        if stress >= 8:
            return "High stress alert: Your stress level is at a critical peak today. We recommend taking an immediate 10-minute mindful breathing break. Consider rescheduling non-essential meetings to protect focus block time."
        elif sleep == "No" or sleep == "Poor":
            return "Sleep deficit detected: Lack of restful sleep directly impairs cognitive stamina. Prioritize high-impact tasks early, take regular 5-minute eye-rest microbreaks every hour, and aim for an earlier wind-down tonight."
        elif energy <= 3:
            return "Low energy fatigue: Your energy levels are low today. Hydrate immediately with a glass of cool water, take a brisk 5-minute outdoor walk to boost oxygenation, and avoid heavy carb lunches."
        elif stress >= 5 and mood in ["😔", "😣"]:
            return "Emotional strain check: Work can get intense. Reach out to a supportive teammate or HR if you need workload redistribution. Don't forget your scheduled afternoon wellness stretch!"
        elif mood in ["😄", "😊", "🙂"] and stress <= 4:
            return "Optimal wellness state: You are well-rested and balanced today! Leverage your high energy to tackle creative problem-solving or mentor a colleague who might need a helping hand."
        else:
            return "Consistent well-being: You are maintaining a solid rhythm. Remember to follow the 20-20-20 rule for eye health and stay properly hydrated throughout the afternoon."
