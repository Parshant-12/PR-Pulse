import os
import re
import time
import json
import hashlib
from typing import List, Literal
import httpx
from unidiff import PatchSet
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai
from google.genai import types

from database import SessionLocal, AuditHistory, get_cached_review, set_cached_review

load_dotenv()

app = FastAPI(title="PR-Pulse API", version="1.0.0")

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,https://pr-pulse-two.vercel.app",
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PRRequest(BaseModel):
    pr_url: str = Field(..., examples=["https://github.com/octocat/Hello-World/pull/1"])
    force_refresh: bool = False

class CodeIssue(BaseModel):
    file_path: str
    line_number: int
    severity: Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"]
    category: Literal["Security", "Logic", "Performance", "Maintainability"]
    source: Literal["Static Scanner", "Gemini Semantic AI"]
    issue_title: str
    explanation: str
    bad_code: str
    suggested_fix: str

class LLMReviewOutput(BaseModel):
    summary: str
    health_score: int = Field(..., ge=0, le=100)
    issues: List[CodeIssue]

STATIC_RULES = [
    (r"(?i)(api_key|secret|password|token|passwd)\s*=\s*['\"][A-Za-z0-9_\-]{6,}['\"]", "CRITICAL", "Security", "Hardcoded Secret / API Key Detected", "Load credentials from environment variables using os.getenv() or process.env."),
    (r"\beval\s*\(|\bexec\s*\(", "HIGH", "Security", "Arbitrary Code Execution Risk (eval/exec)", "Avoid eval/exec on untrusted input; use safe parsers like json.loads()."),
    (r"(?i)(SELECT|UPDATE|DELETE)\s+.*\s+WHERE\s+.*(\+|f['\"]|\%s)", "CRITICAL", "Security", "Potential SQL Injection via String Formatting", "Use parameterized SQL queries or ORM bound parameters."),
    (r"console\.log\(|print\(", "LOW", "Maintainability", "Debug Print Statement Left in Code", "Remove debug output or replace with a structured logger."),
]

def parse_diff_and_run_static_checks(raw_diff: str):
    patch = PatchSet(raw_diff)
    static_issues: List[CodeIssue] = []
    compact_diff_chunks = []
    total_adds, total_dels = 0, 0

    for patched_file in patch:
        if patched_file.is_binary_file or patched_file.path.endswith((".lock", "package-lock.json", ".png", ".svg", ".min.js")):
            continue
        total_adds += patched_file.added
        total_dels += patched_file.removed
        file_lines = [f"### File: {patched_file.path}"]

        for hunk in patched_file:
            for line in hunk:
                if line.is_added:
                    content = line.value.strip()
                    line_no = line.target_line_no or 1
                    file_lines.append(f"+ [Line {line_no}] {content}")

                    for pattern, sev, cat, title, fix_hint in STATIC_RULES:
                        if re.search(pattern, content):
                            static_issues.append(CodeIssue(
                                file_path=patched_file.path,
                                line_number=line_no,
                                severity=sev,
                                category=cat,
                                source="Static Scanner",
                                issue_title=title,
                                explanation=f"Deterministic static rule triggered on line {line_no}.",
                                bad_code=content[:200],
                                suggested_fix=fix_hint
                            ))
                elif line.is_removed:
                    file_lines.append(f"- {line.value.strip()}")

        compact_diff_chunks.append("\n".join(file_lines[:110]))

    return "\n\n".join(compact_diff_chunks[:15]), static_issues, len(patch), total_adds, total_dels

@app.post("/api/review")
async def analyze_pull_request(req: PRRequest):
    start_time = time.perf_counter()

    match = re.match(r"https://github\.com/([^/]+)/([^/]+)/pull/(\d+)", req.pr_url.strip())
    if not match:
        raise HTTPException(status_code=400, detail="Enter a valid GitHub PR URL (e.g., https://github.com/owner/repo/pull/123)")

    owner, repo, pr_num = match.groups()
    diff_url = f"https://github.com/{owner}/{repo}/pull/{pr_num}.diff"

    headers = {"Accept": "application/vnd.github.v3.diff"}
    if os.getenv("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {os.getenv('GITHUB_TOKEN')}"

    async with httpx.AsyncClient(follow_redirects=True, timeout=20.0) as http_client:
        resp = await http_client.get(diff_url, headers=headers)
        if resp.status_code != 200 or not resp.text.strip():
            raise HTTPException(status_code=404, detail="Could not fetch PR diff from GitHub. Verify the repo is public and the PR number exists.")
        raw_diff = resp.text

    commit_hash = hashlib.sha256(raw_diff.encode("utf-8")).hexdigest()[:12]
    cache_key = f"pr_pulse:{owner}/{repo}/{pr_num}:{commit_hash}"

    # 1. Check SHA Cache
    if not req.force_refresh:
        cached = get_cached_review(cache_key)
        if cached:
            cached["cached"] = True
            cached["execution_time_ms"] = round((time.perf_counter() - start_time) * 1000, 2)
            return cached

    # 2. Run Static Rules + Diff Parsing
    compact_diff, static_issues, files_count, adds, dels = parse_diff_and_run_static_checks(raw_diff)

    # 3. Call Gemini 2.5 Flash
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or "PASTE_" in api_key:
        raise HTTPException(status_code=500, detail="Set your valid GEMINI_API_KEY in backend/.env")

    client = genai.Client(api_key=api_key)
    prompt = f"""
    You are an expert Staff Security & Software Engineer reviewing a GitHub Pull Request diff.
    Identify concrete bugs, security vulnerabilities, edge-case crashes, race conditions, or performance bottlenecks.
    For every issue you return, set source='Gemini Semantic AI', provide the exact bad_code line(s) from the diff, and write clean, copy-pasteable suggested_fix code.

    Unified Diff with Line Numbers:
    {compact_diff[:24000]}
    """

    ai_resp = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=LLMReviewOutput,
            temperature=0.1,
        ),
    )

    parsed_ai = LLMReviewOutput.model_validate_json(ai_resp.text)
    all_issues = [i.model_dump() for i in static_issues] + [i.model_dump() for i in parsed_ai.issues]

    final_score = max(0, min(100, parsed_ai.health_score - (len(static_issues) * 10)))
    elapsed_ms = round((time.perf_counter() - start_time) * 1000, 2)

    result = {
        "pr_url": req.pr_url.strip(),
        "repo_name": f"{owner}/{repo}",
        "pr_number": pr_num,
        "commit_hash": commit_hash,
        "cached": False,
        "execution_time_ms": elapsed_ms,
        "files_analyzed": files_count,
        "additions": adds,
        "deletions": dels,
        "health_score": final_score,
        "summary": parsed_ai.summary,
        "issues": all_issues,
    }

    set_cached_review(cache_key, result)

    # 4. Persist to Database
    db = SessionLocal()
    try:
        record = AuditHistory(
            pr_url=result["pr_url"],
            repo_name=result["repo_name"],
            pr_number=result["pr_number"],
            commit_hash=commit_hash,
            health_score=final_score,
            issues_count=len(all_issues),
            execution_time_ms=elapsed_ms,
            report_json=json.dumps(result),
        )
        db.add(record)
        db.commit()
    finally:
        db.close()

    return result

@app.get("/api/history")
def get_audit_history():
    db = SessionLocal()
    try:
        rows = db.query(AuditHistory).order_by(AuditHistory.id.desc()).limit(10).all()
        return [
            {
                "id": r.id,
                "pr_url": r.pr_url,
                "repo_name": r.repo_name,
                "pr_number": r.pr_number,
                "commit_hash": r.commit_hash,
                "health_score": r.health_score,
                "issues_count": r.issues_count,
                "execution_time_ms": r.execution_time_ms,
            }
            for r in rows
        ]
    finally:
        db.close()