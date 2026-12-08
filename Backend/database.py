import os
import json
from datetime import datetime, timezone
from sqlalchemy import create_engine, Column, Integer, String, Float, Text, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv
import redis

load_dotenv()

# 1. Database Setup (Works with both local SQLite tonight and Cloud PostgreSQL)
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./pr_pulse.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class AuditHistory(Base):
    __tablename__ = "audit_history"
    id = Column(Integer, primary_key=True, index=True)
    pr_url = Column(String, index=True)
    repo_name = Column(String)
    pr_number = Column(String)
    commit_hash = Column(String, index=True)
    health_score = Column(Integer)
    issues_count = Column(Integer)
    execution_time_ms = Column(Float)
    report_json = Column(Text)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

Base.metadata.create_all(bind=engine)

# 2. Redis + In-Memory Fallback Cache
REDIS_URL = os.getenv("REDIS_URL", "").strip()
redis_client = None
if REDIS_URL:
    try:
        redis_client = redis.from_url(REDIS_URL, decode_responses=True)
        redis_client.ping()
    except Exception:
        redis_client = None

MEMORY_CACHE = {}

def get_cached_review(cache_key: str):
    if redis_client:
        data = redis_client.get(cache_key)
        if data:
            return json.loads(data)
    if cache_key in MEMORY_CACHE:
        return MEMORY_CACHE[cache_key].copy()
    return None

def set_cached_review(cache_key: str, payload: dict):
    MEMORY_CACHE[cache_key] = payload.copy()
    if redis_client:
        try:
            redis_client.setex(cache_key, 86400, json.dumps(payload))
        except Exception:
            pass