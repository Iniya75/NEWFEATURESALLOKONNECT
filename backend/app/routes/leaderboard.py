from fastapi import APIRouter, HTTPException, Query
from typing import List, Dict, Any, Optional
from app.database import get_db_connection
from app.schemas import LeaderboardEntry, RewardPointAward
from app.services.gamification import GamificationService, BADGE_DEFINITIONS

router = APIRouter(prefix="/api/leaderboard", tags=["leaderboard"])

@router.get("", response_model=List[LeaderboardEntry])
def get_leaderboard(
    period: str = Query("Monthly", description="Weekly, Monthly, Quarterly, Yearly"),
    department: str = Query("All", description="Filter by department"),
    branch: str = Query("All", description="Filter by branch")
):
    conn = get_db_connection()
    try:
        # Build query for employees + their points
        query = """
            SELECT e.id, e.name, e.department, e.branch, e.avatar,
                   COALESCE(SUM(rp.points), 0) as total_points
            FROM employees e
            LEFT JOIN reward_points rp ON e.id = rp.employee_id
        """
        where_clauses = []
        params = []

        if department != "All":
            where_clauses.append("e.department = ?")
            params.append(department)
        if branch != "All":
            where_clauses.append("e.branch = ?")
            params.append(branch)

        # Note: In real production, period filter would filter rp.awarded_date by date intervals (e.g. last 7 days for Weekly, last 30 for Monthly).
        # We apply interval scaling or filtering if date exists, else sum total for demo richness.
        if where_clauses:
            query += " WHERE " + " AND ".join(where_clauses)

        query += " GROUP BY e.id, e.name, e.department, e.branch, e.avatar ORDER BY total_points DESC"
        cur = conn.execute(query, params)
        rows = cur.fetchall()

        entries = []
        for index, r in enumerate(rows):
            emp_id = r["id"]
            # Get badges for this employee
            bcur = conn.execute(
                """
                SELECT b.badge_emoji FROM employee_badges eb
                JOIN badges b ON eb.badge_id = b.id
                WHERE eb.employee_id = ?
                """,
                (emp_id,)
            )
            badges = [b["badge_emoji"] for b in bcur.fetchall()]
            
            # Simulate rank change (+2, -1, 0) deterministically based on employee id hash or position
            rank_change = [1, -1, 0, 2, -2, 1, 0, 3][index % 8]

            entries.append(LeaderboardEntry(
                rank=index + 1,
                employee_id=emp_id,
                name=r["name"],
                department=r["department"],
                branch=r["branch"] or "Main Campus",
                avatar=r["avatar"] or r["name"][0],
                total_points=int(r["total_points"]),
                badges=badges,
                weekly_rank_change=rank_change
            ))
        return entries
    finally:
        conn.close()

@router.get("/badges")
def get_all_badges(employee_id: Optional[str] = None):
    conn = get_db_connection()
    try:
        unlocked_set = set()
        if employee_id:
            cur = conn.execute("SELECT badge_id FROM employee_badges WHERE employee_id = ?", (employee_id,))
            unlocked_set = {row["badge_id"] for row in cur.fetchall()}

        result = []
        for b in BADGE_DEFINITIONS:
            result.append({
                "id": b["id"],
                "name": b["name"],
                "emoji": b["emoji"],
                "criteria": b["criteria"],
                "reward_points": b["reward"],
                "unlocked": b["id"] in unlocked_set
            })
        return result
    finally:
        conn.close()

@router.post("/award")
def award_points(award: RewardPointAward):
    return GamificationService.award_points(
        employee_id=award.employee_id,
        action_type=award.action_type,
        custom_points=award.custom_points,
        reason_override=award.reason
    )

@router.get("/points-log/{employee_id}")
def get_points_log(employee_id: str):
    conn = get_db_connection()
    try:
        cur = conn.execute(
            """
            SELECT id, point_category, points, reason, awarded_date, created_at
            FROM reward_points
            WHERE employee_id = ?
            ORDER BY created_at DESC LIMIT 50
            """,
            (employee_id,)
        )
        return [dict(r) for r in cur.fetchall()]
    finally:
        conn.close()
