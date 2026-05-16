import pyttsx3

engine = pyttsx3.init()

def speak_text(text, lang='en'):
    # Awaaz ki speed thori kam rakhte hain taake samajh aaye
    engine.setProperty('rate', 150) 
    engine.say(text)
    engine.runAndWait()