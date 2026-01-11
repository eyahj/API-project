# backend/tests/section_b/test_filieres.py
# Tests for Section B - Filières

import pytest
import json

def test_get_all_filieres(client):
    '''Test GET /api/v1/public/filieres'''
    response = client.get('/api/v1/public/filieres')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert data['data']['total'] == 3
    assert len(data['data']['filieres']) == 3

def test_get_filiere_private_detail(client):
    '''Test GET /api/v1/public/filieres/private'''
    response = client.get('/api/v1/public/filieres/private')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['success'] is True
    assert data['data']['id'] == 'private'
    assert 'exceptions_no_referral_needed' in data['data']

def test_compare_filieres(client):
    '''Test GET /api/v1/public/filieres/compare'''
    response = client.get('/api/v1/public/filieres/compare')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert 'comparison' in data['data']

def test_recommend_filiere(client):
    '''Test POST /api/v1/public/filieres/recommend'''
    payload = {
        "answers": {
            "budget": "limited",
            "preference": "private",
            "can_advance_money": False,
            "priority": "cost"
        }
    }
    
    response = client.post(
        '/api/v1/public/filieres/recommend',
        data=json.dumps(payload),
        content_type='application/json'
    )
    
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'recommendation' in data['data']
    assert 'primary' in data['data']['recommendation']
