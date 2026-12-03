from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Query, Response, status
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from .supabase_client import SUPABASE_CONFIGURED, supabase

ROOT = Path(__file__).resolve().parents[2]
FRONTEND_ROOT = ROOT / "frontend"
BUILD_ROOT = FRONTEND_ROOT / "dist"
STATIC_ROOT = BUILD_ROOT / "assets" if (BUILD_ROOT / "assets").is_dir() else FRONTEND_ROOT
DEFAULT_STUDENT_EMAIL = os.getenv("DEFAULT_STUDENT_EMAIL", "student1@campus.edu")

app = FastAPI(title="CampusConnect", version="1.0.0")
if STATIC_ROOT.is_dir():
    app.mount("/assets", StaticFiles(directory=STATIC_ROOT), name="assets")

DEMO_EVENTS: list[dict[str, Any]] = [
    {
        "id": "ai-build-night",
        "title": "AI Build Night",
        "category": "AI",
        "description": "Bring an idea, meet your future teammates, and build a small AI project in one evening. Mentors and starter kits are ready for every skill level.",
        "event_date": "2026-12-12T17:30:00+05:30",
        "location": "Innovation Lab · Block C",
        "capacity": 50,
        "registered_count": 34,
        "status": "open",
        "cover_key": "ai",
        "organizer": "AI & Data Science Club",
    },
    {
        "id": "robotics-sprint",
        "title": "Robotics Sprint",
        "category": "Robotics",
        "description": "Design, wire, and test a tiny rover with the campus robotics crew. No experience needed; bring your curiosity and we will bring the parts.",
        "event_date": "2026-12-17T16:00:00+05:30",
        "location": "Robotics Studio · Engineering Wing",
        "capacity": 30,
        "registered_count": 22,
        "status": "open",
        "cover_key": "robotics",
        "organizer": "Robotics Society",
    },
    {
        "id": "open-source-jam",
        "title": "Open Source Jam",
        "category": "Open Source",
        "description": "Pick a beginner-friendly issue, pair with a maintainer, and make your first contribution. We will help with Git, good first issues, and pull requests.",
        "event_date": "2027-01-09T11:00:00+05:30",
        "location": "Library Collaboration Hub",
        "capacity": 100,
        "registered_count": 61,
        "status": "open",
        "cover_key": "opensource",
        "organizer": "Campus Developer Community",
    },
    {
        "id": "design-for-good",
        "title": "Design for Good",
        "category": "Design",
        "description": "A hands-on product design workshop exploring how thoughtful interfaces can make campus life more accessible and welcoming.",
        "event_date": "2027-01-14T15:00:00+05:30",
        "location": "Design Lab · Arts Building",
        "capacity": 40,
        "registered_count": 19,
        "status": "open",
        "cover_key": "design",
        "organizer": "Design & Innovation Club",
    },
]

DEMO_REGISTRATIONS: dict[str, set[str]] = {}
PREVIEW_DETAILS = {event["title"].casefold(): event for event in DEMO_EVENTS}


def current_email(header_email: str | None) -> str:
    email = (header_email or DEFAULT_STUDENT_EMAIL).strip().lower()
    if "@" not in email or len(email) > 254:
        raise HTTPException(status_code=422, detail="Enter a valid campus email address.")
    return email


def _response_data(response: Any) -> Any:
    return getattr(response, "data", response)


def _find_user(email: str) -> dict[str, Any]:
    if not SUPABASE_CONFIGURED or supabase is None:
        return {"id": email, "email": email, "role": "student"}
    try:
        result = supabase.table("users").select("id,email,role").eq("email", email).limit(1).execute()
        rows = _response_data(result) or []
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Could not reach the campus database.") from exc
    if not rows:
        raise HTTPException(status_code=404, detail="This email is not in the campus directory yet.")
    user = rows[0]
    if user.get("role") != "student":
        raise HTTPException(status_code=403, detail="Registrations are available to student accounts.")
    return user


def _event_from_row(row: dict[str, Any]) -> dict[str, Any]:
    fallback = PREVIEW_DETAILS.get(str(row.get("title", "")).casefold(), {})
    event = {**fallback, **row}
    capacity = int(event.get("capacity") or 0)
    if "registered_count" not in row:
        try:
            count_result = (
                supabase.table("registrations")
                .select("id", count="exact")
                .eq("event_id", row["id"])
                .execute()
            )
            event["registered_count"] = int(getattr(count_result, "count", 0) or 0)
        except Exception as exc:
            raise HTTPException(status_code=503, detail="Could not load event availability.") from exc
    event["capacity"] = capacity
    event["remaining"] = max(0, capacity - int(event.get("registered_count", 0)))
    event["status"] = str(event.get("status") or "open")
    event["source"] = "supabase"
    return event


def _all_events() -> list[dict[str, Any]]:
    if not SUPABASE_CONFIGURED or supabase is None:
        events = []
        for item in DEMO_EVENTS:
            event = dict(item)
            extra_signups = sum(1 for ids in DEMO_REGISTRATIONS.values() if event["id"] in ids)
            event["registered_count"] += extra_signups
            event["remaining"] = max(0, event["capacity"] - event["registered_count"])
            event["source"] = "preview"
            events.append(event)
        return events
    try:
        result = supabase.table("events").select("*").execute()
        rows = _response_data(result) or []
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Could not load campus events from Supabase.") from exc
    events = [_event_from_row(row) for row in rows]
    return sorted(events, key=lambda event: str(event.get("event_date") or "9999-12-31"))


@app.get("/", include_in_schema=False)
def index() -> FileResponse | HTMLResponse:
    built_index = BUILD_ROOT / "index.html"
    if built_index.is_file():
        return FileResponse(built_index)
    return HTMLResponse(
        "<!doctype html><html lang='en'><meta charset='utf-8'>"
        "<meta name='viewport' content='width=device-width, initial-scale=1'>"
        "<title>CampusConnect frontend</title><body style='font:16px system-ui;max-width:40rem;margin:12vh auto;padding:0 1.25rem;color:#111827'>"
        "<h1>CampusConnect React frontend</h1>"
        "<p>Start the Vite development server from <code>frontend</code> to open the app:</p>"
        "<pre>npm install\nnpm run dev</pre>"
        "<p>Then open <a href='http://127.0.0.1:5173'>http://127.0.0.1:5173</a>. "
        "For FastAPI hosting, run <code>npm run build</code> first.</p></body></html>",
        status_code=503,
    )


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "data_source": "supabase" if SUPABASE_CONFIGURED else "preview"}


@app.get("/api/me")
def me(x_student_email: str | None = Header(default=None)) -> dict[str, Any]:
    email = current_email(x_student_email)
    user = _find_user(email)
    return {"email": user["email"], "role": user.get("role", "student")}


@app.get("/api/events")
def list_events(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None, max_length=120),
) -> dict[str, Any]:
    events = _all_events()
    if category and category.casefold() != "all":
        events = [event for event in events if str(event.get("category", "")).casefold() == category.casefold()]
    if search:
        needle = search.casefold().strip()
        events = [
            event for event in events
            if needle in " ".join(str(event.get(key, "")) for key in ("title", "description", "category", "location", "organizer")).casefold()
        ]
    return {"items": events, "data_source": "supabase" if SUPABASE_CONFIGURED else "preview"}


@app.get("/api/events/{event_id}")
def get_event(event_id: str) -> dict[str, Any]:
    event = next((item for item in _all_events() if str(item["id"]) == event_id), None)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    return event


@app.get("/api/registrations")
def my_registrations(x_student_email: str | None = Header(default=None)) -> dict[str, Any]:
    email = current_email(x_student_email)
    user = _find_user(email)
    events = _all_events()
    if not SUPABASE_CONFIGURED or supabase is None:
        ids = DEMO_REGISTRATIONS.get(email, set())
        return {"items": [{"event": event} for event in events if event["id"] in ids]}
    try:
        result = supabase.table("registrations").select("id,event_id,created_at").eq("user_id", user["id"]).execute()
        rows = _response_data(result) or []
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Could not load your registrations.") from exc
    by_id = {str(event["id"]): event for event in events}
    items = [
        {"id": row.get("id"), "created_at": row.get("created_at"), "event": by_id[str(row["event_id"])]}
        for row in rows if str(row.get("event_id")) in by_id
    ]
    return {"items": items}


@app.post("/api/events/{event_id}/registrations", status_code=status.HTTP_201_CREATED)
def register(
    event_id: str,
    x_student_email: str | None = Header(default=None),
) -> dict[str, Any]:
    email = current_email(x_student_email)
    user = _find_user(email)
    event = next((item for item in _all_events() if str(item["id"]) == event_id), None)
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found.")
    if event.get("status") != "open":
        raise HTTPException(status_code=409, detail="Registration for this event is closed.")
    if event.get("remaining", 0) <= 0:
        raise HTTPException(status_code=409, detail="This event is full.")
    if not SUPABASE_CONFIGURED or supabase is None:
        registrations = DEMO_REGISTRATIONS.setdefault(email, set())
        if event_id in registrations:
            raise HTTPException(status_code=409, detail="You are already registered for this event.")
        registrations.add(event_id)
        return {"event": event, "message": "You’re on the list."}
    try:
        supabase.table("registrations").insert({"user_id": user["id"], "event_id": event["id"]}).execute()
    except Exception as exc:
        message = str(exc).casefold()
        if "duplicate" in message or "unique" in message or "23505" in message:
            raise HTTPException(status_code=409, detail="You are already registered for this event.") from exc
        raise HTTPException(status_code=503, detail="Could not save your registration.") from exc
    return {"event": event, "message": "You’re on the list."}


@app.delete("/api/events/{event_id}/registrations", status_code=status.HTTP_204_NO_CONTENT)
def cancel_registration(
    event_id: str,
    x_student_email: str | None = Header(default=None),
) -> Response:
    email = current_email(x_student_email)
    user = _find_user(email)
    if not SUPABASE_CONFIGURED or supabase is None:
        DEMO_REGISTRATIONS.setdefault(email, set()).discard(event_id)
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    try:
        supabase.table("registrations").delete().eq("user_id", user["id"]).eq("event_id", event_id).execute()
    except Exception as exc:
        raise HTTPException(status_code=503, detail="Could not cancel your registration.") from exc
    return Response(status_code=status.HTTP_204_NO_CONTENT)

