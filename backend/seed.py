import os
import sqlite3
import uuid
from datetime import date, datetime, timedelta

DB_PATH = os.path.join(os.path.dirname(__file__), "allokonnect.db")
SCHEMA_PATH = os.path.join(os.path.dirname(__file__), "schema.sql")

def seed_database():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")

    # Re-initialize schema
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        conn.executescript(f.read())
    conn.commit()

    print("Seeding AlloKonnect database with realistic corporate dataset...")

    # 1. Employees across departments & shifts
    employees_data = [
        # Customer Support (Morning Shift)
        ("e1", "Priya Sharma", "priya.s@allokonnect.com", "Customer Support", "Main Campus", "Employee", "P", "Morning", 38.0, 0.82),
        ("e2", "Kavya Reddy", "kavya.r@allokonnect.com", "Customer Support", "Main Campus", "Employee", "K", "Morning", 29.0, 0.51),
        ("e3", "Arjun Mehta", "arjun.m@allokonnect.com", "Customer Support", "Main Campus", "Employee", "A", "Evening", 41.0, 0.90),
        # Engineering (Flexible Shift)
        ("e4", "Sana Iqbal", "sana.i@allokonnect.com", "Engineering", "Tech Hub Bangalore", "Employee", "S", "Flexible", 35.0, 0.66),
        ("e5", "Rohan Das", "rohan.d@allokonnect.com", "Engineering", "Tech Hub Bangalore", "Manager", "R", "Flexible", 44.0, 0.95),
        ("e6", "Iniya Kumar", "iniya.k@allokonnect.com", "Engineering", "Tech Hub Bangalore", "Employee", "I", "Flexible", 31.0, 0.55),
        # HR & Admin
        ("mgr_1", "Vikram Singhania", "vikram.s@allokonnect.com", "Customer Support", "Main Campus", "Manager", "V", "Morning", 40.0, 0.75),
        ("hr_1", "Ananya Verma", "ananya.v@allokonnect.com", "Human Resources", "Main Campus", "HR", "A", "Morning", 40.0, 0.60),
        ("admin_1", "Rajesh Khanna", "rajesh.k@allokonnect.com", "Operations", "Main Campus", "Admin", "R", "Morning", 40.0, 0.50),
    ]

    for emp in employees_data:
        conn.execute(
            """
            INSERT INTO employees (id, name, email, department, branch, role, avatar, shift_type, weekly_hours, current_workload)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            emp
        )

    # 2. Employee Skills
    skills_map = {
        "e1": ["Billing", "Chat Support", "Customer Retention"],
        "e2": ["Billing", "Chat Support", "Escalations", "Onboarding"],
        "e3": ["Chat Support", "Technical Support"],
        "e4": ["Frontend", "React", "TypeScript", "UI/UX"],
        "e5": ["Backend", "DevOps", "Python", "System Architecture"],
        "e6": ["Frontend", "QA", "Automated Testing", "React"],
        "mgr_1": ["Team Leadership", "Escalations", "Workforce Planning"],
        "hr_1": ["Talent Acquisition", "Employee Engagement", "Policy"],
        "admin_1": ["System Administration", "Security", "Infrastructure"]
    }
    for emp_id, skills in skills_map.items():
        for sk in skills:
            conn.execute("INSERT INTO employee_skills (employee_id, skill_name) VALUES (?, ?)", (emp_id, sk))

    # 3. Leave Balances
    leave_types = ["Casual", "Sick", "Earned", "Maternity"]
    balances_map = {
        "e1": {"Casual": 6.0, "Sick": 8.0, "Earned": 10.0, "Maternity": 90.0},
        "e2": {"Casual": 9.0, "Sick": 10.0, "Earned": 12.0, "Maternity": 90.0},
        "e3": {"Casual": 2.0, "Sick": 4.0, "Earned": 6.0, "Maternity": 0.0},
        "e4": {"Casual": 5.0, "Sick": 9.0, "Earned": 8.0, "Maternity": 90.0},
        "e5": {"Casual": 3.0, "Sick": 5.0, "Earned": 4.0, "Maternity": 0.0},
        "e6": {"Casual": 7.0, "Sick": 7.0, "Earned": 9.0, "Maternity": 90.0},
    }
    for emp_id, bals in balances_map.items():
        for ltype, amt in bals.items():
            conn.execute("INSERT INTO leave_balances (employee_id, leave_type, available_days) VALUES (?, ?, ?)", (emp_id, ltype, amt))

    # 4. Initial Leave Request with AI Verification
    lr1_ai_summary = {
        "balance_ok": True,
        "available_balance": 6.0,
        "days_requested": 3.0,
        "staffing_gap_detected": True,
        "coverage_status": "Staffing Gap — AI Replacement Recommended",
        "checked_items": [
            {"label": "Leave balance check", "ok": True, "detail": "6.0 Casual day(s) available, 3.0 requested."},
            {"label": "Shift schedule conflict", "ok": True, "detail": "Low active coverage on Morning shift (only 1 other active staff)."},
            {"label": "Critical project deadlines", "ok": True, "detail": "No critical project milestone deadlines blocked."},
            {"label": "Overlapping team leaves", "ok": True, "detail": "No conflicting overlapping approved leaves in team."},
            {"label": "Required skill coverage", "ok": True, "detail": "Recommended Kavya Reddy matches 2 critical skill(s) with lower workload (51%)."}
        ],
        "recommended_replacement": {
            "id": "e2",
            "name": "Kavya Reddy",
            "department": "Customer Support",
            "shift": "Morning",
            "skills": ["Billing", "Chat Support", "Escalations"],
            "hours": 29.0,
            "workload": 0.51,
            "avatar": "K",
            "skill_overlap_count": 2,
            "score": 85.5
        }
    }
    import json
    conn.execute(
        """
        INSERT INTO leave_requests (id, employee_id, leave_type, start_date, end_date, reason, status, ai_verification_summary, recommended_replacement_id, coverage_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        ("lr_sample_1", "e1", "Casual", "2026-07-15", "2026-07-17", "Family Function", "Pending Manager Approval", json.dumps(lr1_ai_summary), "e2", "Staffing Gap — AI Replacement Recommended")
    )

    # 5. Reward Points & Leaderboard
    points_data = [
        ("e1", "Attendance", 200, "Perfect Attendance (+20) x 10 days"),
        ("e1", "Productivity", 410, "Project Milestones Delivered (+40) & Tasks Complete"),
        ("e1", "Learning", 150, "Mandatory & Optional Training Modules (+50)"),
        ("e1", "Team Contribution", 100, "Peer Appreciations Received (+10) x 10"),
        
        ("e2", "Attendance", 250, "Perfect Attendance & On-time Logins (+300)"),
        ("e2", "Productivity", 350, "Star Performer Tasks Completed Before Deadline (+20)"),
        ("e2", "Learning", 210, "Professional Certification Earned (+50) & Training"),
        ("e2", "Team Contribution", 100, "Help Colleague & Peer Appreciations (+15)"),
        
        ("e4", "Attendance", 180, "On-time Logins & Workdays Complete"),
        ("e4", "Productivity", 320, "Frontend UI Components Completed Before Deadline"),
        ("e4", "Team Contribution", 200, "Approved Innovation Idea (+50) & Appreciations"),
        
        ("e6", "Attendance", 220, "30 consecutive working days perfect attendance (+200)"),
        ("e6", "Productivity", 280, "QA Test Automation Suite Milestones Completed"),
        ("e6", "Learning", 180, "Advanced React & QA Certifications Completed (+50)"),
        ("e6", "Team Contribution", 100, "Peer Appreciations Received (+10) x 10"),
    ]
    for emp_id, cat, pts, rsn in points_data:
        conn.execute(
            """
            INSERT INTO reward_points (id, employee_id, point_category, points, reason, awarded_date)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (str(uuid.uuid4()), emp_id, cat, pts, rsn, date.today().isoformat())
        )

    # 6. Badges Seeding & Employee Badges
    badges = [
        ("b_perfect_att", "Perfect Attendance", "🏆", "30 consecutive working days with no absence, no late login, and no attendance violations.", 200),
        ("b_early_bird", "Early Bird", "⏰", "30 consecutive on-time logins.", 150),
        ("b_star_perf", "Star Performer", "⭐", "Complete every assigned task on time for one month without any missed deadlines.", 250),
        ("b_team_player", "Team Player", "🤝", "Receive 10 peer appreciations from colleagues across departments.", 150),
        ("b_learning_champ", "Learning Champion", "🎓", "Complete all mandatory learning modules and earn at least 1 certification.", 200),
        ("b_innovation", "Innovation Badge", "💡", "Submit an approved company improvement or product feature suggestion.", 300),
        ("b_event_enthusiast", "Event Enthusiast", "🎉", "Participate actively in at least 5 company events in one year.", 200),
        ("b_consistency", "Consistency Champion", "🌟", "Maintain 95% attendance, high task completion, no policy violations, and active event participation for 3 consecutive months.", 400),
    ]
    for b in badges:
        conn.execute("INSERT OR IGNORE INTO badges (id, badge_name, badge_emoji, criteria_description, reward_points) VALUES (?, ?, ?, ?, ?)", b)

    # Assign badges
    emp_badge_map = {
        "e1": ["b_perfect_att", "b_team_player", "b_star_perf"],
        "e2": ["b_perfect_att", "b_early_bird", "b_star_perf", "b_learning_champ"],
        "e4": ["b_innovation", "b_team_player"],
        "e6": ["b_perfect_att", "b_early_bird", "b_team_player", "b_learning_champ", "b_consistency"]
    }
    for emp_id, bid_list in emp_badge_map.items():
        for bid in bid_list:
            conn.execute("INSERT OR IGNORE INTO employee_badges (employee_id, badge_id) VALUES (?, ?)", (emp_id, bid))

    # 7. Community Hub Feed
    posts_data = [
        ("post_1", "hr_1", "announcement", "🏥 Annual Health Check-Up & Wellness Camp", "Reminder: Our comprehensive annual health check-up camp begins on July 20th at the Main Campus! Free ergonomic consultations and blood tests included. Register through the Community or Wellness tab to earn +40 Event points!", 18, 4),
        ("post_2", "e5", "recognition", "🌟 Huge Shoutout to Sana Iqbal!", "Special recognition to Sana for shipping the new responsive onboarding flow a full week ahead of deadline! Her attention to detail and modern UI design practices raised the bar for the entire engineering team. Excellent work! 🎉 (+10 points awarded)", 34, 7),
        ("post_3", "e6", "poll", "🌴 Q3 Quarterly Team Outing Destination Poll", "We are planning our upcoming Q3 quarterly team celebration and hackathon retreat! Vote below for your top preferred destination and activity package:", 22, 5),
        ("post_4", "e1", "discussion", "📚 Product Knowledge Training Session Notes", "Does anyone have detailed notes or slide decks from yesterday's billing product training session? I had to step out for an urgent customer escalation during the final 20 minutes. Thanks in advance!", 8, 6),
        ("post_5", "e4", "idea", "💡 Innovation Suggestion: Automated Slack AI Shift Alerts", "I submitted a suggestion to integrate our AI Replacement recommendation alerts directly into our Slack/Teams channel so shift replacements can confirm their availability with 1 click on mobile. Just approved by HR (+50 Innovation Points)!", 41, 9)
    ]
    for p in posts_data:
        conn.execute("INSERT INTO community_posts (id, author_id, post_type, title, content, likes_count, comments_count) VALUES (?, ?, ?, ?, ?, ?, ?)", p)

    # Poll options for post_3
    poll_options = [
        ("opt_1", "post_3", "Beachfront Resort & Watersports Retreat", 16),
        ("opt_2", "post_3", "Mountain Adventure Camp & Trekking", 12),
        ("opt_3", "post_3", "Luxury City Food Trail & Gaming Arcade", 9)
    ]
    for po in poll_options:
        conn.execute("INSERT INTO poll_options (id, post_id, option_text, votes_count) VALUES (?, ?, ?, ?)", po)

    # 8. Wellness Checkins & Challenges
    wellness_checkins = [
        ("wc_1", "e6", (date.today() - timedelta(days=2)).isoformat(), "🙂", 3, 8, "Yes", "You seem well-rested and energetic! Keep up the great hydration and focus habits."),
        ("wc_2", "e6", (date.today() - timedelta(days=1)).isoformat(), "😊", 2, 9, "Yes", "Optimal wellness state achieved! Excellent sleep patterns detected."),
        ("wc_3", "e1", date.today().isoformat(), "😔", 7, 4, "Somewhat", "High stress alert: Consider taking a 10-minute mindful breathing break right now.")
    ]
    for wc in wellness_checkins:
        conn.execute("INSERT INTO wellness_checkins (id, employee_id, checkin_date, feeling_mood, stress_level, energy_level, sleep_quality, ai_suggestion) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", wc)

    challenges = [
        ("ch_1", "💧 7-Day Hydration Challenge", "Drink at least 8 glasses (2 liters) of water during your workday for 7 consecutive days.", 50, "💧 Hydration Hero"),
        ("ch_2", "🧘 5-Minute Mindful Breathing", "Complete a 5-minute guided breathing session during mid-day break every workday this week.", 40, "🧘 Mindful Streak"),
        ("ch_3", "🚶 10,000 Steps Daily Challenge", "Achieve 10,000 daily steps or participate in the evening campus walk.", 60, "🏃 Fitness Star")
    ]
    for ch in challenges:
        conn.execute("INSERT INTO wellness_challenges (id, title, description, reward_points, badge_reward) VALUES (?, ?, ?, ?, ?)", ch)

    # 9. Initial Notifications
    notifs = [
        ("n_1", "e6", "🏆 Badge Unlocked: Consistency Champion!", "Congratulations! You maintained 95% attendance and high productivity for 3 consecutive months and earned +400 points!", "badge_unlocked"),
        ("n_2", "e6", "🌟 Peer Recognition Received", "Rohan Das sent a recognition shoutout to the community feed celebrating your QA contributions!", "community_like"),
        ("n_3", "mgr_1", "🤖 AI Coverage Alert: Priya Sharma Leave Request", "Priya applied for Casual leave (July 15-17). AI verified leave balance and recommended Kavya Reddy (85.5 score) as optimal shift replacement.", "coverage_alert")
    ]
    for n in notifs:
        conn.execute("INSERT INTO notifications (id, recipient_id, title, message, notification_type) VALUES (?, ?, ?, ?, ?)", n)

    conn.commit()
    conn.close()
    print("Database seeding completed successfully!")

if __name__ == "__main__":
    seed_database()
