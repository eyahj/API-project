
"""
Tests for Section C - Services & Medical Acts
"""
import sys
import os
import pytest

# Add the project root to the Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')))

from app.main import app

client = app.test_client()


def test_get_all_services():
    """Test getting all services overview"""
    response = client.get("/api/v1/section-c/services")
    assert response.status_code == 200
    data = response.json()
    assert "consultations" in data
    assert "hospitalizations" in data
    assert "apci" in data


def test_get_service_coverage_consultation():
    """Test checking coverage for a consultation"""
    response = client.get("/api/v1/section-c/services/consultation_generaliste_cabinet")
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] == "consultation_generaliste_cabinet"
    assert data["service_type"] == "consultation"
    assert data["is_covered"] == True


def test_get_service_coverage_apci():
    """Test checking coverage for an APCI disease"""
    response = client.get("/api/v1/section-c/services/apci_diabete")
    assert response.status_code == 200
    data = response.json()
    assert data["service_id"] == "apci_diabete"
    assert data["service_type"] == "apci"
    assert data["is_covered"] == True
    assert data["coverage_rate"] == 100


def test_search_services():
    """Test searching for services"""
    response = client.get("/api/v1/section-c/services/search?q=diabète")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    assert any("diabète" in item["name"].lower() for item in data)


def test_get_apci_list():
    """Test getting APCI diseases list"""
    response = client.get("/api/v1/section-c/apci")
    assert response.status_code == 200
    data = response.json()
    assert "category" in data
    assert "services" in data
    assert len(data["services"]) > 0


def test_get_apci_disease():
    """Test getting a specific APCI disease"""
    response = client.get("/api/v1/section-c/apci/apci_diabete")
    assert response.status_code == 200
    data = response.json()
    assert "id" in data
    assert data["id"] == "apci_diabete"
    assert "name" in data


def test_check_apci_eligibility():
    """Test checking APCI eligibility"""
    response = client.get("/api/v1/section-c/apci/eligibility?disease=diabète")
    assert response.status_code == 200
    data = response.json()
    assert "is_eligible" in data


def test_service_not_found():
    """Test handling of non-existent service"""
    response = client.get("/api/v1/section-c/services/non_existent_service")
    assert response.status_code == 404


def test_get_hospitalizations():
    """Test getting hospitalizations list"""
    response = client.get("/api/v1/section-c/hospitalizations")
    assert response.status_code == 200
    data = response.json()
    assert "specialties" in data
    assert len(data["specialties"]) > 0


def test_get_medical_acts():
    """Test getting medical acts"""
    response = client.get("/api/v1/section-c/medical-acts")
    assert response.status_code == 200
    data = response.json()
    assert "major_categories" in data
    assert len(data["major_categories"]) > 0
