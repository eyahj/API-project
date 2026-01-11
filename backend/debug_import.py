import sys
from app.main import create_app
from manage import import_section_e

# Redirect stdout/stderr to file
sys.stdout = open('debug_log.txt', 'w', encoding='utf-8')
sys.stderr = sys.stdout

app = create_app()
with app.app_context():
    try:
        import_section_e()
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
