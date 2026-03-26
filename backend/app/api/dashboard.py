from fastapi import APIRouter, Depends, HTTPException
from typing import Optional

from app.models.schemas import DashboardSummary, DashboardRecord
from app.services.dashboard_service import dashboard_service
from app.core.security import get_current_user_id, oauth2_scheme
from jose import jwt, JWTError
import os

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

JWT_SECRET = os.getenv("JWT_SECRET", "change-this-secret")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")


async def get_optional_user_id(token: Optional[str] = Depends(oauth2_scheme)) -> Optional[str]:
    """
    Extract user_id from token if present, but don't require auth.
    """
    if not token:
        return None
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None


@router.get("/me", response_model=DashboardSummary)
async def get_my_dashboard(user_id: str = Depends(get_current_user_id)) -> DashboardSummary:
    """
    Return dashboard metrics for the currently authenticated user.
    """
    return await dashboard_service.get_summary_for_user(user_id)


@router.post("/record")
async def add_dashboard_record(
    record: dict,
    user_id: Optional[str] = Depends(get_optional_user_id),
):
    """
    Save a prediction record from the frontend.
    If user is authenticated, save to their account. Otherwise, skip.
    """
    if not user_id:
        return {"status": "skipped", "message": "Not authenticated - record not saved"}

    await dashboard_service.add_record(user_id, record)
    return {"status": "saved", "message": "Record saved to your dashboard"}


@router.get("/history")
async def get_history(user_id: str = Depends(get_current_user_id)):
    """
    Return all prediction history for the authenticated user.
    """
    records = await dashboard_service.get_history_for_user(user_id)
    return {"history": records}


@router.delete("/history")
async def clear_history(user_id: str = Depends(get_current_user_id)):
    """
    Clear all prediction history for the authenticated user.
    """
    deleted_count = await dashboard_service.clear_history_for_user(user_id)
    return {"status": "cleared", "deleted_count": deleted_count}
