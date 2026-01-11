import requests
import time

BASE_URL = "http://127.0.0.1:5000/api/v1"

def test_endpoint(name, path, params=None):
    print(f"Testing {name}...")
    try:
        start_time = time.time()
        response = requests.get(f"{BASE_URL}{path}", params=params)
        duration = time.time() - start_time
        
        if response.status_code == 200:
            data = response.json()
            count = len(data.get('data', {}).get('clinics', data.get('data', {}).get('providers', [])))
            total = data.get('data', {}).get('total', 'N/A')
            print(f"✅ Success: Found {count} items (Total in DB: {total}) in {duration:.2f}s")
        else:
            print(f"❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"💥 Error: {e}")

if __name__ == "__main__":
    print("--- Section E DB Verification ---")
    
    # 1. Clinics
    test_endpoint("Clinics", "/public/section-e/clinics")
    test_endpoint("Clinics Search", "/public/section-e/clinics", {"search": "ALYSSA"})
    test_endpoint("Clinics Gov", "/public/section-e/clinics", {"gouvernorat": "TUNIS"})
    
    # 2. Providers (The big ones)
    test_endpoint("Providers", "/public/section-e/providers", {"limit": 5})
    test_endpoint("Providers Search", "/public/section-e/providers", {"search": "ABDALLAH", "limit": 5})
    test_endpoint("Providers Gov & Spec", "/public/section-e/providers", {"gouvernorat": "ARIANA", "specialite": "CARDIOLOGIE", "limit": 5})
    
    # 3. Stats
    test_endpoint("Governorate Stats", "/public/section-e/stats/gouvernorats")
    
    # 4. Details
    test_endpoint("Clinic Detail", "/public/section-e/clinics/clin_001")
    test_endpoint("Provider Detail", "/public/section-e/providers/1")
