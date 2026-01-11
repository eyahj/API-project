import json
from pathlib import Path


BASE_PATH = Path(__file__).resolve().parent.parent / "data"


def load_json(relative_path: str):
    file_path = BASE_PATH / relative_path
    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)

