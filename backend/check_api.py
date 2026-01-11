import urllib.request
import json

def check_api():
    try:
        url = "http://localhost:5000/api/v1/public/section-f/categories"
        with urllib.request.urlopen(url) as response:
            body = response.read().decode('utf-8')
            data = json.loads(body)
            print(f"Full Response: {json.dumps(data, indent=2)}")
            print(f"Data type: {type(data.get('data'))}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_api()
