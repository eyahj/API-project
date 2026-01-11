import json
import os
import unicodedata
from pathlib import Path

class SectionCService:
    def __init__(self):
        self.data_dir = Path(__file__).parent.parent / 'data' / 'section_c'

    def _load_json(self, filename):
        file_path = self.data_dir / filename
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            return None

    def normalize_text(self, text):
        if not text:
            return ""
        # Remove accents and convert to lowercase
        text = unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8').lower()
        # Replace hyphens with underscores for ID matching if needed
        return text.replace('-', '_')

    def get_all_services(self):
        """Get overview of all 4 service types for the frontend overview page"""
        consultations_data = self._load_json('consultations.json') or {}
        hospitalizations_data = self._load_json('hospitalisations.json') or {}
        medical_acts_data = self._load_json('actes_medicaux.json') or {}
        apci_data = self._load_json('apci.json') or {}

        # Consultations: totals are in 'category'
        consult_meta = consultations_data.get('category', {})
        # APCI: root level 'category'
        apci_meta = apci_data.get('category', {})

        return {
            "consultations": {
                "description": consult_meta.get('description', "Consultations chez prestataires conventionnés"),
                "total_services": consult_meta.get('total_services', len(consultations_data.get('services', [])))
            },
            "hospitalizations": {
                "description": hospitalizations_data.get('description', "Liste officielle des hospitalisations prises en charge"),
                "total_acts": hospitalizations_data.get('total_acts', 0)
            },
            "medical_acts": {
                "description": medical_acts_data.get('description', "Nomenclature officielle des actes médicaux et paramédicaux"),
                "total_acts": medical_acts_data.get('total_acts', ">2000")
            },
            "apci": {
                "description": apci_meta.get('description', "Maladies chroniques couvertes à 100%"),
                "total_diseases": apci_meta.get('total_services', len(apci_data.get('services', [])))
            }
        }

    def get_service_coverage(self, service_id):
        """Mock coverage check for a service"""
        return {"service_id": service_id, "covered": True, "rate": "80-100%"}

    def get_consultations_list(self):
        return self._load_json('consultations.json')

    def get_hospitalizations_list(self):
        return self._load_json('hospitalisations.json')

    def get_hospitalizations_by_specialty(self, specialty_id):
        data = self.get_hospitalizations_list()
        if not data: return None
        specialties = data.get('specialties', [])
        return next((s for s in specialties if s.get('id') == specialty_id), None)

    def search_hospitalization_by_code(self, code):
        data = self.get_hospitalizations_list()
        if not data: return None
        for specialty in data.get('specialties', []):
            for act in specialty.get('acts', []):
                if act.get('code') == code:
                    return {**act, "specialty": specialty.get('name')}
        return None

    def get_medical_acts(self):
        data = self._load_json('actes_medicaux.json')
        if not data: return []
        return self._flatten_medical_acts(data)

    def _flatten_medical_acts(self, data):
        """Deeply navigate the nested actes_medicaux.json to find all acts"""
        flat_acts = []
        
        # Structure: cnam_tunisie -> repertoire_actes -> categories
        categories_root = data.get('cnam_tunisie', {}).get('repertoire_actes', {}).get('categories', {})
        
        if not categories_root:
            # Fallback for old/sample structure if root is missing
            categories = data.get('sample_categories', {})
            for cat_key, cat_value in categories.items():
                category_name = cat_value.get('title', cat_key)
                acts = cat_value.get('acts', [])
                for act in acts:
                    flat_acts.append({
                        **act,
                        "category": cat_key,
                        "category_name": category_name,
                        "name": act.get('name', act.get('description', 'Acte sans nom'))
                    })
            return flat_acts

        def traverse(node, node_key, last_known_title):
            # Human readable name for this node (if present)
            this_node_title = node.get('nom') or node.get('title') if isinstance(node, dict) else None
            # The title to pass down: use this node's title if it exists, otherwise use last known
            title_to_pass = this_node_title or last_known_title
            
            if isinstance(node, list):
                for item in node:
                    if isinstance(item, dict) and 'code' in item:
                        # Use the immediate parent key (node_key) as category ID if it's meaningful
                        cat_id = node_key if node_key not in ['actes', 'chapitres', 'sous_chapitres'] else title_to_pass
                        flat_acts.append({
                            **item,
                            "category": cat_id.lower().replace(' ', '_'),
                            "category_name": title_to_pass,
                            "name": item.get('description', item.get('name', 'Acte sans nom')),
                            "name_ar": item.get('name_ar')
                        })
                    elif isinstance(item, (list, dict)):
                        traverse(item, node_key, title_to_pass)
            elif isinstance(node, dict):
                for k, v in node.items():
                    if k not in ['nom', 'title', 'page', 'version', 'total_actes', 'date_extraction', 'source']:
                        traverse(v, k, title_to_pass)

        for cat_key, cat_val in categories_root.items():
            traverse(cat_val, cat_key, cat_key.replace('_', ' ').capitalize())
                                
        return flat_acts

    def get_medical_acts_by_category(self, category_id):
        # Flatten and filter by category for simplicity in this migration
        all_acts = self._flatten_medical_acts(self.get_medical_acts() or {})
        return [act for act in all_acts if act.get('category') == category_id]

    def search_medical_act_by_code(self, code):
        all_acts = self._flatten_medical_acts(self.get_medical_acts() or {})
        return next((act for act in all_acts if act.get('code') == code), None)

    def check_prior_approval(self, code):
        act = self.search_medical_act_by_code(code) or self.search_hospitalization_by_code(code)
        if act:
            coverage = act.get('coverage', {})
            pa = coverage.get('prior_approval')
            if pa is None:
                pec = act.get('prise_en_charge', '')
                pa = "Accord Préalable" in pec or "AP" in pec or coverage.get('prior_approval', False)
            
            return {"code": code, "requires_prior_approval": pa, "details": act}
        return {"code": code, "requires_prior_approval": False, "note": "Act not found"}

    def get_apci_list(self):
        return self._load_json('apci.json')

    def get_apci_disease(self, apci_id):
        data = self.get_apci_list()
        services = data.get('services', []) if data else []
        return next((s for s in services if s.get('id') == apci_id), None)

    def check_apci_eligibility(self, disease_query):
        if not disease_query:
            return {"is_eligible": False}
            
        data = self.get_apci_list()
        services = data.get('services', []) if data else []
        query = self.normalize_text(disease_query)
        
        for s in services:
            if query in self.normalize_text(s.get('id', '')) or \
               query in self.normalize_text(s.get('name', '')) or \
               query in self.normalize_text(s.get('name_ar', '')):
                return {
                    "is_eligible": True,
                    "disease": s,
                    "note": "Couverture complète 100% pour cette affection"
                }
                
        return {"is_eligible": False, "query": disease_query}

    def search_services(self, query, category=None):
        if not query: return {"results": [], "count": 0}
        query = self.normalize_text(query)
        # Placeholder for global search if needed
        return {"results": [], "count": 0}

# Singleton instance
section_c_service = SectionCService()
