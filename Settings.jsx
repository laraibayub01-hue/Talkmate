import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaUser, FaGlobe, FaShieldAlt, FaTrashAlt, FaSignOutAlt, FaSave, FaCheckCircle } from "react-icons/fa";

// Firebase Imports (Unchanged)
import { db, auth } from "./firebase";
import { doc, getDoc, updateDoc, collection, query, where, getDocs, writeBatch } from "firebase/firestore";
import { signOut } from "firebase/auth";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Dynamic States mapped to database
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [defaultLang, setDefaultLang] = useState("English");
  const [totalRecords, setTotalRecords] = useState(0);

  // Screen resize tracking for responsiveness
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch initial data from Firebase Auth & Firestore
  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        setEmail(user.email || "");
        setFullName(user.displayName || "TalkMate User");

        const userDocRef = doc(db, "Users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData.defaultLanguage) setDefaultLang(userData.defaultLanguage);
        }

        const q = query(collection(db, "Translation"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        setTotalRecords(snapshot.size);
      }
    };

    fetchUserData();
  }, []);

  // Handle Profile & Preference Save to Database
  const handleSaveSettings = async () => {
    setLoading(true);
    setSuccess(false);
    try {
      const user = auth.currentUser;
      if (user) {
        const userDocRef = doc(db, "Users", user.uid);
        await updateDoc(userDocRef, {
          fullName: fullName,
          defaultLanguage: defaultLang,
          lastUpdated: new Date()
        });
        
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Error updating settings: ", err);
    }
    setLoading(false);
  };

  // Clear Conversation History from DB securely
  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to permanently clear all your translation logs? This cannot be undone.")) {
      setLoading(true);
      try {
        const user = auth.currentUser;
        if (user) {
          const q = query(collection(db, "Translation"), where("userId", "==", user.uid));
          const snapshot = await getDocs(q);
          
          const batch = writeBatch(db);
          snapshot.forEach((doc) => {
            batch.delete(doc.ref);
          });
          
          await batch.commit();
          setTotalRecords(0);
          alert("Your translation history has been cleared successfully!");
        }
      } catch (err) {
        console.error("Error clearing history: ", err);
      }
      setLoading(false);
    }
  };

  const handleLogout = () => {
    signOut(auth).catch((err) => console.error(err));
  };

  const tabs = [
    { id: "personal", label: "Personal Information", sub: "Enter your personal details", icon: <FaUser /> },
    { id: "languages", label: "Languages Preference", sub: "Select your translation defaults", icon: <FaGlobe /> },
    { id: "privacy", label: "Account Privacy", sub: "Manage your database records", icon: <FaShieldAlt /> }
  ];

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.title}>Settings Panel</h2>
        <p style={styles.subTitle}>Manage your system preferences and database synchronization</p>
      </header>

      <div style={{
        ...styles.layoutGrid,
        ...(isMobile ? { flexDirection: 'column' } : {})
      }}>
        {/* Left Sidebar Menu */}
        <div style={{
          ...styles.sidebar,
          ...(isMobile ? { width: '100%', flex: 'auto' } : {})
        }}>
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  ...styles.tabButton,
                  background: isSelected ? '#eff6ff' : '#ffffff',
                  borderColor: isSelected ? '#3b82f6' : '#e2e8f0'
                }}
              >
                <div style={{...styles.tabIcon, color: isSelected ? '#3b82f6' : '#64748b'}}>
                  {tab.icon}
                </div>
                <div style={styles.tabTextFrame}>
                  <span style={{...styles.tabLabel, color: isSelected ? '#1e3a8a' : '#334155'}}>{tab.label}</span>
                  <span style={styles.tabSub}>{tab.sub}</span>
                </div>
              </button>
            );
          })}

          <button onClick={handleLogout} style={styles.logoutBtn}>
            <FaSignOutAlt style={{ marginRight: '10px' }} /> Logout Account
          </button>
        </div>

        {/* Right Content Panel */}
        <div style={{
          ...styles.contentPanel,
          ...(isMobile ? { width: '100%', flex: 'auto' } : {})
        }}>
          <div>
            {activeTab === "personal" && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                <h3 style={styles.sectionTitle}>Personal Information</h3>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Full Name</label>
                  <input 
                    type="text" 
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)} 
                    style={styles.input} 
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input type="email" value={email} disabled style={styles.disabledInput} />
                </div>
              </motion.div>
            )}

            {activeTab === "languages" && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                <h3 style={styles.sectionTitle}>Language Settings</h3>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Default Target Language</label>
                  <select 
                    value={defaultLang} 
                    onChange={(e) => setDefaultLang(e.target.value)} 
                    style={styles.select}
                  >
                    <option value="English">English (🇬🇧)</option>
                    <option value="Chinese">Chinese (🇨🇳)</option>
                  </select>
                </div>
              </motion.div>
            )}

            {activeTab === "privacy" && (
              <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                <h3 style={styles.sectionTitle}>Account Privacy & History</h3>
                <div style={styles.infoCard}>
                  <p style={{ margin: 0, color: '#64748b', fontWeight: '500' }}>Total Active Sync Records:</p>
                  <h4 style={styles.syncCountDisplay}>{totalRecords} Translations</h4>
                </div>
                
                <div style={{ marginTop: '30px' }}>
                  <h4 style={styles.dangerZoneTitle}>Danger Zone</h4>
                  <p style={styles.dangerZoneText}>Once you clear your sync database cache, your local live logs stream will reset.</p>
                  <button onClick={handleClearHistory} style={styles.dangerBtn}>
                    <FaTrashAlt style={{ marginRight: '8px' }} /> Clear All Conversation Logs
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Action Trigger Row */}
          {activeTab !== "privacy" && (
            <div style={styles.actionRow}>
              <button onClick={handleSaveSettings} disabled={loading} style={styles.saveBtn}>
                {loading ? "Saving to Cloud..." : <><FaSave style={{ marginRight: '8px' }} /> Save Changes</>}
              </button>
              {success && (
                <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={styles.successMessage}>
                  <FaCheckCircle style={{ marginRight: '6px' }} /> Preferences Updated!
                </motion.span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Premium Light Responsive Core Theme Mapping
const styles = {
  container: { color: '#0f172a', fontFamily: 'system-ui, -apple-system, sans-serif' },
  header: { marginBottom: '35px' },
  title: { fontSize: '2.2rem', fontWeight: '800', letterSpacing: '-0.03em', margin: '0 0 6px 0', color: '#0f172a' },
  subTitle: { color: '#475569', fontSize: '0.95rem', margin: 0, fontWeight: '500' },
  
  layoutGrid: { display: 'flex', gap: '30px', alignItems: 'flex-start', flexWrap: 'wrap' },
  
  sidebar: { flex: '1 1 280px', display: 'flex', flexDirection: 'column', gap: '12px' },
  tabButton: { display: 'flex', alignItems: 'center', textAlign: 'left', padding: '16px', borderRadius: '16px', border: '1px solid', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(0,0,0,0.01)' },
  tabIcon: { fontSize: '1.4rem', marginRight: '16px', display: 'flex', alignItems: 'center' },
  tabTextFrame: { display: 'flex', flexDirection: 'column' },
  tabLabel: { fontSize: '1rem', fontWeight: '700' },
  tabSub: { fontSize: '0.78rem', color: '#64748b', marginTop: '2px', fontWeight: '500' },
  
  logoutBtn: { marginTop: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fee2e2', border: '1px solid #fca5a5', color: '#ef4444', padding: '14px', borderRadius: '14px', cursor: 'pointer', fontWeight: '700', fontSize: '0.95rem', transition: 'all 0.2s' },

  contentPanel: { flex: '2 1 400px', backgroundColor: '#ffffff', borderRadius: '24px', padding: '30px', border: '1px solid #e2e8f0', minHeight: '360px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(15,23,42,0.02)' },
  sectionTitle: { fontSize: '1.4rem', fontWeight: '800', margin: '0 0 25px 0', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' },
  
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' },
  label: { fontSize: '0.88rem', color: '#475569', fontWeight: '700' },
  input: { background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px', color: '#0f172a', fontSize: '0.95rem', outline: 'none', fontWeight: '500', transition: 'all 0.2s' },
  disabledInput: { background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px', color: '#94a3b8', fontSize: '0.95rem', outline: 'none', cursor: 'not-allowed', fontWeight: '500' },
  select: { background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px', color: '#0f172a', fontSize: '0.95rem', outline: 'none', cursor: 'pointer', fontWeight: '500' },
  
  infoCard: { background: '#eff6ff', padding: '20px', borderRadius: '16px', border: '1px solid #bfdbfe' },
  syncCountDisplay: { fontSize: '1.8rem', margin: '5px 0 0 0', color: '#2563eb', fontWeight: '800' },
  dangerZoneTitle: { fontSize: '1.05rem', color: '#b91c1c', margin: '0 0 8px 0', fontWeight: '800' },
  dangerZoneText: { color: '#64748b', fontSize: '0.88rem', margin: '0 0 15px 0', fontWeight: '500' },
  dangerBtn: { background: '#dc2626', color: '#fff', border: 'none', padding: '14px 20px', borderRadius: '12px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', display: 'flex', alignItems: 'center', boxShadow: '0 4px 12px rgba(220,38,38,0.2)' },
  
  actionRow: { display: 'flex', alignItems: 'center', gap: '15px', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' },
  saveBtn: { background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(59,130,246,0.2)' },
  successMessage: { color: '#16a34a', fontSize: '0.9rem', fontWeight: '700', display: 'flex', alignItems: 'center' }
};

export default Settings;