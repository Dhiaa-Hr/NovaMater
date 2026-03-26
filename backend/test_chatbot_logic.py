
import requests
import json

def test_chat(message, risk_level="low", gdm=0):
    url = "http://localhost:8000/chatbot"
    payload = {
        "message": message,
        "risk_level": risk_level,
        "gdm_prediction": gdm
    }
    try:
        response = requests.post(url, json=payload)
        response.raise_for_status()
        data = response.json()
        print(f"\nUser: {message} (Risk: {risk_level}, GDM: {gdm})")
        print(f"Bot ({data['mode']}): {data['response'][:100]}...") # Print first 100 chars
        print(f"Intent: {data['intent']}")
    except Exception as e:
        print(f"Error: {e}")

print("--- Testing Chatbot Logic ---")
test_chat("Hello there!")
test_chat("Why is my test positive?", risk_level="high", gdm=1)
test_chat("Thanks for help")
