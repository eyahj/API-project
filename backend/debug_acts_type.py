from app.services.section_c_service import SectionCService
import json

service = SectionCService()
acts = service.get_medical_acts()
print(f"Type of acts: {type(acts)}")
if isinstance(acts, list):
    print(f"Length of acts list: {len(acts)}")
    if len(acts) > 0:
        print("First act example:")
        print(json.dumps(acts[0], indent=2))
else:
    print("Acts is NOT a list!")
    print(json.dumps(acts, indent=2)[:500])
