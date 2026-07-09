import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any, Optional
from app.database import get_db_connection
from app.schemas import CommunityPostCreate, CommunityPostResponse, CommentCreate, PollOptionResponse
from app.services.gamification import GamificationService

router = APIRouter(prefix="/api/community", tags=["community"])

@router.get("/posts", response_model=List[CommunityPostResponse])
def get_posts(post_type: Optional[str] = None, current_user_id: Optional[str] = None):
    conn = get_db_connection()
    try:
        query = """
            SELECT cp.*, e.name as author_name, e.avatar as author_avatar, e.department as author_dept
            FROM community_posts cp
            JOIN employees e ON cp.author_id = e.id
            WHERE 1=1
        """
        params = []
        if post_type and post_type != "all":
            query += " AND cp.post_type = ?"
            params.append(post_type)
        query += " ORDER BY cp.created_at DESC"

        cur = conn.execute(query, params)
        rows = cur.fetchall()

        results = []
        for r in rows:
            post_id = r["id"]
            # Get poll options if poll
            poll_opts = None
            if r["post_type"] == "poll":
                pcur = conn.execute("SELECT * FROM poll_options WHERE post_id = ?", (post_id,))
                p_rows = pcur.fetchall()
                poll_opts = []
                for pr in p_rows:
                    # check if current user voted
                    vcur = conn.execute("SELECT 1 FROM poll_votes WHERE option_id = ? AND user_id = ?", (pr["id"], current_user_id or ""))
                    voted = vcur.fetchone() is not None
                    poll_opts.append(PollOptionResponse(
                        id=pr["id"],
                        text=pr["option_text"],
                        votes_count=pr["votes_count"],
                        user_voted=voted
                    ))

            # Get comments
            ccur = conn.execute(
                """
                SELECT c.*, e.name as author_name, e.avatar as author_avatar
                FROM post_comments c
                JOIN employees e ON c.author_id = e.id
                WHERE c.post_id = ? ORDER BY c.created_at ASC
                """,
                (post_id,)
            )
            comments = [
                {
                    "id": cr["id"],
                    "author_id": cr["author_id"],
                    "author_name": cr["author_name"],
                    "author_avatar": cr["author_avatar"] or "U",
                    "comment_text": cr["comment_text"],
                    "created_at": cr["created_at"]
                }
                for cr in ccur.fetchall()
            ]

            results.append(CommunityPostResponse(
                id=post_id,
                author_id=r["author_id"],
                author_name=r["author_name"],
                author_avatar=r["author_avatar"] or "U",
                author_department=r["author_dept"],
                post_type=r["post_type"],
                title=r["title"],
                content=r["content"],
                likes_count=r["likes_count"],
                comments_count=r["comments_count"],
                created_at=r["created_at"],
                poll_options=poll_opts,
                comments=comments,
                liked_by_user=False
            ))
        return results
    finally:
        conn.close()

@router.post("/posts", response_model=CommunityPostResponse)
def create_post(request: CommunityPostCreate):
    conn = get_db_connection()
    try:
        post_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO community_posts (id, author_id, post_type, title, content)
            VALUES (?, ?, ?, ?, ?)
            """,
            (post_id, request.author_id, request.post_type, request.title, request.content)
        )

        # If poll, insert options
        if request.post_type == "poll" and request.poll_options:
            for opt_text in request.poll_options:
                opt_id = str(uuid.uuid4())
                conn.execute(
                    """
                    INSERT INTO poll_options (id, post_id, option_text, votes_count)
                    VALUES (?, ?, ?, 0)
                    """,
                    (opt_id, post_id, opt_text)
                )

        # If recognition post, award points automatically to author and/or recognized peer if mentioned!
        if request.post_type == "recognition":
            GamificationService.award_points(request.author_id, "peer_appreciation", reason_override="Sent Peer Appreciation (+10)")

        # If idea/suggestion submitted
        if request.post_type == "idea":
            GamificationService.award_points(request.author_id, "approved_innovation", custom_points=15, reason_override="Idea / Suggestion Submitted (+15)")

        conn.commit()
        return get_posts(post_type=None, current_user_id=request.author_id)[0]
    finally:
        conn.close()

@router.post("/posts/{post_id}/like")
def like_post(post_id: str, user_id: str):
    conn = get_db_connection()
    try:
        conn.execute("UPDATE community_posts SET likes_count = likes_count + 1 WHERE id = ?", (post_id,))
        conn.commit()
        return {"success": True}
    finally:
        conn.close()

@router.post("/posts/{post_id}/comments")
def add_comment(post_id: str, comment: CommentCreate):
    conn = get_db_connection()
    try:
        comm_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO post_comments (id, post_id, author_id, comment_text)
            VALUES (?, ?, ?, ?)
            """,
            (comm_id, post_id, comment.author_id, comment.comment_text)
        )
        conn.execute("UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = ?", (post_id,))
        conn.commit()
        return {"success": True, "comment_id": comm_id}
    finally:
        conn.close()

@router.post("/poll/{option_id}/vote")
def vote_poll(option_id: str, user_id: str):
    conn = get_db_connection()
    try:
        # Check if already voted
        cur = conn.execute("SELECT 1 FROM poll_votes WHERE option_id = ? AND user_id = ?", (option_id, user_id))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="You have already voted on this option")

        conn.execute("INSERT INTO poll_votes (option_id, user_id) VALUES (?, ?)", (option_id, user_id))
        conn.execute("UPDATE poll_options SET votes_count = votes_count + 1 WHERE id = ?", (option_id,))
        conn.commit()
        return {"success": True}
    finally:
        conn.close()

@router.post("/register-event")
def register_for_event(employee_id: str, event_type: str, event_name: str):
    # Event points mapping
    event_action_map = {
        "Workshop": "event_workshop",
        "Seminar": "event_seminar",
        "Hackathon": "event_hackathon",
        "Sports Day": "event_sports_day",
        "Cultural Event": "event_cultural",
        "Blood Donation": "event_blood_donation",
        "CSR Activity": "event_csr",
        "Annual Day": "event_annual_day"
    }
    action = event_action_map.get(event_type, "event_workshop")
    return GamificationService.award_points(
        employee_id=employee_id,
        action_type=action,
        reason_override=f"Registered & Participated in {event_name} ({event_type})"
    )
