from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import predict, chatbot, health, dashboard, auth

app = FastAPI(
    title="NovaMater API",
    description="Professional Backend for Early GDM Prediction and Maternal Health Support",
    version="1.0.0"
)

# Configure CORS for Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Modular Routers
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(chatbot.router)
app.include_router(health.router)
app.include_router(dashboard.router)

@app.get("/")
def root():
    return {
        "project": "NovaMater",
        "description": "Maternal health prediction platform",
        "documentation": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)