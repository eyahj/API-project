# Section A API - CNAM Documentation

Backend API for Section A: Understanding CNAM & Coverage

## Project Structure

```
backend/
├── app/              # Main application
│   ├── api/         # API routes
│   ├── services/    # Business logic
│   ├── data/        # Data files (JSON)
│   ├── models/      # Response schemas
│   └── utils/       # Utilities
├── tests/           # Test suite
├── requirements.txt # Dependencies
└── README.md        # This file
```

## Setup

1. Create virtual environment:
```bash
python -m venv venv
.\venv\Scripts\Activate.ps1  # Windows
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python -m flask --app app.main run
```

## API Endpoints

### Section A - Overview
- `GET /api/v1/public/section-a/overview` - Get CNAM overview
- `GET /api/v1/public/section-a/coverage-scope` - Get coverage scope
- `GET /api/v1/public/section-a/coverage-exclusions` - Get exclusions
- `GET /api/v1/public/section-a/key-concepts` - Get key concepts

## Testing

Run tests with pytest:
```bash
pytest tests/
```
