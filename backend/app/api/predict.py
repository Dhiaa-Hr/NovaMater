from fastapi import APIRouter, HTTPException, Header
from typing import Optional

from app.models.schemas import GMDInput, RiskInput, PredictionResponse
from app.services.prediction_service import prediction_service
from app.services.dashboard_service import dashboard_service
from jose import jwt, JWTError
import os

router = APIRouter(prefix="/predict", tags=["Prediction"])

JWT_SECRET = os.getenv("JWT_SECRET", "change-this-secret")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")


def extract_user_id_from_token(authorization: Optional[str]) -> Optional[str]:
    """
    Extract user_id from Bearer token if present.
    Returns None if no token or invalid token.
    """
    if not authorization:
        return None
    
    # Handle "Bearer <token>" format
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    
    token = parts[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None


@router.post("/gmd", response_model=PredictionResponse)
def predict_gmd(input_data: GMDInput):
    try:
        return prediction_service.predict_gmd(input_data)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/risk", response_model=PredictionResponse)
async def predict_risk(
    input_data: RiskInput,
    authorization: Optional[str] = Header(None),
):
    """
    Risk prediction endpoint.

    - Always returns the ML prediction.
    - If the user is authenticated (JWT present), the prediction is also
      persisted to MongoDB for use in the personal dashboard.
    """
    try:
        result = prediction_service.predict_risk(input_data)

        # Try to extract user_id from token (optional auth)
        user_id = extract_user_id_from_token(authorization)

        if user_id:
            await dashboard_service.add_prediction(
                user_id=user_id,
                age=input_data.Age,
                bmi=input_data.BMI,
                pregnancies=input_data.Gestational_Diabetes,
                risk_level=result.risk_level,
                probability=result.probability,
            )

        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
