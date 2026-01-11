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

def test_exclusions_has_items(client):
    """Test exclusions has items"""
    response = client.get('/api/v1/public/section-a/coverage-exclusions')
    data = json.loads(response.data)['data']
    assert 'exclusions' in data
    assert len(data['exclusions']) > 0
