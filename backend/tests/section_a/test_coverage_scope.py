import pytest
import json
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from app.main import create_app

@pytest.fixture
def app():
    """Create and configure test app"""
    app = create_app()
    app.config['TESTING'] = True
    return app

@pytest.fixture
def client(app):
    """Create test client"""
    return app.test_client()

def test_coverage_scope_has_categories(client):
    """Test coverage scope has categories"""
    response = client.get('/api/v1/public/section-a/coverage-scope')
    data = json.loads(response.data)['data']
    assert 'categories' in data
    assert len(data['categories']) > 0
