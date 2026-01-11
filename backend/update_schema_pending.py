from app.main import create_app
from app.extensions import db
from sqlalchemy import text

app = create_app('development')

def update_schema_pending():
    with app.app_context():
        try:
            sql = text("ALTER TABLE users ADD COLUMN plafond_pending FLOAT DEFAULT 0.0")
            db.session.execute(sql)
            print("Added column: plafond_pending")
            db.session.commit()
        except Exception as e:
            print(f"Column might already exist: {e}")

if __name__ == "__main__":
    update_schema_pending()
