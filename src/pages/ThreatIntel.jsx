import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { api } from "../services/api";
import {
  Globe,
  AlertTriangle,
  AlertCircle,
  Database,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Clock,
  Tag,
  Server,
  Zap,
  TrendingUp,
  FileText,
  MapPin,
  Eye,
  Target
} from "lucide-react";

export default function ThreatIntel() {
  const [selectedFeed, setSelectedFeed] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [threatFeeds, setThreatFeeds] = useState([]);
  const [indicators, setIndicators] = useState([]);
  const [loading, setLoading] = useState(true);

  // Generate dummy threat feeds and indicators
  const generateDummyFeeds = () => {
    return [
      { id: "1", name: "AlienVault OTX", type: "Threat Feed", status: "active", lastUpdate: "just now", indicators: 1247, color: "#00d4ff" },
      { id: "2", name: "AbuselPDB", type: "Threat Feed", status: "active", lastUpdate: "2 min ago", indicators: 892, color: "#ff6b35" },
      { id: "3", name: "VirusTotal", type: "Threat Feed", status: "active", lastUpdate: "5 min ago", indicators: 2156, color: "#44aa44" },
    ];
  };

  const generateDummyIndicators = () => {
    const dummyIndicators = [];
    const types = ["IP", "Domain", "URL", "Hash", "Email"];
    const categories = ["Malicious", "Suspicious", "Info"];
    const sources = ["AlienVault OTX", "AbuselPDB", "VirusTotal", "IBM X-Force", "CrowdStrike", "Recorded Future"];
    const tagsList = ["apt28", "ransomware", "phishing", "c2", "malware", "trojan", "botnet"];
    const values = {
      IP: ["185.142.53.12", "103.102.44.23", "45.33.22.11", "87.250.224.10", "203.0.113.42", "192.168.1.100"],
      Domain: ["malicious.com", "phishing-site.net", "c2-server.org", "bad-domain.com", "evil.net"],
      URL: ["http://malicious.com/payload", "https://phishing-site.net/login", "http://c2-server.org/beacon"],
      Hash: ["a1b2c3d4e5f6789012345678", "9abcdef0123456789abcdef", "fedcba9876543210fedcba98"],
      Email: ["attacker@malicious.com", "phish@scam.net", "malware@c2-server.org"]
    };
    
    for (let i = 1; i <= 150; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const valueList = values[type];
      const category = categories[Math.floor(Math.random() * categories.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      const confidence = Math.floor(Math.random() * 40) + 60;
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 90));
      const lastSeen = new Date();
      lastSeen.setHours(lastSeen.getHours() - Math.floor(Math.random() * 72));
      const numTags = Math.floor(Math.random() * 3) + 1;
      const tags = [];
      for (let t = 0; t < numTags; t++) {
        tags.push(tagsList[Math.floor(Math.random() * tagsList.length)]);
      }
      
      dummyIndicators.push({
        id: i,
        type: type,
        value: valueList[Math.floor(Math.random() * valueList.length)],
        category: category,
        confidence: confidence,
        source: source,
        firstSeen: date.toLocaleDateString(),
        lastSeen: lastSeen.toLocaleString(),
        tags: [...new Set(tags)]
      });
    }
    return dummyIndicators;
  };

  useEffect(() => {
    const loadIntel = async () => {
      setLoading(true);
      try {
        const { rows } = await api.readTable("threat_intel", 300);
        
        if (rows && rows.length > 0) {
          const grouped = rows.reduce((acc, row) => {
            const source = row.source || "Unknown";
            if (!acc[source]) {
              acc[source] = { 
                id: source, 
                name: source, 
                type: "Threat Feed", 
                status: "active", 
                lastUpdate: "synced", 
                indicators: 0, 
                color: "#00d4ff" 
              };
            }
            acc[source].indicators += 1;
            return acc;
          }, {});
          setThreatFeeds(Object.values(grouped));
          setIndicators(rows.map((row) => ({
            id: row.intel_id,
            type: row.indicator_type || "Unknown",
            value: row.indicator_value || "N/A",
            category: (row.reputation_score || 0) > 0.8 ? "Malicious" : (row.confidence || 0) >= 70 ? "Suspicious" : "Info",
            confidence: row.confidence || 0,
            source: row.source || "Unknown",
            firstSeen: row.first_seen ? new Date(row.first_seen).toLocaleDateString() : "N/A",
            lastSeen: row.last_checked ? new Date(row.last_checked).toLocaleString() : "N/A",
            tags: row.tags ? String(row.tags).split(",").map((tag) => tag.trim()) : [],
          })));
        } else {
          console.log("No data from database, using dummy data");
          setThreatFeeds(generateDummyFeeds());
          setIndicators(generateDummyIndicators());
        }
      } catch (error) {
        console.error("Failed loading threat intel, using dummy data", error);
        setThreatFeeds(generateDummyFeeds());
        setIndicators(generateDummyIndicators());
      } finally {
        setLoading(false);
      }
    };
    loadIntel();
  }, []);

  // Filter indicators
  const filteredIndicators = indicators.filter(ind => {
    const matchesSearch = searchTerm === "" || 
      ind.value.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ind.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFeed = selectedFeed === "all" || ind.source === selectedFeed;
    return matchesSearch && matchesFeed;
  });

  // Threat statistics
  const stats = {
    totalIndicators: indicators.length,
    malicious: indicators.filter(i => i.category === "Malicious" || i.category === "Malware" || i.category === "Phishing").length,
    suspicious: indicators.filter(i => i.category === "Suspicious").length,
    activeFeeds: threatFeeds.filter(f => f.status === "active").length
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return { bg: "rgba(255,68,68,0.12)", color: "#ff6666" };
    if (confidence >= 70) return { bg: "rgba(255,136,0,0.12)", color: "#ffaa44" };
    return { bg: "rgba(68,170,68,0.12)", color: "#66ff66" };
  };

  const getCategoryBadge = (category) => {
    switch(category) {
      case "Malicious":
        return { class: "malicious", icon: ShieldAlert };
      case "Suspicious":
        return { class: "suspicious", icon: AlertTriangle };
      default:
        return { class: "info", icon: ShieldCheck };
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case "IP":
        return MapPin;
      case "Domain":
        return Globe;
      case "URL":
        return FileText;
      case "Hash":
        return Target;
      default:
        return Eye;
    }
  };

  return (
    <div className="threat-container">
      {/* <Sidebar /> */}
      
      <div className="threat-main">
        {/* Header */}
        <div className="threat-header">
          <div>
            <h1 className="threat-title">THREAT INTELLIGENCE</h1>
            <p className="threat-subtitle">Global Threat Feeds & Indicator Correlation</p>
          </div>
          <button className="sync-btn" onClick={() => alert("Syncing threat feeds...")}>
            <RefreshCw size={12} /> Sync All
          </button>
        </div>

        {/* Stats - 4 cards */}
        <div className="threat-stats">
          <div className="stat-card-mini">
            <span className="stat-icon">
              <Database size={18} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-value">{stats.totalIndicators.toLocaleString()}</div>
              <div className="stat-label">Total Indicators</div>
            </div>
          </div>
          <div className="stat-card-mini">
            <span className="stat-icon" style={{ color: "#ff6666" }}>
              <ShieldAlert size={18} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-value" style={{ color: "#ff6666" }}>{stats.malicious}</div>
              <div className="stat-label">Malicious</div>
            </div>
          </div>
          <div className="stat-card-mini">
            <span className="stat-icon" style={{ color: "#ffaa44" }}>
              <AlertTriangle size={18} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-value" style={{ color: "#ffaa44" }}>{stats.suspicious}</div>
              <div className="stat-label">Suspicious</div>
            </div>
          </div>
          <div className="stat-card-mini">
            <span className="stat-icon">
              <Server size={18} strokeWidth={1.5} />
            </span>
            <div>
              <div className="stat-value">{stats.activeFeeds}</div>
              <div className="stat-label">Active Feeds</div>
            </div>
          </div>
        </div>

        {/* Threat Feeds - 3 cards that span full width */}
        <div className="section">
          <div className="section-header">
            <h2 style={{ color : "white" }}>THREAT FEEDS</h2>
            <p>Connected Threat Intelligence Sources</p>
          </div>
          <div className="feeds-grid three-cards">
            {threatFeeds.map(feed => (
              <div key={feed.id} className={`feed-card ${feed.status}`}>
                <div className="feed-header">
                  <div className="feed-icon" style={{ background: `${feed.color}15`, color: feed.color }}>
                    <Shield size={18} />
                  </div>
                  <div className="feed-info">
                    <h4>{feed.name}</h4>
                    <span className="feed-type">{feed.type}</span>
                  </div>
                  <span className={`feed-status ${feed.status}`}>
                    {feed.status === "active" ? "● Active" : "○ Inactive"}
                  </span>
                </div>
                <div className="feed-stats">
                  <div className="feed-stat">
                    <span className="stat-num">{feed.indicators.toLocaleString()}</span>
                    <span className="stat-name">Indicators</span>
                  </div>
                  <div className="feed-stat">
                    <span className="stat-num"><Clock size={10} /> {feed.lastUpdate}</span>
                    <span className="stat-name">Last Update</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Threat Indicators Table */}
        <div className="section">
          <div className="section-header">
            <h2 style={{ color : "white" }}>THREAT INDICATORS</h2>
            <p>Active Indicators From All Intelligence Sources</p>
          </div>

          {/* Filters */}
          <div className="indicator-filters">
            <div className="search-box">
              <span className="search-icon"><Search size={14} /></span>
              <input
                type="text"
                placeholder="Search by value or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select className="filter-select" value={selectedFeed} onChange={(e) => setSelectedFeed(e.target.value)}>
              <option value="all">All Feeds</option>
              {threatFeeds.map(feed => (
                <option key={feed.id} value={feed.name}>{feed.name}</option>
              ))}
            </select>
          </div>

          <div className="indicators-table-wrapper">
            {loading ? (
              <div className="loading-state">
                <RefreshCw size={32} className="loading-spinner" />
                <p>Loading threat indicators...</p>
              </div>
            ) : (
              <table className="indicators-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Indicator</th>
                    <th>Category</th>
                    <th>Confidence</th>
                    <th>Source</th>
                    <th>First Seen</th>
                    <th>Last Seen</th>
                    <th>Tags</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIndicators.map(ind => {
                    const confidenceStyle = getConfidenceColor(ind.confidence);
                    const categoryInfo = getCategoryBadge(ind.category);
                    const CategoryIcon = categoryInfo.icon;
                    const TypeIcon = getTypeIcon(ind.type);
                    
                    return (
                      <tr key={ind.id}>
                        <td className="indicator-type-cell">
                          <span className="indicator-type">
                            <TypeIcon size={8} /> {ind.type}
                          </span>
                        </td>
                        <td><code className="indicator-value">{ind.value}</code></td>
                        <td>
                          <span className={`category-badge ${categoryInfo.class}`}>
                            <CategoryIcon size={8} /> {ind.category}
                          </span>
                        </td>
                        <td>
                          <div className="confidence-bar">
                            <div className="confidence-fill" style={{ width: `${ind.confidence}%`, background: confidenceStyle.color }}></div>
                            <span className="confidence-text">{ind.confidence}%</span>
                          </div>
                        </td>
                        <td>{ind.source}</td>
                        <td className="date-cell">{ind.firstSeen}</td>
                        <td className="date-cell">{ind.lastSeen}</td>
                        <td>
                          <div className="tags">
                            {ind.tags.map(tag => (
                              <span key={tag} className="tag">
                                <Tag size={6} /> {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          
          {!loading && filteredIndicators.length === 0 && (
            <div className="no-results">
              <AlertCircle size={32} />
              <p>No indicators match your filters</p>
              <button className="reset-btn" onClick={() => { setSearchTerm(""); setSelectedFeed("all"); }}>
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="threat-footer">
          <p>AI-Powered Correlation | Real-time Updates | Multi-Source Intelligence</p>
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
          --neon-cyan: 187 94% 43%;
        }

        .threat-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .threat-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
        }

        /* Header */
        .threat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .threat-title {
          font-size: 22px;
          font-weight: 700;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }

        .threat-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }

        .sync-btn {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 16px;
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

        .sync-btn:hover {
          background: hsla(187, 94%, 43%, 0.08);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        /* Stats */
        .threat-stats {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .stat-card-mini {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 110px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }

        .stat-card-mini:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .stat-card-mini .stat-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 10px;
          color: hsl(187 94% 43%);
        }

        .stat-card-mini .stat-value {
          font-size: 20px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          letter-spacing: -0.3px;
        }

        .stat-card-mini .stat-label {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Sections */
        .section {
          margin-bottom: 28px;
        }

        .section-header {
          margin-bottom: 14px;
        }

        .section-header h2 {
          font-size: 12px;
          font-weight: 600;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-bottom: 4px;
          letter-spacing: 0.8px;
        }

        .section-header p {
          font-size: 11px;
          color: hsl(220 9% 46%);
        }

        /* Feeds Grid - 3 cards that span full width */
        .feeds-grid.three-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .feed-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 14px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .feed-card:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .feed-card.inactive {
          opacity: 0.5;
        }

        .feed-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .feed-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .feed-info {
          flex: 1;
        }

        .feed-info h4 {
          font-size: 14px;
          font-weight: 600;
          color: hsl(0 0% 98%);
        }

        .feed-type {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
        }

        .feed-status {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          flex-shrink: 0;
        }

        .feed-status.active {
          color: #66ff66;
        }

        .feed-status.inactive {
          color: hsl(220 9% 46%);
        }

        .feed-stats {
          display: flex;
          gap: 20px;
          padding-top: 12px;
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .feed-stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .feed-stat .stat-num {
          font-size: 14px;
          font-weight: 600;
          color: hsl(0 0% 98%);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .feed-stat .stat-name {
          font-size: 8px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        /* Filters */
        .indicator-filters {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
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

        .search-box:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .search-icon {
          opacity: 0.5;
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

        .filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 8px 20px;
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

        /* Table */
        .indicators-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
        }

        .indicators-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 900px;
        }

        .indicators-table th {
          text-align: left;
          padding: 12px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          background: rgba(0, 0, 0, 0.2);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .indicators-table td {
          padding: 10px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .indicators-table tr:hover {
          background: hsla(187, 94%, 43%, 0.02);
        }

        .indicator-type-cell {
          width: 70px;
        }

        .indicator-type {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .indicator-value {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
          background: hsla(187, 94%, 43%, 0.04);
          padding: 2px 8px;
          border-radius: 4px;
          color: hsl(0 0% 98%);
        }

        .category-badge {
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .category-badge.malicious {
          background: rgba(255, 68, 68, 0.12);
          color: #ff6666;
        }

        .category-badge.suspicious {
          background: rgba(255, 136, 0, 0.12);
          color: #ffaa44;
        }

        .category-badge.info {
          background: rgba(68, 170, 68, 0.12);
          color: #66ff66;
        }

        .confidence-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 90px;
        }

        .confidence-fill {
          height: 4px;
          border-radius: 4px;
          flex: 1;
          transition: width 0.3s ease;
        }

        .confidence-text {
          font-size: 10px;
          min-width: 35px;
          color: hsl(220 9% 70%);
          font-family: 'SF Mono', monospace;
        }

        .date-cell {
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
        }

        .tags {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }

        .tag {
          background: hsla(0, 0%, 100%, 0.04);
          padding: 2px 7px;
          border-radius: 4px;
          font-size: 7px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          display: inline-flex;
          align-items: center;
          gap: 3px;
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

        /* No Results */
        .no-results {
          text-align: center;
          padding: 50px 20px;
          color: hsl(220 9% 60%);
        }

        .no-results svg {
          margin-bottom: 12px;
          opacity: 0.5;
        }

        .reset-btn {
          margin-top: 12px;
          background: hsla(187, 94%, 43%, 0.1);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 6px 16px;
          border-radius: 20px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .reset-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          border-color: hsla(187, 94%, 43%, 0.4);
        }

        /* Footer */
        .threat-footer {
          text-align: center;
          padding: 20px 0 8px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        code {
          font-family: 'SF Mono', monospace;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .threat-main {
            padding: 16px;
          }
          
          .feeds-grid.three-cards {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }

        @media (max-width: 768px) {
          .threat-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .indicator-filters {
            flex-direction: column;
            align-items: stretch;
          }
          
          .search-box {
            min-width: 100%;
          }
        }
      `}</style>
    </div>
  );
}