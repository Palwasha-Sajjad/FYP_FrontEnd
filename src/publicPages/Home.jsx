import { useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

export default function Home() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    threatsBlocked: 0,
    aiAccuracy: 0,
    responseTime: 0,
    activeRules: 0,
  });

  const heroRef = useRef(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Smooth scroll function
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Animated counter effect
  useEffect(() => {
    const targetStats = {
      threatsBlocked: 1247,
      aiAccuracy: 99.2,
      responseTime: 1.8,
      activeRules: 156,
    };

    const duration = 2000;
    const stepTime = 20;
    const steps = duration / stepTime;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      setStats({
        threatsBlocked: Math.floor(targetStats.threatsBlocked * progress),
        aiAccuracy: +(targetStats.aiAccuracy * progress).toFixed(1),
        responseTime: +(targetStats.responseTime * progress).toFixed(1),
        activeRules: Math.floor(targetStats.activeRules * progress),
      });
      if (currentStep >= steps) clearInterval(interval);
    }, stepTime);

    return () => clearInterval(interval);
  }, []);

  // Mouse move effect for hero section
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      setMousePosition({ x, y });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const features = [
    {
      icon: "fa-brain",
      title: "Transformer-Based AI",
      description:
        "Contextual log analysis using BERT-based models for semantic understanding of security events.",
    },
    {
      icon: "fa-globe",
      title: "Global Threat Intelligence",
      description:
        "Integration with AbuseIPDB, VirusTotal, and AlienVault OTX for real-time threat feeds.",
    },
    {
      icon: "fa-bolt",
      title: "Automated Response",
      description:
        "Proactive defense actions including IP blocking, account isolation, and service quarantine.",
    },
    {
      icon: "fa-chart-line",
      title: "Real-Time Dashboard",
      description:
        "Interactive visualizations with attack trends, risk scores, and active threat monitoring.",
    },
    {
      icon: "fa-chart-pie",
      title: "Unified Risk Scoring",
      description:
        "Combines AI anomaly detection with threat intelligence for accurate risk assessment.",
    },
    {
      icon: "fa-rocket",
      title: "Lightweight Deployment",
      description:
        "Scalable architecture designed specifically for SMEs and academic environments.",
    },
  ];

  const techStack = [
    { name: "Python", color: "#3776AB" },
    { name: "Flask", color: "#000000" },
    { name: "PostgreSQL", color: "#4169E1" },
    { name: "BERT/LogBERT", color: "#FF6B35" },
    { name: "React.js", color: "#61DAFB" },
    { name: "Plotly.js", color: "#3F4F75" },
  ];

  // System Specifications Data
  const systemSpecs = [
    {
      category: "AI & Detection Engine",
      specs: [
        { name: "AI Model", value: "BERT / LogBERT Transformer" },
        { name: "Detection Accuracy", value: "99.2%" },
        { name: "False Positive Rate", value: "< 0.8%" },
        { name: "Context Analysis", value: "Semantic Understanding" },
        { name: "Anomaly Detection", value: "Real-Time" },
      ],
    },
    {
      category: "Performance & Scale",
      specs: [
        { name: "Log Processing", value: "1.2k EPS" },
        { name: "Response Time", value: "1.8s Average" },
        { name: "Active Rules", value: "156+" },
        { name: "Threat Intelligence Feeds", value: "3+ Sources" },
        { name: "Uptime SLA", value: "99.99%" },
      ],
    },
    {
      category: "Security & Compliance",
      specs: [
        { name: "Encryption", value: "AES-256 / RSA-4096" },
        { name: "Compliance", value: "GDPR, ISO 27001 Ready" },
        { name: "Deployment", value: "On-Prem / Cloud" },
        { name: "Open Source", value: "100% Free" },
        { name: "Support", value: "24/7 Community" },
      ],
    },
  ];

  return (
    <div className="home-container">
      {/* Font Awesome CDN */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Fira+Code:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Navbar */}
      <nav className="site-header">
        <div className="nav-terminal">
          <div className="nav-left">
            <svg viewBox="0 0 100 100" width="42" height="42">
              <defs>
                <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7ff5ff" />
                  <stop offset="100%" stopColor="#3ee8ff" />
                </linearGradient>
              </defs>
              <polygon
                points="50,4 92,28 92,72 50,96 8,72 8,28"
                fill="rgba(62,232,255,.15)"
                stroke="#3ee8ff"
                strokeWidth="2"
              />
              <text
                x="50%"
                y="60%"
                textAnchor="middle"
                fill="url(#g)"
                fontSize="34"
                fontWeight="900"
                fontFamily="Inter"
              >
                IS
              </text>
            </svg>
          </div>

          <div className="nav-center">
            <a
              className="nav-item"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("features");
              }}
            >
              Features
            </a>
            <a
              className="nav-item"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("about");
              }}
            >
              About
            </a>
            <a
              className="nav-item"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("tech");
              }}
            >
              Technology
            </a>
            <a
              className="nav-item"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact");
              }}
            >
              Contact
            </a>
          </div>

          <div className="nav-right">
            <button className="resume-btn" onClick={() => navigate("/login")}>
              Access Console
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="ultra-hero" ref={heroRef}>
        <div className="hero-layout">
          <div className="hero-command">
            <div className="status-alert">
              <span className="pulse"></span> System Status:{" "}
              <strong> Operational</strong>
            </div>
            <h1 className="ultra-title">
              Intelligent <span>Threat</span> Detection
            </h1>
            <p
              style={{
                color: "var(--text-dim)",
                marginBottom: "40px",
                maxWidth: "500px",
                borderLeft: "2px solid var(--border)",
                paddingLeft: "20px",
              }}
            >
              IntelSOC Bridges the Cybersecurity Gap for SMEs with
              Transformer-based Contextual Analysis, Real-Time Threat
              Intelligence, and Automated Defense Mechanisms-ALL in one
              Lightweight Platform.
              <br />
              <br />
              <code style={{ color: "var(--primary)", fontSize: "0.8rem" }}>
                &gt; Initializing network monitoring... Done.
              </code>
            </p>
            <div className="hero-actions">
              <button
                className="cyber-btn ultra-btn primary"
                onClick={() => navigate("/login")}
              >
                Initialize Security{" "}
              </button>
              <button
                className="cyber-btn ultra-btn secondary"
                onClick={() => scrollToSection("features")}
              >
                Explore Architecture
              </button>
            </div>
          </div>

          <div className="hero-hud-visual">
            <div className="hud-core">
              <div className="hud-ring ring-1"></div>
              <div className="hud-ring ring-2"></div>
              <div className="hud-ring ring-3"></div>

              {/* Logo inside the HUD ring - exactly like inspiration */}
              <div className="hud-logo">
                <img
                  src="src/assets/intelsoc_logo.png"
                  alt="IntelSOC Logo"
                  className="hud-logo-img"
                />
              </div>

              <div className="floating-data data-top-right">
                <div
                  style={{
                    color: "var(--primary)",
                    marginBottom: "5px",
                    fontSize: "0.7rem",
                  }}
                >
                  [ SOC ANALYTICS ]
                </div>
                <div>BERT Model: INFERRING</div>
                <div>Rules Engine: 156 LOADED</div>
                <div style={{ color: "#0f0", marginTop: "5px" }}>
                  Incident Rate: 0.003%
                </div>
                <div className="line-graph">
                  <div className="bar" style={{ animationDelay: "0.1s" }}></div>
                  <div className="bar" style={{ animationDelay: "0.3s" }}></div>
                  <div className="bar" style={{ animationDelay: "0.2s" }}></div>
                  <div className="bar" style={{ animationDelay: "0.5s" }}></div>
                  <div className="bar" style={{ animationDelay: "0.4s" }}></div>
                </div>
              </div>
              <div className="floating-data data-bottom-left">
                <div
                  style={{
                    color: "var(--primary)",
                    marginBottom: "5px",
                    fontSize: "0.7rem",
                  }}
                >
                  [ THREAT DETECTION ]
                </div>
                <div>Transformer Engine:ONLINE</div>
                <div>Log Analysis: 1.2k EPS</div>
                <div style={{ color: "#0f0", marginTop: "5px" }}>
                  Anomaly Score: 0.02
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-glow"></div>
            <i className="fas fa-rocket stat-icon"></i>
            <div className="stat-number">
              {stats.threatsBlocked.toLocaleString()}+
            </div>
            <div className="stat-label">Threats Blocked</div>
            <div className="stat-trend positive">
              <i className="fas fa-arrow-up"></i> +23% this month
            </div>
            <div className="stat-progress"></div>
          </div>
          <div className="stat-card">
            <div className="stat-glow"></div>
            <i className="fas fa-bullseye stat-icon"></i>
            <div className="stat-number">{stats.aiAccuracy}%</div>
            <div className="stat-label">AI Detection Accuracy</div>
            <div className="stat-trend positive">
              <i className="fas fa-arrow-up"></i> +2.4% vs last quarter
            </div>
            <div className="stat-progress"></div>
          </div>
          <div className="stat-card">
            <div className="stat-glow"></div>
            <i className="fas fa-bolt stat-icon"></i>
            <div className="stat-number">{stats.responseTime}s</div>
            <div className="stat-label">Avg Response Time</div>
            <div className="stat-trend negative">
              <i className="fas fa-arrow-down"></i> -0.4s improvement
            </div>
            <div className="stat-progress"></div>
          </div>
          <div className="stat-card">
            <div className="stat-glow"></div>
            <i className="fas fa-list-check stat-icon"></i>
            <div className="stat-number">{stats.activeRules}</div>
            <div className="stat-label">Active Detection Rules</div>
            <div className="stat-trend positive">
              <i className="fas fa-arrow-up"></i> +12 new rules
            </div>
            <div className="stat-progress"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">
              <span className="tag-bracket">[</span> CORE CAPABILITIES{" "}
              <span className="tag-bracket">]</span>
            </span>
            <h2 className="section-title">
              Enterprise-Grade Security
              <br />
              for Growing Organizations
            </h2>
            <p className="section-subtitle">
              IntelSOC combines cutting-edge AI with practical security
              operations to deliver comprehensive threat protection without
              enterprise complexity.
            </p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <i className={`fas ${feature.icon} feature-icon`}></i>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="feature-hover-line"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">
              <span className="tag-bracket">[</span> WHO WE ARE{" "}
              <span className="tag-bracket">]</span>
            </span>
            <h2 className="section-title">
              Bridging the Cybersecurity Gap for SMEs
            </h2>
          </div>
          <div className="about-grid">
            <div className="about-content">
              <p className="about-text">
                In today's cybersecurity landscape, even small organizations are
                targeted by sophisticated attacks that compromise sensitive
                systems. Unfortunately, many small and medium enterprises (SMEs)
                lack access to large-scale Security Operations Centers (SOCs)
                and rely on manual or fragmented monitoring systems.
              </p>
              <p className="about-text">
                <strong>
                  IntelSOC - Smart Threat Intelligence and Response System
                </strong>{" "}
                bridges this gap by offering a lightweight, AI-driven SOC
                platform that integrates Transformer-based AI models for
                contextual log analysis, global threat intelligence feeds, and
                automated alerts with visual dashboards for real-time analysis.
              </p>
              <div className="about-stats">
                <div className="about-stat">
                  <div className="about-stat-number">90%</div>
                  <div className="about-stat-label">Reduced Response Time</div>
                </div>
                <div className="about-stat">
                  <div className="about-stat-number">100%</div>
                  <div className="about-stat-label">Open Source</div>
                </div>
                <div className="about-stat">
                  <div className="about-stat-number">24/7</div>
                  <div className="about-stat-label">Automated Monitoring</div>
                </div>
              </div>
            </div>
            <div className="about-visual">
              <div className="neural-network">
                <div className="node node-center"></div>
                <div className="node node-1"></div>
                <div className="node node-2"></div>
                <div className="node node-3"></div>
                <div className="node node-4"></div>
                <div className="node node-5"></div>
                <div className="node node-6"></div>
                <div className="connection c1"></div>
                <div className="connection c2"></div>
                <div className="connection c3"></div>
                <div className="connection c4"></div>
                <div className="connection c5"></div>
                <div className="connection c6"></div>
                <div className="ai-chip">
                  <span>BERT</span>
                  <span>Transformer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Solution Section */}
      <section className="problem-solution">
        <div className="container">
          <div className="ps-grid">
            <div className="ps-card problem">
              <i className="fas fa-exclamation-triangle ps-icon"></i>
              <h3>The Problem</h3>
              <ul>
                <li>Delayed incident response</li>
                <li>Missed anomalies in logs</li>
                <li>Uncoordinated data analysis</li>
                <li>High enterprise solution costs</li>
                <li>Lack of contextual AI understanding</li>
              </ul>
            </div>
            <div className="ps-card solution">
              <i className="fas fa-check-circle ps-icon"></i>
              <h3>IntelSOC Solution</h3>
              <ul>
                <li>Real-time automated response</li>
                <li>Transformer-based anomaly detection</li>
                <li>Unified threat intelligence dashboard</li>
                <li>Cost-effective for SMEs</li>
                <li>Contextual event analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section id="tech" className="technology">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">
              <span className="tag-bracket">[</span> TECH STACK{" "}
              <span className="tag-bracket">]</span>
            </span>
            <h2 className="section-title">Built with Modern Technologies</h2>
          </div>
          <div className="tech-grid">
            {techStack.map((tech, index) => (
              <div key={index} className="tech-item">
                <div
                  className="tech-dot"
                  style={{ backgroundColor: tech.color }}
                ></div>
                <span>{tech.name}</span>
                <div className="tech-pulse"></div>
              </div>
            ))}
          </div>
          <div className="architecture">
            <h4>System Architecture Modules</h4>
            <div className="modules-grid">
              <div className="module">Data Collection & Ingestion</div>
              <div className="module">Data Storage & Management</div>
              <div className="module">Rule Based Engine</div>
              <div className="module">Real-Time Threat Analysis</div>
              <div className="module">AI & Anomaly Detection</div>
              <div className="module">Risk Scoring Engine</div>
              <div className="module">Proactive Response & Prevention</div>
              <div className="module">Visualization Dashboard</div>
              <div className="module">Notification & Reporting</div>
            </div>
          </div>
        </div>
      </section>

      {/* System Specifications Section - Replacing Comparison Table */}
      <section className="specifications">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">
              <span className="tag-bracket">[</span> SYSTEM SPECIFICATIONS{" "}
              <span className="tag-bracket">]</span>
            </span>
            <h2 className="section-title">IntelSOC Technical Specifications</h2>
            <p className="section-subtitle">
              Enterprise-grade security capabilities packaged for SMEs and
              academic environments.
            </p>
          </div>
          <div className="specs-grid">
            {systemSpecs.map((category, idx) => (
              <div key={idx} className="spec-card">
                <div className="spec-header">
                  <i className="fas fa-microchip spec-icon"></i>
                  <h3>{category.category}</h3>
                </div>
                <div className="spec-list">
                  {category.specs.map((spec, specIdx) => (
                    <div key={specIdx} className="spec-item">
                      <span className="spec-name">{spec.name}</span>
                      <span className="spec-value">{spec.value}</span>
                    </div>
                  ))}
                </div>
                <div className="spec-hover-line"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Novelty Section */}
      <section id="novelty" className="novelty">
        <div className="container">
          <div className="novelty-card">
            <div className="novelty-glow"></div>
            <h3>
              <i className="fas fa-microscope"></i> Key Innovations
            </h3>
            <div className="novelty-grid">
              <div className="novelty-item">
                <i className="fas fa-brain novelty-icon"></i>
                <div>
                  <strong>Contextual AI</strong>
                  <p>
                    Transformers add true semantic understanding to events —
                    rarely used in traditional SOC tools.
                  </p>
                </div>
              </div>
              <div className="novelty-item">
                <i className="fas fa-robot novelty-icon"></i>
                <div>
                  <strong>Automation</strong>
                  <p>
                    Enables auto-alerting and proactive response without human
                    intervention.
                  </p>
                </div>
              </div>
              <div className="novelty-item">
                <i className="fas fa-chart-line novelty-icon"></i>
                <div>
                  <strong>Scalability</strong>
                  <p>
                    Deployable in academic or small-scale networks with minimal
                    resources.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-info">
              <span className="section-tag">
                <span className="tag-bracket">[</span> GET IN TOUCH{" "}
                <span className="tag-bracket">]</span>
              </span>
              <h2 className="section-title">
                Ready to Secure Your Infrastructure?
              </h2>
              <p>
                IntelSOC is designed for academic research and SME deployment.
                Contact us for collaboration, deployment support, or to learn
                more about our open-source initiative.
              </p>
              <div className="contact-details">
                <div className="contact-item">
                  <i className="fas fa-envelope contact-icon"></i>
                  <div>
                    <strong>Email</strong>
                    <a href="mailto:support@intelsoc.com">
                      support@intelsoc.com
                    </a>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-flask contact-icon"></i>
                  <div>
                    <strong>Research</strong>
                    <span>
                      Department of Information Technology, NUML Multan
                    </span>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-chalkboard-user contact-icon"></i>
                  <div>
                    <strong>Project Supervisors</strong>
                    <span>Aurangzaib Bhatti</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="contact-form">
              <div className="form-group">
                <input type="text" placeholder=" " />
                <label>Your Name</label>
              </div>
              <div className="form-group">
                <input type="email" placeholder=" " />
                <label>Email Address</label>
              </div>
              <div className="form-group">
                <textarea rows={4} placeholder=" "></textarea>
                <label>Message</label>
              </div>
              <button className="btn-primary">
                Send Message <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="cyber-footer">
        <div className="footer-grid">
          <div className="footer-module">
            <h3>[ NODE_IDENTITY ]</h3>
            <p>
              IntelSOC
              <br />
              Smart Threat Intelligence & Response System
              <br />
              AI-Powered | Open Source | SME Focused
            </p>
          </div>
          <div className="footer-module">
            <h3>[ QUICK_ACCESS ]</h3>
            <ul>
              <li>
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("features");
                  }}
                >
                  Core Capabilities
                </a>
              </li>
              <li>
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("about");
                  }}
                >
                  System Bio
                </a>
              </li>
              <li>
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("tech");
                  }}
                >
                  Logic Modules
                </a>
              </li>
              <li>
                <a
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("contact");
                  }}
                >
                  Secure Uplink
                </a>
              </li>
            </ul>
          </div>
          <div className="footer-module">
            <h3>[ PROJECT_TEAM ]</h3>
            <p>
              <span>Palwasha Sajjad</span>
              <br />
              <span>Muhammad Awais</span>
            </p>
            <div className="footer-icons">
              <a href="#">
                <i className="fab fa-linkedin"></i>
              </a>
              <a href="#">
                <i className="fab fa-github"></i>
              </a>
              <a href="#">
                <i className="fas fa-terminal"></i>
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2025 IntelSOC</span>
          <span>
            SYSTEM STATUS: <b>SECURED</b>
          </span>
        </div>
      </footer>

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
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: var(--bg-dark); color: var(--text-main); font-family: 'Inter', sans-serif; overflow-x: hidden; }
        
        /* Grid pattern only on body - exactly like inspiration */
        body::before {
          content: "";
          position: fixed;
          inset: 0;
          background-image: linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px);
          background-size: 50px 50px;
          mask-image: radial-gradient(circle at center, black, transparent 80%);
          pointer-events: none;
          z-index: 0;
        }
        
        .home-container { position: relative; z-index: 1; }
        .site-header { position: fixed; top: 0; width: 100%; z-index: 9999; }
        .nav-terminal { height: 74px; display: grid; grid-template-columns: auto 1fr auto; align-items: center; padding: 0 6%; background: rgba(10, 15, 25, 0.65); backdrop-filter: blur(18px); border-bottom: 1px solid rgba(255,255,255,0.08); }
        .nav-left svg { width: 42px; height: 42px; }
        .nav-center { display: flex; justify-content: center; gap: 36px; }
        .nav-item { font-weight: 800; font-size: 0.75rem; color: var(--text-dim); cursor: pointer; position: relative; text-transform: uppercase; text-decoration: none; }
        .nav-item:hover { color: #fff; }
        .nav-item::after { content: ""; position: absolute; left: 0; bottom: -6px; width: 0; height: 2px; background: var(--primary); transition: .3s; }
        .nav-item:hover::after { width: 100%; }
        
        .resume-btn { padding: 11px 22px; font-size: .7rem; font-weight: 800; background: linear-gradient(135deg, var(--primary), #7ff5ff); color: #000; border-radius: 14px; text-decoration: none; transition: .35s; border: none; cursor: pointer; }
        .resume-btn:hover { transform: translateY(-2px); box-shadow: 0 0 30px var(--primary-glow); }
        .ultra-hero { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 120px 0 60px; position: relative; overflow: hidden; }
        .hero-layout { display: grid; grid-template-columns: 1fr 1fr; width: 90%; max-width: 1400px; z-index: 1; gap: 20px; align-items: center; }
        .hero-command { display: flex; flex-direction: column; justify-content: center; }
        .status-alert { display: flex; align-items: center; gap: 10px; font-family: 'Fira Code', monospace; font-size: 0.7rem; color: var(--primary); background: rgba(62, 232, 255, 0.1); padding: 5px 15px; border-left: 3px solid var(--primary); width: fit-content; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 2px; }
        .pulse { width: 8px; height: 8px; background: #0f0; border-radius: 50%; display: inline-block; box-shadow: 0 0 0 0 #0f0; animation: pulse-green 2s infinite; }
        @keyframes pulse-green { 0% { box-shadow: 0 0 0 0 rgba(0, 255, 0, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(0, 255, 0, 0); } 100% { box-shadow: 0 0 0 0 rgba(0, 255, 0, 0); } }
        @keyframes text-pulse {
          0%, 100% { text-shadow: 0 0 10px var(--primary-glow); }
          50% { text-shadow: 0 0 30px var(--primary), 0 0 50px var(--secondary); }
        }
        .ultra-title { font-size: clamp(3.5rem, 8vw, 6rem); font-weight: 900; line-height: 0.85; color: #fff; text-transform: uppercase; margin-bottom: 30px; animation: text-pulse 2s infinite; }
        .ultra-title span { display: block; color: transparent; -webkit-text-stroke: 1px var(--primary); text-shadow: 0 0 20px var(--primary-glow); }
        .hero-actions { display: flex; gap: 20px; }
        .ultra-btn { position: relative; padding: 15px 35px; font-weight: 900; letter-spacing: 2px; transition: 0.4s; overflow: hidden; cursor: pointer; background: transparent; border: none; font-size: 1rem; }
        .ultra-btn.primary { background: var(--primary); color: #000; clip-path: polygon(15% 0, 100% 0, 100% 70%, 85% 100%, 0 100%, 0 30%); }
        .ultra-btn.secondary { border: 1px solid var(--primary); color: var(--primary); clip-path: polygon(0 0, 85% 0, 100% 30%, 100% 100%, 15% 100%, 0 70%); background: transparent; }
        .ultra-btn:hover { transform: scale(1.05); box-shadow: 0 0 30px var(--primary-glow); }
        .hero-hud-visual { position: relative; display: flex; align-items: center; justify-content: center; }
        .hud-core { width: 400px; height: 400px; border: 1px solid var(--border); border-radius: 50%; position: relative; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, rgba(62, 232, 255, 0.05) 0%, transparent 70%); }
        .hud-ring { position: absolute; border: 2px solid var(--primary); border-radius: 50%; border-top-color: transparent; border-bottom-color: transparent; animation: rotate-hud 10s linear infinite; }
        .ring-1 { width: 100%; height: 100%; opacity: 0.3; }
        .ring-2 { width: 80%; height: 80%; border-left-color: transparent;  animation-direction: reverse; }
        .ring-3 { width: 60%; height: 60%; border-right-color: transparent; animation-duration: 3s; }
        @keyframes rotate-hud { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        /* Logo inside HUD ring */
        .hud-logo {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: logoPulse 3s ease-in-out infinite;
        }
        .hud-logo-img {
          width: 100px;
          height: 100px;
          object-fit: contain;
          filter: drop-shadow(0 0 15px var(--primary));
        }
        @keyframes logoPulse {
          0%, 100% { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.05); }
        }
        
        .floating-data { position: absolute; background: rgba(3, 5, 8, 0.85); border: 1px solid var(--border); padding: 15px; backdrop-filter: blur(10px); font-family: 'Fira Code', monospace; font-size: 0.65rem; clip-path: polygon(0 0, 100% 0, 100% 80%, 80% 100%, 0 100%); }
        .data-top-right { top: 10%; right: -5%; border-top: 3px solid var(--primary); }
        .data-bottom-left { bottom: 10%; left: -5%; border-bottom: 3px solid var(--primary); }
        .line-graph { display: flex; gap: 3px; height: 20px; align-items: flex-end; margin-top: 10px; }
        .bar { width: 4px; background: var(--primary); animation: bar-dance 1s infinite ease-in-out; }
        @keyframes bar-dance { 0%, 100% { height: 5px; } 50% { height: 18px; } }
        .stats-grid { display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap; margin-top: 4rem; width: 100%; max-width: 1400px; z-index: 2; position: relative; }
        
        /* Stat Cards - Matching inspiration style */
        .stat-card { background: rgba(10, 15, 25, 0.8); backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 24px; padding: 2rem 2.5rem; min-width: 220px; text-align: center; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); position: relative; overflow: hidden; flex: 1; max-width: 280px; box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3); clip-path: polygon(0 0, 100% 0, 100% 85%, 90% 100%, 0 100%); }
        .stat-card:hover { border-color: var(--primary); transform: translateY(-10px); box-shadow: 0 0 20px rgba(62, 232, 255, 0.1); }
        .stat-glow { position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(62, 232, 255, 0.1) 0%, transparent 70%); opacity: 0; transition: opacity 0.4s; pointer-events: none; }
        .stat-card:hover .stat-glow { opacity: 1; }
        .stat-progress { position: absolute; bottom: 0; left: 0; width: 0%; height: 3px; background: linear-gradient(90deg, var(--primary), #7c3aed, var(--primary)); background-size: 200% 100%; transition: width 0.8s ease; animation: progressShine 2s linear infinite; }
        @keyframes progressShine { 0% { background-position: 0% 0%; } 100% { background-position: 200% 0%; } }
        .stat-card:hover .stat-progress { width: 100%; }
        .stat-icon { font-size: 2.8rem; margin-bottom: 1rem; color: var(--primary); filter: drop-shadow(0 0 10px var(--primary)); transition: all 0.3s; }
        .stat-card:hover .stat-icon { transform: scale(1.1); }
        .stat-number { font-size: 3rem; font-weight: 800; background: linear-gradient(135deg, #ffffff 0%, var(--primary) 100%); -webkit-background-clip: text; background-clip: text; color: transparent; margin-bottom: 0.5rem; letter-spacing: -1px; }
        .stat-label { color: #9aa4b3; font-size: 0.85rem; letter-spacing: 1px; font-weight: 500; text-transform: uppercase; margin-bottom: 0.75rem; }
        .stat-trend { font-size: 0.7rem; display: flex; align-items: center; justify-content: center; gap: 5px; padding: 4px 10px; border-radius: 20px; width: fit-content; margin: 0 auto; font-weight: 500; }
        .stat-trend.positive { background: rgba(0, 255, 100, 0.15); color: #00ff66; border: 1px solid rgba(0, 255, 100, 0.3); }
        .stat-trend.negative { background: rgba(255, 68, 68, 0.15); color: #ff6666; border: 1px solid rgba(255, 68, 68, 0.3); }
        
        .container { max-width: 1280px; margin: 0 auto; padding: 0 2rem; }
        .section-header { margin-bottom: 60px; border-left: 4px solid var(--primary); padding-left: 20px; }
        .section-tag { display: inline-block; font-family: 'Fira Code', monospace; font-size: 0.7rem; letter-spacing: 2px; color: var(--primary); margin-bottom: 1rem; }
        .tag-bracket { color: rgba(62, 232, 255, 0.5); }
        .section-title { font-size: 2.5rem; font-weight: 700; margin-bottom: 1rem; letter-spacing: -0.5px; text-transform: uppercase; color: #fff; }
        .section-subtitle { color: #9aa4b3; max-width: 700px; margin: 1rem 0 0; line-height: 1.6; }
        
        /* Features Section */
        .features { padding: 120px 0; position: relative; background: transparent; }
        .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 30px; margin-top: 40px; }
        .feature-card { background: rgba(10, 15, 25, 0.8); border: 1px solid var(--border); padding: 40px; transition: all 0.4s; position: relative; overflow: hidden; backdrop-filter: blur(5px); clip-path: polygon(0 0, 100% 0, 100% 85%, 90% 100%, 0 100%); }
        .feature-card:hover { border-color: var(--primary); transform: translateY(-10px); box-shadow: 0 0 20px rgba(62, 232, 255, 0.1); }
        .feature-hover-line { position: absolute; bottom: 0; left: 0; width: 0%; height: 3px; background: linear-gradient(90deg, var(--primary), #7c3aed); transition: width 0.4s; }
        .feature-card:hover .feature-hover-line { width: 100%; }
        .feature-icon { font-size: 2.5rem; margin-bottom: 20px; color: var(--primary); filter: drop-shadow(0 0 10px var(--primary)); }
        .feature-title { font-size: 1.3rem; margin-bottom: 0.8rem; font-weight: 600; color: #fff; text-transform: uppercase; letter-spacing: 1px; }
        .feature-description { color: #9aa4b3; line-height: 1.6; font-size: 0.9rem; }
        
        /* About Section */
        .about { padding: 120px 0; position: relative; background: transparent; }
        .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        .about-text { color: #b0b8c5; line-height: 1.7; margin-bottom: 1.2rem; }
        .about-stats { display: flex; gap: 2rem; margin-top: 2rem; }
        .about-stat-number { font-size: 1.8rem; font-weight: 800; color: var(--primary); }
        .about-stat-label { font-size: 0.8rem; color: #9aa4b3; }
        .about-visual { background: rgba(10, 15, 25, 0.6); border-radius: 30px; padding: 2rem; border: 1px solid var(--border); backdrop-filter: blur(5px); clip-path: polygon(0 0, 100% 0, 100% 90%, 92% 100%, 0 100%); }
        
        /* Neural Network Animation */
        .neural-network { position: relative; height: 350px; display: flex; align-items: center; justify-content: center; }
        .node { position: absolute; width: 12px; height: 12px; background: var(--primary); border-radius: 50%; box-shadow: 0 0 15px var(--primary); animation: nodePulse 2s infinite; }
        .node-center { width: 24px; height: 24px; background: linear-gradient(135deg, var(--primary), #7c3aed); top: 50%; left: 50%; transform: translate(-50%, -50%); animation: nodePulse 1.5s infinite; }
        .node-1 { top: 20%; left: 20%; } .node-2 { top: 20%; right: 20%; } .node-3 { bottom: 20%; left: 20%; } .node-4 { bottom: 20%; right: 20%; } .node-5 { top: 50%; left: 10%; } .node-6 { top: 50%; right: 10%; }
        @keyframes nodePulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.5); } }
        .connection { position: absolute; background: linear-gradient(90deg, rgba(62,232,255,0.4), rgba(124,58,237,0.4)); height: 1px; transform-origin: left center; animation: connectionGlow 2s infinite; }
        .c1 { width: 130px; transform: rotate(45deg); top: 30%; left: 30%; } .c2 { width: 130px; transform: rotate(-45deg); top: 30%; right: 30%; } .c3 { width: 130px; transform: rotate(-45deg); bottom: 30%; left: 30%; } .c4 { width: 130px; transform: rotate(45deg); bottom: 30%; right: 30%; } .c5 { width: 100px; top: 50%; left: 15%; transform: rotate(0deg); } .c6 { width: 100px; top: 50%; right: 15%; transform: rotate(0deg); }
        @keyframes connectionGlow { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.8; } }
        .ai-chip { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); background: rgba(62, 232, 255, 0.15); border: 1px solid var(--border); border-radius: 30px; padding: 0.5rem 1rem; display: flex; gap: 1rem; font-size: 0.7rem; font-family: 'Fira Code', monospace; backdrop-filter: blur(5px); }
        .ai-chip span { color: var(--primary); }
        
        /* Problem Solution Cards */
        .problem-solution { padding: 120px 0; position: relative; background: transparent; }
        .ps-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .ps-card { background: rgba(10, 15, 25, 0.8); border-radius: 24px; padding: 2rem; border: 1px solid var(--border); transition: all 0.3s; backdrop-filter: blur(5px); clip-path: polygon(0 0, 100% 0, 100% 85%, 92% 100%, 0 100%); }
        .ps-card:hover { border-color: var(--primary); transform: translateY(-5px); box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2); }
        .ps-card.problem { border-left: 4px solid #ff4444; }
        .ps-card.solution { border-left: 4px solid var(--primary); }
        .ps-icon { font-size: 2rem; margin-bottom: 1rem; color: var(--primary); filter: drop-shadow(0 0 10px var(--primary)); }
        .ps-card h3 { margin-bottom: 1.2rem; font-size: 1.3rem; color: #fff; text-transform: uppercase; letter-spacing: 1px; }
        .ps-card ul { list-style: none; padding: 0; }
        .ps-card li { padding: 0.5rem 0; color: #b0b8c5; display: flex; align-items: center; gap: 0.6rem; }
        .ps-card li::before { content: "▸"; color: var(--primary); font-size: 0.8rem; }
        
        /* Technology Section */
        .technology { padding: 120px 0; position: relative; background: transparent; }
        .tech-grid { display: flex; justify-content: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 4rem; }
        .tech-item { display: flex; align-items: center; gap: 0.6rem; background: rgba(62, 232, 255, 0.08); padding: 0.6rem 1.2rem; border-radius: 40px; font-size: 0.85rem; position: relative; overflow: hidden; cursor: default; border: 1px solid var(--border); transition: all 0.3s; }
        .tech-item:hover { transform: translateY(-2px); background: rgba(62, 232, 255, 0.15); border-color: var(--primary); }
        .tech-dot { width: 10px; height: 10px; border-radius: 50%; animation: techPulse 1s infinite; }
        @keyframes techPulse { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; transform: scale(1.2); } }
        .tech-pulse { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(62,232,255,0.15), transparent); transform: translateX(-100%); animation: techScan 3s infinite; pointer-events: none; }
        @keyframes techScan { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        
        .architecture { background: rgba(10, 15, 25, 0.6); border-radius: 24px; padding: 2.5rem; text-align: center; border: 1px solid var(--border); backdrop-filter: blur(5px); clip-path: polygon(0 0, 100% 0, 100% 90%, 95% 100%, 0 100%); }
        .architecture h4 { margin-bottom: 1.8rem; font-size: 1.2rem; color: var(--primary); text-transform: uppercase; letter-spacing: 2px; }
        .modules-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
        .module { background: rgba(62, 232, 255, 0.06); padding: 0.8rem; border-radius: 12px; font-size: 0.85rem; border: 1px solid var(--border); transition: all 0.3s; color: #cbd5e1; }
        .module:hover { background: rgba(62, 232, 255, 0.12); transform: translateY(-2px); border-color: var(--primary); color: #fff; }
        
        /* System Specifications Section */
        .specifications { padding: 120px 0; position: relative; background: transparent; }
        .specs-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 30px; margin-top: 40px; }
        .spec-card { background: rgba(10, 15, 25, 0.8); border: 1px solid var(--border); border-radius: 24px; padding: 2rem; transition: all 0.4s; position: relative; overflow: hidden; backdrop-filter: blur(5px); clip-path: polygon(0 0, 100% 0, 100% 85%, 90% 100%, 0 100%); }
        .spec-card:hover { border-color: var(--primary); transform: translateY(-10px); box-shadow: 0 0 20px rgba(62, 232, 255, 0.1); }
        .spec-header { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid var(--border); }
        .spec-icon { font-size: 2rem; color: var(--primary); filter: drop-shadow(0 0 10px var(--primary)); }
        .spec-header h3 { font-size: 1.3rem; font-weight: 600; color: #fff; text-transform: uppercase; letter-spacing: 1px; margin: 0; }
        .spec-list { display: flex; flex-direction: column; gap: 15px; }
        .spec-item { display: flex; justify-content: space-between; align-items: baseline; padding: 8px 0; border-bottom: 1px dashed rgba(62, 232, 255, 0.15); }
        .spec-name { font-size: 0.85rem; color: #9aa4b3; font-weight: 500; }
        .spec-value { font-size: 0.9rem; color: var(--primary); font-family: 'Fira Code', monospace; font-weight: 600; }
        .spec-hover-line { position: absolute; bottom: 0; left: 0; width: 0%; height: 3px; background: linear-gradient(90deg, var(--primary), #7c3aed); transition: width 0.4s; }
        .spec-card:hover .spec-hover-line { width: 100%; }
        
        /* Novelty Section */
        .novelty { padding: 120px 0; position: relative; background: transparent; }
        .novelty-card { background: linear-gradient(135deg, rgba(62, 232, 255, 0.08) 0%, rgba(10, 15, 25, 0.9) 100%); border-radius: 30px; padding: 3rem; border: 1px solid var(--border); position: relative; overflow: hidden; backdrop-filter: blur(5px); box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); clip-path: polygon(0 0, 100% 0, 100% 92%, 96% 100%, 0 100%); }
        .novelty-glow { position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(62,232,255,0.1) 0%, transparent 70%); animation: rotate 20s linear infinite; pointer-events: none; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .novelty-card h3 { text-align: center; margin-bottom: 2.5rem; position: relative; z-index: 1; font-size: 1.8rem; color: #fff; text-transform: uppercase; letter-spacing: 2px; }
        .novelty-card h3 i { color: var(--primary); margin-right: 10px; }
        .novelty-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; position: relative; z-index: 1; }
        .novelty-item { display: flex; gap: 1rem; align-items: flex-start; }
        .novelty-icon { font-size: 2rem; color: var(--primary); filter: drop-shadow(0 0 10px var(--primary)); }
        .novelty-item strong { display: block; margin-bottom: 0.5rem; font-size: 1rem; color: #fff; text-transform: uppercase; }
        .novelty-item p { color: #9aa4b3; font-size: 0.85rem; line-height: 1.5; }
        
        /* Contact Section */
        .contact { padding: 120px 0; position: relative; background: transparent; }
        .contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
        .contact-info p { color: #b0b8c5; margin: 1.5rem 0 2rem; line-height: 1.6; }
        .contact-details { display: flex; flex-direction: column; gap: 1.5rem; }
        .contact-item { display: flex; gap: 1rem; align-items: flex-start; }
        .contact-icon { font-size: 1.4rem; color: var(--primary); }
        .contact-item strong { display: block; margin-bottom: 0.25rem; font-size: 0.9rem; color: #fff; }
        .contact-item a, .contact-item span { color: #9aa4b3; text-decoration: none; font-size: 0.85rem; }
        .contact-item a:hover { color: var(--primary); }
        .contact-form { display: flex; flex-direction: column; gap: 1.2rem; }
        .form-group { position: relative; }
        .form-group input, .form-group textarea { width: 100%; background: rgba(10, 15, 25, 0.7); border: 1px solid var(--border); border-radius: 14px; padding: 1rem; color: white; font-size: 0.9rem; transition: all 0.3s; }
        .form-group input:focus, .form-group textarea:focus { outline: none; border-color: var(--primary); background: rgba(62, 232, 255, 0.08); box-shadow: 0 0 10px rgba(62, 232, 255, 0.2); }
        .form-group label { position: absolute; left: 1rem; top: 1rem; color: #6a7380; font-size: 0.9rem; transition: all 0.3s; pointer-events: none; }
        .form-group input:focus ~ label, .form-group input:not(:placeholder-shown) ~ label, .form-group textarea:focus ~ label, .form-group textarea:not(:placeholder-shown) ~ label { top: -0.5rem; left: 0.8rem; font-size: 0.7rem; background: #0d0f12; padding: 0 0.3rem; color: var(--primary); }
        
        .btn-primary { background: linear-gradient(135deg, var(--primary) 0%, #0088aa 100%); border: none; padding: 0.9rem 2rem; border-radius: 40px; color: #000; font-weight: 700; font-size: 0.95rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.8rem; transition: all 0.3s; position: relative; overflow: hidden; }
        .btn-primary::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent); transition: left 0.5s; }
        .btn-primary:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(62, 232, 255, 0.5); }
        .btn-primary:hover::before { left: 100%; }
        
        /* Footer */
        .cyber-footer { margin-top: 0; background: linear-gradient(180deg, rgba(3,5,8,0.95), rgba(1,3,6,1)); border-top: 2px solid var(--primary); padding: 80px 10% 30px; font-family: 'Fira Code', monospace; position: relative; }
        .footer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px,1fr)); gap: 40px; margin-bottom: 40px; }
        .footer-module h3 { font-size: 0.75rem; color: var(--primary); letter-spacing: 2px; margin-bottom: 15px; }
        .footer-module p, .footer-module li { font-size: 0.75rem; color: var(--text-dim); line-height: 1.8; }
        .footer-module span { color: var(--primary); }
        .footer-module ul { list-style: none; }
        .footer-module ul li { margin-bottom: 8px; }
        .footer-module ul li a { color: var(--text-dim); text-decoration: none; cursor: pointer; transition: 0.3s; }
        .footer-module ul li a:hover { color: var(--primary); text-shadow: 0 0 10px var(--primary-glow); }
        .footer-icons { display: flex; gap: 15px; margin-top: 15px; }
        .footer-icons a { color: var(--primary); font-size: 1.2rem; transition: 0.3s; }
        .footer-icons a:hover { transform: scale(1.2); text-shadow: 0 0 15px var(--primary-glow); }
        .footer-bottom { display: flex; justify-content: space-between; align-items: center; font-size: 0.65rem; border-top: 1px solid var(--border); padding-top: 15px; color: var(--text-dim); }
        .footer-bottom b { color: #0f0; }
        
        @media (max-width: 968px) { 
          .hero-layout { grid-template-columns: 1fr; text-align: center; } 
          .hero-command { align-items: center; } 
          .hero-hud-visual { display: none; } 
          .nav-center { display: none; } 
          .nav-terminal { grid-template-columns: auto auto; } 
          .nav-right { justify-self: end; } 
          .stats-grid { flex-direction: column; align-items: center; } 
          .stat-card { max-width: 100%; width: 100%; } 
          .about-grid, .ps-grid, .contact-grid { grid-template-columns: 1fr; } 
          .hero-actions { flex-direction: column; align-items: center; } 
          .ultra-title { font-size: 2.5rem; } 
          .section-title { font-size: 2rem; } 
          .features-grid { grid-template-columns: 1fr; }
          .modules-grid { grid-template-columns: 1fr; }
          .specs-grid { grid-template-columns: 1fr; }
          .section-header { border-left: none; padding-left: 0; text-align: center; }
        }
        @media (max-width: 480px) {
          .stat-card { padding: 1.5rem; }
          .stat-number { font-size: 2rem; }
          .ultra-btn { padding: 10px 20px; font-size: 0.8rem; }
          .container { padding: 0 1rem; }
          .hud-logo-img { width: 60px; height: 60px; }
          .spec-item { flex-direction: column; gap: 5px; }
          .spec-value { font-size: 0.8rem; }
        }
      `}</style>
    </div>
  );
}
