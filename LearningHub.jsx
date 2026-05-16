import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaGraduationCap, FaVolumeUp, FaLightbulb, FaFileExport, FaBrain, FaQuoteLeft } from "react-icons/fa";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from "recharts";

// Firebase Imports (Unchanged)
import { db, auth } from "./firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

// PDF Generator Import (Unchanged)
import { jsPDF } from "jspdf";

const LearningHub = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topWords, setTopWords] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isMobile, setIsMobile] = useState(false);

  // Responsive Screen Tracker
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchLearningData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const q = query(collection(db, "Translation"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const fetchedLogs = [];
        let wordFreq = {};
        const lengthBins = { Short: 0, Medium: 0, Long: 0 };

        snapshot.forEach((doc) => {
          const data = doc.data();
          fetchedLogs.push(data);
          
          // Calculate Word Frequency
          const words = (data.originalText || "").toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"").split(/\s+/);
          words.forEach(w => {
            if (w.length > 3 && !["this", "that", "with", "your", "from", "have"].includes(w)) {
              wordFreq[w] = (wordFreq[w] || 0) + 1;
            }
          });

          // Metrics for Mini-Chart
          const wordCount = words.length;
          if (wordCount <= 3) lengthBins.Short++;
          else if (wordCount <= 7) lengthBins.Medium++;
          else lengthBins.Long++;
        });

        const sortedWords = Object.entries(wordFreq)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 3);

        setTopWords(sortedWords);
        setLogs(fetchedLogs);
        if (fetchedLogs.length > 0) setSelectedLog(fetchedLogs[0]);

        setChartData([
          { name: "Short Phrases", Count: lengthBins.Short },
          { name: "Medium Sentences", Count: lengthBins.Medium },
          { name: "Long Paragraphs", Count: lengthBins.Long }
        ]);

      } catch (err) {
        console.error("Error fetching learning data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLearningData();
  }, []);

  const speakText = (text) => {
    if (!text) return;
    const utterance = new SpeechSynthesisUtterance(text);
    const isChinese = /[\u4e00-\u9fa5]/.test(text);
    utterance.lang = isChinese ? 'zh-CN' : 'en-US';
    window.speechSynthesis.cancel(); 
    window.speechSynthesis.speak(utterance);
  };

  const exportToPDF = () => {
    if (logs.length === 0) {
      alert("No records found to export.");
      return;
    }
    const doc = new jsPDF();
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(18);
    doc.text("TalkMate AI - Personal Translation Report", 14, 20);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);
    doc.text(`Total Records Synced: ${logs.length}`, 14, 34);
    
    doc.setLineWidth(0.5);
    doc.line(14, 40, 196, 40);

    let yPosition = 50;
    doc.setFontSize(11);

    logs.forEach((log, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.setFont("Helvetica", "bold");
      doc.text(`${index + 1}. Original:`, 14, yPosition);
      doc.setFont("Helvetica", "normal");
      doc.text(log.originalText || "", 40, yPosition);
      
      yPosition += 6;
      doc.setFont("Helvetica", "bold");
      doc.text("   AI Translation:", 14, yPosition);
      doc.setFont("Helvetica", "normal");
      doc.text(log.translatedText || "", 45, yPosition);
      
      yPosition += 12; 
    });

    doc.save("TalkMate_Translation_History.pdf");
  };

  const exportToText = () => {
    if (logs.length === 0) {
      alert("No records found to export.");
      return;
    }
    let fileContent = "=========================================\n";
    fileContent += "     TALKMATE AI TRANSLATION HISTORY     \n";
    fileContent += `=========================================\n\n`;
    fileContent += `Total Records: ${logs.length}\n`;
    fileContent += `Generated Date: ${new Date().toString()}\n\n`;

    logs.forEach((log, idx) => {
      fileContent += `[Record #${idx + 1}]\n`;
      fileContent += `Original Phrase: ${log.originalText}\n`;
      fileContent += `AI Translation : ${log.translatedText}\n`;
      fileContent += `-----------------------------------------\n`;
    });

    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "TalkMate_Session_Logs.txt";
    link.click();
  };

  if (loading) {
    return (
      <div style={styles.loader}>
        <div className="spin" style={styles.spinner}></div>
        <p style={{ marginTop: '15px', color: '#64748b', fontWeight: '500' }}>Analyzing vocabulary clusters...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={styles.brandIconBlob}><FaBrain /></div>
          <div>
            <h2 style={styles.title}>AI Learning Hub</h2>
            <p style={styles.subtitle}>Enhance your linguistic skills using your personal translation history</p>
          </div>
        </div>
      </header>

      {/* Symmetric Card Layout Grid */}
      <div style={{
        ...styles.layoutGrid,
        ...(isMobile ? { flexDirection: 'column' } : {})
      }}>
        
        {/* Card 1: Word Mastery */}
        <div style={styles.card}>
          <div style={styles.cardHeaderRow}>
            <FaGraduationCap style={{ color: '#2563eb', fontSize: '1.2rem' }} />
            <h3 style={styles.cardTitle}>Your Mastery Words</h3>
          </div>
          <p style={styles.cardSub}>Most frequent terms from your sessions</p>
          
          <div style={styles.wordListContainer}>
            {topWords.length > 0 ? (
              topWords.map(([word, count], i) => (
                <div key={i} style={styles.wordItem}>
                  <span style={styles.wordName}>{word}</span>
                  <span style={styles.wordCount}>{count} times</span>
                </div>
              ))
            ) : (
              <p style={styles.fallbackText}>Translate longer sentences to populate key vocab terms.</p>
            )}
          </div>
        </div>

        {/* Card 2: Interactive Smart Insights */}
        <div style={{ 
          ...styles.card, 
          flex: isMobile ? '1 1 auto' : '1.4 1 350px' 
        }}>
          <div style={styles.cardHeaderRow}>
            <FaLightbulb style={{ color: '#ea580c', fontSize: '1.2rem' }} />
            <h3 style={styles.cardTitle}>Smart Insight</h3>
          </div>
          <p style={styles.cardSub}>Deep dive evaluation of current phrases</p>
          
          {selectedLog ? (
            <div style={styles.insightBoxFrame}>
              <div style={styles.quoteBox}>
                <FaQuoteLeft style={styles.quoteIcon} />
                <p style={styles.originalQuote}>{selectedLog.originalText}</p>
              </div>

              <div style={styles.translationResultCard}>
                <h4 style={styles.translationTextOutput}>{selectedLog.translatedText}</h4>
                <button onClick={() => speakText(selectedLog.translatedText)} style={styles.audioSpeakBtn}>
                  <FaVolumeUp /> Listen Pronunciation
                </button>
              </div>

              <div style={styles.aiAlertBubble}>
                <p style={{ margin: 0 }}>
                  <strong>Contextual Note:</strong> This formulation works smoothly across conversational environments.
                </p>
              </div>
            </div>
          ) : (
            <p style={styles.fallbackText}>Active dynamic insights will register post your next live session query.</p>
          )}

          {/* Phrase Breakup Chart Section */}
          <div style={styles.miniChartWrapper}>
            <h4 style={styles.chartTitleInner}>Phrase Structure Breakup</h4>
            <div style={{ width: '100%', height: 100, marginTop: '12px' }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -35, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', color: '#0f172a', fontSize: '11px', borderRadius: '8px' }} />
                  <Bar dataKey="Count" fill="url(#blueGradient)" radius={[4, 4, 0, 0]}>
                    <defs>
                      <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.3}/>
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Card 3: Data Export Modules */}
        <div style={styles.card}>
          <div style={styles.cardHeaderRow}>
            <FaFileExport style={{ color: '#7c3aed', fontSize: '1.2rem' }} />
            <h3 style={styles.cardTitle}>Smart Export</h3>
          </div>
          <p style={styles.cardSub}>Generate analytical logs reports directly</p>
          
          <div style={styles.exportActionsContainer}>
            <button onClick={exportToPDF} style={styles.primaryExportBtn}>Export as PDF</button>
            <button onClick={exportToText} style={styles.secondaryExportBtn}>Export as Text</button>
          </div>

          <div style={styles.syncFooterRow}>
            <span style={styles.syncLabelText}>Total Sync Records:</span>
            <span style={styles.syncValueCount}>{logs.length}</span>
          </div>
        </div>

      </div>
    </div>
  );
};

// Premium Light Responsive Core Theme Mapping
const styles = {
  container: { color: '#0f172a', fontFamily: 'system-ui, -apple-system, sans-serif' },
  header: { marginBottom: '35px' },
  brandIconBlob: { width: '45px', height: '45px', borderRadius: '12px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' },
  title: { fontSize: '2.2rem', fontWeight: '800', margin: 0, letterSpacing: '-0.03em', color: '#0f172a' },
  subtitle: { color: '#475569', fontSize: '0.95rem', marginTop: '4px', fontWeight: '500' },
  
  layoutGrid: { display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'stretch' },
  card: { backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '24px', padding: '24px', flex: '1 1 280px', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 20px rgba(15,23,42,0.02)' },
  
  cardHeaderRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
  cardTitle: { fontSize: '1.2rem', fontWeight: '800', color: '#0f172a', margin: 0 },
  cardSub: { color: '#64748b', fontSize: '0.85rem', margin: '0 0 20px 0', fontWeight: '500' },
  
  fallbackText: { color: '#94a3b8', fontSize: '0.88rem', fontStyle: 'italic', margin: '20px 0' },

  wordListContainer: { display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 },
  wordItem: { background: '#eff6ff', border: '1px solid #dbeafe', padding: '14px 16px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  wordName: { fontWeight: '700', color: '#1d4ed8', textTransform: 'capitalize', fontSize: '0.95rem' },
  wordCount: { fontSize: '0.82rem', color: '#64748b', fontWeight: '600' },

  insightBoxFrame: { background: '#f8fafc', border: '1px solid #e2e8f0', padding: '16px', borderRadius: '16px', marginBottom: '20px' },
  quoteBox: { position: 'relative', paddingLeft: '20px', marginBottom: '14px' },
  quoteIcon: { position: 'absolute', left: 0, top: '2px', color: '#94a3b8', opacity: 0.5, fontSize: '1.1rem' },
  originalQuote: { margin: 0, fontSize: '1.05rem', color: '#475569', fontStyle: 'italic', fontWeight: '500' },
  
  translationResultCard: { background: '#e0e7ff', border: '1px solid #c7d2fe', padding: '16px', borderRadius: '14px', marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '12px' },
  translationTextOutput: { fontSize: '1.4rem', fontWeight: '800', color: '#1e1b4b', margin: 0, letterSpacing: '0.02em' },
  audioSpeakBtn: { background: '#4f46e5', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '10px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '0.88rem', alignSelf: 'flex-start', boxShadow: '0 4px 12px rgba(79,70,229,0.2)' },
  
  aiAlertBubble: { borderLeft: '3px solid #3b82f6', paddingLeft: '12px', color: '#64748b', fontSize: '0.85rem', lineHeight: '1.4', fontWeight: '500' },

  miniChartWrapper: { borderTop: '1px solid #e2e8f0', paddingTop: '15px', marginTop: 'auto' },
  chartTitleInner: { fontSize: '0.82rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0, fontWeight: '800' },

  exportActionsContainer: { display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 },
  primaryExportBtn: { background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#fff', border: 'none', padding: '14px', borderRadius: '14px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 15px rgba(124,58,237,0.2)' },
  secondaryExportBtn: { background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#334155', padding: '14px', borderRadius: '14px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer' },
  
  syncFooterRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '16px', marginTop: '20px' },
  syncLabelText: { fontSize: '0.9rem', color: '#64748b', fontWeight: '600' },
  syncValueCount: { fontSize: '1.1rem', fontWeight: '800', color: '#2563eb' },

  loader: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' },
  spinner: { width: '32px', height: '32px', border: '3px solid #e2e8f0', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }
};

export default LearningHub;