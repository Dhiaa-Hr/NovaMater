import requests
import json

url = "http://localhost:8000/predict/gmd"
data = {
    "Age": 30,
    "Pregnancy No": 1,
    "Weight": 70,
    "Height": 170,
    "BMI": 24.2,
    "Heredity": 0
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
