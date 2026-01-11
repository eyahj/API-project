from app.main import create_app
from app.extensions import db
from app.models.submission import Submission, SubmissionDocument, StatusHistory, PlafondTransaction

app = create_app('development')

def create_tables():
    with app.app_context():
        print("Creating new tables...")
        db.create_all()
        print("Done.")

if __name__ == "__main__":
    create_tables()
