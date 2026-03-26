import re
from typing import List, Dict, Optional
from enum import Enum

class Intent(Enum):
    EMERGENCY = "emergency"
    PREVENTION = "prevention"
    LIFESTYLE = "lifestyle"
    EXPLANATION = "explanation"
    EMOTIONAL_SUPPORT = "emotional_support"
    GENERAL = "general"
    GREETING = "greeting"
    CLOSING = "closing"

class RiskLevel(Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class MedicalGuardrails:
    """
    Advanced medical compliance and safety filtering system.
    Ensures the system does not provide formal diagnoses and uses cautious language.
    """

    # Emergency detection patterns - must be specific to actual emergencies
    EMERGENCY_PATTERNS = [
        r"\b(emergency|urgent|immediate|asap)\b.*\b(help|need|call)\b",
        r"\bplease help me\b.*\b(now|emergency|urgent|immediately)\b",
        r"\b(severe|extreme|intense|unbearable)\b.*\b(pain|bleeding|dizziness)\b",
        r"\b(heavy|massive|profuse)\b.*\b(bleeding|blood)\b",
        r"\b(cannot|can't)\b.*\b(breathe|breath)\b",
        r"\b(unconscious|passed out|fainted)\b",
        r"\b(suicide|kill myself|hurt myself)\b",
        r"\b(baby|fetus)\b.*\b(not moving|no movement|stopped)\b",
        r"\b(contractions?)\b.*\b(every|minute|strong|regular)\b",
        r"\b(water broke|fluid)\b.*\b(leaking|ruptured)\b",
        r"\b(call|need)\b.*\b(ambulance|911|emergency)\b"
    ]

    # Danger signal patterns
    DANGER_SIGNALS = [
        r"\b(high|elevated|increased)\b.*\b(sugar|glucose|blood sugar)\b",
        r"\b(bleeding|vaginal bleeding)\b",
        r"\b(dizziness|lightheaded|vertigo)\b",
        r"\b(severe|extreme)\b.*\b(pain|headache|cramps)\b",
        r"\b(fever|temperature)\b.*\b(high|over|above)\b.*\d+",
        r"\b(nausea|vomiting)\b.*\b(severe|constant)\b",
        r"\b(swollen|swelling)\b.*\b(face|hands|feet|legs)\b",
        r"\b(chest pain|heart palpitations)\b",
        r"\b(difficulty breathing|shortness of breath)\b"
    ]

    # Intent classification patterns
    INTENT_PATTERNS = {
        Intent.EMERGENCY: EMERGENCY_PATTERNS,
        Intent.PREVENTION: [
            r"\b(how to|prevent|avoid|reduce risk)\b",
            r"\b(what can i do|what should i)\b.*\b(prevent|avoid)\b",
            r"\b(diet|exercise|lifestyle)\b.*\b(prevent|avoid)\b"
        ],
        Intent.LIFESTYLE: [
            r"\b(diet|food|eat|drink|exercise|activity|weight)\b",
            r"\b(healthy|nutrition|calories|carbs|sugar)\b",
            r"\b(what can i eat|what should i eat)\b"
        ],
        Intent.EXPLANATION: [
            r"\b(what is|explain|tell me about|how does)\b",
            r"\b(why|how come|what causes)\b",
            r"\b(mean|means|definition|understand)\b"
        ],
        Intent.EMOTIONAL_SUPPORT: [
            r"\b(worried|anxious|scared|afraid|nervous)\b",
            r"\b(stress|stressed|overwhelmed)\b",
            r"\b(support|help|comfort|reassure)\b",
            r"\b(feeling|feel)\b.*\b(bad|sad|alone)\b"
        ],
        Intent.GREETING: [
            r"\b(hello|hi|hey|good morning|good afternoon|good evening)\b",
            r"\b(greetings|howdy|holla|bonjour)\b",
            r"\b(how are you|how do you do)\b"
        ],
        Intent.CLOSING: [
            r"\b(thank|thanks|thank you|thx)\b",
            r"\b(bye|goodbye|see ya|farewell)\b",
            r"\b(ok|okay|okey|cool|great|good job)\b"
        ]
    }

    DIAGNOSIS_KEYWORDS = [
        r"\byou have\b",
        r"\byou are suffering from\b",
        r"\bdiagnosed with\b",
        r"\bthe diagnosis is\b",
        r"\byour disease is\b",
        r"\bthis is\b.*\bdiabetes\b",
        r"\byou have\b.*\b(gdm|diabetes)\b"
    ]

    FORBIDDEN_PHRASES = [
        "I diagnose you with",
        "You definitely have",
        "This is a cure for",
        "Stop taking your medication",
        "You have GDM",
        "This confirms diabetes"
    ]

    @classmethod
    def detect_intent(cls, message: str) -> Intent:
        """
        Classify user intent based on message content.
        """
        message_lower = message.lower()

        # Check emergency first (highest priority)
        for pattern in cls.INTENT_PATTERNS[Intent.EMERGENCY]:
            if re.search(pattern, message_lower, re.IGNORECASE):
                return Intent.EMERGENCY

        # Check conversational intents (Greeting, Closing) next
        for intent in [Intent.GREETING, Intent.CLOSING]:
             for pattern in cls.INTENT_PATTERNS[intent]:
                if re.search(pattern, message_lower, re.IGNORECASE):
                    return intent

        # Check medical intents
        for intent, patterns in cls.INTENT_PATTERNS.items():
            if intent in [Intent.EMERGENCY, Intent.GREETING, Intent.CLOSING]:
                continue
            for pattern in patterns:
                if re.search(pattern, message_lower, re.IGNORECASE):
                    return intent

        return Intent.GENERAL

    @classmethod
    def detect_danger_signals(cls, message: str) -> List[str]:
        """
        Detect specific danger signals mentioned in the message.
        """
        message_lower = message.lower()
        detected_signals = []

        for pattern in cls.DANGER_SIGNALS:
            if re.search(pattern, message_lower, re.IGNORECASE):
                # Extract the signal description
                match = re.search(pattern, message_lower, re.IGNORECASE)
                if match:
                    detected_signals.append(match.group(0))

        return detected_signals

    @classmethod
    def is_emergency(cls, message: str, risk_level: Optional[str] = None) -> bool:
        """
        Enhanced emergency detection considering message content and risk level.
        """
        # Always emergency if high risk + danger signals
        if risk_level == "high":
            danger_signals = cls.detect_danger_signals(message)
            if danger_signals:
                return True

        # Check emergency patterns
        message_lower = message.lower()
        for pattern in cls.EMERGENCY_PATTERNS:
            if re.search(pattern, message_lower, re.IGNORECASE):
                return True

        return False

    @classmethod
    def should_override_to_emergency(cls, intent: Intent, risk_level: Optional[str], danger_signals: List[str]) -> bool:
        """
        Determine if the system should switch to emergency mode.
        """
        if intent == Intent.EMERGENCY:
            return True

        if risk_level == "high" and danger_signals:
            return True

        return False

    @classmethod
    def sanitize_response(cls, text: str) -> str:
        """
        Filters out diagnostic language and replaces it with advisory language.
        """
        sanitized = text

        # Replace diagnostic language
        for pattern in cls.DIAGNOSIS_KEYWORDS:
            sanitized = re.sub(pattern, "the indicators suggest", sanitized, flags=re.IGNORECASE)

        # Remove forbidden phrases
        for phrase in cls.FORBIDDEN_PHRASES:
            sanitized = sanitized.replace(phrase, "")

        # Only add disclaimer if the response is about medical topics and doesn't have one
        medical_keywords = ["gdm", "diabetes", "pregnancy", "risk", "symptom", "treatment", "medication", "doctor", "diagnosis"]
        is_medical = any(kw in sanitized.lower() for kw in medical_keywords)
        
        disclaimer_phrases = [
            "not a medical diagnosis",
            "consult a healthcare",
            "consult your doctor",
            "talk to your doctor",
            "speak with your doctor",
            "see your doctor"
        ]
        has_disclaimer = any(phrase in sanitized.lower() for phrase in disclaimer_phrases)
        
        # Add short disclaimer only for medical content without one
        if is_medical and not has_disclaimer:
            sanitized += "\n\n*Always consult your healthcare provider.*"

        return sanitized.strip()
