import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../useAuth";
import api from "../services/api"; // Temporarily disabled to bypass backend authentication
// Import the logo image
import intelSocLogo from "../assets/intelsoc_logo.png";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showSplash, setShowSplash] = useState(false);
  const [splashProgress, setSplashProgress] = useState(0);
  const [splashText, setSplashText] = useState(
    "Establishing secure connection...",
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [pendingCredentials, setPendingCredentials] = useState(null);
  const [isSplashComplete, setIsSplashComplete] = useState(false);
  // const [particles, setParticles] = useState([]);

  const steps = [
    {
      id: 0,
      name: "Connection",
      icon: "https://img.icons8.com/ios-filled/50/00d4ff/plug.png",
      desc: "Establishing secure channel",
    },
    {
      id: 1,
      name: "Authentication",
      icon: "https://img.icons8.com/ios-filled/50/00d4ff/lock.png",
      desc: "Verifying credentials",
    },
    {
      id: 2,
      name: "Transformers",
      icon: "https://img.icons8.com/ios-filled/50/00d4ff/brain.png",
      desc: "Initializing AI core",
    },
    {
      id: 3,
      name: "Data Streams",
      icon: "https://img.icons8.com/ios-filled/50/00d4ff/wifi.png",
      desc: "Connecting to APIs",
    },
    {
      id: 4,
      name: "Ready",
      icon: "https://img.icons8.com/ios-filled/50/00d4ff/checkmark.png",
      desc: "System online",
    },
  ];
  // Generate particles for background
  useEffect(() => {
    const newParticles = [];
    for (let i = 0; i < 50; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        delay: Math.random() * 5,
      });
    }
    // setParticles(newParticles);
  }, []);

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const runSplashScreen = async () => {
    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(i);
      setSplashProgress(((i + 1) / steps.length) * 100);

      switch (i) {
        case 0:
          setSplashText("Establishing secure connection to IntelSOC...");
          await delay(800);
          break;
        case 1:
          setSplashText("Authenticating user credentials...");
          await delay(1000);
          break;
        case 2:
          setSplashText("Loading neural network models...");
          await delay(1200);
          break;
        case 3:
          setSplashText("Synchronizing threat intelligence feeds...");
          await delay(900);
          break;
        case 4:
          setSplashText("System ready. Launching dashboard...");
          await delay(800);
          break;
      }
    }

    await delay(400);
    setIsSplashComplete(true);
  };

  // Handle navigation after splash screen is complete
  useEffect(() => {
    if (isSplashComplete && pendingCredentials) {
      login(pendingCredentials);
      // setShowSplash(false);
      navigate("/dashboard");
    }
  }, [isSplashComplete, pendingCredentials, login, navigate]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

 try {
      await delay(350);

      // Temporary authentication bypass (no backend/database call).
       const session = await api.login(email, password);
      // const session = {
      //   token: "dev-auth-bypass-token",
      //   user: {
      //     id: 1,
      //     name: "Admin User",
      //     email: email || "admin@intelsoc.com",
      //     role: "admin",
      //   },
      // };

      setPendingCredentials(session);
      setShowSplash(true);
      setIsSplashComplete(false);
      runSplashScreen();
    } catch (loginError) {
      setError(loginError.message || "Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  if (showSplash) {
    return (
      <div className="splash-screen">
        {/* Animated Background with Grid - Matching Home page */}
        <div className="grid-pattern-login">
          {/* Grid overlay - SAME as Home page */}
          <div className="grid-overlay-splash"></div>
        </div>

        <div className="splash-content">
          {/* Logo with pulse ring - NOW USING SAME LOGO AS LOGIN PAGE */}
          <div className="splash-logo-container">
            <div className="pulse-ring"></div>
            <div className="pulse-ring delay-1"></div>
            <div className="pulse-ring delay-2"></div>
            <div className="">
              <img
                src={intelSocLogo}
                alt="IntelSOC Logo"
                className="splash-logo-img"
              />
            </div>
          </div>
          <h1 className="login-title">
            <span>
              Intel<span style={{ color: "#3ee8ff" }}>SOC</span>
            </span>
          </h1>
          <p className="splash-login-subtitle">
            Advanced Threat Intelligence Platform
          </p>
          {/* Progress Section */}
          <div className="progress-section">
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${splashProgress}%` }}
                >
                  <div className="progress-glow"></div>
                </div>
              </div>
              <div className="progress-percentage">
                {Math.floor(splashProgress)}%
              </div>
            </div>
            <div className="loading-text">
              <span className="loading-dot"></span>
              {splashText}
            </div>
          </div>
          {/* Steps Timeline - HORIZONTAL */}
          <div className="steps-timeline-horizontal">
            {steps.map((step, idx) => (
              <div key={idx} className="horizontal-step-wrapper">
                <div
                  className={`timeline-step-horizontal ${idx < currentStep ? "completed" : idx === currentStep ? "active" : ""}`}
                >
                  <div className="step-icon-horizontal">
                    <img
                      src={step.icon}
                      alt={step.name}
                      width="24"
                      height="24"
                    />
                  </div>
                  <div className="step-info-horizontal">
                    <div className="step-name-horizontal">{step.name}</div>
                    <div className="step-desc-horizontal">{step.desc}</div>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`step-connector-horizontal ${idx < currentStep ? "completed" : ""}`}
                  >
                    <div className="connector-line-horizontal"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
          {/* Status Message */}
          {/* <div className="status-message">
            <div className="status-shield">
              <img src="https://img.icons8.com/ios-filled/50/00d4ff/shield.png" alt="shield" width="16" height="16" />
            </div>
            <p>Secure enclave active • End-to-end encryption enabled</p>
          </div> */}
        </div>

        <style>{`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          .splash-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #030508;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            overflow: hidden;
          }

          /* Animated Background */
          .splash-bg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
          }

          /* GRID OVERLAY - EXACTLY matching Home page style */
          .grid-overlay-splash {
            position: absolute;
            inset: 0;
            background-image: linear-gradient(rgba(62, 232, 255, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(62, 232, 255, 0.08) 1px, transparent 1px);
            background-size: 50px 50px;
            mask-image: radial-gradient(circle at center, black, transparent 80%);
            pointer-events: none;
            z-index: 0;
          }

          .gradient-orb {
            position: absolute;
            border-radius: 50%;
            filter: blur(100px);
            opacity: 0.3;
            animation: float 20s infinite ease-in-out;
            z-index: 0;
          }

          .orb-1 {
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, #3ee8ff, #0099cc);
            top: -250px;
            right: -100px;
            animation-delay: 0s;
          }

          .orb-2 {
            width: 400px;
            height: 400px;
            background: radial-gradient(circle, #c084fc, #8b5cf6);
            bottom: -200px;
            left: -100px;
            animation-delay: -5s;
          }

          .orb-3 {
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, #ec4899, #be185d);
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            animation-delay: -10s;
            opacity: 0.15;
          }

          @keyframes float {
            0%, 100% {
              transform: translate(0, 0) scale(1);
            }
            33% {
              transform: translate(30px, -30px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
          }

          .particle {
            position: absolute;
            background: rgba(62, 232, 255, 0.5);
            border-radius: 50%;
            animation: particleFloat 8s infinite ease-in-out;
            pointer-events: none;
            z-index: 0;
          }

          @keyframes particleFloat {
            0%, 100% {
              transform: translateY(0) translateX(0);
              opacity: 0;
            }
            50% {
              transform: translateY(-100px) translateX(50px);
              opacity: 0.4;
            }
          }

          /* Main Content */
          .splash-content {
            position: relative;
            z-index: 1;
            text-align: center;
            width: 90%;
            max-width: 1200px;
            padding: 30px 40px;
            animation: contentFadeIn 0.6s ease-out;
            overflow: visible;
          }

          @keyframes contentFadeIn {
            from {
              opacity: 0;
              transform: scale(0.95);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          /* Logo with Pulse Rings */
          .splash-logo-container {
            position: relative;
            width: 100px;
            height: 100px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .pulse-ring {
            position: absolute;
            width: 100%;
            height: 100%;
            border: 2px solid #3ee8ff;
            border-radius: 50%;
            animation: pulse 2s ease-out infinite;
            opacity: 0;
          }

          .pulse-ring.delay-1 {
            animation-delay: 0.5s;
          }

          .pulse-ring.delay-2 {
            animation-delay: 1s;
          }

          @keyframes pulse {
            0% {
              transform: scale(0.8);
              opacity: 0.8;
            }
            100% {
              transform: scale(1.5);
              opacity: 0;
            }
          }

          .splash-logo {
            width: 80px;
            height: 80px;
            border-radius: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1;
            animation: logoGlow 2s ease-in-out infinite;
          }

          .splash-logo-img {
            width: 60px;
            height: 60px;
            object-fit: contain;
            filter: drop-shadow(0 0 10px rgba(62, 232, 255, 0.5));
          }

          @keyframes logoGlow {
            0%, 100% {
              box-shadow: 0 0 20px rgba(62, 232, 255, 0.3);
            }
            50% {
              box-shadow: 0 0 40px rgba(62, 232, 255, 0.6);
            }
          }

          /* Title Styles - EXACTLY matching login page */
          .splash-login-title {
            font-size: 32px;
            font-weight: 800;
            margin: 0 0 8px;
            letter-spacing: -1px;
          }

          .splash-login-title span {
            background: linear-gradient(135deg, #fff);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
          }

          .splash-login-subtitle {
            color: #8b9bb5;
            font-size: 12px;
            font-family: 'Fira Code', monospace;
            letter-spacing: 1px;
            margin-bottom: 30px;
          }

          /* Progress Section */
          .progress-section {
            max-width: 500px;
            margin: 0 auto 35px;
          }

          .progress-bar-container {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
          }

          .progress-bar {
            flex: 1;
            height: 4px;
            background: rgba(62, 232, 255, 0.1);
            border-radius: 10px;
            overflow: hidden;
            position: relative;
          }

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #3ee8ff, #c084fc, #ec4899);
            border-radius: 10px;
            position: relative;
            transition: width 0.3s ease;
          }

          .progress-glow {
            position: absolute;
            top: 0;
            right: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
            animation: shimmerMove 1s infinite;
          }

          @keyframes shimmerMove {
            0% {
              transform: translateX(-100%);
            }
            100% {
              transform: translateX(100%);
            }
          }

          .progress-percentage {
            font-size: 0.85rem;
            font-weight: 700;
            color: #3ee8ff;
            font-family: 'Fira Code', monospace;
            min-width: 45px;
          }

          .loading-text {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            color: #a0b0cc;
            font-size: 0.8rem;
            font-family: 'Fira Code', monospace;
          }

          .loading-dot {
            width: 6px;
            height: 6px;
            background: #3ee8ff;
            border-radius: 50%;
            display: inline-block;
            animation: blink 1s infinite;
          }

          @keyframes blink {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.3;
            }
          }

          /* Horizontal Steps Timeline - No scroll */
          .steps-timeline-horizontal {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            gap: 0;
            margin: 30px 0;
            flex-wrap: wrap;
            padding: 15px 10px;
          }

          .horizontal-step-wrapper {
            display: flex;
            align-items: center;
          }

          .timeline-step-horizontal {
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
            min-width: 100px;
            opacity: 0.5;
            transition: all 0.3s ease;
            padding: 0 8px;
          }

          .timeline-step-horizontal.completed {
            opacity: 1;
          }

          .timeline-step-horizontal.active {
            opacity: 1;
          }

          .timeline-step-horizontal.active .step-icon-horizontal {
            transform: scale(1.1);
            background: rgba(62, 232, 255, 0.2);
            border-color: #3ee8ff;
            box-shadow: 0 0 15px rgba(62, 232, 255, 0.4);
          }

          .step-icon-horizontal {
            width: 50px;
            height: 50px;
            background: rgba(62, 232, 255, 0.1);
            border: 1px solid rgba(62, 232, 255, 0.3);
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
            margin-bottom: 12px;
          }

          .step-icon-horizontal img {
            width: 24px;
            height: 24px;
          }

          .timeline-step-horizontal.completed .step-icon-horizontal {
            background: rgba(34, 197, 94, 0.2);
            border-color: #22c55e;
          }

          .step-info-horizontal {
            text-align: center;
          }

          .step-name-horizontal {
            font-size: 0.8rem;
            font-weight: 600;
            color: #e0e0e0;
            margin-bottom: 4px;
            white-space: nowrap;
          }

          .step-desc-horizontal {
            font-size: 0.65rem;
            color: #8b9bb5;
            white-space: nowrap;
          }

          .step-connector-horizontal {
            width: 40px;
            height: 2px;
            background: rgba(62, 232, 255, 0.2);
            margin: 0 4px 25px 4px;
          }

          .step-connector-horizontal.completed {
            background: linear-gradient(90deg, #22c55e, #3ee8ff);
          }

          .connector-line-horizontal {
            width: 100%;
            height: 100%;
          }

          /* Status Message */
          .status-message {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 10px 20px;
            background: rgba(62, 232, 255, 0.05);
            border: 1px solid rgba(62, 232, 255, 0.15);
            border-radius: 40px;
            margin-top: 20px;
            font-size: 0.7rem;
            color: #8b9bb5;
            font-family: 'Fira Code', monospace;
            backdrop-filter: blur(5px);
          }

          .status-shield {
            display: flex;
            align-items: center;
            animation: shieldPulse 2s infinite;
          }

          @keyframes shieldPulse {
            0%, 100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.1);
            }
          }

          /* Responsive */
          @media (max-width: 768px) {
            .splash-content {
              padding: 20px;
            }
            
            .splash-login-title {
              font-size: 26px;
            }
            
            .title-badge {
              right: -40px;
              font-size: 0.6rem;
            }
            
            .timeline-step-horizontal {
              min-width: 80px;
            }
            
            .step-icon-horizontal {
              width: 45px;
              height: 45px;
            }
            
            .step-name-horizontal {
              font-size: 0.7rem;
            }
            
            .step-desc-horizontal {
              font-size: 0.6rem;
            }
            
            .step-connector-horizontal {
              width: 25px;
            }

            .splash-logo {
              width: 65px;
              height: 65px;
            }

            .splash-logo-img {
              width: 50px;
              height: 50px;
            }
          }

          @media (max-width: 640px) {
            .step-name-horizontal {
              white-space: normal;
              word-break: keep-all;
            }
            .step-desc-horizontal {
              white-space: normal;
              font-size: 0.55rem;
            }
            .timeline-step-horizontal {
              min-width: 70px;
            }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="login-shell">
      {/* Background with Grid - EXACTLY matching Home page style */}
      <div className="login-background">
        {/* Grid pattern - SAME as Home page */}
        <div className="grid-pattern-login"></div>
      </div>

      <div className="login-container">
        <div className="login-card">
          <div className="card-header">
            <div className="logo-container">
              <img
                src={intelSocLogo}
                alt="IntelSOC Logo"
                className="hud-logo-img"
              />
            </div>
            <h1 className="login-title">
              <span>
                Intel<span style={{ color: "#3ee8ff" }}>SOC</span>
              </span>
            </h1>
            <p className="login-subtitle">Security Operations Center Access</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="input-group">
              <label>
                <span className="label-text">Email Address</span>
                <div className="input-wrapper">
                  <svg
                    className="input-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    type="text"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@intelsoc.com or admin_user"
                    required
                  />
                </div>
              </label>
            </div>

            <div className="input-group">
              <label>
                <span className="label-text">Password</span>
                <div className="input-wrapper">
                  <svg
                    className="input-icon"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>
              </label>
            </div>

            {error && (
              <div className="error-message">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {error}
              </div>
            )}

            <button type="submit" disabled={isLoading} className="login-btn">
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Authenticating...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

         
        </div>

        <div className="login-footer">
          <p>© 2026 IntelSOC - Advanced Threat Intelligence Platform</p>
          <div className="footer-links">
            <a href="#">Security</a>
            <span>•</span>
            <a href="#">Privacy</a>
            <span>•</span>
            <a href="#">Status</a>
          </div>
        </div>
      </div>

      <style>{`
        :root {
          --primary: #3ee8ff;
          --primary-glow: rgba(62, 232, 255, 0.4);
          --secondary: #7000ff;
          --bg-dark: #030508;
          --text-main: #e2e8f0;
          --text-dim: #94a3b8;
          --border: rgba(62, 232, 255, 0.2);
          --bg-card: rgba(10, 15, 25, 0.8);
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .hud-logo-img {
          width: 80px;
          height: 80px;
          object-fit: contain;
          filter: drop-shadow(0 0 15px var(--primary));
          margin-bottom: 10px;
          margin-left: 144px;
        }

        .login-shell {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-dark);
          font-family: 'Inter', 'Fira Code', monospace, system-ui;
          position: relative;
          overflow: hidden;
        }

        .login-background {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          z-index: 0;
        }

        /* GRID PATTERN - EXACTLY matching Home page */
        .grid-pattern-login {
          position: absolute;
          inset: 0;
          background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 50px 50px;
          mask-image: radial-gradient(circle at center, black, transparent 80%);
          pointer-events: none;
          z-index: 0;
        }

        .glow-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.25;
          z-index: 0;
        }

        .glow-orb-1 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, var(--primary), #0099cc);
          top: -250px;
          right: -200px;
          animation: float 20s infinite ease-in-out;
        }

        .glow-orb-2 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, #c084fc, #8b5cf6);
          bottom: -200px;
          left: -150px;
          animation: float 25s infinite ease-in-out reverse;
        }

        @keyframes float {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -30px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        .login-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 480px;
          padding: 20px;
        }

        .login-card {
          background: rgba(10, 15, 25, 0.8);
          backdrop-filter: blur(20px);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
          transition: all 0.3s ease;
        }

        .login-card:hover {
          border-color: var(--primary);
          box-shadow: 0 20px 50px rgba(62, 232, 255, 0.1);
        }

        .card-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .logo-container {
          margin-bottom: 16px;
        }

        .login-title {
          font-size: 32px;
          font-weight: 800;
          margin: 0 0 8px;
          letter-spacing: -1px;
        }

        .login-title span {
          background: linear-gradient(135deg, #fff);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .login-subtitle {
          color: var(--text-dim);
          font-size: 12px;
          font-family: 'Fira Code', monospace;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .input-group label {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .label-text {
          font-size: 11px;
          font-family: 'Fira Code', monospace;
          color: var(--text-dim);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          color: var(--text-dim);
        }

        .input-wrapper input {
          width: 100%;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 12px 12px 12px 38px;
          color: var(--text-main);
          font-size: 13px;
          font-family: 'Fira Code', monospace;
          transition: all 0.2s;
        }

        .input-wrapper input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(62, 232, 255, 0.1);
        }

        .input-wrapper input::placeholder {
          color: #4a4a5a;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(244, 63, 94, 0.1);
          border: 1px solid rgba(244, 63, 94, 0.3);
          border-radius: 10px;
          padding: 10px 12px;
          font-size: 11px;
          color: #f87171;
          font-family: 'Fira Code', monospace;
        }

        .login-btn {
          background: linear-gradient(135deg, var(--primary) 0%, #0099cc 100%);
          border: none;
          border-radius: 12px;
          padding: 12px;
          color: #050508;
          font-weight: 700;
          font-size: 13px;
          font-family: 'Fira Code', monospace;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 20px rgba(62, 232, 255, 0.4);
        }

        .login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(5, 5, 8, 0.3);
          border-top-color: #050508;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .demo-section {
          margin-top: 28px;
          padding-top: 24px;
          border-top: 1px solid var(--border);
        }

        .demo-header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 16px;
        }

        .demo-badge {
          background: rgba(62, 232, 255, 0.12);
          color: var(--primary);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 600;
          font-family: 'Fira Code', monospace;
        }

        .demo-info {
          font-size: 9px;
          color: var(--text-dim);
          font-family: 'Fira Code', monospace;
        }

        .demo-grid {
          display: grid;
          gap: 10px;
        }

        .demo-card {
          background: rgba(62, 232, 255, 0.03);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .demo-card:hover {
          background: rgba(62, 232, 255, 0.08);
          border-color: var(--primary);
          transform: translateX(4px);
        }

        .demo-role {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
        }

        .role-icon {
          width: 14px;
          height: 14px;
        }

        .role-name {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-main);
        }

        .demo-credentials {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .demo-credentials code {
          font-size: 10px;
          font-family: 'Fira Code', monospace;
          color: var(--text-dim);
          background: rgba(0, 0, 0, 0.3);
          padding: 4px 8px;
          border-radius: 6px;
          display: inline-block;
          word-break: break-all;
        }

        .demo-pass {
          color: #6ee7b7 !important;
        }

        .login-footer {
          text-align: center;
          margin-top: 24px;
        }

        .login-footer p {
          font-size: 10px;
          color: var(--text-dim);
          margin-bottom: 8px;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 12px;
          font-size: 10px;
        }

        .footer-links a {
          color: var(--text-dim);
          text-decoration: none;
          transition: color 0.2s;
        }

        .footer-links a:hover {
          color: var(--primary);
        }

        .footer-links span {
          color: var(--text-dim);
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 24px;
          }
          
          .demo-grid {
            grid-template-columns: 1fr;
          }

          .hud-logo-img {
            width: 60px;
            height: 60px;
          }

          .login-title {
            font-size: 26px;
          }
        }
      `}</style>
    </div>
  );
}