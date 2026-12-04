import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { api } from "../services/api";
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Shield, 
  Activity,
  Search,
  RefreshCw,
  CheckCircle,
  ShieldOff,
  Eye,
  FileText,
  Globe,
  Target,
  Zap,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  X,
  Bell,
  TrendingUp,
  TrendingDown,
  Minus
} from "lucide-react";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(true);

  // Generate dummy alerts
  const generateDummyAlerts = () => {
    const dummyAlerts = [];
    const severities = ["critical", "high", "medium", "low"];
    const statuses = ["new", "investigating", "contained", "resolved"];
    const titles = [
      "Multiple Failed Login Attempts",
      "SQL Injection Attempt Detected",
      "Malware Signature Match",
      "Unusual Outbound Traffic",
      "Port Scan Detected",
      "Ransomware Activity Detected",
      "Privilege Escalation Attempt",
      "Data Exfiltration Alert",
      "C2 Communication Detected",
      "Brute Force Attack"
    ];
    const descriptions = [
      "Multiple failed authentication attempts from suspicious IP address",
      "SQL injection pattern detected in web application logs",
      "Known malware signature matched in network traffic",
      "Unusual data transfer to external IP address",
      "Systematic port scanning detected from single source",
      "Ransomware encryption behavior detected",
      "Unauthorized privilege escalation attempt",
      "Large data transfer to unauthorized destination",
      "Command and control communication detected",
      "Brute force attack on SSH service"
    ];
    const ips = [
      "185.142.53.12",
      "103.102.44.23", 
      "45.33.22.11",
      "87.250.224.10",
      "203.0.113.42",
      "192.168.1.100",
      "10.0.0.45",
      "88.77.66.55"
    ];
    const users = ["admin", "system", "john.doe", "api-user", "security-bot", "monitoring"];
    
    for (let i = 1; i <= 50; i++) {
      const severity = severities[Math.floor(Math.random() * severities.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 72));
      
      dummyAlerts.push({
        id: i,
        timestamp: date.toISOString(),
        time: date.toLocaleTimeString(),
        date: date.toLocaleDateString(),
        type: titles[Math.floor(Math.random() * titles.length)],
        severity: severity,
        description: descriptions[Math.floor(Math.random() * descriptions.length)],
        sourceIp: ips[Math.floor(Math.random() * ips.length)],
        destinationIp: "10.0.0.1",
        user: users[Math.floor(Math.random() * users.length)],
        destination: "Production Server",
        riskScore: Math.floor(Math.random() * 40) + 60,
        status: status,
        mitreId: ["T1110", "T1190", "T1059", "T1043", "T1566"][Math.floor(Math.random() * 5)],
        recommendation: "Immediately investigate and contain the threat. Block source IP if confirmed malicious.",
        count: Math.floor(Math.random() * 10) + 1,
      });
    }
    
    return dummyAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  useEffect(() => {
    const loadAlerts = async () => {
      setLoading(true);
      try {
        const [{ rows: alertsRows }, { rows: riskRows }] = await Promise.all([
          api.readTable("alerts", 200),
          api.readTable("risk_scores", 500),
        ]);
        
        if (alertsRows && alertsRows.length > 0) {
          const riskById = new Map(riskRows.map((row) => [row.risk_id, row]));
          const mapped = alertsRows.map((row) => {
            const detected = new Date(row.detected_at ?? Date.now());
            const risk = riskById.get(row.risk_id);
            return {
              id: row.alert_id,
              timestamp: detected.toISOString(),
              time: detected.toLocaleTimeString(),
              date: detected.toLocaleDateString(),
              type: row.title || "Security Alert",
              severity: String(row.severity || "medium").toLowerCase(),
              description: row.description || "Generated from backend alert stream",
              sourceIp: row.source_ip || "N/A",
              destinationIp: "N/A",
              user: "system",
              destination: "SOC Pipeline",
              riskScore: Math.round((risk?.final_score || 0) * 100) || 50,
              status: row.status === "open" ? "new" : row.status,
              mitreId: "T0000",
              recommendation: "Open incident and investigate in SOC workflow",
              count: 1,
            };
          });
          setAlerts(mapped);
        } else {
          console.log("No data from database, using dummy data");
          setAlerts(generateDummyAlerts());
        }
      } catch (error) {
        console.error("Failed to load alerts from backend, using dummy data", error);
        setAlerts(generateDummyAlerts());
      } finally {
        setLoading(false);
      }
    };

    loadAlerts();
  }, []);

  const allAlerts = alerts;

  // Filter alerts
  const filteredAlerts = allAlerts.filter(alert => {
    const matchesSearch = searchTerm === "" || 
      alert.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.sourceIp.includes(searchTerm) ||
      alert.user.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === "all" || alert.severity === selectedSeverity;
    const matchesStatus = selectedStatus === "all" || alert.status === selectedStatus;
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getSeverityStyles = (severity) => {
    switch(severity) {
      case "critical": 
        return { 
          bg: "rgba(255,68,68,0.15)", 
          color: "#ff6666", 
          border: "#ff4444", 
          glow: "0 0 8px rgba(255,68,68,0.3)",
          icon: AlertCircle
        };
      case "high": 
        return { 
          bg: "rgba(255,136,0,0.15)", 
          color: "#ffaa44", 
          border: "#ff8800", 
          glow: "0 0 6px rgba(255,136,0,0.2)",
          icon: AlertTriangle
        };
      case "medium": 
        return { 
          bg: "rgba(255,204,0,0.12)", 
          color: "#ffdd44", 
          border: "#ffcc00", 
          glow: "0 0 4px rgba(255,204,0,0.15)",
          icon: AlertTriangle
        };
      default: 
        return { 
          bg: "rgba(68,170,68,0.12)", 
          color: "#66ff66", 
          border: "#44aa44", 
          glow: "0 0 4px rgba(68,170,68,0.15)",
          icon: Info
        };
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      new: { bg: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(0,212,255,0.05))", color: "#00d4ff", label: "New", border: "rgba(0,212,255,0.3)", icon: Bell },
      investigating: { bg: "linear-gradient(135deg, rgba(255,136,0,0.2), rgba(255,136,0,0.05))", color: "#ffaa44", label: "Investigating", border: "rgba(255,136,0,0.3)", icon: Eye },
      contained: { bg: "linear-gradient(135deg, rgba(68,170,68,0.2), rgba(68,170,68,0.05))", color: "#66ff66", label: "Contained", border: "rgba(68,170,68,0.3)", icon: Shield },
      resolved: { bg: "linear-gradient(135deg, rgba(136,136,136,0.15), rgba(136,136,136,0.05))", color: "#aaa", label: "Resolved", border: "rgba(136,136,136,0.2)", icon: CheckCircle }
    };
    return styles[status] || styles.new;
  };

  const handleAcknowledge = (alertId) => {
    alert(`✅ Alert ${alertId} acknowledged. Incident response team notified.`);
  };

  const handleBlock = (ip) => {
    alert(`🚫 IP ${ip} has been added to global blocklist.`);
  };

  const stats = {
    critical: allAlerts.filter(a => a.severity === "critical").length,
    high: allAlerts.filter(a => a.severity === "high").length,
    medium: allAlerts.filter(a => a.severity === "medium").length,
    low: allAlerts.filter(a => a.severity === "low").length,
    new: allAlerts.filter(a => a.status === "new").length
  };

  return (
    <div className="alerts-container">
      {/* <Sidebar /> */}
      
      <div className="alerts-main">

        {/* Stats Overview - Glassmorphic Cards */}
        <div className="alert-stats">
          <div className="alert-stat-card critical">
            <div className="stat-glow critical"></div>
            <div className="alert-stat-icon"><AlertCircle size={20} strokeWidth={1.5} /></div>
            <div>
              <div className="alert-stat-value">{stats.critical}</div>
              <div className="alert-stat-label">Critical Incidents</div>
            </div>
            <div className="stat-trend up"><TrendingUp size={10} /> 2</div>
          </div>
          <div className="alert-stat-card high">
            <div className="stat-glow high"></div>
            <div className="alert-stat-icon"><AlertTriangle size={20} strokeWidth={1.5} /></div>
            <div>
              <div className="alert-stat-value">{stats.high}</div>
              <div className="alert-stat-label">High Severity</div>
            </div>
            <div className="stat-trend up"><TrendingUp size={10} /> 5</div>
          </div>
          <div className="alert-stat-card medium">
            <div className="stat-glow medium"></div>
            <div className="alert-stat-icon"><AlertTriangle size={20} strokeWidth={1.5} /></div>
            <div>
              <div className="alert-stat-value">{stats.medium}</div>
              <div className="alert-stat-label">Medium Severity</div>
            </div>
            <div className="stat-trend down"><TrendingDown size={10} /> 3</div>
          </div>
          <div className="alert-stat-card low">
            <div className="stat-glow low"></div>
            <div className="alert-stat-icon"><Info size={20} strokeWidth={1.5} /></div>
            <div>
              <div className="alert-stat-value">{stats.low}</div>
              <div className="alert-stat-label">Low Severity</div>
            </div>
            <div className="stat-trend neutral"><Minus size={10} /> 0</div>
          </div>
          <div className="alert-stat-card new">
            <div className="stat-glow new"></div>
            <div className="alert-stat-icon"><Bell size={20} strokeWidth={1.5} /></div>
            <div>
              <div className="alert-stat-value">{stats.new}</div>
              <div className="alert-stat-label">Unhandled</div>
            </div>
            <div className="stat-badge">Needs Attention</div>
          </div>
        </div>

        {/* Filters - Enhanced */}
        <div className="alert-filters">
          <div className="search-box">
            <span className="search-icon"><Search size={14} /></span>
            <input
              type="text"
              placeholder="Search by attack type, IP address, or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && <button className="search-clear" onClick={() => setSearchTerm("")}><X size={12} /></button>}
          </div>
          
          <div className="filter-group">
            <select className="filter-select" value={selectedSeverity} onChange={(e) => setSelectedSeverity(e.target.value)}>
              <option value="all">🔻 All Severities</option>
              <option value="critical">🔴 Critical</option>
              <option value="high">🟠 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
          
          <div className="filter-group">
            <select className="filter-select" value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
              <option value="all">📋 All Status</option>
              <option value="new">🆕 New</option>
              <option value="investigating">🔍 Investigating</option>
              <option value="contained">📦 Contained</option>
              <option value="resolved">✅ Resolved</option>
            </select>
          </div>

          <div className="filter-results">
            <span className="result-count">{filteredAlerts.length}</span>
            <span className="result-label">alerts found</span>
          </div>
        </div>

        {/* Alerts Timeline */}
        <div className="alerts-timeline">
          {loading ? (
            <div className="loading-state">
              <RefreshCw size={32} className="loading-spinner" />
              <p>Loading alerts...</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const severityStyle = getSeverityStyles(alert.severity);
              const statusStyle = getStatusBadge(alert.status);
              const SeverityIcon = severityStyle.icon;
              const StatusIcon = statusStyle.icon;
              
              return (
                <div key={alert.id} className={`alert-card ${alert.severity}`} style={{ borderLeftColor: severityStyle.border }}>
                  <div className="alert-card-header" onClick={() => setSelectedAlert(selectedAlert === alert.id ? null : alert.id)}>
                    <div className="alert-icon" style={{ background: severityStyle.bg, color: severityStyle.color }}>
                      <SeverityIcon size={18} />
                    </div>
                    <div className="alert-info">
                      <div className="alert-title">
                        <span className="alert-type">{alert.type}</span>
                        <span className="alert-badge" style={{ background: severityStyle.bg, color: severityStyle.color, boxShadow: severityStyle.glow }}>
                          {alert.severity.toUpperCase()}
                        </span>
                        <span className="status-badge" style={{ background: statusStyle.bg, color: statusStyle.color, borderColor: statusStyle.border }}>
                          <StatusIcon size={8} style={{ marginRight: 4 }} />
                          {statusStyle.label}
                        </span>
                      </div>
                      <div className="alert-meta">
                        <span className="meta-item"><Clock size={10} /> {alert.date}</span>
                        <span className="meta-item">⏰ {alert.time}</span>
                        <span className="meta-item"><Target size={10} /> MITRE: {alert.mitreId}</span>
                        <span className="meta-item risk">⚠️ Risk: {alert.riskScore}</span>
                        <span className="meta-item">🔄 {alert.count}x</span>
                      </div>
                    </div>
                    <div className="alert-actions" onClick={(e) => e.stopPropagation()}>
                      <button className="action-icon" onClick={() => handleAcknowledge(alert.id)} title="Acknowledge & Respond">
                        <CheckCircle size={14} />
                      </button>
                      <button className="action-icon" onClick={() => handleBlock(alert.sourceIp)} title="Block IP Address">
                        <ShieldOff size={14} />
                      </button>
                      <button className={`action-icon expand ${selectedAlert === alert.id ? "active" : ""}`} title="Details">
                        {selectedAlert === alert.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>
                  </div>
                  
                  <div className="alert-details">
                    <div className="detail-grid">
                      <div className="detail-item">
                        <span className="detail-label">Source IP:</span>
                        <code className="detail-value">{alert.sourceIp}</code>
                        <span className="detail-arrow">→</span>
                        <code className="detail-value">{alert.destinationIp}</code>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">User Account:</span>
                        <span className="detail-value user">{alert.user}</span>
                        <span className="detail-label">Target:</span>
                        <code className="detail-value">{alert.destination}</code>
                      </div>
                      <div className="detail-item full-width">
                        <span className="detail-label">Description:</span>
                        <span className="detail-value">{alert.description}</span>
                      </div>
                    </div>
                  </div>

                  {selectedAlert === alert.id && (
                    <div className="alert-expanded">
                      <div className="expanded-grid">
                        <div className="expanded-section">
                          <h4><Globe size={12} /> Threat Intelligence</h4>
                          <p>{alert.description}</p>
                          <div className="threat-tags">
                            <span className="tag"><Target size={8} /> MITRE: {alert.mitreId}</span>
                            <span className="tag"><Zap size={8} /> Risk Score: {alert.riskScore}</span>
                            <span className="tag">Occurrences: {alert.count}</span>
                          </div>
                        </div>
                        <div className="expanded-section">
                          <h4><Activity size={12} /> Recommended Actions</h4>
                          <p>{alert.recommendation}</p>
                        </div>
                        <div className="expanded-section">
                          <h4><Shield size={12} /> Response Orchestration</h4>
                          <div className="response-buttons">
                            <button className="response-btn primary" onClick={() => handleBlock(alert.sourceIp)}>Block IP</button>
                            <button className="response-btn">Isolate Endpoint</button>
                            <button className="response-btn">Reset Session</button>
                            <button className="response-btn">Create Ticket</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          {!loading && filteredAlerts.length === 0 && (
            <div className="no-alerts">
              <div className="no-alerts-icon">
                <CheckCircle size={48} />
              </div>
              <h3>No Threats Match Your Filters</h3>
              <p>Try adjusting your search or severity criteria</p>
              <button className="reset-filters-btn" onClick={() => { setSearchTerm(""); setSelectedSeverity("all"); setSelectedStatus("all"); }}>
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* AI Insights - Enhanced */}
        <div className="ai-insights-bar">
          <div className="ai-insight">
            <div className="ai-icon">
              <Activity size={16} />
            </div>
            <div>
              <strong>🧠 AI Threat Correlation</strong>
              <p>3 critical alerts linked to same campaign targeting port 3389 (RDP)</p>
            </div>
          </div>
          <div className="ai-insight">
            <div className="ai-icon">
              <Globe size={16} />
            </div>
            <div>
              <strong>🌍 Threat Intelligence Feed</strong>
              <p>IP 185.142.53.12 identified as known C2 server (APT28 associated)</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="alerts-footer">
          <div className="footer-status">
            <span className="status-dot live"></span>
            <span>SOAR Integration Active</span>
            <span className="separator">|</span>
            <span>24/7 Monitoring</span>
            <span className="separator">|</span>
            <span>Automated Response Ready</span>
          </div>
        </div>
      </div>

      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        :root {
          --background: 220 20% 4%;
          --foreground: 0 0% 98%;
          --card: 220 18% 8%;
          --card-foreground: 0 0% 98%;
          --popover: 220 18% 6%;
          --popover-foreground: 0 0% 98%;
          --primary: 217 91% 60%;
          --primary-foreground: 0 0% 100%;
          --secondary: 220 14% 14%;
          --secondary-foreground: 0 0% 98%;
          --muted: 220 14% 18%;
          --muted-foreground: 220 9% 46%;
          --accent: 217 91% 60%;
          --accent-foreground: 0 0% 100%;
          --destructive: 0 84% 60%;
          --destructive-foreground: 0 0% 98%;
          --border: 220 14% 18%;
          --input: 220 14% 18%;
          --ring: 217 91% 60%;
          --radius: 0.75rem;

          --neon-blue: 217 91% 60%;
          --neon-cyan: 187 94% 43%;
          --neon-red: 0 84% 60%;
          --neon-orange: 38 92% 50%;
          --neon-green: 142 71% 45%;
          --neon-purple: 270 60% 55%;
          --glow-blue: 0 0 20px hsla(217, 91%, 60%, 0.4);
          --glow-cyan: 0 0 20px hsla(187, 94%, 43%, 0.4);
          --glow-red: 0 0 20px hsla(0, 84%, 60%, 0.4);
          --glow-green: 0 0 20px hsla(142, 71%, 45%, 0.4);
        }

        body {
          background: hsl(220 20% 4%);
          color: hsl(0 0% 98%);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .alerts-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .alerts-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
          overflow-x: auto;
        }

        /* Stats Cards */
        .alert-stats {
          display: flex;
          gap: 14px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .alert-stat-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(12px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 130px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }

        .alert-stat-card:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          background: hsl(220 18% 8%);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .stat-glow {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, transparent, hsl(187 94% 43%), transparent);
        }

        .stat-glow.critical { background: linear-gradient(90deg, transparent, hsl(0 84% 60%), transparent); }
        .stat-glow.high { background: linear-gradient(90deg, transparent, hsl(38 92% 50%), transparent); }
        .stat-glow.medium { background: linear-gradient(90deg, transparent, hsl(38 92% 50%), transparent); }
        .stat-glow.low { background: linear-gradient(90deg, transparent, hsl(142 71% 45%), transparent); }
        .stat-glow.new { background: linear-gradient(90deg, transparent, hsl(187 94% 43%), transparent); }

        .alert-stat-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 12px;
          color: hsl(187 94% 43%);
        }

        .alert-stat-value {
          font-size: 26px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          line-height: 1;
          letter-spacing: -0.3px;
        }

        .alert-stat-label {
          font-size: 9px;
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-top: 4px;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .stat-trend {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 20px;
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .stat-trend.up { background: hsla(142, 71%, 45%, 0.15); color: hsl(142 71% 45%); }
        .stat-trend.down { background: hsla(0, 84%, 60%, 0.15); color: hsl(0 84% 60%); }
        .stat-trend.neutral { background: hsla(220, 9%, 46%, 0.15); color: hsl(220 9% 46%); }

        .stat-badge {
          font-size: 8px;
          background: hsla(0, 84%, 60%, 0.15);
          padding: 3px 8px;
          border-radius: 20px;
          color: hsl(0 84% 60%);
          margin-left: auto;
          font-family: 'SF Mono', monospace;
        }

        /* Filters */
        .alert-filters {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
          align-items: center;
        }

        .search-box {
          flex: 2;
          min-width: 260px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(8px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 16px;
          gap: 10px;
          transition: all 0.2s;
        }

        .search-box:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .search-icon {
          opacity: 0.6;
          color: hsl(220 9% 60%);
          display: flex;
          align-items: center;
        }

        .search-box input {
          background: transparent;
          border: none;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          width: 100%;
          outline: none;
        }

        .search-box input::placeholder {
          color: hsl(220 9% 46%);
        }

        .search-clear {
          background: none;
          border: none;
          color: hsl(220 9% 60%);
          cursor: pointer;
          padding: 0 4px;
          display: flex;
          align-items: center;
        }

        .filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
           backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          color: #e0e0e0;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
        }

        .filter-select option {
          background: #0d1117;
          color: #e0e0e0;
        }

        .filter-select:hover {
          border-color: rgba(0,212,255,0.3);
        }

        .filter-results {
          margin-left: auto;
          background: hsla(187, 94%, 43%, 0.05);
          padding: 5px 14px;
          border-radius: 40px;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
        }

        .result-count {
          font-weight: 700;
          color: hsl(187 94% 43%);
          margin-right: 4px;
        }

        .result-label {
          color: hsl(220 9% 60%);
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #00d4ff;
          gap: 16px;
        }

        .loading-spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Alert Cards */
        .alerts-timeline {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .alert-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border-left-width: 4px;
        }

        .alert-card:hover {
          transform: translateX(4px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .alert-card-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          cursor: pointer;
        }

        .alert-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .alert-info {
          flex: 1;
        }

        .alert-title {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 8px;
        }

        .alert-type {
          font-weight: 700;
          font-size: 14px;
          color: hsl(0 0% 98%);
          letter-spacing: -0.2px;
        }

        .alert-badge, .status-badge {
          padding: 3px 12px;
          border-radius: 40px;
          font-size: 8px;
          font-weight: 600;
          letter-spacing: 0.5px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .status-badge {
          border: 1px solid;
        }

        .alert-meta {
          display: flex;
          gap: 16px;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .meta-item.risk {
          color: hsl(38 92% 50%);
        }

        .alert-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }

        .action-icon {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsl(220 14% 18%);
          padding: 8px 10px;
          border-radius: 8px;
          cursor: pointer;
          color: hsl(220 9% 60%);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-icon:hover {
          background: hsla(187, 94%, 43%, 0.12);
          color: hsl(187 94% 43%);
          transform: scale(1.02);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .action-icon.expand.active {
          background: hsla(187, 94%, 43%, 0.15);
          color: hsl(187 94% 43%);
        }

        /* Alert Details */
        .alert-details {
          padding: 0 20px 16px 20px;
          border-top: 1px solid hsla(187, 94%, 43%, 0.06);
          background: hsla(0, 0%, 0%, 0.2);
        }

        .detail-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          font-size: 10px;
        }

        .detail-item.full-width {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .detail-label {
          color: hsl(220 9% 46%);
          font-weight: 600;
          font-size: 9px;
          letter-spacing: 0.3px;
          font-family: 'SF Mono', monospace;
        }

        .detail-value {
          color: hsl(220 9% 70%);
        }

        .detail-value.user {
          color: hsl(187 94% 43%);
        }

        .detail-arrow {
          color: hsl(220 9% 36%);
        }

        .detail-item code {
          background: hsla(187, 94%, 43%, 0.06);
          padding: 3px 8px;
          border-radius: 6px;
          font-family: 'SF Mono', monospace;
          font-size: 9px;
          color: hsl(187 94% 43%);
        }

        /* Expanded Section */
        .alert-expanded {
          padding: 20px;
          background: hsla(0, 0%, 0%, 0.3);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .expanded-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .expanded-section {
          margin-bottom: 0;
        }

        .expanded-section h4 {
          font-size: 10px;
          font-weight: 600;
          color: hsl(187 94% 43%);
          margin-bottom: 8px;
          letter-spacing: 0.3px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'SF Mono', monospace;
        }

        .expanded-section p {
          font-size: 11px;
          color: hsl(220 9% 70%);
          line-height: 1.5;
        }

        .threat-tags {
          display: flex;
          gap: 8px;
          margin-top: 10px;
          flex-wrap: wrap;
        }

        .tag {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 8px;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-family: 'SF Mono', monospace;
        }

        .response-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 8px;
        }

        .response-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 14px;
          border-radius: 30px;
          color: hsl(220 9% 70%);
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          transition: all 0.2s;
        }

        .response-btn.primary {
          background: hsla(187, 94%, 43%, 0.15);
          color: hsl(187 94% 43%);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .response-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          transform: translateY(-1px);
        }

        /* No Alerts */
        .no-alerts {
          text-align: center;
          padding: 60px 20px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(8px);
          border-radius: 12px;
          border: 1px dashed hsla(187, 94%, 43%, 0.2);
        }

        .no-alerts-icon {
          display: inline-block;
          margin-bottom: 16px;
          color: hsl(187 94% 43%);
          opacity: 0.5;
        }

        .no-alerts h3 {
          font-size: 16px;
          margin-bottom: 6px;
          color: hsl(0 0% 98%);
        }

        .no-alerts p {
          color: hsl(220 9% 46%);
          font-size: 11px;
        }

        .reset-filters-btn {
          margin-top: 16px;
          background: hsla(187, 94%, 43%, 0.1);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 6px 16px;
          border-radius: 30px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .reset-filters-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          border-color: hsla(187, 94%, 43%, 0.4);
        }

        /* AI Insights */
        .ai-insights-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        .ai-insight {
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.05), hsla(187, 94%, 43%, 0.01));
          border: 1px solid hsla(187, 94%, 43%, 0.1);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          gap: 14px;
          align-items: flex-start;
          transition: all 0.2s;
        }

        .ai-insight:hover {
          border-color: hsla(187, 94%, 43%, 0.25);
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.08), hsla(187, 94%, 43%, 0.02));
        }

        .ai-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.1);
          border-radius: 10px;
          color: hsl(187 94% 43%);
          flex-shrink: 0;
        }

        .ai-insight strong {
          font-size: 11px;
          display: block;
          margin-bottom: 4px;
          color: hsl(0 0% 98%);
        }

        .ai-insight p {
          font-size: 10px;
          color: hsl(220 9% 60%);
          line-height: 1.4;
        }

        /* Footer */
        .alerts-footer {
          text-align: center;
          padding: 16px 0;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .footer-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: hsl(220 9% 46%);
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: hsl(142 71% 45%);
          box-shadow: 0 0 6px hsla(142, 71%, 45%, 0.8);
          animation: pulse-glow 1.5s infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; box-shadow: 0 0 0 0 hsla(142, 71%, 45%, 0.2); }
          50% { opacity: 1; box-shadow: 0 0 0 3px hsla(142, 71%, 45%, 0.1); }
        }

        .separator {
          color: hsl(220 14% 18%);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .alerts-main {
            padding: 16px;
          }
          
          .expanded-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .alert-filters {
            flex-direction: column;
            align-items: stretch;
          }
          
          .filter-results {
            margin-left: 0;
            text-align: center;
          }
          
          .ai-insights-bar {
            grid-template-columns: 1fr;
          }
          
          .alert-title {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 768px) {
          .alert-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          }
          
          .alert-card-header {
            flex-wrap: wrap;
          }
          
          .alert-actions {
            margin-left: auto;
          }
        }
      `}</style>
    </div>
  );
}