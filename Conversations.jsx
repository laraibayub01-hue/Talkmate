import React, { useState, useEffect } from "react";
// Firebase Imports (Unchanged)
import { db, auth } from "./firebase"; 
import { collection, query, where, orderBy, onSnapshot } from "firebase/firestore";

const Conversations = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Screen size tracking for responsive alignments
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const q = query(
          collection(db, "Translation"),
          where("userId", "==", user.uid),
          orderBy("timestamp", "desc")
        );

        const unsubscribeSnapshot = onSnapshot(q, (querySnapshot) => {
          const fetchedLogs = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            
            let formattedDate = "Just now";
            if (data.timestamp) {
              const dateObj = data.timestamp.toDate();
              formattedDate = dateObj.toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              });
            }

            fetchedLogs.push({
              id: doc.id,
              from: data.originalText && /[\u4e00-\u9fa5]/.test(data.originalText) ? "ZH" : "EN", 
              to: data.translatedText && /[\u4e00-\u9fa5]/.test(data.translatedText) ? "ZH" : "EN",
              time: data.processingTime || "1.5s", 
              original: data.originalText || "",
              translated: data.translatedText || "",
              date: formattedDate,
            });
          });
          
          setLogs(fetchedLogs);
          setLoading(false);
        }, (error) => {
          console.error("Firestore loading error: ", error);
          setLoading(false);
        });

        return () => unsubscribeSnapshot();
      } else {
        setLogs([]);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <div style={styles.logsContainer}>
      <div style={{
        ...styles.logsHeader,
        ...(isMobile ? styles.logsHeaderMobile : {})
      }}>
        <div>
          <h2 style={styles.mainTitle}>Conversation Logs</h2>
          <p style={styles.subTitle}>Real-Time Translation System</p>
        </div>
        <div style={styles.systemStatus}>● System Online</div>
      </div>

      <div style={styles.translationSection}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Translation History</h3>
          <span style={styles.recordsCount}>
            {loading ? "Loading records..." : `${logs.length} records`}
          </span>
        </div>

        {loading ? (
          <div style={styles.loadingBox}>
            Fetching history securely from database...
          </div>
        ) : logs.length === 0 ? (
          <div style={styles.emptyBox}>
            No conversation logs found. Go to Live Translation to create one!
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} style={styles.logCard}>
              <div style={styles.languageRow}>
                <div style={styles.badgeGroup}>
                  <span style={styles.badgeBlue}>{log.from}</span>
                  <span style={styles.arrow}>→</span>
                  <span style={styles.badgePurple}>{log.to}</span>
                </div>
                <span style={styles.timeBadge}>{log.time}</span>
              </div>

              <div style={{
                ...styles.messageRow,
                ...(isMobile ? styles.messageRowMobile : {})
              }}>
                <div style={styles.messageBoxOriginal}>
                  <p style={styles.label}>Original</p>
                  <p style={styles.messageText}>{log.original}</p>
                </div>

                <div style={{
                  ...styles.messageBoxTranslated,
                  ...(isMobile ? styles.messageBoxTranslatedMobile : {})
                }}>
                  <p style={{...styles.label, color: '#4f46e5'}}>AI Translation</p>
                  <p style={{...styles.messageText, color: '#0f172a', fontWeight: '600'}}>{log.translated}</p>
                </div>
              </div>

              <div style={styles.timestamp}>{log.date}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Premium Responsive Light UI Styles Object
const styles = {
  logsContainer: {
    backgroundColor: 'transparent',
    color: '#0f172a',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  logsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px',
    gap: '15px'
  },
  logsHeaderMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  mainTitle: {
    margin: 0,
    fontSize: '2.2rem',
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: '-0.02em'
  },
  subTitle: {
    margin: '4px 0 0 0',
    color: '#475569',
    fontSize: '1rem',
    fontWeight: '500'
  },
  systemStatus: {
    color: '#16a34a',
    backgroundColor: '#dcfce7',
    padding: '6px 14px',
    borderRadius: '100px',
    fontSize: '0.85rem',
    fontWeight: '700',
    boxShadow: '0 2px 8px rgba(22, 163, 74, 0.08)'
  },
  translationSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e2e8f0',
    paddingBottom: '12px'
  },
  sectionTitle: {
    margin: 0,
    fontSize: '1.2rem',
    fontWeight: '800',
    color: '#1e293b'
  },
  recordsCount: {
    fontSize: '0.9rem',
    color: '#64748b',
    fontWeight: '600',
    backgroundColor: '#f1f5f9',
    padding: '4px 10px',
    borderRadius: '6px'
  },
  logCard: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 15px rgba(15, 23, 42, 0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'relative'
  },
  languageRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '10px'
  },
  badgeGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  badgeBlue: {
    fontSize: '0.75rem',
    backgroundColor: '#e0f2fe',
    color: '#0384c7',
    padding: '4px 10px',
    borderRadius: '6px',
    fontWeight: '700'
  },
  badgePurple: {
    fontSize: '0.75rem',
    backgroundColor: '#f3e8ff',
    color: '#a855f7',
    padding: '4px 10px',
    borderRadius: '6px',
    fontWeight: '700'
  },
  arrow: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    fontWeight: 'bold'
  },
  timeBadge: {
    fontSize: '0.8rem',
    color: '#64748b',
    fontWeight: '600'
  },
  messageRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
  },
  messageRowMobile: {
    gridTemplateColumns: '1fr',
    gap: '15px'
  },
  messageBoxOriginal: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  messageBoxTranslated: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    borderLeft: '2px solid #e2e8f0',
    paddingLeft: '20px'
  },
  messageBoxTranslatedMobile: {
    borderLeft: 'none',
    paddingLeft: 0,
    borderTop: '1px solid #f1f5f9',
    paddingTop: '12px'
  },
  label: {
    margin: 0,
    fontSize: '0.72rem',
    color: '#94a3b8',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
  },
  messageText: {
    margin: 0,
    fontSize: '1.05rem',
    color: '#334155',
    lineHeight: '1.5',
    wordBreak: 'break-word',
    fontWeight: '500'
  },
  timestamp: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: '500',
    textAlign: 'right',
    marginTop: '4px'
  },
  loadingBox: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0'
  },
  emptyBox: {
    textAlign: 'center',
    padding: '40px',
    color: '#64748b',
    fontStyle: 'italic',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '2px dashed #cbd5e1'
  }
};

export default Conversations;