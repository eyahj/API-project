from pathlib import Path

BASE = Path("backend")

paths = [
    BASE / "app/api/v1/public",
    BASE / "app/services",
    BASE / "app/data/section_a",
    BASE / "app/models",
    BASE / "app/utils",
    BASE / "tests/section_a",
]

files = [
    BASE / "app/main.py",
    BASE / "app/api/v1/router.py",
    BASE / "app/api/v1/public/section_a.py",
    BASE / "app/services/section_a_service.py",
    BASE / "app/utils/file_loader.py",
    BASE / "app/models/common.py",
    BASE / "app/data/section_a/overview.json",
    BASE / "app/data/section_a/coverage_scope.json",
    BASE / "app/data/section_a/coverage_exclusions.json",
    BASE / "app/data/section_a/key_concepts.json",
    BASE / "tests/section_a/test_overview.py",
    BASE / "tests/section_a/test_coverage_scope.py",
    BASE / "tests/section_a/test_exclusions.py",
    BASE / "tests/section_a/test_key_concepts.py",
    BASE / "requirements.txt",
    BASE / "README.md",
]

for path in paths:
    path.mkdir(parents=True, exist_ok=True)

for file in files:
    file.parent.mkdir(parents=True, exist_ok=True)
    file.touch(exist_ok=True)

print("✅ CNAM Section A project structure created successfully.")
