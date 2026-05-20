
from datetime import datetime

import resend
from app.database import db
from app.config import settings

resend.api_key = settings.RESEND_API_KEY


async def set_availability(
    clerk_user_id: str, start_time: str, end_time: str
) -> dict:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user or db_user.role != "INTERVIEWER":
        raise PermissionError("Only interviewers can set availability")

    start = datetime.fromisoformat(start_time)
    end = datetime.fromisoformat(end_time)
    if start >= end:
        raise ValueError("Start time must be before end time")

    existing = await db.availability.find_first(
        where={"interviewerId": db_user.id, "status": "AVAILABLE"}
    )

    if existing:
        await db.availability.update(
            where={"id": existing.id},
            data={"startTime": start, "endTime": end},
        )
    else:
        await db.availability.create(
            data={
                "interviewerId": db_user.id,
                "startTime": start,
                "endTime": end,
                "status": "AVAILABLE",
            }
        )

    return {"success": True}


async def get_availability(clerk_user_id: str) -> dict | None:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user:
        raise LookupError("User not found")

    avail = await db.availability.find_first(
        where={"interviewerId": db_user.id, "status": "AVAILABLE"}
    )
    return avail.model_dump() if avail else None


async def get_interviewer_appointments(clerk_user_id: str) -> list[dict]:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user:
        raise LookupError("User not found")

    bookings = await db.booking.find_many(
        where={"interviewerId": db_user.id},
        include={
            "interviewee": {
                "select": {"name": True, "imageUrl": True, "email": True}
            },
            "feedback": True,
        },
        order={"startTime": "desc"},
    )
    return [b.model_dump() for b in bookings]


async def get_interviewer_stats(clerk_user_id: str) -> dict:
    db_user = await db.user.find_unique(
        where={"clerkUserId": clerk_user_id},
        include={
            "bookingsAsInterviewer": {
                "where": {"status": "COMPLETED"},
                "select": {"creditsCharged": True},
            }
        },
    )
    if not db_user:
        raise LookupError("User not found")

    total_earned = sum(
        b.creditsCharged for b in (db_user.bookingsAsInterviewer or [])
    )

    return {
        "creditBalance": db_user.creditBalance,
        "creditRate": db_user.creditRate,
        "totalEarned": total_earned,
        "completedSessions": len(db_user.bookingsAsInterviewer or []),
    }


async def request_withdrawal(
    clerk_user_id: str,
    credits: int,
    payment_method: str,
    payment_detail: str,
) -> dict:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user or db_user.role != "INTERVIEWER":
        raise PermissionError("Only interviewers can request withdrawals")

    if credits <= 0:
        raise ValueError("Invalid credit amount")
    if credits > db_user.creditBalance:
        raise ValueError("Insufficient credit balance")
    if not payment_method or not payment_detail:
        raise ValueError("Payment details required")

    PLATFORM_FEE = 0.20
    net_amount = credits * (1 - PLATFORM_FEE) * 5
    platform_fee = credits * PLATFORM_FEE * 5

    payout = await db.payout.create(
        data={
            "interviewerId": db_user.id,
            "credits": credits,
            "platformFee": platform_fee,
            "netAmount": net_amount,
            "paymentMethod": payment_method,
            "paymentDetail": payment_detail,
            "status": "PROCESSING",
        }
    )

    await db.user.update(
        where={"id": db_user.id},
        data={"creditBalance": {"decrement": credits}},
    )

    # Non-blocking email to admin
    try:
        review_url = f"{settings.NEXT_PUBLIC_APP_URL}/payout/{payout.id}"
        resend.Emails.send({
            "from": "AI Interview <onboarding@resend.dev>",
            "to": settings.ADMIN_EMAIL,
            "subject": f"Withdrawal Request — {db_user.name} · {credits} credits",
            "html": _withdrawal_email_html(
                interviewer_name=db_user.name or "Unknown",
                interviewer_email=db_user.email,
                credits=credits,
                platform_fee=platform_fee,
                net_amount=net_amount,
                payment_method=payment_method,
                payment_detail=payment_detail,
                review_url=review_url,
            ),
        })
    except Exception as e:
        print(f"[withdrawal] Email failed: {e}")

    return {"success": True, "netAmount": net_amount}


async def get_withdrawal_history(clerk_user_id: str) -> list[dict]:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user:
        raise LookupError("User not found")

    payouts = await db.payout.find_many(
        where={"interviewerId": db_user.id},
        order={"createdAt": "desc"},
    )
    return [p.model_dump() for p in payouts]


def _withdrawal_email_html(
    interviewer_name: str,
    interviewer_email: str,
    credits: int,
    platform_fee: float,
    net_amount: float,
    payment_method: str,
    payment_detail: str,
    review_url: str,
) -> str:
    return f"""
    <div style="font-family:sans-serif;max-width:480px;margin:0 auto;">
      <h2>Withdrawal Request</h2>
      <p><strong>Interviewer:</strong> {interviewer_name} ({interviewer_email})</p>
      <p><strong>Credits:</strong> {credits}</p>
      <p><strong>Platform fee (20%):</strong> ${platform_fee:.2f}</p>
      <p><strong>Net payout:</strong> ${net_amount:.2f}</p>
      <p><strong>Payment method:</strong> {payment_method}</p>
      <p><strong>Payment detail:</strong> {payment_detail}</p>
      <p><a href="{review_url}" style="background:#5e6ad2;color:#fff;padding:10px 20px;
         border-radius:6px;text-decoration:none;">Review &amp; Approve</a></p>
    </div>
    """
