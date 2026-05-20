
import json
import re

import httpx
import google.generativeai as genai
from app.database import db
from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)


async def handle_stream_webhook(body: dict) -> dict:
    event_type: str = body.get("type", "")
    print(f"[stream-webhook] ← Received event: {event_type}")

    if event_type not in ("call.transcription_ready", "call.recording_ready"):
        return {"ok": True}

    call_cid: str = body.get("call_cid", "")
    stream_call_id = call_cid.split(":")[-1] if ":" in call_cid else call_cid

    if not stream_call_id:
        return {"ok": True}

    booking = await db.booking.find_unique(
        where={"streamCallId": stream_call_id},
        include={
            "interviewer": {
                "select": {
                    "id": True,
                    "clerkUserId": True,
                    "name": True,
                    "categories": True,
                }
            },
            "interviewee": {
                "select": {"id": True, "clerkUserId": True, "name": True}
            },
            "feedback": {"select": {"id": True}},
        },
    )

    if not booking:
        print(f"[stream-webhook] No booking for streamCallId: {stream_call_id}")
        return {"ok": True}

    # ── Recording ready ───────────────────────────────────────────────────────
    if event_type == "call.recording_ready":
        recording_url = (body.get("call_recording") or {}).get("url")
        if recording_url:
            await db.booking.update(
                where={"id": booking.id},
                data={"recordingUrl": recording_url},
            )
            print(f"[stream-webhook] ✓ Recording URL saved for {booking.id}")
        return {"ok": True}

    # ── Transcription ready ───────────────────────────────────────────────────
    if event_type == "call.transcription_ready":
        if booking.feedback:
            print(f"[stream-webhook] Feedback already exists, skipping")
            return {"ok": True}

        transcript_url = (body.get("call_transcription") or {}).get("url")
        if not transcript_url:
            return {"ok": True}

        # 1. Download JSONL transcript
        async with httpx.AsyncClient() as client:
            resp = await client.get(transcript_url)
            transcript_text = resp.text

        # 2. Parse speech segments
        lines = []
        for line in transcript_text.strip().split("\n"):
            if not line:
                continue
            try:
                entry = json.loads(line)
                if entry.get("type") == "speech":
                    lines.append(entry)
            except json.JSONDecodeError:
                continue

        if not lines:
            print("[stream-webhook] No speech segments, skipping")
            return {"ok": True}

        speaker_map = {
            booking.interviewer.clerkUserId: booking.interviewer.name or "Interviewer",
            booking.interviewee.clerkUserId: booking.interviewee.name or "Interviewee",
        }

        transcript = "\n".join(
            f"{speaker_map.get(l['speaker_id'], l['speaker_id'])}: {l['text']}"
            for l in lines
        )

        # 3. Generate feedback via Gemini
        categories = ", ".join(booking.interviewer.categories or []) or "General"
        prompt = f"""You are an expert technical interviewer evaluating a mock interview.

Interview categories: {categories}
Interviewer: {booking.interviewer.name}
Candidate: {booking.interviewee.name}

TRANSCRIPT:
{transcript}

Analyze the candidate's performance. Respond ONLY with a valid JSON object, no markdown:
{{
  "summary": "2-3 sentence overall summary",
  "technical": "Technical knowledge assessment",
  "communication": "Communication style assessment",
  "problemSolving": "Problem-solving approach assessment",
  "recommendation": "HIRE / CONSIDER / NO_HIRE with one-sentence reason",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "overallRating": "POOR or AVERAGE or GOOD or EXCELLENT"
}}"""

        model = genai.GenerativeModel("gemini-2.5-flash-lite")
        result = model.generate_content(prompt)
        raw = re.sub(r"^```json|^```|```$", "", result.text.strip(), flags=re.MULTILINE).strip()
        feedback_data = json.loads(raw)

        # 4. Write to DB (upsert = idempotent on retries)
        await db.feedback.upsert(
            where={"bookingId": booking.id},
            data={
                "create": {
                    "bookingId": booking.id,
                    "summary": feedback_data["summary"],
                    "technical": feedback_data["technical"],
                    "communication": feedback_data["communication"],
                    "problemSolving": feedback_data["problemSolving"],
                    "recommendation": feedback_data["recommendation"],
                    "strengths": feedback_data["strengths"],
                    "improvements": feedback_data["improvements"],
                    "overallRating": feedback_data["overallRating"],
                },
                "update": {},
            },
        )

        await db.booking.update(
            where={"id": booking.id},
            data={"status": "COMPLETED"},
        )

        # Credit the interviewer (idempotent)
        earn_exists = await db.credittransaction.find_first(
            where={"bookingId": booking.id, "type": "BOOKING_EARNING"}
        )
        if not earn_exists:
            await db.credittransaction.create(
                data={
                    "userId": booking.interviewer.id,
                    "amount": booking.creditsCharged,
                    "type": "BOOKING_EARNING",
                    "bookingId": booking.id,
                }
            )
            print(f"[stream-webhook] ✓ +{booking.creditsCharged} credits to interviewer")

        print(f"[stream-webhook] ✓ All done for booking {booking.id}")

    return {"ok": True}
