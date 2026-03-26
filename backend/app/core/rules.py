from typing import List, Dict

class MedicalRules:
    """
    Rule-based system for medical advice and warnings.
    Separates general tips from critical medical warnings.
    """
    
    ADVICE_MAP = {
        "low": [
            "Continue with regular prenatal checkups.",
            "Maintain a balanced diet rich in fiber and proteins.",
            "Engage in light physical activity like walking for 30 minutes daily.",
            "Stay hydrated and monitor your energy levels."
        ],
        "medium": [
            "Monitor your blood sugar levels as recommended by your doctor.",
            "Reduce intake of processed sugars and high-glycemic foods.",
            "Ensure adequate rest and manage stress levels.",
            "Discuss these risk indicators with your obstetrician during your next visit."
        ],
        "high": [
            "Consult your healthcare provider immediately for a comprehensive evaluation.",
            "Strictly follow the prescribed Greek-style or low-carb diet.",
            "Monitor blood pressure and glucose levels daily.",
            "Watch for symptoms like extreme thirst or frequent urination."
        ]
    }
    
    WARNINGS_MAP = {
        "high": [
            "URGENT: High risk indicators detected for Gestational Diabetes.",
            "Do not ignore symptoms of excessive fatigue or blurred vision.",
            "Immediate medical consultation is advised to prevent complications."
        ]
    }

    @classmethod
    def get_guidance(cls, risk_level: str) -> Dict[str, List[str]]:
        """
        Returns advice and optional warnings based on risk level.
        """
        level = risk_level.lower()
        return {
            "advice": cls.ADVICE_MAP.get(level, cls.ADVICE_MAP["low"]),
            "warnings": cls.WARNINGS_MAP.get(level) if level == "high" else None
        }
