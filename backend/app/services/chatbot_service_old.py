from app.models.schemas import ChatBotRequest, ChatBotResponse
from app.core.guardrails import MedicalGuardrails
import random

class ChatBotService:
    """
    Hybrid Chatbot Service:
    - Emergency Mode: Triggered by guardrails, provides fixed safety advice.
    - Assistant Mode: Provides explanations and answers questions (via LLM placeholder).
    """
    
    EMERGENCY_ADVICE = (
        "It sounds like you may be experiencing a medical emergency. "
        "Please stop using this app and contact your doctor immediately or call emergency services (911). "
        "Symptoms like severe pain, heavy bleeding, or difficulty breathing require immediate clinical attention."
    )
    
    ASSISTANT_ADVICE_FALLBACK = [
        "Gestational Diabetes is often managed through diet and exercise. Would you like to know more about GDM types?",
        "Regular monitoring of blood sugar is key to a healthy pregnancy. Always consult your midwife or doctor.",
        "A healthy pregnancy diet usually involves low-glycemic foods. I can explain what that means if you'd like."
    ]

    async def get_response(self, request: ChatBotRequest) -> ChatBotResponse:
        message = request.message
        
        # 1. Check for Emergency
        if MedicalGuardrails.is_emergency(message):
            return ChatBotResponse(
                response=self.EMERGENCY_ADVICE,
                mode="emergency",
                suggested_actions=["Call Emergency Services", "Contact Obstetrician"]
            )
            
        # 2. Assistant Mode (LLM Placeholder)
        # In a real project, call OpenAI/Gemini API here
        raw_response = random.choice(self.ASSISTANT_ADVICE_FALLBACK)
        
        # 3. Apply Guardrails
        sanitized_response = MedicalGuardrails.sanitize_response(raw_response)
        
        return ChatBotResponse(
            response=sanitized_response,
            mode="assistant",
            suggested_actions=["Learn about diet", "View clinical documentation"]
        )

# Singleton instance
chatbot_service = ChatBotService()
