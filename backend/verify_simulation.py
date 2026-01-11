import sys
import time
from app.main import create_app
from app.extensions import db
from app.models.submission import Submission

class Logger(object):
    def __init__(self):
        self.terminal = sys.stdout
        # self.log = open("verify_simulation_log.txt", "w") # Skipping log file to avoid deletion issues

    def write(self, message):
        self.terminal.write(message)
        # self.log.write(message) 

    def flush(self):
        self.terminal.flush()

sys.stdout = Logger()

def test_simulation():
    app = create_app('development')
    client = app.test_client()
    
    with app.app_context():
        print("\n--- 1. Login ---")
        dummy_email = "sub_test@example.com"
        # Assuming user exists from previous test (if not, run verify_submission first or register here)
        # We'll just register again to be safe/lazy, duplicate email check handles it
        client.post('/api/v1/auth/register', json={"email": dummy_email, "password": "pass", "first_name": "Sim", "last_name": "Test", "filiere":"public", "date_of_birth":"2000-01-01"})
        
        login_res = client.post('/api/v1/auth/login', json={"email": dummy_email, "password": "pass"})
        if login_res.status_code != 200:
            print("Login failed")
            return
            
        token = login_res.json['data']['access_token']
        headers = {'Authorization': f'Bearer {token}'}
        
        # Test Max Amount
        print("\n--- 2. Testing Max Amount Check ---")
        # Consultation max is 100 TND. Try 150.
        bad_payload = {
            "category": "reimbursement", 
            "procedure_type": "consultation_medicale", 
            "estimated_cost": 150
        }
        res = client.post('/api/v1/submissions/', json=bad_payload, headers=headers)
        if res.status_code == 400 and "exceeds maximum" in res.json['message']:
            print("✅ Max Amount Blocked Correctly")
        else:
            print(f"❌ Max Amount Check Failed: {res.status_code} {res.json}")

        # Create valid submission for simulation
        print("\n--- 3. Creating Valid Submission for Sim ---")
        good_payload = {
            "category": "reimbursement",
            "procedure_type": "consultation_medicale",
            "estimated_cost": 50
        }
        res = client.post('/api/v1/submissions/', json=good_payload, headers=headers)
        sub_id = res.json['data']['submission_id']
        print(f"Submission ID: {sub_id}, Status: {res.json['data']['status']}")
        
        # Mock Time Passage? 
        # Since we use datetime.utcnow() in the code, we can't easily mock time without library injection.
        # However, checking logic: logic subtracts (now - created_at).
        # We can manually update created_at in DB to be 6 minutes ago!
        
        print("\n--- 4. Hacking Time (Setting created_at to -6 mins) ---")
        from datetime import datetime, timedelta
        sub = Submission.query.get(sub_id)
        sub.created_at = datetime.utcnow() - timedelta(minutes=6)
        db.session.commit()
        
        # Trigger Passive Simulation via GET
        print("\n--- 5. Triggering Simulation via GET ---")
        res = client.get(f'/api/v1/submissions/{sub_id}', headers=headers)
        new_status = res.json['data']['status']
        print(f"New Status: {new_status}")
        
        if new_status == 'Approuvé':
             print("✅ Auto-Processing Success: Soumis -> Approuvé (skipped En Cours due to long delay)")
        else:
             print(f"❌ Auto-Processing Failed: Got {new_status}")

if __name__ == "__main__":
    test_simulation()
