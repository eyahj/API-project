"""
Unit tests for Section D: Medications & Medical Devices
"""

import pytest
from flask import Flask
from app.api.v1.public.section_d import section_d_bp
from app.services.section_d_service import SectionDService


@pytest.fixture
def app():
    """Create Flask app for testing"""
    app = Flask(__name__)
    app.register_blueprint(section_d_bp, url_prefix='/api/v1/public')
    return app


@pytest.fixture
def client(app):
    """Create test client"""
    return app.test_client()


@pytest.fixture
def service():
    """Create service instance"""
    return SectionDService()


# ============= MEDICATION TESTS =============

class TestMedicationEndpoints:
    """Test medication-related endpoints"""
    
    def test_get_all_medications(self, client):
        """Test GET /medications"""
        response = client.get('/api/v1/public/medications')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'total' in data
        assert 'page' in data
        assert 'medications' in data
        assert isinstance(data['medications'], list)
    
    def test_get_medications_pagination(self, client):
        """Test medication pagination"""
        response = client.get('/api/v1/public/medications?page=1&per_page=10')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['page'] == 1
        assert data['per_page'] == 10
        assert len(data['medications']) <= 10
    
    def test_get_medications_covered_only(self, client):
        """Test filtering covered medications only"""
        response = client.get('/api/v1/public/medications?covered_only=true')
        assert response.status_code == 200
        
        data = response.get_json()
        for med in data['medications']:
            assert med['is_covered'] is True
    
    def test_get_medications_by_category(self, client):
        """Test filtering by category"""
        response = client.get('/api/v1/public/medications?category=E')
        assert response.status_code == 200
        
        data = response.get_json()
        for med in data['medications']:
            assert med['categorie'] == 'E'
    
    def test_search_medications(self, client):
        """Test POST /medications/search"""
        response = client.get('/api/v1/public/medications/search?q=paracetamol')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'query' in data
        assert 'count' in data
        assert 'results' in data
        assert data['query'].lower() == 'paracetamol'
    
    def test_search_medications_no_query(self, client):
        """Test search without query parameter"""
        response = client.get('/api/v1/public/medications/search')
        assert response.status_code == 400
        
        data = response.get_json()
        assert 'error' in data
    
    def test_get_medication_by_code(self, client, service):
        """Test GET /medications/<code>"""
        # Get a valid code first
        meds = service.medications[:1]
        if not meds:
            pytest.skip("No medications available")
        
        code = meds[0].get('CODE_PCT')
        response = client.get(f'/api/v1/public/medications/{code}')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['code_pct'] == code
        assert 'reimbursement_details' in data
    
    def test_get_medication_not_found(self, client):
        """Test medication not found"""
        response = client.get('/api/v1/public/medications/INVALID_CODE')
        assert response.status_code == 404
    
    def test_get_medication_alternatives(self, client, service):
        """Test GET /medications/<code>/alternatives"""
        # Find a medication with DCI
        med_with_dci = None
        for med in service.medications:
            if med.get('DCI'):
                med_with_dci = med
                break
        
        if not med_with_dci:
            pytest.skip("No medications with DCI found")
        
        code = med_with_dci.get('CODE_PCT')
        response = client.get(f'/api/v1/public/medications/{code}/alternatives')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'original' in data
        assert 'dci' in data
        assert 'alternatives' in data
    
    def test_get_medications_by_dci(self, client, service):
        """Test GET /medications/by-dci/<dci>"""
        # Get a valid DCI
        dci = None
        for med in service.medications:
            if med.get('DCI'):
                dci = med.get('DCI')
                break
        
        if not dci:
            pytest.skip("No DCI found")
        
        response = client.get(f'/api/v1/public/medications/by-dci/{dci}')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['dci'] == dci
        assert 'medications' in data
    
    def test_get_medication_stats(self, client):
        """Test GET /medications/stats"""
        response = client.get('/api/v1/public/medications/stats')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'total_medications' in data
        assert 'covered_medications' in data
        assert 'categories' in data
        assert 'price_stats' in data


# ============= MEDICAL DEVICES TESTS =============

class TestDeviceEndpoints:
    """Test medical device-related endpoints"""
    
    def test_get_all_devices(self, client):
        """Test GET /devices"""
        response = client.get('/api/v1/public/devices')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'count' in data
        assert 'devices' in data
        assert isinstance(data['devices'], list)
    
    def test_get_devices_by_category(self, client):
        """Test filtering devices by category"""
        response = client.get('/api/v1/public/devices?category=oxygen_therapy')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'filters' in data
        assert data['filters']['category'] == 'oxygen_therapy'
    
    def test_get_devices_by_age_group(self, client):
        """Test filtering devices by age group"""
        response = client.get('/api/v1/public/devices?age_group=child')
        assert response.status_code == 200
        
        data = response.get_json()
        for device in data['devices']:
            if 'age_group' in device and device['age_group']:
                assert device['age_group'] == 'child'
    
    def test_search_devices(self, client):
        """Test GET /devices/search"""
        response = client.get('/api/v1/public/devices/search?q=prothese')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'query' in data
        assert 'count' in data
        assert 'results' in data
    
    def test_search_devices_no_query(self, client):
        """Test search without query"""
        response = client.get('/api/v1/public/devices/search')
        assert response.status_code == 400
    
    def test_get_device_by_code(self, client, service):
        """Test GET /devices/<code>"""
        devices = service.get_devices()
        if not devices:
            pytest.skip("No devices available")
        
        code = devices[0]['code']
        response = client.get(f'/api/v1/public/devices/{code}')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['code'] == code
    
    def test_get_device_not_found(self, client):
        """Test device not found"""
        response = client.get('/api/v1/public/devices/INVALID_CODE')
        assert response.status_code == 404
    
    def test_get_device_categories(self, client):
        """Test GET /devices/categories"""
        response = client.get('/api/v1/public/devices/categories')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'main_categories' in data
        assert 'device_types' in data
    
    def test_get_device_stats(self, client):
        """Test GET /devices/stats"""
        response = client.get('/api/v1/public/devices/stats')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'total_devices' in data
        assert 'categories_count' in data


# ============= SERVICE TESTS =============

class TestSectionDService:
    """Test service methods directly"""
    
    def test_service_initialization(self, service):
        """Test service loads data correctly"""
        assert isinstance(service.medications, list)
        assert isinstance(service.devices, dict)
    
    def test_get_reimbursement_rate(self, service):
        """Test reimbursement rate extraction"""
        test_med = {'TAUX_DE_REMBOURSEMENT': '70%'}
        assert service._get_reimbursement_rate(test_med) == 70
        
        test_med2 = {'TAUX_DE_REMBOURSEMENT': '0%'}
        assert service._get_reimbursement_rate(test_med2) == 0
    
    def test_format_medication(self, service):
        """Test medication formatting"""
        test_med = {
            'CODE_PCT': '123',
            'NOM_COMMERCIAL': 'Test Med',
            'DCI': 'TEST',
            'PRIX_PUBLIC': 10.5,
            'TARIF_REFERENCE': 10.0,
            'CATEGORIE': 'E',
            'TAUX_DE_REMBOURSEMENT': '70%',
            'AP': 'N'
        }
        
        formatted = service._format_medication(test_med)
        assert formatted['code_pct'] == '123'
        assert formatted['is_covered'] is True
        assert formatted['autorisation_prealable'] is False
    
    def test_medication_search(self, service):
        """Test medication search functionality"""
        if not service.medications:
            pytest.skip("No medications available")
        
        # Get first medication name
        first_med = service.medications[0]
        name = first_med.get('NOM_COMMERCIAL', '').split()[0]
        
        results = service.search_medications(name, limit=10)
        assert len(results) <= 10
    
    def test_get_device_categories(self, service):
        """Test device categories retrieval"""
        categories = service.get_device_categories()
        assert 'main_categories' in categories
        assert 'device_types' in categories


# ============= INTEGRATION TESTS =============

class TestIntegration:
    """Integration tests for complete workflows"""
    
    def test_medication_workflow(self, client, service):
        """Test complete medication lookup workflow"""
        if not service.medications:
            pytest.skip("No medications available")
        
        # 1. Search for medication
        search_term = "ACICLOVIR"
        response = client.get(f'/api/v1/public/medications/search?q={search_term}')
        assert response.status_code == 200
        
        results = response.get_json()['results']
        if not results:
            pytest.skip("No search results")
        
        # 2. Get details
        code = results[0]['code_pct']
        response = client.get(f'/api/v1/public/medications/{code}')
        assert response.status_code == 200
        
        # 3. Get alternatives
        response = client.get(f'/api/v1/public/medications/{code}/alternatives')
        assert response.status_code == 200
    
    def test_device_workflow(self, client, service):
        """Test complete device lookup workflow"""
        devices = service.get_devices()
        if not devices:
            pytest.skip("No devices available")
        
        # 1. Get all devices
        response = client.get('/api/v1/public/devices')
        assert response.status_code == 200
        
        # 2. Search devices
        response = client.get('/api/v1/public/devices/search?q=prothese')
        assert response.status_code == 200
        
        # 3. Get categories
        response = client.get('/api/v1/public/devices/categories')
        assert response.status_code == 200


if __name__ == '__main__':
    pytest.main([__file__, '-v'])