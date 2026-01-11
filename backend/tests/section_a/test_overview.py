import pytest
import json
import sys
from pathlib import Path

# Add backend directory to Python path
backend_path = Path(__file__).parent.parent.parent
sys.path.insert(0, str(backend_path))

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

def test_section_a_overview(client):
    """Test overview endpoint"""
    response = client.get('/api/v1/public/section-a/overview')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] is True
    assert 'data' in data

def test_coverage_scope(client):
    """Test coverage scope endpoint"""
    response = client.get('/api/v1/public/section-a/coverage/scope')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] is True

def test_coverage_exclusions(client):
    """Test coverage exclusions endpoint"""
    response = client.get('/api/v1/public/section-a/coverage/exclusions')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] is True

def test_key_concepts(client):
    """Test key concepts endpoint"""
    response = client.get('/api/v1/public/section-a/key-concepts')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] is True
