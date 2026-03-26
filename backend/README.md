# NovaMater Backend (Master 2 Project)

A sophisticated, modular FastAPI backend designed for precision maternal health analytics. This project implements state-of-the-art predictive architectures with professional medical safety standards and explainable AI (XAI).

## Core Features

- **Predictive Analytics**: Multi-phase ML models for GDM and Risk stratification.
- **Explainable AI (XAI)**: Feature importance analysis provided for every prediction.
- **Hybrid Chatbot**: Context-aware assistance with dedicated Emergency vs Assistant modes.
- **Medical Guardrails**: Safety-first architecture Ensuring advice-only output (non-diagnostic).
- **Rule-Based Guidance**: Standardized clinical advice based on multi-fold risk levels.

## Architecture

```text
backend/
├── app/
│   ├── api/        # Endpoint definitions (predict, chatbot, health)
│   ├── core/       # Business rules, guardrails, and compliance
│   ├── models/     # Pydantic schemas and data validation
│   └── services/   # ML inference and chatbot orchestration
├── main.py         # Entry point and router registration
└── requirements.txt
```

## Setup & Execution

1. **Install Dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

2. **Run Server**:
   ```bash
   python main.py
   ```
   Or using uvicorn:
   ```bash
   uvicorn main:app --reload
   ```

## Development Standards

- **Compliance**: Adheres to medical decision support guidelines.
- **Modularity**: Separation of concerns across API, Service, and Core layers.
- **XAI**: Integrated feature importance for model transparency.
- **Safety**: Robust emergency detection in conversational logic.

---

_For clinical decision support only. Not a substitute for professional medical judgment._
