from deep_translator import GoogleTranslator

def translate_eng_to_chinese(english_text):
    """English text ko Chinese (Simplified) mein translate karta hai"""
    try:
        if not english_text.strip():
            return ""
        translation = GoogleTranslator(source='en', target='zh-CN').translate(english_text)
        return translation
    except Exception as e:
        print(f"Translation Error (EN->ZH): {e}")
        return "Translation Error"

def translate_chinese_to_eng(chinese_text):
    """Chinese text ko English mein translate karta hai"""
    try:
        if not chinese_text.strip():
            return ""
        # source='zh-CN' ka matlab hai Chinese Simplified
        translation = GoogleTranslator(source='zh-CN', target='en').translate(chinese_text)
        return translation
    except Exception as e:
        print(f"Translation Error (ZH->EN): {e}")
        return "翻译错误 (Translation Error)"