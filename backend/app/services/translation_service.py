import requests
from flask import current_app

class TranslationService:
    @staticmethod
    def translate(text, target_lang, source_lang='fr'):
        """Translate text using LibreTranslate API"""
        if not text or target_lang == source_lang:
            return text
            
        url = current_app.config.get('LIBRETRANSLATE_URL', 'https://libretranslate.de/translate')
        api_key = current_app.config.get('LIBRETRANSLATE_API_KEY')
        
        try:
            payload = {
                "q": text,
                "source": source_lang,
                "target": target_lang,
                "format": "text"
            }
            if api_key:
                payload["api_key"] = api_key
                
            response = requests.post(url, json=payload, timeout=5)
            response.raise_for_status()
            
            return response.json().get('translatedText', text)
        except Exception as e:
            print(f"Translation error: {e}")
            return text # Fallback to original text

    @staticmethod
    def translate_dict(data, fields, target_lang, source_lang='fr'):
        """Translate specific fields in a dictionary"""
        if target_lang == source_lang:
            return data
            
        translated_data = data.copy()
        for field in fields:
            if field in data and isinstance(data[field], str):
                translated_data[field] = TranslationService.translate(data[field], target_lang, source_lang)
        return translated_data
