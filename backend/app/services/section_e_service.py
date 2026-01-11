import json
import os
import math
from pathlib import Path

class SectionEService:
    def __init__(self):
        self.data_dir = Path(__file__).parent.parent / 'data' / 'section_e'

    def _load_json(self, filename):
        file_path = self.data_dir / filename
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            return None

    def load_public_hospitals(self):
        data = self._load_json('public_hospitals.json')
        if not data: return []
        hospitals = data.get('tunisia_public_hospitals', {}).get('hospitals', [])
        return [self._normalize_hospital(h) for h in hospitals]

    def _normalize_hospital(self, h):
        return {
            "id": f"hosp_{h.get('id')}",
            "name": h.get('name'),
            "nameAr": h.get('arabic_name'),
            "gouvernorat": h.get('governorate', '').upper(),
            "localite": h.get('city'),
            "adresse": h.get('address'),
            "categorie_prestataire": "Hôpital Public",
            "type": h.get('type'),
            "specialite": ", ".join(h.get('specialties', [])),
            "conventionne": "O",
            "apc": "NON",
            "geo": h.get('geo', {"lat": 36.8, "lng": 10.1}), # Fallback to Tunis for now if missing
            "servicesList": h.get('specialties', [])
        }

    def _normalize_provider(self, p):
        # Normalize fields from prestataires.json
        full_name = f"{p.get('PRENOM', '')} {p.get('NOM', '')}".strip()
        return {
            "id": hash(full_name + p.get('ADRESSE', '')), # Generate a simple ID
            "nom": p.get('NOM'),
            "prenom": p.get('PRENOM'),
            "name": full_name,
            "adresse": p.get('ADRESSE'),
            "localite": p.get('LOCALITE'),
            "gouvernorat": p.get('GOUVERNORAT', '').upper(),
            "specialite": p.get('specialite_fr'),
            "categorie_prestataire": p.get('categorie_fr'),
            "conventionne": p.get('CONVENTIONNé', 'N'),
            "apc": p.get('APC', 'NON'),
            "geo": p.get('geo') # May be null
        }

    def load_clinics(self):
        data = self._load_json('clinics.json')
        return data.get('clinics', []) if data and isinstance(data, dict) else []

    def load_providers(self):
        data = self._load_json('prestataires.json')
        if not isinstance(data, list): return []
        return [self._normalize_provider(p) for p in data]

    def _normalize_str(self, s):
        if not s: return ""
        # Basic normalization: lower case and replace common accented characters
        return s.lower().replace('é', 'e').replace('è', 'e').replace('à', 'a').replace('â', 'a').replace('î', 'i').replace('ï', 'i').replace('ô', 'o').replace('û', 'u')

    def get_clinic_by_id(self, clinic_id):
        clinics = self.load_clinics()
        return next((c for c in clinics if str(c.get('id')) == str(clinic_id)), None)

    def get_provider_by_id(self, provider_id):
        # Check hospitals first
        hospitals = self.load_public_hospitals()
        hosp = next((h for h in hospitals if str(h.get('id')) == str(provider_id)), None)
        if hosp: return hosp
        
        providers = self.load_providers()
        return next((p for p in providers if str(p.get('id')) == str(provider_id)), None)

    def search_clinics(self, filters):
        clinics = self.load_clinics()
        
        if filters.gouvernorat and filters.gouvernorat.lower() != 'all':
            clinics = [c for c in clinics if c.get('gouvernorat', '').upper() == filters.gouvernorat.upper()]
        
        if filters.search_query:
            query = self._normalize_str(filters.search_query)
            clinics = [c for c in clinics if query in self._normalize_str(c.get('name', ''))]
            
        return {
            "total": len(clinics),
            "clinics": clinics[filters.offset : filters.offset + filters.limit]
        }

    def search_providers(self, filters):
        all_results = []
        
        # Determine categories to search
        cat = filters.categorie.lower() if filters.categorie else 'all'
        
        # Add public hospitals if category matches or 'all'
        if cat in ['all', 'hopital_public', 'clinique']:
            all_results.extend(self.load_public_hospitals())
            
        # Add private providers if category matches or 'all'
        if cat not in ['hopital_public']:
            providers = self.load_providers()
            # If a specific category is requested (other than clinique/hopital), filter providers
            if cat != 'all' and cat != 'clinique' and cat != 'autre':
                providers = [p for p in providers if cat in self._normalize_str(p.get('categorie_prestataire', ''))]
            all_results.extend(providers)

        # Apply Filters
        if filters.gouvernorat and filters.gouvernorat.lower() != 'all':
            all_results = [r for r in all_results if r.get('gouvernorat', '').upper() == filters.gouvernorat.upper()]
            
        if filters.specialite and filters.specialite.lower() != 'all':
            spec = self._normalize_str(filters.specialite)
            all_results = [r for r in all_results if spec in self._normalize_str(r.get('specialite', ''))]
            
        if filters.search_query:
            q = self._normalize_str(filters.search_query)
            all_results = [r for r in all_results if q in self._normalize_str(r.get('name', '')) or q in self._normalize_str(r.get('localite', ''))]
            
        if filters.conventionne_only:
            all_results = [r for r in all_results if r.get('conventionne') == 'O']

        total = len(all_results)
        return {
            "total": total,
            "providers": all_results[filters.offset : filters.offset + filters.limit]
        }

    def get_governorate_stats(self):
        clinics = self.load_clinics()
        hospitals = self.load_public_hospitals()
        
        stats = {}
        for c in clinics:
            gov = c.get('gouvernorat', 'Inconnu').upper()
            if gov not in stats: stats[gov] = {"clinics": 0, "hospitals": 0, "providers": 0}
            stats[gov]["clinics"] += 1
            
        for h in hospitals:
            gov = h.get('gouvernorat', 'Inconnu').upper()
            if gov not in stats: stats[gov] = {"clinics": 0, "hospitals": 0, "providers": 0}
            stats[gov]["hospitals"] += 1
            
        return [{"name": k, "clinic_count": v["clinics"], "hospital_count": v["hospitals"]} for k, v in stats.items()]

    def get_tunisia_bounds(self):
        return {"min_lat": 30.0, "max_lat": 38.0, "min_lng": 7.0, "max_lng": 12.0}

    def calculate_bounds(self, entities):
        return self.get_tunisia_bounds()

    def cluster_nearby_entities(self, entities, threshold_km):
        return {"clusters": [], "individuals": entities}

# Singleton instance
section_e_service = SectionEService()
