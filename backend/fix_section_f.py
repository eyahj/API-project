from app.main import create_app
from app.extensions import db
from app.models.db_models import Document, ContentBlock
from manage import import_section_f
import os

app = create_app(os.getenv('FLASK_CONFIG') or 'default')

with app.app_context():
    print("Refreshing Section F with CORRECT path...")
    
    # Clear old data
    try:
        db.session.query(Document).delete()
        db.session.query(ContentBlock).filter_by(section='F').delete()
        db.session.commit()
    except Exception as e:
        print(f"Error clearing: {e}")
        db.session.rollback()

    # Re-import
    try:
        import_section_f()
        print("Done.")
    except Exception as e:
        print(f"Error importing: {e}")
