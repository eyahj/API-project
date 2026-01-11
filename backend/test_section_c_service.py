from app.services.section_c_service import SectionCService

service = SectionCService()

print("--- Overview ---")
print(service.get_all_services())

print("\n--- Medical Acts (First 2) ---")
acts = service.get_medical_acts()
print(f"Total acts found: {len(acts)}")
if acts:
    for act in acts[:2]:
        print(act)

print("\n--- Hospitalizations (First 2) ---")
hosp = service.get_hospitalizations_list()
if hosp and 'specialties' in hosp:
    spec = hosp['specialties'][0]
    print(f"Specialty: {spec['name']}")
    if spec['acts']:
        print(spec['acts'][0])
