import requests

def test_section_f():
    base_url = "http://localhost:5000/api/v1/public/section-f"
    
    # Test categories
    r = requests.get(f"{base_url}/categories")
    data = r.json().get('data')
    print(f"Categories response type: {type(data)}")
    if isinstance(data, list):
        print(f"PASS: Categories is a list with {len(data)} items")
    else:
        print(f"FAIL: Categories is {type(data)}")

    # Test documents
    r = requests.get(f"{base_url}/")
    data = r.json().get('data')
    print(f"Documents response type: {type(data)}")
    if isinstance(data, list):
        print(f"PASS: Documents is a list with {len(data)} items")
    else:
        print(f"FAIL: Documents is {type(data)}")

if __name__ == "__main__":
    test_section_f()
