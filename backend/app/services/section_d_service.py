import json
import os
import unicodedata
from pathlib import Path

class SectionDService:
    def __init__(self):
        self.data_dir = Path(__file__).parent.parent / 'data' / 'section_d'

    def _load_json(self, filename):
        file_path = self.data_dir / filename
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            return None

    def normalize_text(self, text):
        if not text: return ""
        return unicodedata.normalize('NFD', text).encode('ascii', 'ignore').decode('utf-8').lower()

    def _normalize_med_data(self, m):
        if not m: return None
        # Deep copy to avoid mutating original if needed, though here we just return a new dict
        taux_str = m.get('TAUX_DE_REMBOURSEMENT', '0%')
        try:
            taux = int(taux_str.replace('%', ''))
        except:
            taux = 0
            
        return {
            "code": m.get('CODE_PCT'),
            "name": m.get('NOM_COMMERCIAL'),
            "price": m.get('PRIX_PUBLIC'),
            "reference_price": m.get('TARIF_REFERENCE'),
            "category": m.get('CATEGORIE'),
            "dci": m.get('DCI'),
            "ap": m.get('AP'),
            "galenic_form": m.get('FORME_GALENIQUE'),
            "dosage": m.get('DOSAGE'),
            "presentation": m.get('PRESENTATION'),
            "laboratoire": m.get('LABORATOIRE', 'N/A'),
            "reimbursement": taux,
            # Supporting old keys for frontend compatibility during transition if needed
            "CODE_PCT": m.get('CODE_PCT'),
            "NOM_COMMERCIAL": m.get('NOM_COMMERCIAL'),
            "PRIX_PUBLIC_TTC": m.get('PRIX_PUBLIC'),
            "TAUX_REMB": taux,
            "CATEGORIE": m.get('CATEGORIE'),
            "DCI": m.get('DCI'),
            "DOSAGE": m.get('DOSAGE'),
            "PRESENTATION": m.get('PRESENTATION'),
            "LABORATOIRE": m.get('LABORATOIRE', 'N/A'),
            "type": m.get('FORME_GALENIQUE')
        }

    def get_medications(self, page=1, per_page=50, covered_only=False, category=None, med_type=None, lang='fr'):
        data = self._load_json('medications.json')
        if not data: return {"total": 0, "medications": []}
        
        meds = data.get('medicaments', [])
        if covered_only:
            meds = [m for m in meds if m.get('TAUX_DE_REMBOURSEMENT', '0%') != '0%']
        if category:
            meds = [m for m in meds if m.get('CATEGORIE') == category]
        if med_type:
            meds = [m for m in meds if m.get('FORME_GALENIQUE') == med_type]
        
        start = (page - 1) * per_page
        end = start + per_page
        
        normalized_meds = [self._normalize_med_data(m) for m in meds[start:end]]
        
        return {
            "total": len(meds),
            "page": page,
            "per_page": per_page,
            "medications": normalized_meds,
            "items": normalized_meds
        }

    def search_medications(self, query, covered_only=False, med_type=None, limit=20, lang='fr'):
        data = self._load_json('medications.json')
        if not data: return []
        
        query = self.normalize_text(query)
        meds = data.get('medicaments', [])
        
        results = []
        for m in meds:
            name = self.normalize_text(m.get('NOM_COMMERCIAL', ''))
            dci = self.normalize_text(m.get('DCI', ''))
            if query in name or query in dci:
                if covered_only and m.get('TAUX_DE_REMBOURSEMENT', '0%') == '0%':
                    continue
                if med_type and m.get('FORME_GALENIQUE') != med_type:
                    continue
                results.append(self._normalize_med_data(m))
                if len(results) >= limit: break
        return results

    def get_medication_types(self):
        data = self._load_json('medications.json')
        if not data: return []
        meds = data.get('medicaments', [])
        types = sorted(list(set(m.get('FORME_GALENIQUE') for m in meds if m.get('FORME_GALENIQUE'))))
        return types

    def get_medication_by_code(self, code_pct, lang='fr'):
        data = self._load_json('medications.json')
        if not data: return None
        med = next((m for m in data.get('medicaments', []) if m.get('CODE_PCT') == code_pct), None)
        return self._normalize_med_data(med)

    def get_alternatives(self, code_pct, include_original=False, cheaper_only=False):
        original = self.get_medication_by_code(code_pct)
        if not original: return None
        
        dci = original.get('DCI')
        if not dci: return []
        
        data = self._load_json('medications.json')
        meds = data.get('medicaments', [])
        
        alternatives = [m for m in meds if m.get('DCI') == dci]
        if not include_original:
            alternatives = [m for m in alternatives if m.get('CODE_PCT') != code_pct]
        if cheaper_only:
            price = original.get('PRIX_PUBLIC', float('inf'))
            alternatives = [m for m in alternatives if m.get('PRIX_PUBLIC', float('inf')) < price]
            
        return alternatives

    def get_medications_by_dci(self, dci, sort_by='price', covered_only=False):
        data = self._load_json('medications.json')
        if not data: return []
        
        dci = dci.upper()
        meds = [m for m in data.get('medicaments', []) if m.get('DCI') == dci]
        
        if covered_only:
            meds = [m for m in meds if m.get('TAUX_DE_REMBOURSEMENT', '0%') != '0%']
            
        if sort_by == 'price':
            meds.sort(key=lambda x: x.get('PRIX_PUBLIC', 0))
        return meds

    def get_medication_stats(self):
        data = self._load_json('medications.json')
        if not data: return {}
        meds = data.get('medicaments', [])
        return {
            "total_count": len(meds),
            "covered_count": len([m for m in meds if m.get('TAUX_DE_REMBOURSEMENT', '0%') != '0%']),
            "categories": {cat: len([m for m in meds if m.get('CATEGORIE') == cat]) for cat in ['E', 'V', 'I']}
        }

    def _get_all_devices(self, data):
        if not data: return []
        devices_root = data.get('medical_devices', {})
        all_devices = []

        def traverse(node, current_cat, root_cat=None):
            if isinstance(node, list):
                for item in node:
                    if isinstance(item, dict):
                        # Ensure name matches frontend expectation (some items might use 'description')
                        item['name'] = item.get('name', item.get('description', 'Produit sans nom'))
                        item['category'] = item.get('category', current_cat)
                        item['root_category'] = root_cat or current_cat
                        all_devices.append(item)
            elif isinstance(node, dict):
                for k, v in node.items():
                    # k is the category or sub-category name
                    cat_name = k.replace('_', ' ').capitalize()
                    # Use the first level key as root_cat
                    traverse(v, cat_name, root_cat=root_cat or cat_name)

        traverse(devices_root, "Général")
        return all_devices

    def get_devices(self, category=None, device_type=None, age_group=None):
        data = self._load_json('devices.json')
        devices = self._get_all_devices(data)
        
        if category:
            category_lower = category.lower()
            devices = [d for d in devices if category_lower in d.get('category', '').lower() or category_lower in d.get('root_category', '').lower()]
        
        if device_type:
            devices = [d for d in devices if d.get('type') == device_type]
            
        return devices

    def get_device_types(self, category=None):
        data = self._load_json('devices.json')
        devices = self._get_all_devices(data)
        
        if category:
            devices = [d for d in devices if category.lower() in d.get('category', '').lower()]
            
        types = sorted(list(set(d.get('type') for d in devices if d.get('type'))))
        return types

    def search_devices(self, query, limit=20):
        data = self._load_json('devices.json')
        devices = self._get_all_devices(data)
        
        query = self.normalize_text(query)
        results = []
        for d in devices:
            name = self.normalize_text(d.get('name', ''))
            code = self.normalize_text(d.get('code', ''))
            if query in name or query in code:
                results.append(d)
                if len(results) >= limit: break
        return results

    def get_device_by_code(self, code):
        data = self._load_json('devices.json')
        devices = self._get_all_devices(data)
        return next((d for d in devices if d.get('code') == code), None)

    def get_device_categories(self):
        data = self._load_json('devices.json')
        if not data: return {"main_categories": {}}
        
        all_devices = self._get_all_devices(data)
        
        # Count devices by root category
        counts = {}
        for d in all_devices:
            root = d.get('root_category', 'Général')
            counts[root] = counts.get(root, 0) + 1
            
        return {"main_categories": counts}

    def get_device_stats(self):
        data = self._load_json('devices.json')
        if not data: return {}
        
        devices_map = data.get('medical_devices', {})
        total_count = sum(len(items) for items in devices_map.values())
        categories = {k: len(v) for k, v in devices_map.items()}
            
        return {
            "total_count": total_count,
            "categories": categories
        }

# Singleton instance
section_d_service = SectionDService()
