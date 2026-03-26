from fastapi import APIRouter
from datetime import datetime

router = APIRouter(prefix="/health", tags=["System"])

@router.get("")
def health_check():
    """
    Standard health check endpoint for academic and production reliability.
    """
    return {
        "status": "online",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "service": "NovaMater-Backend"
    }
