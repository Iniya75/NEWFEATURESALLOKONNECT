from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from app.database import init_db
from app.routes import employees, leave, leaderboard, community, wellness, analytics

app = FastAPI(
    title="AlloKonnect Advanced Employee Management System API",
    description="Backend API for AI Leave Handling, Gamified Leaderboard & Rewards, Community Hub, and Wellness.",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(employees.router)
app.include_router(leave.router)
app.include_router(leaderboard.router)
app.include_router(community.router)
app.include_router(wellness.router)
app.include_router(analytics.router)

@app.on_event("startup")
def on_startup():
    print("Starting up AlloKonnect API Server... Initializing database schema.")
    init_db()

@app.get("/")
def health_check():
    return {
        "status": "active",
        "system": "AlloKonnect Employee Management System",
        "version": "2.0.0",
        "modules": [
            "AI-Based Leave Handling & Smart Replacement",
            "Gamified Leaderboard & Achievement Badges",
            "Employee Community Hub & Engagement",
            "Workplace Health & Wellness Check-Ins"
        ]
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
