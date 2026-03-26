import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_llm():
    print(f"Testing Chatbot LLM at {BASE_URL}...\n")
    
    payload = {
        "message": "What are some healthy breakfast ideas for a pregnant woman?",
        "risk_level": "low",
        "gmd_result": "negative",
        "history": []
    }
    
    try:
        r = requests.post(f"{BASE_URL}/chatbot", json=payload)
        response_data = r.json()
        print(f"RESPONSE: {json.dumps(response_data, indent=2)}")
        
        if response_data.get("mode") == "assistant":
            print("\nSUCCESS: Assistant mode active.")
        else:
            print(f"\nFAILURE: Unexpected mode: {response_data.get('mode')}")
            
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_llm()
