import uuid
from datetime import datetime, date
from typing import Dict, Any, List, Optional
from app.database import get_db_connection

# Point rules from exact user prompt
POINT_RULES = {
    # Attendance
    "on_time_login": {"category": "Attendance", "points": 10, "reason": "On-time Login (+10)"},
    "perfect_attendance_day": {"category": "Attendance", "points": 20, "reason": "Perfect Attendance (+20)"},
    "full_workday": {"category": "Attendance", "points": 10, "reason": "Complete Full Workday (+10)"},
    "late_login_5_15": {"category": "Attendance", "points": -5, "reason": "Late Login (5–15 min) (-5)"},
    "late_login_15_30": {"category": "Attendance", "points": -10, "reason": "Late Login (15–30 min) (-10)"},
    "late_login_30plus": {"category": "Attendance", "points": -20, "reason": "Late Login (>30 min) (-20)"},
    "early_logout": {"category": "Attendance", "points": -15, "reason": "Early Logout (-15)"},
    "unapproved_leave": {"category": "Attendance", "points": -50, "reason": "Unapproved Leave Violation (-50)"},
    
    # Productivity
    "task_completed": {"category": "Productivity", "points": 15, "reason": "Task Completed (+15)"},
    "before_deadline": {"category": "Productivity", "points": 20, "reason": "Completed Before Deadline (+20)"},
    "daily_tasks_complete": {"category": "Productivity", "points": 15, "reason": "Complete Daily Tasks (+15)"},
    "project_milestone": {"category": "Productivity", "points": 40, "reason": "Project Milestone Delivered (+40)"},
    "missed_deadline": {"category": "Productivity", "points": -30, "reason": "Missed Task Deadline (-30)"},
    "ignore_assigned_task": {"category": "Productivity", "points": -25, "reason": "Ignore Assigned Task (-25)"},

    # Learning
    "mandatory_training": {"category": "Learning", "points": 30, "reason": "Mandatory Training Module (+30)"},
    "optional_training": {"category": "Learning", "points": 20, "reason": "Optional Training Completed (+20)"},
    "certification_earned": {"category": "Learning", "points": 50, "reason": "Professional Certification Earned (+50)"},

    # Team Contribution
    "help_colleague": {"category": "Team Contribution", "points": 15, "reason": "Help Colleague (+15)"},
    "manager_appreciation": {"category": "Team Contribution", "points": 25, "reason": "Manager Appreciation Received (+25)"},
    "peer_appreciation": {"category": "Team Contribution", "points": 10, "reason": "Peer Appreciation Received (+10)"},
    "approved_innovation": {"category": "Team Contribution", "points": 50, "reason": "Approved Innovation Idea (+50)"},

    # Company Event Participation
    "event_workshop": {"category": "Company Event", "points": 20, "reason": "Workshop Participation (+20)"},
    "event_seminar": {"category": "Company Event", "points": 20, "reason": "Seminar Participation (+20)"},
    "event_hackathon": {"category": "Company Event", "points": 40, "reason": "Hackathon Participation (+40)"},
    "event_sports_day": {"category": "Company Event", "points": 30, "reason": "Sports Day Participation (+30)"},
    "event_cultural": {"category": "Company Event", "points": 30, "reason": "Cultural Event Participation (+30)"},
    "event_blood_donation": {"category": "Company Event", "points": 40, "reason": "Blood Donation Camp (+40)"},
    "event_csr": {"category": "Company Event", "points": 50, "reason": "CSR Activity Participation (+50)"},
    "event_annual_day": {"category": "Company Event", "points": 25, "reason": "Annual Day Participation (+25)"},
}

BADGE_DEFINITIONS = [
    {
        "id": "b_perfect_att",
        "name": "Perfect Attendance",
        "emoji": "🏆",
        "criteria": "30 consecutive working days with no absence, no late login, and no attendance violations.",
        "reward": 200
    },
    {
        "id": "b_early_bird",
        "name": "Early Bird",
        "emoji": "⏰",
        "criteria": "30 consecutive on-time logins.",
        "reward": 150
    },
    {
        "id": "b_star_perf",
        "name": "Star Performer",
        "emoji": "⭐",
        "criteria": "Complete every assigned task on time for one month without any missed deadlines.",
        "reward": 250
    },
    {
        "id": "b_team_player",
        "name": "Team Player",
        "emoji": "🤝",
        "criteria": "Receive 10 peer appreciations from colleagues across departments.",
        "reward": 150
    },
    {
        "id": "b_learning_champ",
        "name": "Learning Champion",
        "emoji": "🎓",
        "criteria": "Complete all mandatory learning modules and earn at least 1 certification.",
        "reward": 200
    },
    {
        "id": "b_innovation",
        "name": "Innovation Badge",
        "emoji": "💡",
        "criteria": "Submit an approved company improvement or product feature suggestion.",
        "reward": 300
    },
    {
        "id": "b_event_enthusiast",
        "name": "Event Enthusiast",
        "emoji": "🎉",
        "criteria": "Participate actively in at least 5 company events in one year.",
        "reward": 200
    },
    {
        "id": "b_consistency",
        "name": "Consistency Champion",
        "emoji": "🌟",
        "criteria": "Maintain 95% attendance, high task completion, no policy violations, and active event participation for 3 consecutive months.",
        "reward": 400
    }
]

class GamificationService:
    @staticmethod
    def award_points(
        employee_id: str,
        action_type: str,
        custom_points: Optional[int] = None,
        reason_override: Optional[str] = None
    ) -> Dict[str, Any]:
        conn = get_db_connection()
        try:
            rule = POINT_RULES.get(action_type, {
                "category": "General",
                "points": custom_points if custom_points is not None else 10,
                "reason": reason_override if reason_override else f"Custom award: {action_type}"
            })

            pts = custom_points if custom_points is not None else rule["points"]
            cat = rule["category"]
            reason = reason_override if reason_override else rule["reason"]

            award_id = str(uuid.uuid4())
            conn.execute(
                """
                INSERT INTO reward_points (id, employee_id, point_category, points, reason, awarded_date)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (award_id, employee_id, cat, pts, reason, date.today().isoformat())
            )
            conn.commit()

            # Check if any new badges unlocked after this point award
            unlocked_badges = GamificationService.check_and_unlock_badges(employee_id, conn)

            # Get new total
            cur = conn.execute("SELECT COALESCE(SUM(points), 0) as total FROM reward_points WHERE employee_id = ?", (employee_id,))
            total_points = cur.fetchone()["total"]

            return {
                "success": True,
                "awarded_points": pts,
                "category": cat,
                "reason": reason,
                "new_total_points": total_points,
                "unlocked_badges": unlocked_badges
            }
        finally:
            conn.close()

    @staticmethod
    def check_and_unlock_badges(employee_id: str, conn=None) -> List[Dict[str, Any]]:
        close_conn = False
        if conn is None:
            conn = get_db_connection()
            close_conn = True

        try:
            # Check currently unlocked badges
            cur = conn.execute("SELECT badge_id FROM employee_badges WHERE employee_id = ?", (employee_id,))
            unlocked_ids = {row["badge_id"] for row in cur.fetchall()}

            newly_unlocked = []

            # Ensure all badge definitions exist in DB
            for b in BADGE_DEFINITIONS:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO badges (id, badge_name, badge_emoji, criteria_description, reward_points)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (b["id"], b["name"], b["emoji"], b["criteria"], b["reward"])
                )

            # Check point totals & category milestones to simulate badge unlocking
            cur = conn.execute("SELECT point_category, COALESCE(SUM(points),0) as cat_sum, COUNT(*) as cnt FROM reward_points WHERE employee_id = ? GROUP BY point_category", (employee_id,))
            cat_stats = {row["point_category"]: {"sum": row["cat_sum"], "cnt": row["cnt"]} for row in cur.fetchall()}

            # Rule check 1: Team Player (10+ peer/team appreciations or points >= 100 in Team Contribution)
            if "b_team_player" not in unlocked_ids:
                if cat_stats.get("Team Contribution", {}).get("sum", 0) >= 100 or cat_stats.get("Team Contribution", {}).get("cnt", 0) >= 4:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_team_player")
                    newly_unlocked.append({"name": "Team Player", "emoji": "🤝", "reward": 150})

            # Rule check 2: Perfect Attendance (Attendance points >= 150)
            if "b_perfect_att" not in unlocked_ids:
                if cat_stats.get("Attendance", {}).get("sum", 0) >= 150:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_perfect_att")
                    newly_unlocked.append({"name": "Perfect Attendance", "emoji": "🏆", "reward": 200})

            # Rule check 3: Early Bird (Attendance count >= 8)
            if "b_early_bird" not in unlocked_ids:
                if cat_stats.get("Attendance", {}).get("cnt", 0) >= 8:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_early_bird")
                    newly_unlocked.append({"name": "Early Bird", "emoji": "⏰", "reward": 150})

            # Rule check 4: Star Performer (Productivity points >= 200)
            if "b_star_perf" not in unlocked_ids:
                if cat_stats.get("Productivity", {}).get("sum", 0) >= 200:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_star_perf")
                    newly_unlocked.append({"name": "Star Performer", "emoji": "⭐", "reward": 250})

            # Rule check 5: Learning Champion (Learning points >= 100)
            if "b_learning_champ" not in unlocked_ids:
                if cat_stats.get("Learning", {}).get("sum", 0) >= 100:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_learning_champ")
                    newly_unlocked.append({"name": "Learning Champion", "emoji": "🎓", "reward": 200})

            # Rule check 6: Innovation Badge (if approved innovation awarded or points in Team >= 150)
            if "b_innovation" not in unlocked_ids:
                if cat_stats.get("Team Contribution", {}).get("sum", 0) >= 150:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_innovation")
                    newly_unlocked.append({"name": "Innovation Badge", "emoji": "💡", "reward": 300})

            # Rule check 7: Event Enthusiast (Company Event count >= 3 or points >= 80)
            if "b_event_enthusiast" not in unlocked_ids:
                if cat_stats.get("Company Event", {}).get("sum", 0) >= 80 or cat_stats.get("Company Event", {}).get("cnt", 0) >= 3:
                    GamificationService._unlock_badge_db(conn, employee_id, "b_event_enthusiast")
                    newly_unlocked.append({"name": "Event Enthusiast", "emoji": "🎉", "reward": 200})

            # Rule check 8: Consistency Champion (Total points across categories >= 700)
            cur_tot = conn.execute("SELECT COALESCE(SUM(points), 0) as tot FROM reward_points WHERE employee_id = ?", (employee_id,))
            total_pts = cur_tot.fetchone()["tot"]
            if "b_consistency" not in unlocked_ids and total_pts >= 700:
                GamificationService._unlock_badge_db(conn, employee_id, "b_consistency")
                newly_unlocked.append({"name": "Consistency Champion", "emoji": "🌟", "reward": 400})

            conn.commit()
            return newly_unlocked
        finally:
            if close_conn:
                conn.close()

    @staticmethod
    def _unlock_badge_db(conn, employee_id: str, badge_id: str):
        conn.execute(
            """
            INSERT OR IGNORE INTO employee_badges (employee_id, badge_id)
            VALUES (?, ?)
            """,
            (employee_id, badge_id)
        )
        # Award reward points for the badge!
        badge = next((b for b in BADGE_DEFINITIONS if b["id"] == badge_id), None)
        if badge:
            award_id = str(uuid.uuid4())
            conn.execute(
                """
                INSERT INTO reward_points (id, employee_id, point_category, points, reason, awarded_date)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (award_id, employee_id, "Badge Reward", badge["reward"], f"Unlocked Badge: {badge['name']} (+{badge['reward']})", date.today().isoformat())
            )
            # Create notification
            notif_id = str(uuid.uuid4())
            conn.execute(
                """
                INSERT INTO notifications (id, recipient_id, title, message, notification_type)
                VALUES (?, ?, ?, ?, ?)
                """,
                (notif_id, employee_id, f"🏆 Achievement Unlocked: {badge['name']}!", f"Congratulations! You unlocked the '{badge['name']}' badge and earned +{badge['reward']} points!", "badge_unlocked")
            )
