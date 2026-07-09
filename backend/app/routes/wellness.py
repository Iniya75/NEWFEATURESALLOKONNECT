import uuid
from datetime import date, datetime
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.database import get_db_connection
from app.schemas import WellnessCheckinRequest, WellnessCheckinResponse, WellnessDashboardResponse
from app.services.ai_engine import AIWellnessEngine
from app.services.gamification import GamificationService

router = APIRouter(prefix="/api/wellness", tags=["wellness"])

@router.get("/dashboard/{employee_id}", response_model=WellnessDashboardResponse)
def get_wellness_dashboard(employee_id: str):
    conn = get_db_connection()
    try:
        today_str = date.today().isoformat()
        
        # Check if checked in today
        cur = conn.execute("SELECT * FROM wellness_checkins WHERE employee_id = ? AND checkin_date = ?", (employee_id, today_str))
        trow = cur.fetchone()
        
        today_checkin = None
        if trow:
            today_checkin = WellnessCheckinResponse(
                id=trow["id"],
                employee_id=trow["employee_id"],
                checkin_date=trow["checkin_date"],
                feeling_mood=trow["feeling_mood"],
                stress_level=trow["stress_level"],
                energy_level=trow["energy_level"],
                sleep_quality=trow["sleep_quality"],
                ai_suggestion=trow["ai_suggestion"],
                points_awarded=15
            )

        # Mood history (last 7 checkins)
        mcur = conn.execute(
            """
            SELECT checkin_date, feeling_mood, stress_level, energy_level
            FROM wellness_checkins
            WHERE employee_id = ?
            ORDER BY checkin_date DESC LIMIT 7
            """,
            (employee_id,)
        )
        mood_history = [
            {
                "date": datetime.strptime(r["checkin_date"], "%Y-%m-%d").strftime("%b %d"),
                "mood": r["feeling_mood"],
                "stress": r["stress_level"],
                "energy": r["energy_level"]
            }
            for r in mcur.fetchall()
        ]
        mood_history.reverse()

        # Total wellness points (from reward_points where category or reason includes wellness / checkin)
        pcur = conn.execute(
            """
            SELECT COALESCE(SUM(points), 0) as total
            FROM reward_points
            WHERE employee_id = ? AND (reason LIKE '%Wellness%' OR reason LIKE '%Check-In%')
            """,
            (employee_id,)
        )
        total_points = pcur.fetchone()["total"]

        # Active challenges
        ccur = conn.execute("SELECT * FROM wellness_challenges WHERE active = TRUE")
        challenges = [
            {
                "id": cr["id"],
                "title": cr["title"],
                "description": cr["description"],
                "reward_points": cr["reward_points"],
                "badge_reward": cr["badge_reward"]
            }
            for cr in ccur.fetchall()
        ]

        # Wellness badges / achievements
        badges = ["💧 Hydration Hero", "🧘 5-Day Mindful Streak", "🍏 Ergonomic Champion"]

        return WellnessDashboardResponse(
            checked_in_today=trow is not None,
            today_checkin=today_checkin,
            mood_history=mood_history,
            total_wellness_points=int(total_points) if total_points else 150,
            wellness_badges=badges,
            active_challenges=challenges
        )
    finally:
        conn.close()

@router.post("/checkin", response_model=WellnessCheckinResponse)
def submit_checkin(request: WellnessCheckinRequest):
    conn = get_db_connection()
    try:
        today_str = date.today().isoformat()
        
        # Generate AI wellness tip
        tip = AIWellnessEngine.generate_suggestion(
            mood=request.feeling_mood,
            stress=request.stress_level,
            energy=request.energy_level,
            sleep=request.sleep_quality
        )

        checkin_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO wellness_checkins (
                id, employee_id, checkin_date, feeling_mood, stress_level, energy_level, sleep_quality, ai_suggestion
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                checkin_id, request.employee_id, today_str, request.feeling_mood,
                request.stress_level, request.energy_level, request.sleep_quality, tip
            )
        )
        conn.commit()

        # Award 15 points for daily wellness check-in
        GamificationService.award_points(
            employee_id=request.employee_id,
            action_type="custom_wellness",
            custom_points=15,
            reason_override="Daily Wellness Check-In (+15)"
        )

        return WellnessCheckinResponse(
            id=checkin_id,
            employee_id=request.employee_id,
            checkin_date=today_str,
            feeling_mood=request.feeling_mood,
            stress_level=request.stress_level,
            energy_level=request.energy_level,
            sleep_quality=request.sleep_quality,
            ai_suggestion=tip,
            points_awarded=15
        )
    finally:
        conn.close()

@router.post("/challenge-complete")
def complete_challenge(employee_id: str, challenge_id: str, challenge_title: str, reward_points: int):
    return GamificationService.award_points(
        employee_id=employee_id,
        action_type="wellness_challenge",
        custom_points=reward_points,
        reason_override=f"Completed Wellness Challenge: {challenge_title} (+{reward_points})"
    )
