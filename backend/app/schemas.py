from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import date, datetime

# --- Employee / User Schemas ---
class EmployeeBase(BaseModel):
    name: str
    email: str
    department: str
    branch: Optional[str] = "Main Campus"
    role: Optional[str] = "Employee"
    avatar: Optional[str] = "U"
    shift_type: Optional[str] = "Morning"
    weekly_hours: Optional[float] = 40.0
    current_workload: Optional[float] = 0.70

class EmployeeCreate(EmployeeBase):
    id: Optional[str] = None
    skills: Optional[List[str]] = []
    leave_balances: Optional[Dict[str, float]] = None

class EmployeeResponse(EmployeeBase):
    id: str
    skills: List[str] = []
    leave_balances: Dict[str, float] = {}

# --- AI Leave Handling Schemas ---
class LeaveApplyRequest(BaseModel):
    employee_id: str
    leave_type: str # Casual, Sick, Earned, Maternity
    start_date: str # YYYY-MM-DD
    end_date: str   # YYYY-MM-DD
    reason: str
    supporting_document: Optional[str] = None

class AIVerificationItem(BaseModel):
    label: str
    ok: bool
    detail: str

class CandidateScoreResponse(BaseModel):
    id: str
    name: str
    department: str
    shift: str
    skills: List[str]
    hours: float
    workload: float
    avatar: str
    skill_overlap_count: int
    score: float

class AIVerificationResult(BaseModel):
    balance_ok: bool
    available_balance: float
    days_requested: float
    staffing_gap_detected: bool
    coverage_status: str
    checked_items: List[AIVerificationItem]
    recommended_replacement: Optional[CandidateScoreResponse] = None
    all_candidates: List[CandidateScoreResponse] = []

class LeaveDecisionRequest(BaseModel):
    manager_id: str
    decision: str # Approved or Rejected
    assigned_replacement_id: Optional[str] = None

class LeaveResponse(BaseModel):
    id: str
    employee_id: str
    employee_name: Optional[str] = None
    leave_type: str
    start_date: str
    end_date: str
    reason: str
    status: str
    ai_verification_summary: Optional[AIVerificationResult] = None
    recommended_replacement_id: Optional[str] = None
    assigned_replacement_id: Optional[str] = None
    replacement_name: Optional[str] = None
    coverage_status: Optional[str] = None
    created_at: str

# --- Gamification / Leaderboard Schemas ---
class RewardPointAward(BaseModel):
    employee_id: str
    point_category: str # Attendance, Productivity, Learning, Team Contribution, Company Event
    action_type: str    # e.g., on_time_login, task_completed, help_colleague
    custom_points: Optional[int] = None
    reason: Optional[str] = None

class LeaderboardEntry(BaseModel):
    rank: int
    employee_id: str
    name: str
    department: str
    branch: str
    avatar: str
    total_points: int
    badges: List[str]
    weekly_rank_change: int

class LeaderboardFilter(BaseModel):
    period: Optional[str] = "Monthly" # Weekly, Monthly, Quarterly, Yearly
    department: Optional[str] = "All"
    branch: Optional[str] = "All"

# --- Community Hub Schemas ---
class PollOptionCreate(BaseModel):
    text: str

class CommunityPostCreate(BaseModel):
    author_id: str
    post_type: str # announcement, recognition, idea, discussion, event, poll, birthday
    title: Optional[str] = None
    content: str
    poll_options: Optional[List[str]] = None

class PollOptionResponse(BaseModel):
    id: str
    text: str
    votes_count: int
    user_voted: bool = False

class CommentCreate(BaseModel):
    author_id: str
    comment_text: str

class CommentResponse(BaseModel):
    id: str
    author_id: str
    author_name: str
    author_avatar: str
    comment_text: str
    created_at: str

class CommunityPostResponse(BaseModel):
    id: str
    author_id: str
    author_name: str
    author_avatar: str
    author_department: str
    post_type: str
    title: Optional[str] = None
    content: str
    likes_count: int
    comments_count: int
    created_at: str
    poll_options: Optional[List[PollOptionResponse]] = None
    comments: Optional[List[CommentResponse]] = []
    liked_by_user: bool = False

# --- Wellness Schemas ---
class WellnessCheckinRequest(BaseModel):
    employee_id: str
    feeling_mood: str # 😄, 🙂, 😐, 😔, 😣
    stress_level: int # 1-10
    energy_level: int # 1-10
    sleep_quality: str # Yes, Somewhat, No

class WellnessCheckinResponse(BaseModel):
    id: str
    employee_id: str
    checkin_date: str
    feeling_mood: str
    stress_level: int
    energy_level: int
    sleep_quality: str
    ai_suggestion: str
    points_awarded: int

class WellnessDashboardResponse(BaseModel):
    checked_in_today: bool
    today_checkin: Optional[WellnessCheckinResponse] = None
    mood_history: List[Dict[str, Any]] = []
    total_wellness_points: int
    wellness_badges: List[str] = []
    active_challenges: List[Dict[str, Any]] = []
