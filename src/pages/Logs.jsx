import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { api } from "../services/api";
import { 
  Database, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Search, 
  Download, 
  RefreshCw, 
  Shield,
  Server,
  Activity,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Eye,
  Terminal
} from "lucide-react";

export default function Logs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedSource, setSelectedSource] = useState("all");
  const [selectedIpStatus, setSelectedIpStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, warning: 0, info: 0 });
  const [ipStatusMap, setIpStatusMap] = useState({});
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 12;

  // Dummy data generator
  const generateDummyLogs = () => {
    const dummyLogs = [];
    const severities = ["critical", "warning", "info"];
    const categories = ["auth", "network", "security", "admin", "database", "api", "filesystem"];
    const actions = ["Login Attempt", "Firewall Block", "Malware Detected", "Port Scan", "SQL Injection", "API Request", "File Access", "Config Change"];
    const users = ["admin", "system", "user1", "user2", "api-gateway", "security-bot"];
    const ips = [
      { ip: "192.168.1.100", location: "New York, US", uptime: 99.8, downtime: 2 },
      { ip: "45.33.22.11", location: "Los Angeles, US", uptime: 97.2, downtime: 5 },
      { ip: "185.142.53.12", location: "Moscow, RU", uptime: 94.5, downtime: 8 },
      { ip: "103.102.44.23", location: "Beijing, CN", uptime: 98.1, downtime: 3 },
      { ip: "87.250.224.10", location: "Berlin, DE", uptime: 99.2, downtime: 1 },
      { ip: "203.0.113.42", location: "Sydney, AU", uptime: 96.8, downtime: 4 },
    ];

    for (let i = 1; i <= 150; i++) {
      const ipData = ips[i % ips.length];
      const severity = severities[Math.floor(Math.random() * severities.length)];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const action = actions[Math.floor(Math.random() * actions.length)];
      const user = users[Math.floor(Math.random() * users.length)];
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 72));
      
      dummyLogs.push({
        id: i,
        timestamp: date.toISOString(),
        time: date.toLocaleTimeString(),
        date: date.toLocaleDateString(),
        ip: ipData.ip,
        ipLocation: ipData.location,
        uptime: ipData.uptime,
        lastDowntime: `${Math.floor(Math.random() * 24)}h ago`,
        downtimeCount: ipData.downtime,
        isDowntimeEvent: Math.random() > 0.8,
        action: action,
        severity: severity,
        category: category,
        user: user,
        endpoint: `/api/${category}`,
        details: `Sample log entry ${i}`,
        statusCode: [200, 200, 200, 401, 403, 500][Math.floor(Math.random() * 6)]
      });
    }
    
    // Sort by timestamp descending
    return dummyLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true);
      try {
        const [{ rows: rawRows }, { rows: geoRows }] = await Promise.all([
          api.readTable("logs_raw", 300),
          api.readTable("ip_geolocation", 500),
        ]);
        
        // Check if we got real data
        if (rawRows && rawRows.length > 0) {
          const geoByIp = new Map(geoRows.map((row) => [String(row.ip_address), row]));
          const mapped = rawRows.map((row) => {
            const ts = new Date(row.received_at ?? Date.now());
            const geo = geoByIp.get(String(row.ip_address));
            return {
              id: row.log_id,
              timestamp: ts.toISOString(),
              time: ts.toLocaleTimeString(),
              date: ts.toLocaleDateString(),
              ip: String(row.ip_address || "N/A"),
              ipLocation: geo ? `${geo.city || "Unknown"}, ${geo.country || "Unknown"}` : "Unknown",
              uptime: Math.floor(Math.random() * 10) + 90, // Mock uptime for demo
              lastDowntime: `${Math.floor(Math.random() * 24)}h ago`,
              downtimeCount: Math.floor(Math.random() * 10),
              isDowntimeEvent: Math.random() > 0.8,
              action: row.source || "Incoming Log",
              severity: row.severity || "info",
              category: row.category || "database",
              user: row.user || "system",
              endpoint: "/logs_raw",
              details: JSON.stringify(row.raw_log || {}),
              statusCode: row.status_code || 200,
            };
          });
          setLogs(mapped);
        } else {
          // Use dummy data if no real data
          console.log("No data from database, using dummy data");
          setLogs(generateDummyLogs());
        }
      } catch (error) {
        console.error("Failed to load logs from backend, using dummy data", error);
        setLogs(generateDummyLogs());
      } finally {
        setLoading(false);
      }
    };
    loadLogs();
  }, []);

  const allLogs = logs;

  // Build IP status map for filtering
  useEffect(() => {
    const uniqueIps = [...new Map(allLogs.map(log => [log.ip, log])).values()];
    const map = {};
    uniqueIps.forEach(ipInfo => {
      map[ipInfo.ip] = {
        uptime: ipInfo.uptime,
        downtimeCount: ipInfo.downtimeCount,
        lastDowntime: ipInfo.lastDowntime,
        location: ipInfo.ipLocation
      };
    });
    setIpStatusMap(map);
  }, [allLogs]);

  useEffect(() => {
    const critical = allLogs.filter(l => l.severity === "critical").length;
    const warning = allLogs.filter(l => l.severity === "warning").length;
    const info = allLogs.filter(l => l.severity === "info").length;
    setStats({ total: allLogs.length, critical, warning, info });
  }, [allLogs]);

  // Filter logs
  const filteredLogs = allLogs.filter(log => {
    const matchesSearch = searchTerm === "" || 
      log.ip.includes(searchTerm) || 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === "all" || log.severity === selectedSeverity;
    const matchesSource = selectedSource === "all" || log.category === selectedSource;
    
    // IP status filter
    let matchesIpStatus = true;
    if (selectedIpStatus !== "all") {
      const uptime = ipStatusMap[log.ip]?.uptime || 100;
      if (selectedIpStatus === "good") matchesIpStatus = uptime >= 99;
      else if (selectedIpStatus === "warning") matchesIpStatus = uptime >= 95 && uptime < 99;
      else if (selectedIpStatus === "critical") matchesIpStatus = uptime < 95;
    }
    
    return matchesSearch && matchesSeverity && matchesSource && matchesIpStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const getSeverityColor = (severity) => {
    switch(severity) {
      case "critical": return { bg: "rgba(255,68,68,0.12)", color: "#ff6666", label: "Critical", icon: AlertCircle };
      case "warning": return { bg: "rgba(255,136,0,0.12)", color: "#ffaa44", label: "Warning", icon: AlertTriangle };
      default: return { bg: "rgba(68,170,68,0.12)", color: "#66ff66", label: "Info", icon: Info };
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      auth: Shield,
      network: Server,
      security: AlertTriangle,
      admin: Terminal,
      database: Database,
      api: Activity,
      filesystem: Database
    };
    return icons[category] || Activity;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      auth: "Auth",
      network: "Network",
      security: "Security",
      admin: "Admin",
      database: "DB",
      api: "API",
      filesystem: "Files"
    };
    return labels[category] || category;
  };

  const getUptimeStatus = (uptime) => {
    if (uptime >= 99) return { label: "Excellent", color: "#66ff66" };
    if (uptime >= 95) return { label: "Good", color: "#ffcc00" };
    return { label: "Poor", color: "#ff6666" };
  };

  return (
    <div className="logs-container">
      {/* <Sidebar /> */}
      
      <div className="logs-main">
        {/* Header */}
        <div className="logs-header">
          <div>
            <h1 className="logs-title">SYSTEM LOGS</h1>
            <p className="logs-subtitle">Real-time Log Monitoring & Analysis</p>
          </div>
          <div className="header-actions">
            <button className="export-btn" onClick={() => alert("Exporting logs...")}>
              <Download size={12} /> Export
            </button>
            <button className="refresh-btn" onClick={() => window.location.reload()}>
              <RefreshCw size={12} /> Refresh
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-row">
          <div className="stat-mini">
            <span className="stat-mini-icon">
              <Database size={20} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-mini-value">{stats.total.toLocaleString()}</div>
              <div className="stat-mini-label">Total Events</div>
            </div>
          </div>
          <div className="stat-mini critical">
            <span className="stat-mini-icon">
              <AlertCircle size={20} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-mini-value">{stats.critical}</div>
              <div className="stat-mini-label">Critical</div>
            </div>
          </div>
          <div className="stat-mini warning">
            <span className="stat-mini-icon">
              <AlertTriangle size={20} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-mini-value">{stats.warning}</div>
              <div className="stat-mini-label">Warnings</div>
            </div>
          </div>
          <div className="stat-mini info">
            <span className="stat-mini-icon">
              <Info size={20} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-mini-value">{stats.info}</div>
              <div className="stat-mini-label">Info</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon"><Search size={14} /></span>
            <input
              type="text"
              placeholder="Search IP, action, or user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select className="filter-select" value={selectedSeverity} onChange={(e) => setSelectedSeverity(e.target.value)}>
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>

          <select className="filter-select" value={selectedSource} onChange={(e) => setSelectedSource(e.target.value)}>
            <option value="all">All Sources</option>
            <option value="auth">Authentication</option>
            <option value="network">Network</option>
            <option value="security">Security</option>
            <option value="admin">Administration</option>
            <option value="database">Database</option>
            <option value="api">API</option>
          </select>

          <select className="filter-select" value={selectedIpStatus} onChange={(e) => setSelectedIpStatus(e.target.value)}>
            <option value="all">All IP Status</option>
            <option value="good">Excellent (≥99%)</option>
            <option value="warning">Good (95-99%)</option>
            <option value="critical">Poor (&lt;95%)</option>
          </select>

          <div className="filter-results">
            {paginatedLogs.length} / {filteredLogs.length}
          </div>
        </div>

        {/* Logs Table with IP Uptime/Downtime */}
        <div className="table-wrapper">
          {loading ? (
            <div className="loading-state">
              <RefreshCw size={32} className="loading-spinner" />
              <p>Loading logs...</p>
            </div>
          ) : (
            <table className="logs-table">
              <thead>
                <tr>
                  <th>Severity</th>
                  <th>Time</th>
                  <th>Source IP / Location</th>
                  <th>Uptime</th>
                  <th>Downtime</th>
                  <th>Last Incident</th>
                  <th>Event</th>
                  <th>Category</th>
                  <th>User</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((log) => {
                  const severityStyle = getSeverityColor(log.severity);
                  const uptimeStatus = getUptimeStatus(log.uptime);
                  const SeverityIcon = severityStyle.icon;
                  const CategoryIcon = getCategoryIcon(log.category);
                  
                  return (
                    <tr key={log.id} className={`log-row ${log.severity}`}>
                      <td className="severity-cell">
                        <span className="severity-badge" style={{ background: severityStyle.bg, color: severityStyle.color }}>
                          <SeverityIcon size={10} /> {severityStyle.label}
                        </span>
                      </td>
                      <td className="timestamp-cell">
                        <div>{log.time}</div>
                        <div className="timestamp-date">{log.date}</div>
                      </td>
                      <td className="ip-cell">
                        <code className="ip-code">{log.ip}</code>
                        <div className="ip-location-wrapper">
                          <MapPin size={8} />
                          <span className="ip-location">{log.ipLocation}</span>
                        </div>
                      </td>
                      <td className="uptime-cell">
                        <div className="uptime-bar-container">
                          <div className="uptime-bar" style={{ width: `${log.uptime}%`, background: uptimeStatus.color }}></div>
                        </div>
                        <div className="uptime-value" style={{ color: uptimeStatus.color }}>
                          {log.uptime}% <span className="uptime-label">{uptimeStatus.label}</span>
                        </div>
                      </td>
                      <td className="downtime-cell">
                        <div className="downtime-count">
                          <Clock size={10} /> {log.downtimeCount} incidents
                        </div>
                      </td>
                      <td className="last-downtime-cell">
                        <div className="last-downtime">{log.lastDowntime}</div>
                        {log.isDowntimeEvent && <span className="downtime-badge">Downtime Event</span>}
                      </td>
                      <td className="action-cell">{log.action}</td>
                      <td>
                        <span className="category-tag">
                          <CategoryIcon size={8} style={{ marginRight: 4 }} />
                          {getCategoryLabel(log.category)}
                        </span>
                      </td>
                      <td>{log.user}</td>
                      <td>
                        <span className={`status-code ${log.statusCode === 200 ? "success" : log.statusCode === 401 ? "warning" : "error"}`}>
                          {log.statusCode}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <div className="pagination">
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={12} /> Prev
            </button>
            <div className="page-numbers">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`page-num ${currentPage === pageNum ? "active" : ""}`}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next <ChevronRight size={12} />
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="logs-footer">
          <p>SIEM Integration | 90-day Retention | Real-time Monitoring | IP Uptime Tracking</p>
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

  .logs-container {
    display: flex;
    min-height: 100vh;
    background: hsl(220 20% 4%);
    font-family: 'Inter', 'SF Mono', monospace, system-ui;
  }

  .logs-main {
    flex: 1;
    padding: 20px 24px;
    background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
  }

  /* Header */
  .logs-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .logs-title {
    font-size: 22px;
    font-weight: 700;
    background: white;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    letter-spacing: -0.3px;
  }

  .logs-subtitle {
    color: hsl(220 9% 60%);
    font-size: 12px;
    font-family: 'SF Mono', monospace;
    margin-top: 4px;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .export-btn, .refresh-btn {
    background: hsla(0, 0%, 100%, 0.03);
    border: 1px solid hsla(187, 94%, 43%, 0.15);
    padding: 6px 14px;
    border-radius: 40px;
    color: hsl(187 94% 43%);
    cursor: pointer;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
  }

  .export-btn:hover, .refresh-btn:hover {
    background: hsla(187, 94%, 43%, 0.08);
    border-color: hsla(187, 94%, 43%, 0.3);
  }

  /* Stats Row */
  .stats-row {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .stat-mini {
    background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
    border: 1px solid hsl(220 14% 18%);
    border-radius: 12px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 100px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .stat-mini:hover {
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    border-color: hsla(187, 94%, 43%, 0.3);
    transform: translateY(-2px);
  }

  .stat-mini-icon {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: hsla(187, 94%, 43%, 0.1);
    border-radius: 10px;
    color: hsl(187 94% 43%);
  }

  .stat-mini-value {
    font-size: 20px;
    font-weight: 700;
    color: hsl(0 0% 98%);
    letter-spacing: -0.3px;
  }

  .stat-mini-label {
    font-size: 9px;
    font-family: 'SF Mono', monospace;
    color: hsl(220 9% 60%);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .stat-mini.critical .stat-mini-icon { color: #ff6666; background: rgba(255,68,68,0.1); }
  .stat-mini.warning .stat-mini-icon { color: #ffaa44; background: rgba(255,136,0,0.1); }
  .stat-mini.info .stat-mini-icon { color: #66ff66; background: rgba(68,170,68,0.1); }

  /* Filters */
  .filters-bar {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    align-items: center;
  }

        .search-box {
          flex: 1;
          min-width: 240px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 8px 16px;
          gap: 8px;
          transition: all 0.2s;
        }

  .search-icon {
    opacity: 0.5;
    color: #8b8b9b;
    display: flex;
    align-items: center;
  }

  .search-box input {
    background: transparent;
    border: none;
    color: #e0e0e0;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    width: 100%;
    outline: none;
  }

  .search-box input::placeholder {
    color: #5a5a6a;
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
  }

  .filter-select option {
    background: #0d1117;
    color: #e0e0e0;
  }

  .filter-results {
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    color: #5a5a6a;
    margin-left: auto;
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

  /* Table */
        /* Table */
        .table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
        }

  .logs-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
    min-width: 1100px;
  }

  .logs-table th {
    text-align: left;
    padding: 12px 10px;
    color: #6a6a7a;
    font-weight: 500;
    font-family: 'SF Mono', monospace;
    border-bottom: 1px solid rgba(0,212,255,0.08);
    background: rgba(0,0,0,0.2);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .logs-table td {
    padding: 10px 10px;
    border-bottom: 1px solid rgba(0,212,255,0.05);
    vertical-align: middle;
  }

  .log-row:hover {
    background: rgba(0,212,255,0.02);
  }

  .log-row.critical td {
    background: rgba(255,68,68,0.02);
  }

  .severity-cell {
    width: 85px;
  }

  .severity-badge {
    padding: 3px 8px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .timestamp-cell {
    font-family: 'SF Mono', monospace;
    font-size: 10px;
    white-space: nowrap;
  }

  .timestamp-date {
    font-size: 8px;
    color: #5a5a6a;
  }

  .ip-cell {
    white-space: nowrap;
  }

  .ip-code {
    background: rgba(0,212,255,0.06);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'SF Mono', monospace;
    font-size: 10px;
    color: #00d4ff;
    display: inline-block;
  }

  .ip-location-wrapper {
    display: flex;
    align-items: center;
    gap: 3px;
    margin-top: 4px;
    font-size: 8px;
    color: #5a5a6a;
  }

  .uptime-cell {
    min-width: 100px;
  }

  .uptime-bar-container {
    background: rgba(255,255,255,0.05);
    border-radius: 10px;
    height: 4px;
    width: 80px;
    overflow: hidden;
    margin-bottom: 4px;
  }

  .uptime-bar {
    height: 100%;
    border-radius: 10px;
    transition: width 0.3s ease;
  }

  .uptime-value {
    font-size: 10px;
    font-weight: 600;
    font-family: 'SF Mono', monospace;
  }

  .uptime-label {
    font-size: 8px;
    font-weight: normal;
    color: #5a5a6a;
  }

  .downtime-cell {
    white-space: nowrap;
  }

  .downtime-count {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    color: #ffaa44;
  }

  .last-downtime-cell {
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    white-space: nowrap;
  }

  .last-downtime {
    color: #8b8b9b;
  }

  .downtime-badge {
    background: rgba(255,68,68,0.15);
    color: #ff6666;
    padding: 1px 4px;
    border-radius: 4px;
    font-size: 7px;
    margin-left: 6px;
    white-space: nowrap;
  }

  .action-cell {
    font-weight: 500;
    max-width: 160px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .category-tag {
    background: rgba(0,212,255,0.08);
    padding: 2px 6px;
    border-radius: 20px;
    font-size: 8px;
    font-family: 'SF Mono', monospace;
    color: #00d4ff;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .status-code {
    padding: 2px 6px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 500;
    display: inline-block;
  }

  .status-code.success {
    background: rgba(68,170,68,0.12);
    color: #66ff66;
  }

  .status-code.warning {
    background: rgba(255,136,0,0.12);
    color: #ffaa44;
  }

  .status-code.error {
    background: rgba(255,68,68,0.12);
    color: #ff6666;
  }

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
  }

  .page-btn {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(0,212,255,0.15);
    padding: 6px 14px;
    border-radius: 40px;
    color: #e0e0e0;
    cursor: pointer;
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: rgba(0,212,255,0.08);
    border-color: rgba(0,212,255,0.3);
  }

  .page-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .page-numbers {
    display: flex;
    gap: 5px;
  }

  .page-num {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(0,212,255,0.15);
    width: 30px;
    height: 30px;
    border-radius: 50%;
    color: #e0e0e0;
    cursor: pointer;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    transition: all 0.2s;
  }

  .page-num:hover {
    background: rgba(0,212,255,0.08);
    border-color: rgba(0,212,255,0.3);
  }

  .page-num.active {
    background: #00d4ff;
    border-color: #00d4ff;
    color: #050508;
  }

  /* Footer */
  .logs-footer {
    text-align: center;
    padding: 16px 0;
    font-size: 9px;
    font-family: 'SF Mono', monospace;
    color: #4a4a5a;
    border-top: 1px solid rgba(0,212,255,0.08);
  }

  code {
    font-family: 'SF Mono', monospace;
  }

  /* Animations */
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Responsive */
  @media (max-width: 1200px) {
    .logs-main {
      padding: 16px;
    }
    
    .filters-bar {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-results {
      margin-left: 0;
      text-align: center;
    }
    
    .stats-row {
      flex-direction: column;
    }
  }
`}</style>
    </div>
  );
}