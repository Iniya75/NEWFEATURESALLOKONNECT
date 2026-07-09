/* ============================================================================
   AlloKonnect API Client & Local Fallback Store
   Handles all REST API communication with fallback to local mock storage
   ============================================================================ */

const API_BASE = "http://localhost:8000/api";

const FallbackData = {
  employees: [
    { id: "e1", name: "Priya Sharma", email: "priya.s@allokonnect.com", department: "Customer Support", branch: "Main Campus", role: "Employee", avatar: "P", shift_type: "Morning", weekly_hours: 38, current_workload: 0.82, skills: ["Billing", "Chat Support", "Customer Retention"], leave_balances: { Casual: 6, Sick: 8, Earned: 10, Maternity: 90 } },
    { id: "e2", name: "Kavya Reddy", email: "kavya.r@allokonnect.com", department: "Customer Support", branch: "Main Campus", role: "Employee", avatar: "K", shift_type: "Morning", weekly_hours: 29, current_workload: 0.51, skills: ["Billing", "Chat Support", "Escalations"], leave_balances: { Casual: 9, Sick: 10, Earned: 12, Maternity: 90 } },
    { id: "e3", name: "Arjun Mehta", email: "arjun.m@allokonnect.com", department: "Customer Support", branch: "Main Campus", role: "Employee", avatar: "A", shift_type: "Evening", weekly_hours: 41, current_workload: 0.90, skills: ["Chat Support", "Technical Support"], leave_balances: { Casual: 2, Sick: 4, Earned: 6, Maternity: 0 } },
    { id: "e4", name: "Sana Iqbal", email: "sana.i@allokonnect.com", department: "Engineering", branch: "Tech Hub Bangalore", role: "Employee", avatar: "S", shift_type: "Flexible", weekly_hours: 35, current_workload: 0.66, skills: ["Frontend", "React", "TypeScript"], leave_balances: { Casual: 5, Sick: 9, Earned: 8, Maternity: 90 } },
    { id: "e5", name: "Rohan Das", email: "rohan.d@allokonnect.com", department: "Engineering", branch: "Tech Hub Bangalore", role: "Manager", avatar: "R", shift_type: "Flexible", weekly_hours: 44, current_workload: 0.95, skills: ["Backend", "DevOps", "Python"], leave_balances: { Casual: 3, Sick: 5, Earned: 4, Maternity: 0 } },
    { id: "e6", name: "Iniya Kumar", email: "iniya.k@allokonnect.com", department: "Engineering", branch: "Tech Hub Bangalore", role: "Employee", avatar: "I", shift_type: "Flexible", weekly_hours: 31, current_workload: 0.55, skills: ["Frontend", "QA", "Automated Testing"], leave_balances: { Casual: 7, Sick: 7, Earned: 9, Maternity: 90 } },
    { id: "mgr_1", name: "Vikram Singhania", email: "vikram.s@allokonnect.com", department: "Customer Support", branch: "Main Campus", role: "Manager", avatar: "V", shift_type: "Morning", weekly_hours: 40, current_workload: 0.75, skills: ["Team Leadership"], leave_balances: { Casual: 8, Sick: 10, Earned: 15 } }
  ],
  leaveRequests: [
    {
      id: "lr_sample_1", employee_id: "e1", employee_name: "Priya Sharma", leave_type: "Casual",
      start_date: "2026-07-15", end_date: "2026-07-17", reason: "Family Function",
      status: "Pending Manager Approval",
      ai_verification_summary: {
        balance_ok: true, available_balance: 6.0, days_requested: 3.0, staffing_gap_detected: true,
        coverage_status: "Staffing Gap — AI Replacement Recommended",
        checked_items: [
          { label: "Leave balance check", ok: true, detail: "6.0 Casual day(s) available, 3.0 requested." },
          { label: "Shift schedule conflict", ok: true, detail: "Low active coverage on Morning shift (only 1 other active staff)." },
          { label: "Critical project deadlines", ok: true, detail: "No critical project milestone deadlines blocked." },
          { label: "Overlapping team leaves", ok: true, detail: "No conflicting overlapping approved leaves in team." },
          { label: "Required skill coverage", ok: true, detail: "Recommended Kavya Reddy matches 2 critical skill(s) with lower workload (51%)." }
        ],
        recommended_replacement: { id: "e2", name: "Kavya Reddy", department: "Customer Support", shift: "Morning", skills: ["Billing", "Chat Support"], hours: 29, workload: 0.51, avatar: "K", skill_overlap_count: 2, score: 85.5 }
      },
      recommended_replacement_id: "e2", replacement_name: "Kavya Reddy", coverage_status: "Staffing Gap — AI Replacement Recommended", created_at: "2026-07-08T10:00:00Z"
    }
  ],
  leaderboard: [
    { rank: 1, employee_id: "e2", name: "Kavya Reddy", department: "Customer Support", branch: "Main Campus", avatar: "K", total_points: 910, badges: ["🏆", "⏰", "⭐", "🎓"], weekly_rank_change: 1 },
    { rank: 2, employee_id: "e1", name: "Priya Sharma", department: "Customer Support", branch: "Main Campus", avatar: "P", total_points: 860, badges: ["🏆", "🤝", "⭐"], weekly_rank_change: -1 },
    { rank: 3, employee_id: "e6", name: "Iniya Kumar", department: "Engineering", branch: "Tech Hub Bangalore", avatar: "I", total_points: 780, badges: ["🏆", "⏰", "🤝", "🎓", "🌟"], weekly_rank_change: 2 },
    { rank: 4, employee_id: "e4", name: "Sana Iqbal", department: "Engineering", branch: "Tech Hub Bangalore", avatar: "S", total_points: 700, badges: ["💡", "🤝"], weekly_rank_change: 0 },
    { rank: 5, employee_id: "e5", name: "Rohan Das", department: "Engineering", branch: "Tech Hub Bangalore", avatar: "R", total_points: 610, badges: ["⭐"], weekly_rank_change: -2 }
  ],
  communityPosts: [
    { id: "post_1", author_id: "hr_1", author_name: "Ananya Verma (HR)", author_avatar: "A", author_department: "Human Resources", post_type: "announcement", title: "🏥 Annual Health Check-Up & Wellness Camp", content: "Reminder: Our comprehensive annual health check-up camp begins on July 20th at the Main Campus! Free ergonomic consultations and blood tests included. Register through the Wellness tab to earn +40 Event points!", likes_count: 18, comments_count: 4, created_at: "2h ago", poll_options: null, comments: [] },
    { id: "post_2", author_id: "e5", author_name: "Rohan Das", author_avatar: "R", author_department: "Engineering", post_type: "recognition", title: "🌟 Huge Shoutout to Sana Iqbal!", content: "Special recognition to Sana for shipping the new responsive onboarding flow a full week ahead of deadline! Her attention to detail and modern UI design practices raised the bar for the entire engineering team. Excellent work! 🎉 (+10 points awarded)", likes_count: 34, comments_count: 7, created_at: "5h ago", poll_options: null, comments: [] },
    { id: "post_3", author_id: "e6", author_name: "Iniya Kumar", author_avatar: "I", author_department: "Engineering", post_type: "poll", title: "🌴 Q3 Quarterly Team Outing Destination Poll", content: "We are planning our upcoming Q3 quarterly team celebration and hackathon retreat! Vote below for your top preferred destination and activity package:", likes_count: 22, comments_count: 5, created_at: "1d ago", poll_options: [{ id: "opt_1", text: "Beachfront Resort & Watersports Retreat", votes_count: 16, user_voted: true }, { id: "opt_2", text: "Mountain Adventure Camp & Trekking", votes_count: 12, user_voted: false }, { id: "opt_3", text: "Luxury City Food Trail & Gaming Arcade", votes_count: 9, user_voted: false }], comments: [] }
  ],
  notifications: [
    { id: "n_1", title: "🏆 Badge Unlocked: Consistency Champion!", message: "Congratulations! You maintained 95% attendance and high productivity for 3 consecutive months and earned +400 points!", notification_type: "badge_unlocked", is_read: false, created_at: "10m ago" },
    { id: "n_2", title: "🌟 Peer Recognition Received", message: "Rohan Das sent a recognition shoutout to the community feed celebrating your QA contributions!", notification_type: "community_like", is_read: false, created_at: "1h ago" },
    { id: "n_3", title: "🤖 AI Coverage Alert: Priya Sharma Leave Request", message: "Priya applied for Casual leave (July 15-17). AI verified leave balance and recommended Kavya Reddy as shift replacement.", notification_type: "coverage_alert", is_read: false, created_at: "3h ago" }
  ]
};

const ApiClient = {
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: { "Content-Type": "application/json", ...options.headers },
        ...options
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(`[API Fallback triggered] Could not reach ${endpoint}:`, error.message);
      return this.handleFallback(endpoint, options);
    }
  },

  handleFallback(endpoint, options) {
    // Route matching for fallback storage
    if (endpoint.startsWith("/employees") && !endpoint.includes("notifications")) {
      return FallbackData.employees;
    }
    if (endpoint.includes("/notifications")) {
      return FallbackData.notifications;
    }
    if (endpoint.startsWith("/leave")) {
      if (options.method === "POST" && endpoint.includes("/apply")) {
        const body = JSON.parse(options.body);
        const newReq = {
          id: "lr_" + Date.now(),
          employee_id: body.employee_id,
          employee_name: "Iniya Kumar",
          leave_type: body.leave_type,
          start_date: body.start_date,
          end_date: body.end_date,
          reason: body.reason,
          status: "Pending Manager Approval",
          ai_verification_summary: {
            balance_ok: true, available_balance: 7.0, days_requested: 2.0, staffing_gap_detected: true,
            coverage_status: "Staffing Gap — AI Replacement Recommended",
            checked_items: [
              { label: "Leave balance check", ok: true, detail: "7.0 days available, 2.0 requested." },
              { label: "Shift schedule conflict", ok: true, detail: "Low active coverage on shift." },
              { label: "Critical project deadlines", ok: true, detail: "No critical deadlines blocked." },
              { label: "Overlapping team leaves", ok: true, detail: "No conflicting team leaves." },
              { label: "Required skill coverage", ok: true, detail: "Recommended Sana Iqbal matches 2 critical skill(s)." }
            ],
            recommended_replacement: { id: "e4", name: "Sana Iqbal", department: "Engineering", shift: "Flexible", skills: ["Frontend", "React"], hours: 35, workload: 0.66, avatar: "S", skill_overlap_count: 2, score: 88.0 }
          },
          recommended_replacement_id: "e4", replacement_name: "Sana Iqbal", coverage_status: "Staffing Gap — AI Replacement Recommended", created_at: new Date().toISOString()
        };
        FallbackData.leaveRequests.unshift(newReq);
        return newReq;
      }
      return FallbackData.leaveRequests;
    }
    if (endpoint.startsWith("/leaderboard")) {
      if (endpoint.includes("/badges")) {
        return [
          { id: "b_perfect_att", name: "Perfect Attendance", emoji: "🏆", criteria: "30 consecutive working days with no absence.", reward_points: 200, unlocked: true },
          { id: "b_early_bird", name: "Early Bird", emoji: "⏰", criteria: "30 consecutive on-time logins.", reward_points: 150, unlocked: true },
          { id: "b_star_perf", name: "Star Performer", emoji: "⭐", criteria: "Complete every assigned task on time for one month.", reward_points: 250, unlocked: true },
          { id: "b_team_player", name: "Team Player", emoji: "🤝", criteria: "Receive 10 peer appreciations.", reward_points: 150, unlocked: true },
          { id: "b_learning_champ", name: "Learning Champion", emoji: "🎓", criteria: "Complete all mandatory learning modules.", reward_points: 200, unlocked: true },
          { id: "b_innovation", name: "Innovation Badge", emoji: "💡", criteria: "Submit an approved company improvement idea.", reward_points: 300, unlocked: false },
          { id: "b_event_enthusiast", name: "Event Enthusiast", emoji: "🎉", criteria: "Participate in at least 5 company events in one year.", reward_points: 200, unlocked: false },
          { id: "b_consistency", name: "Consistency Champion", emoji: "🌟", criteria: "Maintain 95% attendance for 3 consecutive months.", reward_points: 400, unlocked: true }
        ];
      }
      return FallbackData.leaderboard;
    }
    if (endpoint.startsWith("/community/posts")) {
      if (options.method === "POST") {
        const body = JSON.parse(options.body);
        const p = { id: "post_" + Date.now(), author_id: body.author_id, author_name: "Iniya Kumar", author_avatar: "I", author_department: "Engineering", post_type: body.post_type, title: body.title || "", content: body.content, likes_count: 1, comments_count: 0, created_at: "Just now", poll_options: null, comments: [] };
        FallbackData.communityPosts.unshift(p);
        return p;
      }
      return FallbackData.communityPosts;
    }
    if (endpoint.startsWith("/wellness/dashboard")) {
      return {
        checked_in_today: false,
        today_checkin: null,
        mood_history: [
          { date: "Jul 03", mood: "😄", stress: 2, energy: 8 },
          { date: "Jul 04", mood: "🙂", stress: 3, energy: 8 },
          { date: "Jul 05", mood: "😊", stress: 2, energy: 9 },
          { date: "Jul 06", mood: "😐", stress: 5, energy: 6 },
          { date: "Jul 07", mood: "🙂", stress: 3, energy: 8 }
        ],
        total_wellness_points: 260,
        wellness_badges: ["💧 Hydration Hero", "🧘 5-Day Mindful Streak"],
        active_challenges: [
          { id: "ch_1", title: "💧 7-Day Hydration Challenge", description: "Drink at least 8 glasses of water during workday for 7 days.", reward_points: 50, badge_reward: "💧 Hydration Hero" },
          { id: "ch_2", title: "🧘 5-Minute Mindful Breathing", description: "Complete a 5-minute guided breathing session during mid-day break.", reward_points: 40, badge_reward: "🧘 Mindful Streak" }
        ]
      };
    }
    if (endpoint.startsWith("/analytics/overview")) {
      return {
        total_employees: 9, on_leave_today: 1, overall_attendance_rate: 96.4, ai_auto_replacements_arranged: 14,
        department_stats: [
          { department: "Customer Support", total_staff: 3, on_leave: 1, coverage_percent: 66.7 },
          { department: "Engineering", total_staff: 3, on_leave: 0, coverage_percent: 100.0 },
          { department: "Human Resources", total_staff: 1, on_leave: 0, coverage_percent: 100.0 },
          { department: "Operations", total_staff: 1, on_leave: 0, coverage_percent: 100.0 }
        ],
        points_distribution: [
          { category: "Productivity", points: 1360, count: 18 },
          { category: "Attendance", points: 850, count: 24 },
          { category: "Team Contribution", points: 500, count: 15 },
          { category: "Learning", points: 540, count: 12 }
        ],
        wellness_summary: { average_stress_level: 4.1, average_energy_level: 7.2, total_checkins: 45 }
      };
    }
    return { success: true };
  }
};
