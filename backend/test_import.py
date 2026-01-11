import sys
sys.path.insert(0, '.')

try:
    from app.services.section_b_service import SectionBService
    print("SUCCESS: SectionBService imported")
except ImportError as e:
    print(f"ImportError: {e}")
    import traceback
    traceback.print_exc()
except Exception as e:
    print(f"Other Error: {e}")
    import traceback
    traceback.print_exc()
