from flask import Flask
from flask_socketio import SocketIO, emit
from flask_cors import CORS
from vosk import Model, KaldiRecognizer
from translator import translate_eng_to_chinese, translate_chinese_to_eng
import sounddevice as sd
import queue
import json
import os
from gtts import gTTS
from pygame import mixer
import time
import threading
import uuid
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode='threading')

mixer.init()
q = queue.Queue()
translation_lock = threading.Lock()

# Models Path
path_en = r"E:\Seventh Smester\TalkMate\talkmate-ai\Backend\model\vosk-model"
path_zh = r"E:\Seventh Smester\TalkMate\talkmate-ai\Backend\model\vosk-model-cn"

print("--- Loading Models... Please wait ---")
try:
    model_en = Model(path_en)
    model_zh = Model(path_zh)
    rec_en = KaldiRecognizer(model_en, 16000)
    rec_zh = KaldiRecognizer(model_zh, 16000)
    
    
    rec_en.SetWords(True)
    rec_zh.SetWords(True)
    
    print("--- Both Models Loaded Successfully! ---")
except Exception as e:
    print(f"CRITICAL ERROR: {e}")

def callback(indata, frames, time, status):
    if status:
        print(f"Mic Status: {status}")
    q.put(bytes(indata))

def play_audio(text, lang):
    try:
        if not mixer.get_init():
            mixer.init()
        filename = f"speech_{uuid.uuid4().hex[:6]}.mp3"
        tts = gTTS(text=text, lang=lang)
        tts.save(filename)
        mixer.music.load(filename)
        mixer.music.play()
        while mixer.music.get_busy():
            time.sleep(0.1)
        mixer.music.unload()
        time.sleep(0.1)
        if os.path.exists(filename):
            os.remove(filename)
    except Exception as e:
        print(f"Audio Error: {e}")

def recognize_and_translate(mode):
    if mode == 'zh-to-en':
        current_rec = rec_zh
        src_lang, dest_lang = 'zh-CN', 'en'
        prompt = "Please speak in Chinese"
    else:
        current_rec = rec_en
        src_lang, dest_lang = 'en', 'zh-CN'
        prompt = "Please speak English"

    socketio.emit('status', {'msg': prompt})
    play_audio(prompt, 'zh-CN' if mode == 'zh-to-en' else 'en')
    
    mixer.quit() 
    time.sleep(0.3)

    with sd.RawInputStream(samplerate=16000, blocksize=8000, dtype='int16',
                           channels=1, callback=callback):
        
        while not q.empty(): q.get() 
        socketio.emit('status', {'msg': 'Listening...'})
        print(f"--- Listening Now ({mode}) ---")

        text = ""
        last_audio_time = time.time()
        
        while True:
            try:
                data = q.get(timeout=1.0) # Har second check karein
            except queue.Empty:
                # Agar 5 second tak bilkul khamoshi ho, toh jo suna hai translate kar dein
                if text.strip() != "":
                    print("Silence detected, processing partial speech...")
                    break
                continue

            if current_rec.AcceptWaveform(data):
                result = json.loads(current_rec.Result())
                text = result.get("text", "")
                if text.strip() != "":
                    break # Sentence complete ho gaya
            else:
                # Partial results ko check karte rahein
                partial = json.loads(current_rec.PartialResult())
                text = partial.get("partial", "")

            # Safety: Agar 15 second se zyada lamba sentence ho jaye toh force stop
            if time.time() - last_audio_time > 15 and text.strip() != "":
                print("Max time reached, processing...")
                break

        if text.strip() == "":
            return {"original": "None", "translated": "No speech detected"}

        print(f"Detected: {text}")
        socketio.emit('status', {'msg': f'Detected: {text}'})
        
        if mode == 'en-to-zh':
            translated = translate_eng_to_chinese(text)
        else:
            translated = translate_chinese_to_eng(text)
        
        print(f"Translated: {translated}")
        
        if not mixer.get_init(): mixer.init()
        play_audio(text, src_lang)
        play_audio(translated, dest_lang)
        
        return {"original": text, "translated": translated}

@socketio.on('start_translation')
def handle_translation(data):
    mode = data.get('mode', 'en-to-zh')
    print(f"Website request received! Mode: {mode}")
    
    if translation_lock.locked():
        try:
            translation_lock.release()
        except:
            pass

    def run_task():
        with translation_lock:
            try:
                result = recognize_and_translate(mode)
                socketio.emit('translation_result', result)
            except Exception as e:
                print(f"Translation Task Error: {e}")
                socketio.emit('status', {'msg': 'Error occurred. Try again.'})
            finally:
                if not mixer.get_init(): mixer.init()

    threading.Thread(target=run_task, daemon=True).start()

@socketio.on('connect')
def test_connect():
    print("Web client connected")
    emit('status', {'msg': 'Connected & Ready ✅'})

if __name__ == "__main__":
    socketio.run(app, port=5000, debug=False)