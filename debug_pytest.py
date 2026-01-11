import sys
import os
from pathlib import Path

# Add backend to sys.path
backend_path = Path(__file__).parent.absolute() / 'backend'
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

print(f"DEBUG: Current Working Directory: {os.getcwd()}")
print(f"DEBUG: sys.path: {sys.path}")

try:
    from app.services.section_b_service import section_b_service
    print("DEBUG: Successfully imported section_b_service from app.services")
except ImportError as e:
    print(f"DEBUG: ImportError: {e}")
    import traceback
    traceback.print_exc()

import pytest
sys.exit(pytest.main(["backend/tests/section_b/test_filieres.py"]))
