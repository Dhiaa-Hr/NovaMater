import requests
import json

BASE_URL = "http://127.0.0.1:8000"

def test_endpoints():
    print(f"Testing NovaMater Backend at {BASE_URL}...\n")
    
    # 1. Root
    try:
        r = requests.get(f"{BASE_URL}/")
        print(f"ROOT: {json.dumps(r.json(), indent=2)}")
    except Exception as e:
        print(f"ROOT ERROR: {e}")

    # 2. Health
    try:
        r = requests.get(f"{BASE_URL}/health")
        print(f"\nHEALTH: {json.dumps(r.json(), indent=2)}")
    except Exception as e:
        print(f"HEALTH ERROR: {e}")

    # 3. Chatbot (Emergency Check)
    try:
        payload = {"message": "I have severe bleeding"}
        r = requests.post(f"{BASE_URL}/chatbot", json=payload)
        print(f"\nCHATBOT (Emergency): {json.dumps(r.json(), indent=2)}")
    except Exception as e:
        print(f"CHATBOT ERROR: {e}")

if __name__ == "__main__":
    test_endpoints()
