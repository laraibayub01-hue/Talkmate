import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

const Login = ({ setIsAuthenticated }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState(""); 
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Forgot Password Reset States
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const navigate = useNavigate();

  // Premium Loading Timeout (2.6s)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  // Strict Screen Size Breakpoint Listener
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 900);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Handle Login & Signup Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let userCredential;

      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", userCredential.user.uid), {
          fullName: name,
          email: email,
          uid: userCredential.user.uid
        });
      }

      setIsAuthenticated(true);
      navigate("/dashboard", { replace: true });

    } catch (error) {
      console.error("Auth Error:", error.code);
      alert(error.message);
      setLoading(false);
    }
  };

  // Handle Forgot Password Verification Email Sending
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetLoading(true);

    try {
      await sendPasswordResetEmail(auth, resetEmail);
      alert(`Verification reset link safely transmitted to ${resetEmail}! Please inspect your email inbox.`);
      setShowResetModal(false);
      setResetEmail("");
    } catch (error) {
      console.error("Reset Password Error:", error.code);
      alert(error.message);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div style={styles.viewport}>
      {/* High-Fidelity Advanced CSS Keyframe Injections */}
      <style>{`
        @keyframes orbitAnimation {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes reverseOrbit {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes dynamicPlasma {
          0%, 100% { transform: translate(0px, 0px) scale(1) rotate(0deg); filter: blur(60px); }
          33% { transform: translate(60px, -80px) scale(1.2) rotate(90deg); filter: blur(80px); }
          66% { transform: translate(-50px, 50px) scale(0.85) rotate(180deg); filter: blur(100px); }
        }
        @keyframes wavePulse {
          0%, 100% { height: 8px; opacity: 0.3; }
          50% { height: 35px; opacity: 1; background-color: #2563eb; }
        }
        @keyframes logoSleekBounce {
          0%, 100% { transform: translateY(0px) scale(1); filter: drop-shadow(0 8px 20px rgba(37,99,235,0.2)); }
          50% { transform: translateY(-15px) scale(1.04); filter: drop-shadow(0 20px 35px rgba(37,99,235,0.4)); }
        }
        @keyframes textGlowReveal {
          0% { opacity: 0; filter: blur(8px); letter-spacing: -0.05em; }
          100% { opacity: 1; filter: blur(0); letter-spacing: -0.04em; }
        }
        @keyframes splashExitSequence {
          0% { opacity: 1; transform: scale(1); clip-path: circle(100% at 50% 50%); }
          100% { opacity: 0; visibility: hidden; transform: scale(1.02); clip-path: circle(0% at 50% 50%); }
        }
        @keyframes nodeFloatItem {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-8px) translateX(5px); }
        }
        @keyframes popupScaleReveal {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }

        .aurora-plasma-1 { animation: dynamicPlasma 16s infinite alternate ease-in-out; }
        .aurora-plasma-2 { animation: dynamicPlasma 20s infinite alternate-reverse ease-in-out; }
        
        .splash-core-exit { animation: splashExitSequence 0.8s cubic-bezier(0.76, 0, 0.24, 1) forwards; animation-delay: 2.1s; }
        .wave-bar { animation: wavePulse 1.2s ease-in-out infinite; }
        
        .animated-orbit-outer { animation: orbitAnimation 45s linear infinite; }
        .animated-orbit-inner { animation: reverseOrbit 30s linear infinite; }
        .floating-brand-logo { animation: logoSleekBounce 4s ease-in-out infinite; }
        .node-float-vector { animation: nodeFloatItem 6s ease-in-out infinite; }
        
        .glow-text-reveal { animation: textGlowReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .modal-reveal-effect { animation: popupScaleReveal 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        .input-interaction:focus-within { 
          border-color: #2563eb !important; 
          box-shadow: 0 0 0 4px rgba(37,99,235,0.12) !important; 
          background-color: #ffffff !important; 
          transform: scale(1.01);
        }
        .btn-glow-trigger:hover { 
          transform: translateY(-2px); 
          box-shadow: 0 14px 35px rgba(37,99,235,0.4) !important; 
          background: linear-gradient(135deg, #1d4ed8, #1e40af) !important;
        }
        .btn-glow-trigger:active { transform: translateY(-1px); }
        .tab-link-hover:hover { color: #1e3a8a !important; background-color: rgba(255,255,255,0.7); }
      `}</style>

      {/* --- PRE-LOADER SPLASH SCREEN --- */}
      {showSplash && (
        <div className="splash-core-exit" style={styles.splashContainer}>
          <div style={styles.splashContent}>
            <div className="floating-brand-logo" style={styles.splashLogoCircle}>
              <img src="https://cdn-icons-png.flaticon.com/512/2103/2103633.png" alt="Logo" style={{ width: '52px', height: '52px' }} />
            </div>
            <h1 className="glow-text-reveal" style={styles.splashTitle}>TalkMate</h1>
            
            <div style={styles.waveVisualizerContainer}>
              <div className="wave-bar" style={{ ...styles.waveBar, animationDelay: '0.1s' }}></div>
              <div className="wave-bar" style={{ ...styles.waveBar, animationDelay: '0.3s', height: '24px' }}></div>
              <div className="wave-bar" style={{ ...styles.waveBar, animationDelay: '0.5s', height: '30px' }}></div>
              <div className="wave-bar" style={{ ...styles.waveBar, animationDelay: '0.2s', height: '20px' }}></div>
              <div className="wave-bar" style={{ ...styles.waveBar, animationDelay: '0.4s' }}></div>
            </div>
            
            <p style={styles.splashSubtitle}>Every word matters</p>
          </div>
        </div>
      )}

      {/* --- FORGOT PASSWORD MODAL POPUP --- */}
      {showResetModal && (
        <div style={styles.modalBackdropOverlay}>
          <div className="modal-reveal-effect" style={styles.modalContainerCard}>
            <h3 style={styles.modalTitleHeading}>Reset Security Key</h3>
            <p style={styles.modalSubtextDesc}>Enter your registered email address below, and we will dispatch a secure link to adjust your password profile parameters.</p>
            
            <form onSubmit={handleResetPasswordSubmit} style={styles.formStructuralLayout}>
              <div style={styles.inputStackBox}>
                <label style={styles.fieldLabelHeading}>Verification Email</label>
                <div className="input-interaction" style={styles.inputFlexField}>
                  <span style={styles.inputPrefixIcon}>✉️</span>
                  <input
                    type="email"
                    placeholder="operator@domain.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                    style={styles.htmlNativeInput}
                  />
                </div>
              </div>

              <div style={styles.modalButtonClusterRow}>
                <button 
                  type="button" 
                  onClick={() => { setShowResetModal(false); setResetEmail(""); }} 
                  style={styles.modalCancelBtn}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={resetLoading}
                  style={{
                    ...styles.submitActionButtonPrimary,
                    width: 'auto',
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                  }}
                >
                  {resetLoading ? "Transmitting..." : "Send Reset Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- BACKGROUND SCI-FI DESIGN TRACKS --- */}
      <div className="animated-orbit-outer" style={styles.orbitOuterSystem}>
        <div style={styles.orbitDotOuter}></div>
      </div>
      <div className="animated-orbit-inner" style={styles.orbitInnerSystem}>
        <div style={styles.orbitDotInner}></div>
      </div>

      {/* --- PLASMATIC LIGHT AURORA ATMOSPHERE LAYER --- */}
      <div className="aurora-plasma-1" style={styles.liquidAuroraBlue}></div>
      <div className="aurora-plasma-2" style={styles.liquidAuroraPurple}></div>
      <div style={styles.glassGridMesh}></div>

      {/* --- MAIN INTERFACE INTERACTIVE WORKSPACE --- */}
      <div style={{
        ...styles.layoutContainer,
        ...(isMobile ? styles.layoutContainerMobile : {})
      }}>
        
        {/* PANEL LEFT: BRAND CONTENT LAYOUT (Hides completely on Mobile/Inspect to avoid overlap) */}
        {!isMobile && (
          <div style={styles.panelLeft}>
            <div className="floating-brand-logo" style={styles.logoFrameSquare}>
              <img src="https://cdn-icons-png.flaticon.com/512/2103/2103633.png" alt="Logo" style={styles.logoAsset} />
            </div>

            <h1 style={styles.brandHeading}>TalkMate</h1>
            <p style={styles.brandSubHeading}>AI Translation Engine</p>
            <p style={styles.brandInfoParagraph}>
              Experience real-time voice translation processed through cloud neural acoustic pipelines with interactive database logging.
            </p>

            <div style={styles.featureColumn}>
              <div className="node-float-vector" style={styles.featureCardRow}>
                <div style={{ ...styles.featureIconWrap, backgroundColor: '#eff6ff', color: '#2563eb' }}>⚡</div>
                <div style={styles.featureTextContainer}>
                  <h4 style={styles.featureCardTitle}>Neural Translation Core</h4>
                  <p style={styles.featureCardDesc}>Contextual syntactic deep mapping machine.</p>
                </div>
              </div>
              <div className="node-float-vector" style={{ ...styles.featureCardRow, animationDelay: '1.5s' }}>
                <div style={{ ...styles.featureIconWrap, backgroundColor: '#ecfdf5', color: '#10b981' }}>🧠</div>
                <div style={styles.featureTextContainer}>
                  <h4 style={styles.featureCardTitle}>Acoustic Speech Framework</h4>
                  <p style={styles.featureCardDesc}>High fidelity micro phonetic detection layers.</p>
                </div>
              </div>
              <div className="node-float-vector" style={{ ...styles.featureCardRow, animationDelay: '3s' }}>
                <div style={{ ...styles.featureIconWrap, backgroundColor: '#f5f3ff', color: '#8b5cf6' }}>🛡️</div>
                <div style={styles.featureTextContainer}>
                  <h4 style={styles.featureCardTitle}>Cryptographic Edge Safety</h4>
                  <p style={styles.featureCardDesc}>End to end translation isolation standards.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MOBILE BRAND TITLE HEADER (Only shows when left panel is hidden) */}
        {isMobile && (
          <div style={styles.mobileBrandHeader}>
            <div className="floating-brand-logo" style={{ ...styles.logoFrameSquare, marginBottom: '12px', width: '55px', height: '55px' }}>
              <img src="https://cdn-icons-png.flaticon.com/512/2103/2103633.png" alt="Logo" style={{ width: '32px', height: '32px' }} />
            </div>
            <h2 style={{ margin: 0, fontSize: '2.2rem', fontWeight: '900', color: '#0f172a' }}>TalkMate</h2>
            <p style={{ margin: '2px 0 0 0', color: '#2563eb', fontWeight: '700', fontSize: '0.95rem' }}>AI Translation System</p>
          </div>
        )}

        {/* PANEL RIGHT: LUXURY AUTH CARD SURFACE */}
        <div style={{
          ...styles.panelRight,
          ...(isMobile ? styles.panelRightMobile : {})
        }}>
          <div style={{
            ...styles.neoGlassAuthCard,
            ...(window.innerWidth <= 480 ? { padding: '30px 20px', borderRadius: '24px' } : {})
          }}>
            <div style={styles.tabBarTrack}>
              <button
                type="button"
                className="tab-link-hover"
                style={{ ...styles.tabSelectorButton, ...(isLogin ? styles.tabSelectorActive : {}) }}
                onClick={() => setIsLogin(true)}
              >
                Sign In
              </button>
              <button
                type="button"
                className="tab-link-hover"
                style={{ ...styles.tabSelectorButton, ...(!isLogin ? styles.tabSelectorActive : {}) }}
                onClick={() => setIsLogin(false)}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.formStructuralLayout}>
              {!isLogin && (
                <div style={styles.inputStackBox}>
                  <label style={styles.fieldLabelHeading}>Identity Profile Name</label>
                  <div className="input-interaction" style={styles.inputFlexField}>
                    <span style={styles.inputPrefixIcon}>👤</span>
                    <input
                      type="text"
                      placeholder="Enter full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      style={styles.htmlNativeInput}
                    />
                  </div>
                </div>
              )}

              <div style={styles.inputStackBox}>
                <label style={styles.fieldLabelHeading}>Account Email Access</label>
                <div className="input-interaction" style={styles.inputFlexField}>
                  <span style={styles.inputPrefixIcon}>✉️</span>
                  <input
                    type="email"
                    placeholder="example@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={styles.htmlNativeInput}
                  />
                </div>
              </div>

              <div style={styles.inputStackBox}>
                <label style={styles.fieldLabelHeading}>{isLogin ? "Security Password" : "Create Password Key"}</label>
                <div className="input-interaction" style={styles.inputFlexField}>
                  <span style={styles.inputPrefixIcon}>{isLogin ? "🔒" : "🔑"}</span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={styles.htmlNativeInput}
                  />
                </div>
              </div>

              <div style={{
                ...styles.metaActionRow,
                ...(window.innerWidth <= 440 ? { flexDirection: 'column', alignItems: 'flex-start', gap: '12px' } : {})
              }}>
                <label style={styles.nativeCheckboxLabel}>
                  <input type="checkbox" style={styles.checkboxControlNative} />
                  Remember account state
                </label>
                {isLogin && (
                  <span 
                    onClick={() => setShowResetModal(true)} 
                    style={styles.forgotPasswordAnchor}
                  >
                    Forgot security key?
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-glow-trigger"
                style={{
                  ...styles.submitActionButtonPrimary,
                  background: isLogin ? 'linear-gradient(135deg, #2563eb, #1d4ed8)' : 'linear-gradient(135deg, #4f46e5, #6d28d9)'
                }}
              >
                {loading ? "Authorizing Security Node..." : isLogin ? "Initialize TalkMate Profile" : "Generate Secure Account"}
              </button>
            </form>

            <div style={styles.uiHorizontalDividerRow}>
              <div style={styles.dividerLineVector}></div>
              <span style={styles.dividerLabelText}>SECURE ACCESS MODULE</span>
              <div style={styles.dividerLineVector}></div>
            </div>

            <p style={styles.footerBrandingText}>
              {isLogin ? "New to our framework? " : "Existing operator profiles? "}
              <span style={styles.footerRedirectActionLink} onClick={() => setIsLogin(!isLogin)}>
                {isLogin ? "Create account node" : "Authenticate profile"}
              </span>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

// Pure Responsive Layout Engine Mappings (Optimized No-Overlap Version)
const styles = {
  viewport: { minHeight: '100vh', width: '100vw', backgroundColor: '#f4f7fe', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif', margin: 0, padding: '20px', boxSizing: 'border-box', position: 'relative', overflowY: 'auto' },
  
  splashContainer: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#f4f7fe', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999 },
  splashContent: { width: '100%', maxWidth: '440px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 20px', boxSizing: 'border-box' },
  splashLogoCircle: { width: '90px', height: '90px', backgroundColor: '#ffffff', borderRadius: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 35px rgba(37,99,235,0.08)', border: '1px solid #e2e8f0', marginBottom: '24px' },
  splashTitle: { fontSize: '3.8rem', fontWeight: '900', color: '#0f172a', margin: 0, letterSpacing: '-0.04em' },
  splashSubtitle: { color: '#64748b', fontSize: '0.82rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.15em', marginTop: '14px' },
  waveVisualizerContainer: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', height: '40px', marginTop: '10px' },
  waveBar: { width: '4px', height: '12px', backgroundColor: '#60a5fa', borderRadius: '10px' },

  modalBackdropOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.3)', backdropFilter: 'blur(12px)', zIndex: 999999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  modalContainerCard: { width: '100%', maxWidth: '440px', backgroundColor: '#ffffff', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.1)', borderRadius: '24px', padding: '30px', boxSizing: 'border-box' },
  modalTitleHeading: { margin: '0 0 12px 0', fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', letterSpacing: '-0.02em' },
  modalSubtextDesc: { margin: '0 0 20px 0', color: '#475569', fontSize: '0.92rem', lineHeight: '1.5', fontWeight: '500' },
  modalButtonClusterRow: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' },
  modalCancelBtn: { border: 'none', background: '#e2e8f0', color: '#475569', padding: '12px 20px', borderRadius: '12px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer' },

  orbitOuterSystem: { position: 'absolute', width: '900px', height: '900px', border: '1px dashed rgba(37,99,235,0.14)', borderRadius: '50%', pointerEvents: 'none', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  orbitDotOuter: { width: '9px', height: '9px', backgroundColor: '#2563eb', borderRadius: '50%', marginTop: '-900px', boxShadow: '0 0 14px #2563eb' },
  orbitInnerSystem: { position: 'absolute', width: '600px', height: '600px', border: '1px dashed rgba(139,92,246,0.1)', borderRadius: '50%', pointerEvents: 'none', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  orbitDotInner: { width: '7px', height: '7px', backgroundColor: '#8b5cf6', borderRadius: '50%', marginLeft: '-600px', boxShadow: '0 0 12px #8b5cf6' },

  liquidAuroraBlue: { position: 'absolute', width: '800px', height: '800px', background: 'radial-gradient(circle, rgba(59,130,246,0.24) 0%, transparent 75%)', top: '-250px', left: '-200px', pointerEvents: 'none', zIndex: 1 },
  liquidAuroraPurple: { position: 'absolute', width: '850px', height: '850px', background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 75%)', bottom: '-250px', right: '-200px', pointerEvents: 'none', zIndex: 1 },
  glassGridMesh: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(rgba(15,23,42,0.02) 1px, transparent 0)', backgroundSize: '24px 24px', pointerEvents: 'none', zIndex: 3 },

  layoutContainer: { display: 'flex', maxWidth: '1000px', width: '100%', alignItems: 'center', justifyContent: 'center', gap: '50px', zIndex: 10 },
  layoutContainerMobile: { flexDirection: 'column', gap: '20px', padding: '10px 0' },
  
  mobileBrandHeader: { display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '10px' },
  
  panelLeft: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%' },
  panelLeftMobile: { display: 'none' }, // Mobile view par features component completely hide ho jayega
  
  logoFrameSquare: { width: '76px', height: '76px', backgroundColor: '#ffffff', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', boxShadow: '0 10px 30px rgba(37,99,235,0.06)', marginBottom: '25px' },
  logoAsset: { width: '44px', height: '44px' },
  brandHeading: { fontSize: '3.6rem', fontWeight: '900', color: '#0f172a', margin: 0, letterSpacing: '-0.04em' },
  brandSubHeading: { fontSize: '1.4rem', fontWeight: '800', color: '#2563eb', margin: '4px 0 16px 0' },
  brandInfoParagraph: { fontSize: '1.05rem', color: '#475569', lineHeight: '1.6', margin: '0 0 35px 0', fontWeight: '500', maxWidth: '440px' },
  
  featureColumn: { display: 'flex', flexDirection: 'column', gap: '18px', width: '100%', maxWidth: '440px' },
  featureCardRow: { display: 'flex', alignItems: 'center', gap: '18px', textAlign: 'left', backgroundColor: 'rgba(255,255,255,0.6)', padding: '14px 20px', borderRadius: '20px', border: '1px solid rgba(226,232,240,0.8)', backdropFilter: 'blur(10px)', boxShadow: '0 4px 15px rgba(0,0,0,0.01)', transition: 'transform 0.3s ease', width: '100%', boxSizing: 'border-box' },
  featureIconWrap: { width: '44px', height: '44px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 },
  featureTextContainer: { flex: 1 },
  featureCardTitle: { margin: 0, fontSize: '1rem', fontWeight: '800', color: '#1e293b', wordBreak: 'break-word' },
  featureCardDesc: { margin: '2px 0 0 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '500', lineHeight: '1.4' },

  panelRight: { flex: 1, display: 'flex', justifyContent: 'center', width: '100%', maxWidth: '460px' },
  panelRightMobile: { width: '100%', maxWidth: '100%' },
  
  neoGlassAuthCard: { backgroundColor: 'rgba(255, 255, 255, 0.85)', backdropFilter: 'blur(30px)', border: '1px solid rgba(255, 255, 255, 0.7)', borderRadius: '32px', padding: '40px 30px', width: '100%', boxShadow: '0 25px 50px rgba(15,23,42,0.03)', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' },
  tabBarTrack: { display: 'grid', gridTemplateColumns: '1fr 1fr', backgroundColor: 'rgba(226,232,240,0.8)', padding: '5px', borderRadius: '16px', marginBottom: '30px' },
  tabSelectorButton: { padding: '12px', border: 'none', background: 'transparent', borderRadius: '12px', fontSize: '1rem', fontWeight: '800', color: '#475569', cursor: 'pointer', transition: 'all 0.25s ease-in-out' },
  tabSelectorActive: { backgroundColor: '#ffffff', color: '#0f172a', boxShadow: '0 6px 16px rgba(15,23,42,0.05)' },
  formStructuralLayout: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputStackBox: { display: 'flex', flexDirection: 'column', gap: '8px' },
  fieldLabelHeading: { fontSize: '0.88rem', color: '#334155', fontWeight: '800', paddingLeft: '2px' },
  inputFlexField: { position: 'relative', display: 'flex', alignItems: 'center', backgroundColor: 'rgba(248,250,252,0.8)', border: '1px solid #cbd5e1', borderRadius: '14px', transition: 'all 0.25s ease' },
  inputPrefixIcon: { position: 'absolute', left: '16px', fontSize: '1.1rem', color: '#94a3b8', display: 'flex', alignItems: 'center' },
  htmlNativeInput: { width: '100%', padding: '15px 16px 15px 48px', border: 'none', background: 'transparent', color: '#0f172a', fontSize: '1rem', fontWeight: '600', outline: 'none', boxSizing: 'border-box' },
  metaActionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem', color: '#475569', fontWeight: '600', width: '100%' },
  checkboxControlNative: { marginRight: '8px', width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb' },
  nativeCheckboxLabel: { display: 'flex', alignItems: 'center', cursor: 'pointer' },
  forgotPasswordAnchor: { color: '#2563eb', textDecoration: 'none', fontWeight: '700', cursor: 'pointer' },
  submitActionButtonPrimary: { width: '100%', padding: '16px', border: 'none', borderRadius: '14px', color: '#ffffff', fontSize: '1rem', fontWeight: '800', cursor: 'pointer', boxShadow: '0 6px 20px rgba(37,99,235,0.12)' },
  uiHorizontalDividerRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '24px 0', gap: '15px' },
  dividerLineVector: { flex: 1, height: '1px', backgroundColor: 'rgba(226,232,240,0.8)' },
  dividerLabelText: { fontSize: '0.75rem', color: '#94a3b8', fontWeight: '800', letterSpacing: '0.06em' },
  footerBrandingText: { textAlign: 'center', margin: 0, fontSize: '0.95rem', color: '#475569', fontWeight: '600' },
  footerRedirectActionLink: { color: '#2563eb', fontWeight: '800', cursor: 'pointer' }
};

export default Login;