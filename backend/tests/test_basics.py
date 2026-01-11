from flask import current_app

def test_app_exists(app):
    assert current_app is not None

def test_app_is_testing(app):
    assert current_app.config['TESTING']

def test_health_check(client):
    response = client.get('/api/v1/health')
    assert response.status_code == 200
    json_response = response.get_json()
    assert json_response['status'] == 'healthy'
