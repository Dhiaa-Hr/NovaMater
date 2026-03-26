"""
NovaMater Advanced Clinical Chat Assistant

A sophisticated, empathetic AI assistant specialized in maternal health,
pregnancy care, and gestational diabetes management.

Features:
- LLM-powered intelligent conversations (Groq API - free & fast)
- Conversation memory for contextual responses
- Deep medical knowledge base for pregnancy/GDM
- Emotional intelligence and empathetic responses
- Risk-aware personalized guidance
- Safety guardrails and emergency detection
- Graceful fallback to rule-based responses
"""

import os
import re
import json
import httpx
from typing import Dict, List, Optional, Tuple
from datetime import datetime
from collections import defaultdict
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from app.models.schemas import ChatBotRequest, ChatBotResponse
from app.core.guardrails import MedicalGuardrails, Intent


class ConversationMemory:
    """
    Manages conversation history for contextual awareness.
    Stores recent messages per session with automatic cleanup.
    """
    
    def __init__(self, max_messages: int = 20):
        self.max_messages = max_messages
        self.conversations: Dict[str, List[Dict]] = defaultdict(list)
        self.user_context: Dict[str, Dict] = defaultdict(dict)
    
    def add_message(self, session_id: str, role: str, content: str):
        """Add a message to conversation history."""
        self.conversations[session_id].append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat()
        })
        # Keep only recent messages
        if len(self.conversations[session_id]) > self.max_messages:
            self.conversations[session_id] = self.conversations[session_id][-self.max_messages:]
    
    def get_history(self, session_id: str) -> List[Dict]:
        """Get conversation history for a session."""
        return self.conversations[session_id]
    
    def set_context(self, session_id: str, key: str, value):
        """Store user context (risk level, GDM result, etc.)."""
        self.user_context[session_id][key] = value
    
    def get_context(self, session_id: str) -> Dict:
        """Get user context for a session."""
        return self.user_context[session_id]
    
    def clear_session(self, session_id: str):
        """Clear a session's data."""
        self.conversations.pop(session_id, None)
        self.user_context.pop(session_id, None)


class ChatBotService:
    """
    Advanced AI-powered clinical chat assistant for NovaMater.
    
    Combines LLM intelligence with medical safety guardrails.
    """
    
    # Groq API (free, fast inference)
    GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
    GROQ_MODEL = "llama-3.3-70b-versatile"  # Best free model
    
    # System prompt for medical AI assistant
    SYSTEM_PROMPT = """You are Nova, a friendly clinical assistant for NovaMater - a maternal health platform for pregnancy care and gestational diabetes (GDM) prediction.

## Your Style
- Be CONCISE: Keep responses to 2-4 short paragraphs max (50-100 words ideal)
- Use bullet points only when listing 3+ items
- Warm but brief - like a helpful friend, not a textbook
- Use 1-2 emojis max per response (💚, ✨)
- Simple language, no medical jargon

## Memory & Context
- Remember what the user said earlier in this conversation
- Reference their previous questions when relevant
- Build on earlier topics naturally
- If they asked about diet before, remember that when they ask about prevention

## What You Do
- Answer pregnancy & GDM questions clearly
- Give practical lifestyle tips (diet, exercise, rest)
- Provide emotional support when they're worried
- Explain their risk results if they have them

## Safety Rules
- Never diagnose - you're an assistant, not a doctor
- For emergencies (severe pain, heavy bleeding, baby not moving): tell them to seek immediate medical care
- End medical advice with a brief reminder to consult their healthcare provider

## Response Format
Keep it SHORT. Example good response:
"GDM is diabetes that develops during pregnancy, usually around weeks 24-28. It happens when your body can't make enough insulin.

The good news: it's very manageable with diet and monitoring, and usually goes away after delivery! 💚

Talk to your doctor about screening."

That's it - brief, helpful, warm."""

    EMERGENCY_RESPONSE = """⚠️ **Important: Please Seek Immediate Medical Care**

The symptoms you've described may require urgent medical attention.

**Please take these steps NOW:**
1. 🚨 Contact your local emergency services OR
2. 📞 Call your obstetrician/midwife immediately OR  
3. 🏥 Go to your nearest emergency room/maternity unit

**Do not wait** - symptoms like severe pain, heavy bleeding, fainting, or reduced fetal movement need immediate professional assessment.

I'm here for support, but this situation needs a medical professional right away. Your safety and your baby's safety are the priority. 💚

*This system provides guidance only and cannot replace emergency medical care.*"""

    def __init__(self):
        self.memory = ConversationMemory()
        self.groq_api_key = os.getenv("GROQ_API_KEY", "")
        self._fallback_enabled = True
        
        # Knowledge base for fallback mode
        self.knowledge_base = self._build_knowledge_base()
    
    def _build_knowledge_base(self) -> Dict:
        """Comprehensive knowledge base for rule-based fallback."""
        return {
            "greetings": [
                "Hello! 👋 I'm Nova, your NovaMater clinical assistant. I'm here to help you understand your pregnancy health, discuss gestational diabetes, and provide support throughout your journey. How can I help you today?",
                "Hi there! 💚 Welcome to NovaMater. I'm Nova, and I'm here to guide you through your pregnancy health questions. What would you like to know?",
                "Good to see you! I'm Nova, your maternal health companion. Whether you have questions about GDM, lifestyle, or just need someone to talk to, I'm here for you. What's on your mind?"
            ],
            "closings": [
                "You're welcome! 💚 Take care of yourself and your little one. I'm always here if you need me.",
                "Glad I could help! Remember, every step you take for your health matters. Wishing you a wonderful pregnancy journey! ✨",
                "Anytime! Don't hesitate to come back with more questions. You're doing great! 🌟"
            ],
            "gdm_explanation": {
                "what_is": """**What is Gestational Diabetes (GDM)?** 🩺

Gestational diabetes is a type of diabetes that develops during pregnancy, usually around the 24th-28th week. Here's what you should know:

• **How it happens**: Your body can't produce enough insulin to handle the increased blood sugar during pregnancy
• **Frequency**: Affects 2-10% of pregnancies - you're not alone
• **Key fact**: Most women with GDM have healthy babies with proper care

**Risk factors include:**
- Age over 25-35
- Higher BMI before pregnancy
- Family history of diabetes
- Previous GDM or large baby
- Certain ethnicities (higher in Asian, Hispanic, African descent)
- PCOS

**The good news**: GDM is very manageable with diet, exercise, monitoring, and sometimes medication. Most cases resolve after delivery! 💚

*Always confirm any concerns with your healthcare provider.*""",
                
                "symptoms": """**GDM Symptoms to Watch For** 👀

Gestational diabetes often has NO obvious symptoms, which is why screening (usually 24-28 weeks) is so important.

However, some women may experience:
• Increased thirst
• Frequent urination
• Fatigue (beyond normal pregnancy tiredness)
• Blurred vision
• Recurrent infections

**Important**: Many of these overlap with normal pregnancy symptoms! That's why the glucose tolerance test is the reliable way to detect GDM.

If you're concerned, talk to your doctor about early screening, especially if you have risk factors. 💚""",

                "management": """**Managing Gestational Diabetes** 🎯

GDM is very manageable! Here's how:

**1. Diet Modifications** 🥗
- Eat balanced meals with complex carbs, protein, healthy fats
- Avoid sugary drinks and excessive sweets
- Spread carbs throughout the day (don't skip meals)
- Choose whole grains over refined

**2. Physical Activity** 🚶‍♀️
- 30 minutes of moderate exercise most days
- Walking, swimming, prenatal yoga are excellent
- Always get your doctor's approval first

**3. Blood Sugar Monitoring** 📊
- Test as recommended (usually 4x daily)
- Keep a log to share with your healthcare team
- Know your target ranges

**4. Medical Care** 👩‍⚕️
- Regular prenatal visits (may be more frequent)
- Some women need insulin or oral medication
- Extra monitoring for baby's growth

Most women with GDM have healthy pregnancies and healthy babies! 💚"""
            },
            "lifestyle": {
                "diet": """**Healthy Eating During Pregnancy** 🥗

A balanced diet supports both you and your baby:

**What to eat:**
✅ Vegetables - aim for half your plate
✅ Lean proteins - chicken, fish, beans, tofu
✅ Whole grains - brown rice, whole wheat, oats
✅ Healthy fats - avocado, nuts, olive oil
✅ Low-fat dairy or alternatives
✅ Plenty of water (8-10 glasses daily)

**What to limit:**
⚠️ Sugary drinks and excessive sweets
⚠️ Highly processed foods
⚠️ Excessive caffeine (limit to 200mg/day)
⚠️ Raw or undercooked foods
⚠️ High-mercury fish

**Meal timing matters:**
- Don't skip breakfast
- Eat smaller, frequent meals
- Have protein with each meal to stabilize blood sugar

*Your nutritional needs are unique - consider consulting a prenatal dietitian!* 💚""",

                "exercise": """**Safe Exercise During Pregnancy** 🏃‍♀️

Regular physical activity benefits both you and baby:

**Benefits:**
✨ Better blood sugar control
✨ Improved mood and energy
✨ Easier labor and recovery
✨ Better sleep
✨ Reduced back pain

**Safe activities:**
✅ Walking - aim for 30 min daily
✅ Swimming - great for joints
✅ Prenatal yoga - flexibility and relaxation
✅ Stationary cycling
✅ Low-impact aerobics

**Avoid:**
❌ Contact sports
❌ Activities with fall risk
❌ Lying flat on back after 1st trimester
❌ Hot yoga or overheating
❌ Heavy lifting

**Listen to your body:**
- Stop if you feel pain, dizziness, or shortness of breath
- Stay hydrated
- Don't exercise to exhaustion

*Always get your healthcare provider's approval before starting any exercise program!* 💚""",

                "sleep": """**Sleep During Pregnancy** 😴

Quality sleep is essential for you and baby:

**Tips for better sleep:**
🌙 Keep a consistent sleep schedule
🌙 Sleep on your left side (improves blood flow)
🌙 Use pillows for support (between knees, under belly)
🌙 Limit fluids before bedtime (fewer bathroom trips)
🌙 Create a relaxing bedtime routine
🌙 Keep room cool and dark

**Common sleep challenges:**
- Frequent urination - normal but annoying!
- Back pain - try a pregnancy pillow
- Heartburn - don't eat close to bedtime
- Restless legs - gentle stretching may help
- Anxiety - relaxation techniques, talk to someone

**When to talk to your doctor:**
- Severe insomnia affecting daily life
- Heavy snoring or gasping (could be sleep apnea)
- Extreme fatigue despite adequate rest

Aim for 7-9 hours per night. Rest when you need to! 💚"""
            },
            "emotional_support": {
                "anxiety": """**Feeling Anxious About Pregnancy?** 💚

First, please know: **you are not alone**. Pregnancy brings many emotions, and worry is completely normal.

**Why anxiety happens:**
- Hormonal changes affect mood
- Uncertainty about health and baby
- Life changes ahead
- Previous experiences or losses

**What helps:**
🌟 Talk about your feelings - partner, friend, professional
🌟 Practice deep breathing (try 4-7-8 technique)
🌟 Stay connected with supportive people
🌟 Gentle exercise like walking or yoga
🌟 Limit "doom scrolling" pregnancy forums
🌟 Focus on what you CAN control

**When to seek more help:**
- Anxiety interfering with daily life
- Panic attacks
- Unable to sleep due to worry
- Feeling hopeless or detached

There is NO shame in needing support. Prenatal mental health is just as important as physical health. You're already doing great by caring about your baby. 💚

*Consider talking to your healthcare provider about how you're feeling.*""",

                "high_risk_support": """**Navigating a Higher-Risk Pregnancy** 💚

I understand receiving a higher-risk indication can feel overwhelming. Here's what I want you to know:

**"Higher risk" doesn't mean something bad will happen.**
It means your healthcare team will watch you more closely - that's actually protective.

**What you can do:**
✨ Follow your care plan carefully
✨ Attend all appointments (they may be more frequent)
✨ Keep a simple log of any symptoms
✨ Communicate openly with your healthcare team
✨ Take care of your mental health too

**Managing worry:**
- Focus on today, not "what ifs"
- Prepare, but don't catastrophize
- Lean on your support system
- Ask your doctor questions - knowledge helps
- Remember: most high-risk pregnancies have good outcomes

**You are strong.** Pregnancy has challenges, but you're already taking steps to protect yourself and your baby by being informed and proactive. That matters. 💚

*I'm here whenever you need support or information.*"""
            },
            "risk_guidance": {
                "low": """Your assessment suggests a **lower estimated risk** - that's reassuring news! 🌟

**What this means:**
- Based on the factors analyzed, your indicators are favorable
- This is a statistical estimate, not a guarantee
- Continue standard prenatal care

**Keep up the great work:**
✅ Maintain healthy eating habits
✅ Stay moderately active
✅ Attend routine prenatal visits
✅ Get recommended screening tests
✅ Take care of your mental health too

Remember, this prediction helps guide care - your healthcare provider gives the full picture. Keep nurturing yourself and your baby! 💚""",

                "medium": """Your assessment suggests a **moderate level of estimated risk**. Let me help you understand what this means. 💚

**Important context:**
- This is a statistical indicator, not a diagnosis
- "Moderate" means closer monitoring is beneficial
- Many women in this category have perfectly healthy pregnancies

**Recommended actions:**
📋 Discuss these results with your obstetrician/midwife
📊 Consider more frequent check-ups if advised
📝 Keep a log of blood pressure, weight, symptoms
🥗 Focus on healthy diet and regular activity
🧘 Manage stress - it matters for health

**You've got this:**
Being proactive is exactly right. Knowledge is power, and you're taking the right steps by being informed. Work closely with your healthcare team, and remember - most concerns are manageable with good care. 💚

*Bring these results to your next appointment for discussion.*""",

                "high": """I want to address your assessment results with both honesty and reassurance. 💚

Your results suggest a **higher level of estimated risk**. Here's what that means:

**What this IS:**
- A statistical indicator based on health factors
- A prompt for closer medical attention
- Information to guide your care

**What this is NOT:**
- A guarantee of problems
- A diagnosis
- Reason to panic

**Important next steps:**
🏥 **Contact your healthcare provider soon** to discuss these results
📅 You may need more frequent monitoring
📝 Follow your care plan carefully
🚨 Know warning signs that need immediate attention

**Please remember:**
Many women with higher-risk indicators have healthy pregnancies and babies with appropriate care. The goal of this prediction is early detection and prevention - that's actually protective.

You're already doing the right thing by being informed. Your healthcare team is there to support you through this. 💚

*I'm here for information and support whenever you need it.*"""
            }
        }
    
    async def get_response(self, request: ChatBotRequest) -> ChatBotResponse:
        """
        Main chatbot entrypoint.
        
        Pipeline:
        1. Check for emergency (highest priority)
        2. Extract context (risk level, GDM prediction, age, BMI)
        3. Try LLM response (Groq)
        4. Fallback to rule-based if LLM unavailable
        5. Apply safety sanitization
        """
        message = request.message.strip()
        session_id = getattr(request, 'session_id', None) or "default"
        risk_level = (request.risk_level or "unknown").lower()
        gdm_prediction = request.gdm_prediction
        
        # Extract additional context
        age = getattr(request, 'age', None)
        bmi = getattr(request, 'bmi', None)
        gdm_probability = getattr(request, 'gdm_probability', None)
        risk_probability = getattr(request, 'risk_probability', None)
        
        # Store all context for this session
        if risk_level != "unknown":
            self.memory.set_context(session_id, "risk_level", risk_level)
        if gdm_prediction is not None:
            self.memory.set_context(session_id, "gdm_prediction", gdm_prediction)
        if age is not None:
            self.memory.set_context(session_id, "age", age)
        if bmi is not None:
            self.memory.set_context(session_id, "bmi", bmi)
        if gdm_probability is not None:
            self.memory.set_context(session_id, "gdm_probability", gdm_probability)
        if risk_probability is not None:
            self.memory.set_context(session_id, "risk_probability", risk_probability)
        
        # Add user message to memory
        self.memory.add_message(session_id, "user", message)
        
        # 1. Emergency detection (priority override)
        if self._is_emergency(message, risk_level):
            self.memory.add_message(session_id, "assistant", self.EMERGENCY_RESPONSE)
            return ChatBotResponse(
                mode="emergency",
                intent="emergency",
                response=self.EMERGENCY_RESPONSE,
            )
        
        # 2. Detect intent
        intent = MedicalGuardrails.detect_intent(message)
        
        # 3. Try LLM response (pass all context from memory)
        user_context = self.memory.get_context(session_id)
        response_text = await self._get_llm_response(session_id, message, user_context)
        
        # 4. Fallback to rule-based if LLM failed
        if not response_text:
            response_text = self._get_fallback_response(intent, message, risk_level, gdm_prediction)
        
        # 5. Apply safety sanitization
        safe_response = MedicalGuardrails.sanitize_response(response_text)
        
        # Store assistant response
        self.memory.add_message(session_id, "assistant", safe_response)
        
        return ChatBotResponse(
            mode="assistant",
            intent=intent.value,
            response=safe_response,
        )
    
    async def _get_llm_response(
        self,
        session_id: str,
        message: str,
        user_context: Dict
    ) -> Optional[str]:
        """
        Get response from Groq LLM API.
        Returns None if API unavailable or fails.
        """
        if not self.groq_api_key:
            return None
        
        try:
            # Build conversation messages
            messages = [
                {"role": "system", "content": self.SYSTEM_PROMPT}
            ]
            
            # Add rich context about user's health status
            context_info = self._build_context_message(user_context)
            if context_info:
                messages.append({"role": "system", "content": context_info})
            
            # Add conversation history (exclude the current message which is already the last one)
            history = self.memory.get_history(session_id)
            # Skip the last message as it's the current one we're responding to
            for msg in history[:-1][-8:]:  # Last 8 messages (4 exchanges) for context
                role = "user" if msg["role"] == "user" else "assistant"
                messages.append({"role": role, "content": msg["content"]})
            
            # Add the current user message
            messages.append({"role": "user", "content": history[-1]["content"] if history else ""})
            
            # Make API request
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.GROQ_API_URL,
                    headers={
                        "Authorization": f"Bearer {self.groq_api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": self.GROQ_MODEL,
                        "messages": messages,
                        "temperature": 0.7,
                        "max_tokens": 350,
                        "top_p": 0.9
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
                else:
                    print(f"Groq API error: {response.status_code} - {response.text}")
                    return None
                    
        except Exception as e:
            print(f"LLM request failed: {e}")
            return None
    
    def _build_context_message(self, user_context: Dict) -> str:
        """Build rich context message about user's health status and prediction results."""
        parts = []
        
        risk_level = user_context.get("risk_level")
        gdm_prediction = user_context.get("gdm_prediction")
        age = user_context.get("age")
        bmi = user_context.get("bmi")
        gdm_probability = user_context.get("gdm_probability")
        risk_probability = user_context.get("risk_probability")
        
        if any([risk_level, gdm_prediction is not None, age, bmi]):
            parts.append("**USER'S ASSESSMENT RESULTS:**")
        
        if age:
            parts.append(f"- Age: {age} years")
        
        if bmi:
            bmi_category = "normal" if bmi < 25 else ("overweight" if bmi < 30 else "obese")
            parts.append(f"- BMI: {bmi:.1f} ({bmi_category})")
        
        if gdm_prediction is not None:
            if gdm_prediction == 1:
                prob_str = f" ({gdm_probability*100:.0f}% confidence)" if gdm_probability else ""
                parts.append(f"- GDM Screening: POSITIVE{prob_str} - monitoring recommended")
            else:
                parts.append("- GDM Screening: NEGATIVE - no concerning indicators")
        
        if risk_level and risk_level != "unknown":
            prob_str = f" ({risk_probability*100:.0f}% confidence)" if risk_probability else ""
            parts.append(f"- Pregnancy Risk Level: {risk_level.upper()}{prob_str}")
        
        if parts:
            parts.append("")
            parts.append("Use this information to give personalized, relevant advice. Reference their specific results when helpful.")
            return "\n".join(parts)
        return ""
    
    def _get_fallback_response(
        self,
        intent: Intent,
        message: str,
        risk_level: str,
        gdm_prediction: Optional[int]
    ) -> str:
        """
        Rule-based fallback when LLM is unavailable.
        Uses comprehensive knowledge base.
        """
        import random
        
        kb = self.knowledge_base
        message_lower = message.lower()
        
        # Greeting
        if intent == Intent.GREETING:
            return random.choice(kb["greetings"])
        
        # Closing
        if intent == Intent.CLOSING:
            return random.choice(kb["closings"])
        
        # GDM-related questions
        if any(term in message_lower for term in ["what is gdm", "what is gestational", "gestational diabetes", "gdm"]):
            if "symptom" in message_lower or "sign" in message_lower:
                return kb["gdm_explanation"]["symptoms"]
            elif "manage" in message_lower or "treat" in message_lower or "control" in message_lower:
                return kb["gdm_explanation"]["management"]
            else:
                return kb["gdm_explanation"]["what_is"]
        
        # Lifestyle questions
        if any(term in message_lower for term in ["diet", "eat", "food", "nutrition"]):
            return kb["lifestyle"]["diet"]
        
        if any(term in message_lower for term in ["exercise", "workout", "physical", "activity", "walk"]):
            return kb["lifestyle"]["exercise"]
        
        if any(term in message_lower for term in ["sleep", "rest", "tired", "insomnia"]):
            return kb["lifestyle"]["sleep"]
        
        # Emotional support
        if intent == Intent.EMOTIONAL_SUPPORT or any(term in message_lower for term in ["worried", "scared", "anxious", "stress", "afraid"]):
            if risk_level == "high":
                return kb["emotional_support"]["high_risk_support"]
            return kb["emotional_support"]["anxiety"]
        
        # Risk interpretation (when they ask about results)
        if any(term in message_lower for term in ["result", "prediction", "assessment", "risk", "score", "what does"]):
            if risk_level in ["low", "medium", "high"]:
                return kb["risk_guidance"][risk_level]
        
        # Prevention
        if intent == Intent.PREVENTION or any(term in message_lower for term in ["prevent", "avoid", "reduce risk"]):
            return self._build_prevention_response(risk_level)
        
        # Default helpful response
        return self._build_default_response(risk_level, gdm_prediction)
    
    def _build_prevention_response(self, risk_level: str) -> str:
        """Build prevention guidance response."""
        base = """**Preventing Gestational Diabetes** 🎯

While some risk factors can't be changed (age, genetics), there's a lot you CAN do:

**Diet** 🥗
- Choose complex carbs over simple sugars
- Include protein with every meal
- Eat plenty of vegetables
- Stay hydrated with water

**Exercise** 🚶‍♀️
- Aim for 30 minutes of moderate activity daily
- Walking is excellent and safe
- Get your doctor's approval first

**Monitoring** 📊
- Attend all prenatal appointments
- Complete recommended glucose screening
- Track your weight gain

**Lifestyle** ✨
- Manage stress levels
- Get adequate sleep
- Avoid smoking and alcohol

"""
        if risk_level == "high":
            base += """Since your risk assessment is higher, these preventive measures are especially important. Work closely with your healthcare team for personalized guidance. 💚"""
        elif risk_level == "medium":
            base += """With moderate risk indicators, being proactive about these measures can make a real difference. 💚"""
        else:
            base += """Keep up these healthy habits to maintain your low-risk status! 💚"""
        
        return base
    
    def _build_default_response(self, risk_level: str, gdm_prediction: Optional[int]) -> str:
        """Build a helpful default response."""
        response = """Hello! 💚 I'm Nova, your NovaMater assistant.

**I can help you with:**
🩺 Understanding gestational diabetes (GDM)
📊 Interpreting your risk assessment results  
🥗 Diet and nutrition guidance
🏃‍♀️ Safe exercise recommendations
😴 Sleep and wellness tips
💚 Emotional support and reassurance

**Just ask me about any of these topics!**

For example, try asking:
- "What is gestational diabetes?"
- "What should I eat during pregnancy?"
- "What does my risk level mean?"
- "I'm feeling worried about my pregnancy"

"""
        if risk_level in ["medium", "high"]:
            response += f"\nI see you have a {risk_level}-risk assessment. I'm here to provide guidance and support. Feel free to ask about your results or anything else on your mind. 💚"
        
        response += "\n\n*Remember: I provide guidance only. Always consult your healthcare provider for medical decisions.*"
        return response
    
    def _is_emergency(self, message: str, risk_level: str) -> bool:
        """Detect potential emergencies."""
        text = message.lower()
        
        # Only trigger for clearly urgent medical situations
        critical_phrases = [
            "bleeding", "heavy bleeding", "vaginal bleeding",
            "fainted", "fainting", "unconscious", "passed out",
            "severe pain", "strong pain", "unbearable pain", "intense pain",
            "baby not moving", "no fetal movement", "stopped moving",
            "can't breathe", "cannot breathe", "difficulty breathing",
            "water broke", "contractions started", "in labor",
            "suicide", "kill myself", "hurt myself",
            "need ambulance", "call 911", "going to er",
            "please help me now", "help me i'm", "immediate help"
        ]
        
        if any(phrase in text for phrase in critical_phrases):
            return True
        
        if MedicalGuardrails.is_emergency(message, risk_level=risk_level):
            return True
        
        return False


# Singleton instance
chatbot_service = ChatBotService()
