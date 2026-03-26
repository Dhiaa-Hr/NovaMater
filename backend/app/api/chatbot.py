from fastapi import APIRouter
from app.models.schemas import ChatBotRequest, ChatBotResponse
from app.services.chatbot_service import chatbot_service

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

@router.post("", response_model=ChatBotResponse)
async def chat(request: ChatBotRequest):
    return await chatbot_service.get_response(request)
