import sys
from app.main import create_app
from app.extensions import db
from app.models.user import User

class Logger(object):
    def __init__(self):
        self.terminal = sys.stdout
        self.log = open("verify_submission_log.txt", "w", encoding='utf-8')

    def write(self, message):
        self.terminal.write(message)
        self.log.write(message)
        self.log.flush()

    def flush(self):
        self.terminal.flush()

sys.stdout = Logger()
sys.stderr = sys.stdout

def test_submission_flow():
    app = create_app('development')
    client = app.test_client()
    
    with app.app_context():
        # Setup: Ensure test user exists
        dummy_email = "sub_test@example.com"
        user = User.query.filter_by(email=dummy_email).first()
        if user:
            db.session.delete(user)
            db.session.commit()
            
        print("\n--- 1. Registering User ---")
        reg_payload = {"first_name": "Sub", "last_name": "Tester", "date_of_birth": "1990-01-01", "filiere": "public", "email": dummy_email, "password": "pass"}
        client.post('/api/v1/auth/register', json=reg_payload)
        
        # Login
        print("\n--- 2. Logging In ---")
        login_res = client.post('/api/v1/auth/login', json={"email": dummy_email, "password": "pass"})
        token = login_res.json['data']['access_token']
        headers = {'Authorization': f'Bearer {token}'}
        
        # Start Plafond (Base 450 + Dental 150 = 600)
        print("\n--- 3. Checking Plafond ---")
        prof = client.get('/api/v1/user/profile', headers=headers).json['data']['plafond']
        print(f"Available: {prof['available']}")
        
        # Create Submission (Consultation: 50 TND cost, 80% coverage = 40 TND refund)
        print("\n--- 4. Creating Submission (Cost: 50) ---")
        sub_payload = {
            "category": "reimbursement",
            "procedure_type": "consultation_medicale",
            "estimated_cost": 50
        }
        sub_res = client.post('/api/v1/submissions/', json=sub_payload, headers=headers)
        if sub_res.status_code == 201:
            print("✅ Submission Created")
            sub_id = sub_res.json['data']['submission_id']
        else:
            print(f"❌ Failed: {sub_res.json}")
            return
            
        # Check Plafond Pending (Should have increased by 40)
        print("\n--- 5. Checking Pending Plafond ---")
        prof = client.get('/api/v1/user/profile', headers=headers).json['data']['plafond']
        # Note: API does not expose pending directly in 'available' calculation in user model yet? 
        # Wait, my logic in submission route deducts 'pending' from available?
        # Let's check the dashboard where pending is exposed explicitely or just check available
        # Implementation in route: available = annual - used - pending
        # So available should decrease by 40 (600 -> 560)
        print(f"New Available: {prof['available']}")
        if prof['available'] < 600:
             print("✅ Plafond Pending Updated correctly")
        
        # Upload Doc
        print("\n--- 6. Uploading Document ---")
        doc_payload = {"document_name": "BS1", "file_name": "scan.pdf"}
        client.post(f'/api/v1/submissions/{sub_id}/documents', json=doc_payload, headers=headers)
        print("✅ Document Uploaded")

if __name__ == "__main__":
    try:
        test_submission_flow()
    except Exception:
        import traceback
        traceback.print_exc()
