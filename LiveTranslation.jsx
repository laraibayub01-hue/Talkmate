import React, { useState, useRef, useEffect } from "react";
import { FaMicrophone, FaExchangeAlt, FaSpinner, FaHistory } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import io from 'socket.io-client';

// Firebase Imports (Bilkul unchanged)
import { db, auth } from "./firebase"; 
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const socket = io("http://127.0.0.1:5000", {
  transports: ["polling", "websocket"],
});

const LiveTranslation = () => {
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("Ready");
  const [isChineseMode, setIsChineseMode] = useState(false);

  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    socket.on("connect", () => setStatus("Connected & Ready ✅"));
    socket.on("status", (data) => setStatus(data.msg));
    
    // --- CORE LOGIC (Safely Maintained) ---
    socket.on("translation_result", async (data) => {
      if (data) {
        setLogs((prev) => [data, ...prev]);

        try {
          const user = auth.currentUser;
          if (user) {
            await addDoc(collection(db, "Translation"), {
              userId: user.uid,
              originalText: data.original,
              translatedText: data.translated,
              timestamp: serverTimestamp()
            });
            console.log("Firestore: Activity saved to user profile!");
          }
        } catch (err) {
          console.error("Firestore Save Error:", err);
        }
      }
      setLoading(false);
      setRecording(false);
    });

    return () => socket.off();
  }, []);

  const handleMicClick = () => {
    if (recording) return;
    setRecording(true);
    setLoading(true);
    const mode = isChineseMode ? "zh-to-en" : "en-to-zh";
    socket.emit("start_translation", { mode: mode });
    startVisualizer();
  };

  const startVisualizer = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      audioContextRef.current = audioContext;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const draw = () => {
        animationRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Premium Clear Light Gradient for Visualizer bars
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, "#3b82f6");
        gradient.addColorStop(0.5, "#6366f1");
        gradient.addColorStop(1, "#a855f7");
        ctx.fillStyle = gradient;

        const barWidth = 3;
        for (let i = 0; i < 40; i++) {
          const barHeight = (dataArray[i * 2] / 255) * canvas.height * 0.8;
          ctx.fillRect(canvas.width / 2 + i * 8, canvas.height / 2 - barHeight / 2, barWidth, barHeight);
          ctx.fillRect(canvas.width / 2 - i * 8, canvas.height / 2 - barHeight / 2, barWidth, barHeight);
        }
      };
      draw();
    } catch (err) { setStatus("Mic Error!"); }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <motion.h1 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={styles.title}
        >
          TalkMate <span style={styles.titleAiGradient}>AI</span>
        </motion.h1>
        <span style={{
          ...styles.statusBadge, 
          borderColor: status.includes("✅") ? "#bbf7d0" : "#bfdbfe",
          backgroundColor: status.includes("✅") ? "#f0fdf4" : "#f0f9ff",
          color: status.includes("✅") ? "#16a34a" : "#2563eb"
        }}>
          {status}
        </span>
      </header>

      <main style={styles.mainContent}>
        {/* Modern Selector Interface */}
        <div style={styles.glassCard}>
          <div style={styles.switcherRow}>
            <motion.div 
              animate={{ scale: !isChineseMode ? 1.02 : 0.98, opacity: !isChineseMode ? 1 : 0.6 }}
              style={{
                ...styles.langBox, 
                border: !isChineseMode ? '2px solid #3b82f6' : '1px solid #e2e8f0', 
                backgroundColor: !isChineseMode ? '#eff6ff' : '#ffffff',
                color: !isChineseMode ? '#1e3a8a' : '#64748b'
              }}
            >
              <span style={styles.flag}>🇬🇧</span> English
            </motion.div>
            
            <motion.button 
              whileHover={{ rotate: 180, scale: 1.1 }} 
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsChineseMode(!isChineseMode)}
              style={styles.switchBtn}
            >
              <FaExchangeAlt />
            </motion.button>

            <motion.div 
              animate={{ scale: isChineseMode ? 1.02 : 0.98, opacity: isChineseMode ? 1 : 0.6 }}
              style={{
                ...styles.langBox, 
                border: isChineseMode ? '2px solid #6366f1' : '1px solid #e2e8f0', 
                backgroundColor: isChineseMode ? '#f5f3ff' : '#ffffff',
                color: isChineseMode ? '#4c1d95' : '#64748b'
              }}
            >
              <span style={styles.flag}>🇨🇳</span> Chinese
            </motion.div>
          </div>
        </div>

        {/* Visualizer Frame */}
        <div style={styles.visualizerContainer}>
          <AnimatePresence>
            {recording && (
              <motion.canvas 
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                exit={{ scaleY: 0, opacity: 0 }}
                ref={canvasRef} 
                width={400} 
                height={80} 
                style={styles.canvas} 
              />
            )}
          </AnimatePresence>
        </div>

        {/* Pulse Mic Control Area */}
        <div style={styles.actionArea}>
          <div style={styles.micWrapper}>
            {recording && (
              <>
                <motion.div animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }} transition={{ repeat: Infinity, duration: 2 }} style={styles.pulseWave}></motion.div>
                <motion.div animate={{ scale: [1, 2.2, 1], opacity: [0.2, 0, 0.2] }} transition={{ repeat: Infinity, duration: 2, delay: 0.6 }} style={styles.pulseWave}></motion.div>
              </>
            )}
            <motion.button 
              whileHover={{ scale: loading ? 1 : 1.08 }}
              whileTap={{ scale: loading ? 1 : 0.92 }}
              onClick={handleMicClick}
              disabled={loading}
              style={{
                ...styles.micButton, 
                background: recording 
                  ? 'linear-gradient(135deg, #ef4444, #dc2626)' 
                  : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                boxShadow: recording ? '0 10px 25px rgba(239, 68, 68, 0.3)' : '0 10px 25px rgba(59, 130, 246, 0.3)'
              }}
            >
              {loading ? <FaSpinner className="spin" style={styles.spinnerIcon} /> : <FaMicrophone />}
            </motion.button>
          </div>
          <p style={styles.tapHint}>{recording ? "Listening carefully..." : "Tap to initiate real-time translation"}</p>
        </div>

        {/* Sleek Session Logs Stream */}
        <section style={styles.historySection}>
          <div style={styles.sectionHeader}>
            <FaHistory style={{ fontSize: '1.1rem' }} /> <h3>Live Translation Stream</h3>
          </div>
          <div style={styles.historyList}>
            <AnimatePresence>
              {logs.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.emptyState}>
                  No active translations in this session yet.
                </motion.div>
              ) : (
                logs.map((log, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 100 }}
                    style={styles.historyItem}
                  >
                    <div style={styles.logLeftAccent}></div>
                    <div style={styles.logContentFrame}>
                      <div style={styles.sourceText}>
                        <span style={styles.langIndicator}>{isChineseMode ? "ZH" : "EN"}</span> {log.original}
                      </div>
                      <div style={styles.translatedText}>
                        <span style={{...styles.langIndicator, backgroundColor: '#e0f2fe', color: '#0384c7'}}>{isChineseMode ? "EN" : "ZH"}</span> {log.translated}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Global CSS Inject for continuous spinning loader */}
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
};

// Premium Pastel Light Formats Mapping 
const styles = {
  container: { minHeight: '100%', backgroundColor: 'transparent', color: '#0f172a', fontFamily: 'system-ui, -apple-system, sans-serif', position: 'relative' },
  header: { textAlign: 'center', marginBottom: '35px', position: 'relative', zIndex: 2 },
  title: { fontSize: '2.5rem', fontWeight: '800', letterSpacing: '-0.04em', margin: '0 0 10px 0', color: '#0f172a' },
  titleAiGradient: { background: 'linear-gradient(135deg, #2563eb, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  statusBadge: { display: 'inline-flex', alignItems: 'center', border: '1px solid', padding: '6px 18px', borderRadius: '100px', fontSize: '0.85rem', fontWeight: '600', letterSpacing: '0.02em', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' },
  
  mainContent: { maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '30px', position: 'relative', zIndex: 2 },
  glassCard: { backgroundColor: '#ffffff', borderRadius: '24px', padding: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' },
  switcherRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' },
  langBox: { flex: 1, padding: '14px 20px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '1rem', transition: 'all 0.25s ease' },
  flag: { marginRight: '8px', fontSize: '1.2rem' },
  switchBtn: { background: '#ffffff', border: '1px solid #e2e8f0', color: '#2563eb', width: '46px', height: '46px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  
  visualizerContainer: { height: '80px', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  canvas: { width: '100%', maxWidth: '400px', filter: 'drop-shadow(0 4px 6px rgba(99, 102, 241, 0.15))' },
  
  actionArea: { textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' },
  micWrapper: { position: 'relative', width: '84px', height: '84px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  pulseWave: { position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.2)', zIndex: 1 },
  micButton: { width: '84px', height: '84px', borderRadius: '50%', border: 'none', color: '#fff', fontSize: '26px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 2, transition: 'all 0.3s ease' },
  spinnerIcon: { fontSize: '28px' },
  tapHint: { color: '#64748b', fontSize: '0.95rem', fontWeight: '600' },
  
  historySection: { display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb', fontSize: '0.95rem', fontWeight: '700', letterSpacing: '0.03em', textTransform: 'uppercase' },
  historyList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  emptyState: { textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '0.95rem', border: '2px dashed #e2e8f0', borderRadius: '16px', background: '#ffffff' },
  historyItem: { backgroundColor: '#ffffff', borderRadius: '18px', border: '1px solid #e2e8f0', display: 'flex', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' },
  logLeftAccent: { width: '4px', background: 'linear-gradient(to bottom, #3b82f6, #6366f1)' },
  logContentFrame: { padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' },
  sourceText: { fontSize: '0.95rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500' },
  translatedText: { fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' },
  langIndicator: { fontSize: '0.7rem', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', color: '#475569', fontWeight: 'bold' }
};

export default LiveTranslation;