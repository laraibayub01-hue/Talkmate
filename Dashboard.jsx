import React, { useState, useEffect } from "react";
import { 
  FaThLarge, FaSearch, FaHistory, FaCog, FaSignOutAlt, 
  FaKeyboard, FaChevronRight, FaList, FaCamera, FaFire, FaGlobe, FaLightbulb, FaAward,
  FaGraduationCap, FaBars, FaTimes
} from "react-icons/fa";
import { auth, db } from "./firebase"; 
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { updateProfile } from "firebase/auth";

// Baki components
import LiveTranslation from "./LiveTranslation";
import Conversations from "./Conversations";
import Settings from "./Settings";
import LearningHub from "./LearningHub";

const Dashboard = ({ setIsAuthenticated }) => {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [showProfile, setShowProfile] = useState(false);
  const [stats, setStats] = useState({ transCount: 0 });
  const [recentHistory, setRecentHistory] = useState([]);
  const [user, setUser] = useState({ name: "User", email: "", photoURL: "" });
  
  // Responsive States
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Screen size track karne ke liye listener
  useEffect(() => {
    const handleResize = () => {
      const mobileView = window.innerWidth <= 768;
      setIsMobile(mobileView);
      if (!mobileView) setSidebarOpen(false); 
    };
    
    handleResize(); 
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((currentUser) => {
      if (currentUser) {
        setUser({
          name: currentUser.displayName || currentUser.email.split('@')[0],
          email: currentUser.email,
          photoURL: currentUser.photoURL || ""
        });

        // 1. Total Count Listener
        const qStats = query(
          collection(db, "Translation"), 
          where("userId", "==", currentUser.uid)
        );
        const unsubscribeStats = onSnapshot(qStats, (snap) => {
          setStats({ transCount: snap.size });
        }, (err) => console.error("Stats Error:", err));

        // 2. Recent Activity Listener
        const qHistory = query(
          collection(db, "Translation"),
          where("userId", "==", currentUser.uid),
          orderBy("timestamp", "desc"),
          limit(3)
        );
        
        const unsubscribeHistory = onSnapshot(qHistory, (snap) => {
          const fetchedLogs = snap.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              originalText: data.originalText || data.original || "No text sync",
              translatedText: data.translatedText || data.translated || "No translation sync",
              timestamp: data.timestamp
            };
          });
          setRecentHistory(fetchedLogs);
        }, (error) => {
          console.error("Firestore Recent Logs Error:", error);
        });

        return () => {
          unsubscribeStats();
          unsubscribeHistory();
        };
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const storage = getStorage();
    const storageRef = ref(storage, `profile_pics/${auth.currentUser.uid}`);
    
    try {
      await uploadBytes(storageRef, file);
      const newPhotoURL = await getDownloadURL(storageRef);
      await updateProfile(auth.currentUser, { photoURL: newPhotoURL });
      setUser(prev => ({ ...prev, photoURL: newPhotoURL }));
    } catch (error) {
      console.error("Upload failed:", error);
    }
  };

  const handleLogout = () => auth.signOut().then(() => setIsAuthenticated(false));

  return (
    <div style={styles.mainLayout}>
      
      {/* Mobile Backdrop Overlay */}
      {isMobile && sidebarOpen && (
        <div style={styles.sidebarOverlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* --- SIDEBAR --- */}
      <aside style={{
        ...styles.sidebar,
        ...(isMobile ? styles.sidebarMobile : {}),
        ...(isMobile && sidebarOpen ? styles.sidebarMobileOpen : {})
      }}>
        {isMobile && (
          <button style={styles.closeMenuBtn} onClick={() => setSidebarOpen(false)}>
            <FaTimes />
          </button>
        )}

        <div style={styles.sidebarBrand}>
          <div style={styles.brandIcon}>🎤</div>
          <div>
            <h3 style={styles.brandNameText}>TalkMate</h3>
            <p style={styles.brandTagText}>AI Translation</p>
          </div>
        </div>

        <nav style={styles.sidebarLinks}>
          {[
            { id: "Dashboard", label: "Dashboard", icon: <FaThLarge /> },
            { id: "Live Translation", label: "Live Translation", icon: <FaSearch /> },
            { id: "Conversation Logs", label: "Conversation Logs", icon: <FaHistory /> },
            { id: "AI Learning Hub", label: "AI Learning Hub", icon: <FaGraduationCap /> },
            { id: "Settings", label: "Settings", icon: <FaCog /> }
          ].map((item) => {
            const isActive = activeMenu === item.id;
            return (
              <div 
                key={item.id} 
                style={{
                  ...styles.linkItem,
                  ...(isActive ? styles.linkItemActive : {})
                }}
                onClick={() => {
                  setActiveMenu(item.id);
                  if (isMobile) setSidebarOpen(false); 
                }}
              >
                <span style={styles.iconWrapper}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        <div style={styles.sidebarBottom} onClick={handleLogout}>
          <div style={styles.logoutLink}>
            <FaSignOutAlt style={styles.logoutIcon} /> <span>Logout</span>
          </div>
        </div>
      </aside>

      {/* --- MAIN CONTENT WINDOW --- */}
      <main style={{
        ...styles.appContent,
        ...(isMobile ? styles.appContentMobile : {})
      }}>
        
        {/* GLOBAL HEADER BAR FOR EVERY SINGLE SUBSCREEN ON MOBILE */}
        {isMobile && (
          <header style={styles.globalMobileHeader}>
            <button style={styles.globalHamburgerBtn} onClick={() => setSidebarOpen(true)}>
              <FaBars />
            </button>
            <span style={styles.globalMobileTitle}>{activeMenu}</span>
          </header>
        )}

        {activeMenu === "Dashboard" ? (
          <div style={styles.dashboardView}>
            
            {/* Upper Greetings Bar */}
            <header style={styles.viewHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div>
                  <h1 style={{
                    ...styles.greetHeading,
                    ...(isMobile ? { fontSize: '1.6rem' } : {})
                  }}>Hi, <span style={styles.textHighlight}>{user.name}!</span></h1>
                  <p style={styles.greetSubtext}>Welcome Back | How can I help you Today?</p>
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <div style={styles.avatarBtn} onClick={() => setShowProfile(!showProfile)}>
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User" style={styles.userPhotoMini} />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>

                {/* Profile Modal Card */}
                {showProfile && (
                  <div style={{
                    ...styles.accountPopup,
                    ...(isMobile ? { right: '0', width: '250px' } : {})
                  }}>
                    <p style={styles.popupEmail}>{user.email}</p>
                    
                    <div style={styles.popupCenterContent}>
                      <div style={styles.popupAvatarCircle}>
                        {user.photoURL ? (
                          <img src={user.photoURL} alt="Profile" style={styles.userPhotoFull} />
                        ) : (
                          user.name.charAt(0).toUpperCase()
                        )}
                        <label htmlFor="imageUpload" style={styles.cameraBadge}>
                          <FaCamera />
                          <input 
                            type="file" 
                            id="imageUpload" 
                            style={{ display: 'none' }} 
                            onChange={handleImageUpload} 
                            accept="image/*"
                          />
                        </label>
                      </div>
                      <h2 style={styles.popupGreet}>Hi, {user.name}!</h2>
                    </div>

                    <div style={styles.popupActions}>
                      <button 
                        style={styles.btnManage}
                        onClick={() => window.open("https://myaccount.google.com/", "_blank")}
                      >
                        Manage Account
                      </button>
                      <div style={styles.popupDivider}></div>
                      <button style={styles.btnSignoutCard} onClick={handleLogout}>
                        <FaSignOutAlt /> Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </header>

            {/* Quick Metrics Grid */}
            <div style={{
              ...styles.statsRow,
              ...(isMobile ? { flexDirection: 'column', gap: '12px' } : {})
            }}>
              <div style={styles.statCard}>
                <div style={{ ...styles.statIconBox, backgroundColor: '#e0f2fe', color: '#0284c7' }}><FaGlobe /></div>
                <div>
                  <h3 style={styles.statNumber}>{stats.transCount}</h3>
                  <p style={styles.statLabel}>Translations</p>
                </div>
              </div>
              <div style={styles.statCard}>
                <div style={{ ...styles.statIconBox, backgroundColor: '#ffedd5', color: '#ea580c' }}><FaFire /></div>
                <div>
                  <h3 style={styles.statNumber}>0 Days</h3>
                  <p style={styles.statLabel}>Streak Active</p>
                </div>
              </div>
            </div>

            {/* Central Layout Split */}
            <div style={{
              ...styles.dashboardGrid,
              ...(isMobile ? { gridTemplateColumns: '1fr', gap: '20px' } : {})
            }}>
              
              {/* Left Side Panels */}
              <div style={styles.gridLeft}>
                <div style={styles.cardPanel}>
                  <h3 style={styles.panelTitle}>⚡ Quick Access</h3>
                  <div style={{
                    ...styles.btnFlex,
                    ...(isMobile ? { flexDirection: 'column' } : {})
                  }}>
                    <button style={{ ...styles.btnAction, backgroundColor: '#3b82f6' }} onClick={() => setActiveMenu("Live Translation")}>
                      <FaKeyboard style={{ marginRight: '8px' }} /> New Session <FaChevronRight style={{ marginLeft: 'auto', fontSize: '0.8rem' }} />
                    </button>
                    <button style={{ ...styles.btnAction, backgroundColor: '#6366f1' }} onClick={() => setActiveMenu("Conversation Logs")}>
                      <FaList style={{ marginRight: '8px' }} /> View History <FaChevronRight style={{ marginLeft: 'auto', fontSize: '0.8rem' }} />
                    </button>
                  </div>
                </div>

                <div style={styles.cardPanel}>
                  <h3 style={styles.sectionHeaderTitle}>🕒 Recent Activity</h3>
                  <div style={styles.activityListContainer}>
                    {recentHistory.length > 0 ? (
                      recentHistory.map((item) => (
                        <div key={item.id} style={styles.feedCard}>
                          <div style={styles.feedMetaRow}>
                            <div style={styles.langBadgeGroup}>
                              <span style={styles.miniLangBadge}>
                                {/[\u4e00-\u9fa5]/.test(item.originalText) ? "ZH" : "EN"}
                              </span>
                              <span style={styles.miniArrow}>→</span>
                              <span style={{...styles.miniLangBadge, backgroundColor: '#e0e7ff', color: '#4f46e5'}}>
                                {/[\u4e00-\u9fa5]/.test(item.translatedText) ? "ZH" : "EN"}
                              </span>
                            </div>
                            <span style={styles.feedTimeBadge}>
                              {item.timestamp?.toDate().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) || "Just now"}
                            </span>
                          </div>

                          <div style={{
                            ...styles.feedTextSplitGrid,
                            ...(isMobile ? { gridTemplateColumns: '1fr', gap: '15px' } : {})
                          }}>
                            <div style={styles.textBlockFrame}>
                              <span style={styles.textBlockLabel}>Original</span>
                              <p style={styles.feedTextMain}>{item.originalText}</p>
                            </div>
                            <div style={{
                              ...styles.translatedBlockFrame,
                              ...(isMobile ? { borderLeft: 'none', paddingLeft: 0, borderTop: '1px solid #e2e8f0', paddingTop: '10px' } : {})
                            }}>
                              <span style={{...styles.textBlockLabel, color: '#4f46e5'}}>AI Translation</span>
                              <p style={{...styles.feedTextMain, color: '#1e293b', fontWeight: '600'}}>{item.translatedText}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={styles.emptyStateBox}>
                        <p style={styles.emptyText}>No activity recorded yet. Start a new translation session now!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side Panels */}
              <div style={styles.gridRight}>
                <div style={styles.cardPanel}>
                  <div style={styles.premiumCardHeader}>
                    <div style={{ ...styles.miniIconCircle, backgroundColor: '#fef08a', color: '#a16207' }}><FaLightbulb /></div>
                    <h4 style={styles.premiumTitle}>AI Smart Tip</h4>
                  </div>
                  <p style={styles.premiumBody}>TalkMate works best with a stable internet connection for ultra-fast translations.</p>
                </div>
                
                <div style={styles.cardPanel}>
                  <div style={styles.premiumCardHeader}>
                    <div style={{ ...styles.miniIconCircle, backgroundColor: '#fde047', color: '#854d0e' }}><FaAward /></div>
                    <h4 style={styles.premiumTitle}>Novice Level</h4>
                  </div>
                  <p style={styles.premiumBody}>Goal Progress: 50 Translations</p>
                  <div style={styles.progressBarContainer}>
                    <div style={{ ...styles.progressBarFill, width: `${Math.min((stats.transCount / 50) * 100, 100)}%` }}></div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div style={styles.otherViews}>
            {/* Dynamic prop injection removed to prevent nested header bugs */}
            {activeMenu === "Live Translation" && <LiveTranslation />}
            {activeMenu === "Conversation Logs" && <Conversations />}
            {activeMenu === "AI Learning Hub" && <LearningHub />}
            {activeMenu === "Settings" && <Settings />}
          </div>
        )}
      </main>
    </div>
  );
};

// Premium Styles Mapping Base
const styles = {
  mainLayout: { display: 'flex', backgroundColor: '#eff6ff', height: '100vh', width: '100vw', boxSizing: 'border-box', margin: 0, padding: 0, overflow: 'hidden', position: 'relative' },
  sidebar: { width: '260px', backgroundColor: '#3b82f6', color: '#ffffff', display: 'flex', flexDirection: 'column', padding: '24px 16px', boxSizing: 'border-box', transition: 'transform 0.3s ease', zIndex: 1000, flexShrink: 0, height: '100%' },
  sidebarMobile: { position: 'fixed', left: 0, top: 0, bottom: 0, transform: 'translateX(-100%)' },
  sidebarMobileOpen: { transform: 'translateX(0)' },
  sidebarOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: 999 },
  closeMenuBtn: { background: 'none', border: 'none', color: '#fff', fontSize: '1.5rem', cursor: 'pointer', alignSelf: 'flex-end', marginBottom: '10px' },
  sidebarBrand: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '35px', paddingLeft: '10px' },
  brandIcon: { fontSize: '1.6rem', background: 'rgba(255, 255, 255, 0.2)', padding: '8px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyBox: 'center', justifyContent: 'center' },
  brandNameText: { margin: 0, fontSize: '1.3rem', fontWeight: '800', color: '#ffffff' },
  brandTagText: { margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' },
  sidebarLinks: { display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 },
  linkItem: { display: 'flex', alignItems: 'center', padding: '12px 16px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s ease', fontSize: '0.95rem', color: 'rgba(255, 255, 255, 0.8)', fontWeight: '500' },
  linkItemActive: { backgroundColor: '#1d4ed8', color: '#ffffff', fontWeight: '600', boxShadow: '0 4px 12px rgba(29, 78, 216, 0.3)' },
  iconWrapper: { marginRight: '12px', display: 'flex', alignItems: 'center', fontSize: '1.1rem' },
  sidebarBottom: { marginTop: 'auto', paddingTop: '15px' },
  logoutLink: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', color: '#fee2e2', backgroundColor: 'rgba(239, 68, 68, 0.15)', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s ease', fontSize: '0.95rem' },
  logoutIcon: { fontSize: '1.1rem', color: '#fca5a5' },
  
  appContent: { flex: 1, padding: '40px', backgroundColor: '#f1f5f9', overflowY: 'auto', boxSizing: 'border-box', width: '100%', height: '100%' },
  appContentMobile: { padding: '20px 15px' },
  
  // New Global Header configuration for mobile screens
  globalMobileHeader: { display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#ffffff', padding: '12px 16px', borderRadius: '16px', marginBottom: '20px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' },
  globalHamburgerBtn: { background: 'none', border: 'none', color: '#0f172a', fontSize: '1.3rem', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  globalMobileTitle: { fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' },

  dashboardView: { display: 'flex', flexDirection: 'column', gap: '25px' },
  viewHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  greetHeading: { margin: 0, fontSize: '2.2rem', fontWeight: '800', color: '#0f172a' },
  textHighlight: { color: '#2563eb' },
  greetSubtext: { margin: '6px 0 0 0', color: '#475569', fontSize: '0.95rem', fontWeight: '500' },
  avatarBtn: { width: '45px', height: '45px', borderRadius: '50%', backgroundColor: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', cursor: 'pointer', border: '2px solid #ffffff' },
  userPhotoMini: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' },
  
  accountPopup: { position: 'absolute', right: 0, top: '60px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', width: '280px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', zIndex: 100, border: '1px solid #e2e8f0' },
  popupEmail: { textAlign: 'center', color: '#64748b', fontSize: '0.85rem', margin: '0 0 15px 0' },
  popupCenterContent: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' },
  popupAvatarCircle: { position: 'relative', width: '75px', height: '75px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', color: '#2563eb' },
  userPhotoFull: { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' },
  cameraBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#2563eb', color: '#fff', padding: '6px', borderRadius: '50%', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  popupGreet: { fontSize: '1.2rem', color: '#0f172a', fontWeight: '700', margin: 0 },
  popupActions: { marginTop: '20px' },
  btnManage: { width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #2563eb', backgroundColor: 'transparent', color: '#2563eb', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' },
  popupDivider: { height: '1px', backgroundColor: '#e2e8f0', margin: '12px 0' },
  btnSignoutCard: { width: '100%', padding: '10px', borderRadius: '10px', border: 'none', backgroundColor: '#fee2e2', color: '#ef4444', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.85rem' },

  statsRow: { display: 'flex', gap: '20px' },
  statCard: { flex: 1, backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '20px', boxShadow: '0 4px 20px rgba(15,23,42,0.03)', border: '1px solid #e2e8f0' },
  statIconBox: { width: '45px', height: '45px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 },
  statNumber: { margin: 0, fontSize: '1.6rem', color: '#0f172a', fontWeight: '800' },
  statLabel: { margin: '2px 0 0 0', fontSize: '0.85rem', color: '#475569', fontWeight: '500' },

  dashboardGrid: { display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '25px' },
  gridLeft: { display: 'flex', flexDirection: 'column', gap: '25px' },
  gridRight: { display: 'flex', flexDirection: 'column', gap: '25px' },
  cardPanel: { backgroundColor: '#ffffff', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 20px rgba(15,23,42,0.03)', border: '1px solid #e2e8f0' },
  panelTitle: { margin: '0 0 20px 0', fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' },
  btnFlex: { display: 'flex', gap: '12px' },
  btnAction: { flex: 1, display: 'flex', alignItems: 'center', padding: '14px 18px', borderRadius: '12px', color: '#ffffff', border: 'none', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer' },

  sectionHeaderTitle: { fontSize: '1.15rem', fontWeight: '800', color: '#0f172a', marginBottom: '20px' },
  activityListContainer: { display: 'flex', flexDirection: 'column', gap: '16px' },
  feedCard: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' },
  feedMetaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' },
  langBadgeGroup: { display: 'flex', alignItems: 'center', gap: '8px' },
  miniLangBadge: { fontSize: '0.72rem', background: '#e0f2fe', padding: '4px 8px', borderRadius: '6px', color: '#0384c7', fontWeight: '700' },
  miniArrow: { fontSize: '0.85rem', color: '#94a3b8' },
  feedTimeBadge: { fontSize: '0.78rem', color: '#64748b', fontWeight: '600' },
  feedTextSplitGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  textBlockFrame: { display: 'flex', flexDirection: 'column', gap: '6px' },
  translatedBlockFrame: { display: 'flex', flexDirection: 'column', gap: '6px', borderLeft: '2px solid #e2e8f0', paddingLeft: '20px' },
  textBlockLabel: { fontSize: '0.7rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' },
  feedTextMain: { margin: 0, fontSize: '0.95rem', color: '#334155', lineHeight: '1.5', wordBreak: 'break-word', fontWeight: '500' },
  emptyStateBox: { padding: '25px', textAlign: 'center', border: '2px dashed #cbd5e1', borderRadius: '16px' },
  emptyText: { color: '#64748b', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 },
  
  premiumCardHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' },
  miniIconCircle: { width: '35px', height: '35px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 },
  premiumTitle: { margin: 0, color: '#0f172a', fontSize: '1rem', fontWeight: '700' },
  premiumBody: { color: '#475569', fontSize: '0.9rem', margin: '0 0 16px 0', lineHeight: '1.4' },
  progressBarContainer: { background: '#e2e8f0', borderRadius: '10px', height: '8px', overflow: 'hidden' },
  progressBarFill: { backgroundColor: '#2563eb', height: '100%', borderRadius: '10px' },
  otherViews: { color: '#0f172a' }
};

export default Dashboard;