-- ============================================================================
-- AlloKonnect Employee Management System — Database Schema
-- Supports AI Leave Handling, Leaderboard & Rewards, Community Hub, & Wellness
-- ============================================================================

CREATE TABLE IF NOT EXISTS employees (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    department VARCHAR(80) NOT NULL,
    branch VARCHAR(80) DEFAULT 'Main Campus',
    role VARCHAR(30) DEFAULT 'Employee', -- Admin, HR, Manager, Employee
    avatar VARCHAR(10) DEFAULT 'U',
    shift_type VARCHAR(30) DEFAULT 'Morning', -- Morning, Evening, Night, Flexible
    weekly_hours FLOAT DEFAULT 40.0,
    current_workload FLOAT DEFAULT 0.70, -- 0.0 to 1.0 (70%)
    hire_date DATE,
    birth_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employee_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id VARCHAR(36) NOT NULL,
    skill_name VARCHAR(80) NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leave_balances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id VARCHAR(36) NOT NULL,
    leave_type VARCHAR(50) NOT NULL, -- Casual, Sick, Earned, Maternity
    available_days FLOAT NOT NULL DEFAULT 10.0,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leave_requests (
    id VARCHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    leave_type VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    supporting_document VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Pending AI Review', -- Pending AI Review, Pending Manager Approval, Approved, Rejected
    ai_verification_summary TEXT,
    recommended_replacement_id VARCHAR(36),
    assigned_replacement_id VARCHAR(36),
    replacement_confirmed BOOLEAN DEFAULT FALSE,
    manager_approved_by VARCHAR(36),
    coverage_status VARCHAR(60) DEFAULT 'Staffing Checked',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (recommended_replacement_id) REFERENCES employees(id),
    FOREIGN KEY (assigned_replacement_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS shift_schedules (
    id VARCHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    shift_date DATE NOT NULL,
    shift_type VARCHAR(30) NOT NULL,
    status VARCHAR(30) DEFAULT 'Scheduled', -- Scheduled, On Leave, Replaced
    original_employee_id VARCHAR(36),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS reward_points (
    id VARCHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    point_category VARCHAR(50) NOT NULL, -- Attendance, Productivity, Learning, Team Contribution, Company Event
    points INTEGER NOT NULL,
    reason TEXT NOT NULL,
    awarded_by VARCHAR(36) DEFAULT 'AI_SYSTEM',
    awarded_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS badges (
    id VARCHAR(36) PRIMARY KEY,
    badge_name VARCHAR(100) NOT NULL,
    badge_emoji VARCHAR(20) NOT NULL,
    criteria_description TEXT NOT NULL,
    reward_points INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS employee_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id VARCHAR(36) NOT NULL,
    badge_id VARCHAR(36) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (badge_id) REFERENCES badges(id)
);

CREATE TABLE IF NOT EXISTS community_posts (
    id VARCHAR(36) PRIMARY KEY,
    author_id VARCHAR(36) NOT NULL,
    post_type VARCHAR(50) NOT NULL, -- announcement, recognition, idea, discussion, event, poll, birthday, anniversary
    title VARCHAR(200),
    content TEXT NOT NULL,
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS poll_options (
    id VARCHAR(36) PRIMARY KEY,
    post_id VARCHAR(36) NOT NULL,
    option_text VARCHAR(200) NOT NULL,
    votes_count INTEGER DEFAULT 0,
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS poll_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    option_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    FOREIGN KEY (option_id) REFERENCES poll_options(id)
);

CREATE TABLE IF NOT EXISTS post_comments (
    id VARCHAR(36) PRIMARY KEY,
    post_id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS wellness_checkins (
    id VARCHAR(36) PRIMARY KEY,
    employee_id VARCHAR(36) NOT NULL,
    checkin_date DATE NOT NULL,
    feeling_mood VARCHAR(20) NOT NULL, -- 😄, 🙂, 😐, 😔, 😣
    stress_level INTEGER NOT NULL, -- 1 to 10
    energy_level INTEGER NOT NULL, -- 1 to 10
    sleep_quality VARCHAR(30) NOT NULL, -- Yes, Somewhat, No
    ai_suggestion TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS wellness_challenges (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    reward_points INTEGER NOT NULL,
    badge_reward VARCHAR(100),
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    recipient_id VARCHAR(36) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL, -- leave_approved, replacement_assigned, coverage_alert, badge_unlocked, community_like
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recipient_id) REFERENCES employees(id)
);
