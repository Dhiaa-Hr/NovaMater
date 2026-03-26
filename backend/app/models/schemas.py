from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime
from bson import ObjectId

class GMDInput(BaseModel):
    Age: float = Field(..., description="Age of the patient")
    No_of_Pregnancy: float = Field(..., alias="No_of_Pregnancy")
    Gestation_in_previous_Pregnancy: float = Field(..., alias="Gestation_in_previous_Pregnancy")
    BMI: float
    HDL: float
    Family_History: float
    Unexplained_Prenatal_Loss: float
    Large_Child_or_Birth_Defect: float
    PCOS: float
    Sys_BP: float
    Dia_BP: float
    Hemoglobin: float
    Sedentary_Lifestyle: float

    class Config:
        populate_by_name = True

class RiskInput(BaseModel):
    Age: float
    Systolic_BP: float = Field(..., alias="Systolic BP")
    Diastolic: float
    BS: float
    Body_Temp: float = Field(..., alias="Body Temp")
    BMI: float
    Previous_Complications: float = Field(..., alias="Previous Complications")
    Preexisting_Diabetes: float = Field(..., alias="Preexisting Diabetes")
    Gestational_Diabetes: float = Field(..., alias="Gestational Diabetes")
    Mental_Health: float = Field(..., alias="Mental Health")
    Heart_Rate: float = Field(..., alias="Heart Rate")

    class Config:
        populate_by_name = True

class XAIMetrics(BaseModel):
    feature_importance: Dict[str, float] = Field(..., description="Top features influencing the prediction")

class PredictionResponse(BaseModel):
    risk_level: str = Field(..., description="Low, Medium, or High")
    probability: float = Field(..., description="Probability score (0-1)")
    advice: List[str] = Field(..., description="Medical guidance and prevention tips")
    warnings: Optional[List[str]] = Field(None, description="Critical warnings for high-risk cases")
    xai: Optional[XAIMetrics] = None
    disclaimer: str = Field("This is not a medical diagnosis. Consult a healthcare professional.")


# ---------------------------------------------------------------------------
# Auth and persistence models
# ---------------------------------------------------------------------------


class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        return ObjectId(str(v))


class UserCreate(BaseModel):
    username: str
    email: str
    password: str


class UserPublic(BaseModel):
    id: str
    username: str
    email: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class ChatBotRequest(BaseModel):
    """
    Chatbot request model with session support for conversation memory.

    Supports contextualized conversations with user's health data.
    """

    message: str
    session_id: Optional[str] = Field(
        None,
        description="Unique session identifier for conversation memory"
    )
    risk_level: Optional[str] = Field(
        None,
        description="Predicted pregnancy risk level: 'low' | 'medium' | 'high'"
    )
    gdm_prediction: Optional[int] = Field(
        None,
        description="Output of the GDM model: 0 = no indication, 1 = possible GDM"
    )
    # Additional context for personalized advice
    age: Optional[float] = Field(None, description="User's age")
    bmi: Optional[float] = Field(None, description="User's BMI")
    gdm_probability: Optional[float] = Field(None, description="GDM prediction probability (0-1)")
    risk_probability: Optional[float] = Field(None, description="Risk prediction probability (0-1)")


class ChatBotResponse(BaseModel):
    """
    Chatbot response with explicit mode and detected intent.
    """

    mode: str = Field(..., description="assistant | emergency")
    intent: str = Field(..., description="Detected user intent")
    response: str


# ---------------------------------------------------------------------------
# Dashboard models (for API between backend and Next.js dashboard page)
# ---------------------------------------------------------------------------


class DashboardRecord(BaseModel):
    """
    Single prediction record stored for dashboard analytics.
    """

    age: float
    bmi: float
    gmd_result: int
    risk_result: str
    date: datetime


class DashboardItem(BaseModel):
    """
    Compact representation of a prediction for 'Recent Assessments'.
    """

    date: datetime
    bmi: float
    gmd_result: int
    risk_result: str


class DashboardSummary(BaseModel):
    """
    Aggregated dashboard metrics for a single user/session.
    This is intentionally independent of any database technology.
    """

    total_assessments: int
    average_bmi: float
    high_risk_count: int
    gdm_negative_count: int
    bmi_history: List[float]
    risk_history: List[str]
    dates: List[datetime]
    recent: List[DashboardItem]
