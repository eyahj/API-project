import json
import os
from pathlib import Path

class SectionFService:
    def __init__(self):
        self.data_dir = Path(__file__).parent.parent / 'data' / 'section_f'

    def _load_json(self, filename):
        file_path = self.data_dir / filename
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filename}: {e}")
            return None

    def get_categories(self):
        data = self._load_json('categories.json')
        return data if data else []

    def get_documents(self, category=None):
        docs = []
        categories = self.get_categories()
        
        target_cats = [c['id'] for c in categories]
        if category:
            if category in target_cats:
                target_cats = [category]
            else:
                return {"documents": []}
        
        for cat_id in target_cats:
            cat_dir = self.data_dir / cat_id
            if cat_dir.exists() and cat_dir.is_dir():
                for file_path in cat_dir.glob('*.json'):
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            doc = json.load(f)
                            # Add category info if missing
                            if 'category' not in doc:
                                doc['category'] = cat_id
                            docs.append(doc)
                    except Exception:
                        continue
                        
        return docs

    def get_document_details(self, doc_id):
        # We need to search across all categories to find the doc
        # Optimization: could cache or index, but for now simple traversal
        all_docs = self.get_documents()
        return next((d for d in all_docs if d.get('id') == doc_id), None)

    def search_documents(self, query):
        if not query: return []
        
        query = query.lower()
        all_docs = self.get_documents()
        results = [
            d for d in all_docs 
            if query in d.get('title', '').lower() or 
               query in d.get('description', '').lower() or
               query in d.get('id', '').lower()
        ]
        return results

# Singleton instance
section_f_service = SectionFService()
