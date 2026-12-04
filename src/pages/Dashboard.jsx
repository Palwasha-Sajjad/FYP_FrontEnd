import { useState, useEffect, useRef } from "react";
import {
  TrendingUp,
  AlertTriangle,
  Shield,
  ShieldAlert,
  Clock,
  Activity,
  BarChart3,
  Globe,
  Target,
  Zap,
  Eye,
  MapPin,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

export default function Dashboard() {
  const threatLabels = [
    "00:00",
    "04:00",
    "08:00",
    "12:00",
    "16:00",
    "20:00",
    "Now",
  ];
  const [selectedTimeRange, setSelectedTimeRange] = useState("24h");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [lastThreatSync, setLastThreatSync] = useState(new Date());
  const [threatActivity, setThreatActivity] = useState([
    42, 38, 29, 24, 31, 58, 112, 145, 98, 87, 104, 92,
  ]);
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    label: "",
    value: 0,
  });

  // ── FIXED: donutTooltip now stores item + index directly ──
  const [donutTooltip, setDonutTooltip] = useState(null);

  const [severityTooltip, setSeverityTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    severity: "",
    count: 0,
    percentage: 0,
  });

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const intervalsRef = useRef([]);

  const [stats, setStats] = useState({
    totalLogs: 0,
    alerts: 0,
    highRisk: 0,
    blockedIPs: 0,
    avgResponseTime: 0,
    activeIncidents: 0,
  });
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [topAttackers, setTopAttackers] = useState([]);

  // Remediation trend data
  const remediationDates = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "June",
  ];
  const casesOpened = [12, 25, 38, 24, 30, 18];
  const casesClosed = [8, 20, 32, 36, 25, 24];

  // Format remediation data for Recharts
  const remediationChartData = remediationDates.map((date, index) => ({
    date,
    opened: casesOpened[index],
    closed: casesClosed[index],
  }));

  // Live Statistics - Traffic Type data (Malicious vs Benign) - CONVERTED FOR RECHARTS
  const trafficDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const maliciousTraffic = [380, 150, 350, 460, 100, 240, 160];
  const benignTraffic = [280, 80, 260, 270, 180, 420, 120];
  
  // Format data for Recharts
  const trafficChartData = trafficDays.map((day, index) => ({
    day,
    malicious: maliciousTraffic[index],
    benign: benignTraffic[index],
  }));

  // Incident Count by Severity - Last 30 days data
  const severityDays = ["Week 1", "Week 2", "Week 3", "Week 4"];
  const severityData = {
    low: [28, 32, 30, 35],
    medium: [62, 58, 70, 65],
    high: [38, 42, 40, 45],
  };

  // Calculate totals for donut chart
  const severityTotals = {
    low: severityData.low.reduce((a, b) => a + b, 0),
    medium: severityData.medium.reduce((a, b) => a + b, 0),
    high: severityData.high.reduce((a, b) => a + b, 0),
  };

  const totalIncidents = Object.values(severityTotals).reduce(
    (a, b) => a + b,
    0,
  );

  const severityDonutData = [
    {
      type: "Low",
      count: severityTotals.low,
      percentage: Math.round((severityTotals.low / totalIncidents) * 100),
      color: "#44aa44",
    },
    {
      type: "Medium",
      count: severityTotals.medium,
      percentage: Math.round((severityTotals.medium / totalIncidents) * 100),
      color: "#ffcc00",
    },
    {
      type: "High",
      count: severityTotals.high,
      percentage: Math.round((severityTotals.high / totalIncidents) * 100),
      color: "#ff8800",
    },
  ];

  // Threat distribution data (Brute Force, Port Scan, Malware, DDoS, Other)
  const threatTypes = [
    { type: "Brute Force", count: 342, percentage: 32 },
    { type: "Port Scan", count: 267, percentage: 25 },
    { type: "Malware", count: 189, percentage: 18 },
    { type: "DDoS", count: 98, percentage: 9 },
    { type: "Other", count: 168, percentage: 16 },
  ];

  const maxThreatPoint = Math.max(...threatActivity, 1);
  const donutColors = ["#1aff9c", "#ff6b35", "#ff4444", "#44aa44", "#c084fc"];

  // Custom tooltip for traffic chart
  const CustomTrafficTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-day">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name === 'malicious' ? '⚠️' : '✅'} {entry.name.charAt(0).toUpperCase() + entry.name.slice(1)}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for remediation chart
  const CustomRemediationTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      // Get unique entries by dataKey, keeping only Line components
      const seen = new Set();
      const filteredPayload = payload.filter(entry => {
        const key = entry.dataKey;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      
      return (
        <div style={{
          background: "rgba(17, 24, 39, 0.95)",
          border: "1px solid #00D1FF",
          borderRadius: "8px",
          padding: "10px 14px",
          fontSize: "11px",
          fontFamily: "'SF Mono', monospace",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          color: "#fff"
        }}>
          <div style={{ color: "#00D1FF", fontWeight: 600, marginBottom: "5px" }}>{label}</div>
          {filteredPayload.map((entry, index) => (
            <div key={index} style={{ color: entry.color, marginTop: "3px" }}>
              {entry.dataKey === 'opened' ? '📋 Opened' : '✅ Closed'}: {entry.value}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Custom Y-axis tick formatter
  const formatYAxis = (value) => {
    return `${value}`;
  };

  // Initialize dashboard with static dummy data - NO DATABASE CONNECTION
  useEffect(() => {
    // Static dummy data that will always be displayed
    const dummySummary = {
      total_logs: 12458,
      total_alerts: 342,
      high_risk_alerts: 89,
      blocked_assets: 156,
      avg_risk_score: 42,
      active_incidents: 12,
    };
    
    const dummyRecentAlerts = [
      { alert_id: 1, severity: "High", title: "Multiple Failed Login Attempts", source_ip: "192.168.1.100", detected_at: new Date().toISOString(), status: "Investigating", risk_score: 85 },
      { alert_id: 2, severity: "Critical", title: "SQL Injection Attempt", source_ip: "45.33.22.11", detected_at: new Date(Date.now() - 3600000).toISOString(), status: "Active", risk_score: 95 },
      { alert_id: 3, severity: "Medium", title: "Unusual Outbound Traffic", source_ip: "10.0.0.45", detected_at: new Date(Date.now() - 7200000).toISOString(), status: "Monitoring", risk_score: 65 },
      { alert_id: 4, severity: "Low", title: "Port Scan Detected", source_ip: "88.77.66.55", detected_at: new Date(Date.now() - 10800000).toISOString(), status: "Resolved", risk_score: 30 },
      { alert_id: 5, severity: "High", title: "Malware Signature Match", source_ip: "203.0.113.42", detected_at: new Date(Date.now() - 14400000).toISOString(), status: "Active", risk_score: 88 },
    ];
    
    const dummyTopIPs = [
      { ip: "185.142.53.12", country: "Russia", city: "Moscow", latitude: 55.7558, longitude: 37.6173, attempts: 1247, blocked: false },
      { ip: "103.102.44.23", country: "China", city: "Beijing", latitude: 39.9042, longitude: 116.4074, attempts: 892, blocked: true },
      { ip: "45.33.22.11", country: "United States", city: "New York", latitude: 40.7128, longitude: -74.006, attempts: 567, blocked: false },
      { ip: "87.250.224.10", country: "Germany", city: "Berlin", latitude: 52.52, longitude: 13.405, attempts: 434, blocked: false },
      { ip: "185.130.5.253", country: "France", city: "Paris", latitude: 48.8566, longitude: 2.3522, attempts: 321, blocked: true },
    ];

    // Set all states with static dummy data
    setStats({
      totalLogs: dummySummary.total_logs,
      alerts: dummySummary.total_alerts,
      highRisk: dummySummary.high_risk_alerts,
      blockedIPs: dummySummary.blocked_assets,
      avgResponseTime: dummySummary.avg_risk_score,
      activeIncidents: dummySummary.active_incidents,
    });
    
    setRecentAlerts(dummyRecentAlerts);
    
    setTopAttackers(dummyTopIPs.map((ipRow) => ({
      ip: ipRow.ip, 
      country: ipRow.country, 
      city: ipRow.city,
      lat: Number(ipRow.latitude || 0), 
      lng: Number(ipRow.longitude || 0),
      attempts: Number(ipRow.attempts || 0), 
      blocked: ipRow.blocked || false,
      severity: Number(ipRow.attempts || 0) > 800 ? "critical" : Number(ipRow.attempts || 0) > 500 ? "high" : "medium",
    })));
    
    // Keep the static threat activity
    setThreatActivity([42, 38, 29, 24, 31, 58, 112, 145, 98, 87, 104, 92]);
    
  }, []); // Empty dependency array - runs only once on mount

  // Load Google Maps
  useEffect(() => {
    const GOOGLE_MAPS_API_KEY = "AIzaSyDaxRZRfcbRt_SEGHzaOSIP81_paOJDKTI";
    if (!window.google) {
      window.initMap = () => setMapLoaded(true);
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&callback=initMap`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    } else {
      setMapLoaded(true);
    }
    return () => {
      intervalsRef.current.forEach((interval) => clearInterval(interval));
      intervalsRef.current = [];
      if (markersRef.current) {
        markersRef.current.forEach((marker) => { if (marker && marker.setMap) marker.setMap(null); });
        markersRef.current = [];
      }
    };
  }, []);

  useEffect(() => {
    if (mapLoaded && mapRef.current && !mapInstanceRef.current) initializeMap();
  }, [mapLoaded]);

  useEffect(() => {
    const autoRefreshInterval = setInterval(() => refreshThreatActivity(), 18000);
    return () => clearInterval(autoRefreshInterval);
  }, []);

  const refreshThreatActivity = () => {
    setThreatActivity((prev) => {
      const next = [...prev];
      const drift = Math.floor(Math.random() * 9) - 4;
      next[next.length - 1] = Math.max(18, next[next.length - 1] + drift);
      return next;
    });
    setLastThreatSync(new Date());
  };

  const initializeMap = () => {
    if (!window.google || !mapRef.current) return;
    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: 20, lng: 0 },
      zoom: 2,
      styles: [
        { elementType: "geometry", stylers: [{ color: "#0a0a0f" }] },
        { elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
        { elementType: "labels.text.stroke", stylers: [{ color: "#0a0a0f" }] },
        { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#1f2937" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#111827" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#030712" }] },
      ],
      disableDefaultUI: true,
      zoomControl: true,
      zoomControlOptions: { position: window.google.maps.ControlPosition.RIGHT_BOTTOM },
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });
    mapInstanceRef.current = map;

    topAttackers.forEach((attacker) => {
      const marker = new window.google.maps.Marker({
        position: { lat: attacker.lat, lng: attacker.lng },
        map,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          fillColor: attacker.severity === "critical" ? "#ff4444" : attacker.severity === "high" ? "#ff8800" : "#ffcc00",
          fillOpacity: 0.9, scale: 8, strokeColor: "#ffffff", strokeWeight: 1,
        },
        title: `${attacker.city} - ${attacker.attempts.toLocaleString()} attacks`,
      });
      const infoWindow = new window.google.maps.InfoWindow({
        content: `<div style="background:#111827;color:#e5e7eb;padding:8px 12px;border-radius:8px;border-left:3px solid ${attacker.severity === "critical" ? "#ff4444" : "#ff8800"};font-family:monospace;font-size:11px;"><strong>${attacker.city}, ${attacker.country}</strong><br/>IP: ${attacker.ip}<br/>Attacks: ${attacker.attempts.toLocaleString()}<br/>Status: ${attacker.blocked ? "Blocked ✓" : "Active"}</div>`,
      });
      marker.addListener("click", () => infoWindow.open(map, marker));

      let scale = 14;
      let growing = true;
      const pulseInterval = setInterval(() => {
        if (growing) { scale += 2; if (scale >= 22) growing = false; }
        else { scale -= 2; if (scale <= 14) growing = true; }
        const pulseMarker = new window.google.maps.Marker({
          position: { lat: attacker.lat, lng: attacker.lng }, map,
          icon: { path: window.google.maps.SymbolPath.CIRCLE, fillColor: attacker.severity === "critical" ? "#ff4444" : "#ff8800", fillOpacity: 0.25, scale, strokeColor: "transparent", strokeWeight: 0 },
          zIndex: -1,
        });
        setTimeout(() => pulseMarker.setMap(null), 100);
      }, 800);
      intervalsRef.current.push(pulseInterval);
      markersRef.current.push(marker);
    });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Critical": return "#ff4444";
      case "High": return "#ff8800";
      case "Medium": return "#ffcc00";
      case "Low": return "#44aa44";
      default: return "#888";
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      Active: { bg: "rgba(255,68,68,0.15)", color: "#ff6666" },
      Investigating: { bg: "rgba(255,136,0,0.15)", color: "#ffaa44" },
      Monitoring: { bg: "rgba(255,204,0,0.15)", color: "#ffdd44" },
      Contained: { bg: "rgba(68,170,68,0.15)", color: "#66ff66" },
      Resolved: { bg: "rgba(136,136,136,0.15)", color: "#aaa" },
    };
    return styles[status] || styles.Monitoring;
  };

  const timeLabels = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
  
  const peakValue = Math.max(...threatActivity);
  const peakIndex = threatActivity.indexOf(peakValue);
  const peakLabel = timeLabels[Math.min(peakIndex, timeLabels.length - 1)];
  const lowValue = Math.min(...threatActivity);
  const lowIndex = threatActivity.indexOf(lowValue);
  const lowLabel = timeLabels[Math.min(lowIndex, timeLabels.length - 1)];

  const getTimeLabelForIndex = (index) => {
    const totalPoints = threatActivity.length;
    const step = (threatLabels.length - 1) / (totalPoints - 1);
    const labelIndex = Math.round(index * step);
    return threatLabels[Math.min(labelIndex, threatLabels.length - 1)];
  };

  const handleMouseMove = (e, index, value) => {
    const svgRect = e.target.closest("svg").getBoundingClientRect();
    setTooltip({ visible: true, x: e.clientX - svgRect.left + 10, y: e.clientY - svgRect.top - 30, label: getTimeLabelForIndex(index), value });
  };
  const handleMouseLeave = () => setTooltip({ visible: false, x: 0, y: 0, label: "", value: 0 });

  const handleSeverityLeave = () => setSeverityTooltip({ visible: false, x: 0, y: 0, severity: "", count: 0, percentage: 0 });

  return (
    <div className="dashboard-container">
      <div className="dashboard-main">

        {/* Header */}
        <div className="dashboard-header" style={{ justifyContent: "space-between" }}>
          <div>
            <h1 style={{ 
              fontSize: "20px", 
              fontWeight: "700", 
              color: "#f8fafc",
              letterSpacing: "-0.3px",
              margin: 0,
              fontFamily: "'Inter', sans-serif"
            }}>
              DASHBOARD
            </h1>
            <p className="dashboard-subtitle">Real-time System Monitoring & Threat Analysis</p>
          </div>
          <div className="header-actions">
            <div className="time-range-selector">
              {["24h", "7d", "30d"].map((range) => (
                <button key={range} className={`time-btn ${selectedTimeRange === range ? "active" : ""}`} onClick={() => setSelectedTimeRange(range)}>
                  {range}
                </button>
              ))}
            </div>
            <button className="refresh-btn" onClick={() => window.location.reload()}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {/* ROW 1: Stats Grid */}
        <div className="stats-grid">
          {[
            { icon: <BarChart3 size={20} strokeWidth={1.5} />, value: stats.totalLogs.toLocaleString(), label: "Logs Processed", trend: "up", delta: "↑12%" },
            { icon: <AlertTriangle size={20} strokeWidth={1.5} />, value: stats.alerts, label: "Active Alerts", trend: "up", delta: "↑8%" },
            { icon: <ShieldAlert size={20} strokeWidth={1.5} />, value: stats.highRisk, label: "High Risk", trend: "down", delta: "↓3%" },
            { icon: <Shield size={20} strokeWidth={1.5} />, value: stats.blockedIPs, label: "IPs Blocked", trend: "up", delta: "↑5%" },
            { icon: <Clock size={20} strokeWidth={1.5} />, value: `${stats.avgResponseTime}s`, label: "Response Time", trend: "down", delta: "↓0.3s" },
            { icon: <Activity size={20} strokeWidth={1.5} />, value: stats.activeIncidents, label: "Incidents", trend: "up", delta: "↑2" },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-info">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
              <div className={`stat-trend ${s.trend}`}>{s.delta}</div>
            </div>
          ))}
        </div>

        {/* ROW 2: Threat Activity + Alert Funnel */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "20px" }}>

          {/* Threat Activity Chart - RECHARTS VERSION */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>THREAT ACTIVITY</h3>
              <span className="chart-badge pulse">LIVE</span>
            </div>
            <div style={{ height: "200px", width: "100%", marginLeft: "-12px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={threatActivity.map((value, index) => {
                    const timeLabels = ["00:00", "02:00", "04:00", "06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
                    return {
                      time: timeLabels[index],
                      value: value,
                    };
                  })}
                  margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00D1FF" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#00D1FF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#6b7280"
                    tick={{ fontSize: 11, fontFamily: 'SF Mono, monospace' }}
                    axisLine={{ stroke: '#1f2937' }}
                    tickLine={false}
                    padding={{ left: 0, right: 0 }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    tick={{ fontSize: 11, fontFamily: 'SF Mono, monospace' }}
                    domain={[0, 120]}
                    ticks={[0, 20, 40, 60, 80, 100, 120]}
                    axisLine={{ stroke: '#1f2937' }}
                    tickLine={false}
                    width={35}
                    padding={{ top: 0, bottom: 0 }}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div style={{
                            background: "rgba(17, 24, 39, 0.95)",
                            border: "1px solid #00D1FF",
                            borderRadius: "8px",
                            padding: "10px 14px",
                            fontSize: "11px",
                            fontFamily: "'SF Mono', monospace",
                            boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
                            color: "#fff"
                          }}>
                            <div style={{ color: "#00D1FF", fontWeight: 600, marginBottom: "5px" }}>{label}</div>
                            <div style={{ color: "#fff" }}>{payload[0].value} events</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#374151', strokeDasharray: '3 3' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="value" 
                    fill="url(#threatGradient)"
                    stroke="none"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#00D1FF" 
                    strokeWidth={2}
                    dot={(props) => {
                      const { cx, cy, payload } = props;
                      const color = payload.value > 100 ? "#FF3B3B" : "#00D1FF";
                      return <circle cx={cx} cy={cy} r={4} fill={color} stroke="none" />;
                    }}
                    activeDot={{ r: 6, fill: "#00D1FF", strokeWidth: 2, stroke: "#fff" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="threat-stats">
              <div className="threat-stat">
                <span className="stat-label">Peak:</span>
                <span className="stat-value-sm">{peakValue} events at {peakLabel}</span>
              </div>
              <div className="threat-stat">
                <span className="stat-label">Low:</span>
                <span className="stat-value-sm">{lowValue} events at {lowLabel}</span>
              </div>
            </div>
          </div>

          {/* Alert Overview Funnel */}
          <div className="funnel-card">
            <div className="chart-header">
              <h3>ALERT OVERVIEW</h3>
              <span className="chart-badge">FUNNEL</span>
            </div>
            <div style={{ width: "100%", margin: "8px auto 0 auto", display: "flex", justifyContent: "center" }}>
              <svg width="100%" viewBox="0 0 680 460" role="img" style={{ maxHeight: "380px" }}>
                <defs>
                  <linearGradient id="funnel-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d4a3a" /><stop offset="100%" stopColor="#061a14" />
                  </linearGradient>
                  <filter id="glow1">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
                <polygon points="120,52 560,52 470,178 210,178" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" />
                <ellipse cx="340" cy="52" rx="220" ry="18" fill="none" stroke="#00D1FF" strokeWidth="2.5" filter="url(#glow1)" opacity="0.7" />
                <ellipse cx="340" cy="52" rx="220" ry="18" fill="none" stroke="#00D1FF" strokeWidth="0.8" opacity="0.5" />
                <ellipse cx="340" cy="178" rx="130" ry="13" fill="none" stroke="#15e085" strokeWidth="2" filter="url(#glow1)" opacity="0.55" />
                <ellipse cx="340" cy="178" rx="130" ry="13" fill="none" stroke="#15e085" strokeWidth="0.7" opacity="0.45" />
                <text x="340" y="100" textAnchor="middle" fontFamily="monospace" fontSize="28" fontWeight="700" fill="#e8f8f2">45,000</text>
                <text x="340" y="125" textAnchor="middle" fontFamily="monospace" fontSize="20" fill="#8ab8a8">Alerts Processed</text>
                <polygon points="210,195 470,195 412,295 268,295" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" />
                <ellipse cx="340" cy="295" rx="72" ry="10" fill="none" stroke="#10b865" strokeWidth="2" filter="url(#glow1)" opacity="0.45" />
                <ellipse cx="340" cy="295" rx="72" ry="10" fill="none" stroke="#10b865" strokeWidth="0.7" opacity="0.4" />
                <text x="340" y="235" textAnchor="middle" fontFamily="monospace" fontSize="30" fontWeight="700" fill="#e8f8f2">650</text>
                <text x="340" y="260" textAnchor="middle" fontFamily="monospace" fontSize="20" fill="#8ab8a8">Alerts Prioritised</text>
                <polygon points="268,310 412,310 384,385 296,385" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" />
                <ellipse cx="340" cy="385" rx="44" ry="9" fill="none" stroke="#0d9050" strokeWidth="2" filter="url(#glow1)" opacity="0.4" />
                <ellipse cx="340" cy="385" rx="44" ry="9" fill="none" stroke="#0d9050" strokeWidth="0.6" opacity="0.4" />
                <text x="340" y="340" textAnchor="middle" fontFamily="monospace" fontSize="27" fontWeight="700" fill="#e8f8f2">150</text>
                <text x="340" y="362" textAnchor="middle" fontFamily="monospace" fontSize="18" fill="#8ab8a8">Cases Created</text>
                <polygon points="296,390 384,390 360,435 320,435" fill="url(#funnel-fill)" opacity="0.9" className="funnel-stage" />
                <ellipse cx="340" cy="435" rx="20" ry="6" fill="none" stroke="#0d9050" strokeWidth="1.5" filter="url(#glow1)" opacity="0.35" />
                <text x="340" y="410" textAnchor="middle" fontFamily="monospace" fontSize="20" fontWeight="700" fill="#e8f8f2">50</text>
                <text x="340" y="428" textAnchor="middle" fontFamily="monospace" fontSize="18" fill="#8ab8a8">Cases Resolved</text>
              </svg>
            </div>
          </div>
        </div>

        {/* ROW 3: Threat Distribution + Incident Severity + Remediation Trend */}
        <div className="three-col-grid">

          {/* Threat Distribution Donut */}
          <div className="chart-card donut-card">
            <div className="chart-header">
              <h3>THREAT DISTRIBUTION</h3>
              <span className="chart-badge">BY TYPE</span>
            </div>
            <div className="thin-donut-layout">
              <div className="thin-donut-container donut-container" style={{ position: "relative" }}>
                {(() => {
                  const total = threatTypes.reduce((sum, t) => sum + t.count, 0);
                  const size = 180;
                  const strokeWidth = 7;
                  const radius = (size - strokeWidth * 2) / 2;
                  const circumference = 2 * Math.PI * radius;
                  let cumulativeOffset = 0;
                  return (
                    <div style={{ position: "relative", width: size, height: size }}>
                      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
                        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e1e2e" strokeWidth={strokeWidth} />
                        {threatTypes.map((item, idx) => {
                          const dash = (item.count / total) * circumference;
                          const offset = cumulativeOffset;
                          cumulativeOffset += dash;
                          const isHovered = donutTooltip?.index === idx;
                          return (
                            <circle
                              key={idx}
                              cx={size / 2} cy={size / 2} r={radius}
                              fill="none"
                              stroke={donutColors[idx % donutColors.length]}
                              strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                              strokeDasharray={`${dash - 2} ${circumference}`}
                              strokeDashoffset={-offset}
                              strokeLinecap="butt"
                              style={{
                                cursor: "pointer",
                                transition: "stroke-width 0.2s ease, opacity 0.2s ease",
                                opacity: donutTooltip && !isHovered ? 0.4 : 1,
                              }}
                              onMouseEnter={(e) => {
                                const containerRect = e.target.closest("svg").parentElement.getBoundingClientRect();
                                const x = e.clientX - containerRect.left;
                                const y = e.clientY - containerRect.top - 10;
                                setDonutTooltip({ index: idx, item, x, y });
                              }}
                              onMouseLeave={() => setDonutTooltip(null)}
                            />
                          );
                        })}
                      </svg>
                      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", color: "#ffffff", fontSize: "2rem", fontWeight: "700", letterSpacing: "-1px", lineHeight: 1, pointerEvents: "none" }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: "1rem", color: "#6b7280", fontFamily: "'SF Mono', monospace", textTransform: "uppercase", marginBottom: "3px" }}>Total</div>
                          {total.toLocaleString()}
                        </div>
                      </div>
                      {donutTooltip && (
                        <div style={{
                          position: "absolute",
                          top: donutTooltip.y,
                          left: donutTooltip.x,
                          transform: "translate(-50%, -110%)",
                          background: "#1e1e2e",
                          border: `1px solid ${donutColors[donutTooltip.index % donutColors.length]}`,
                          borderRadius: "6px",
                          padding: "6px 10px",
                          color: "#fff",
                          fontSize: "0.75rem",
                          pointerEvents: "none",
                          whiteSpace: "nowrap",
                          zIndex: 10,
                        }}>
                          <div style={{ fontWeight: 600 }}>{donutTooltip.item.type}</div>
                          <div>{donutTooltip.item.count.toLocaleString()} ({donutTooltip.item.percentage}%)</div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              <div className="donut-legend-right">
                {threatTypes.map((item, idx) => (
                  <div key={idx} className="legend-item-right">
                    <span style={{ display: "inline-block", width: "18px", height: "3px", borderRadius: "2px", background: donutColors[idx % donutColors.length], flexShrink: 0 }} />
                    <div className="legend-text">
                      <span className="legend-type">{item.type}</span>
                      <div className="legend-stats">
                        <span className="legend-count">{item.count.toLocaleString()}</span>
                        <span className="legend-pct">({item.percentage}%)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="severity-summary" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid hsla(187,94%,43%,0.08)" }}>
              <div className="summary-item">
                <span className="summary-label">Top Category:</span>
                <span className="summary-value" style={{ color: "#ff6b35" }}>
                  {threatTypes.sort((a, b) => b.count - a.count)[0].type}
                </span>
              </div>
            </div>
          </div>

          {/* Incident Count by Severity - Donut Chart */}
          <div className="severity-card">
            <div className="chart-header">
              <h3>INCIDENT COUNT BY SEVERITY</h3>
            </div>
            <div className="severity-donut-layout" style={{ paddingTop: "20px" }}>
              <div className="severity-donut-container donut-container">
                {(() => {
                  const total = severityDonutData.reduce((sum, t) => sum + t.count, 0);
                  const size = 180;
                  const strokeWidth = 7;
                  const radius = (size - strokeWidth * 2) / 2;
                  const circumference = 2 * Math.PI * radius;
                  let cumulativeOffset = 0;
                  return (
                    <div style={{ position: "relative", width: size, height: size }}>
                      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
                        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e1e2e" strokeWidth={strokeWidth} />
                        {severityDonutData.map((item, idx) => {
                          const dash = (item.count / total) * circumference;
                          const offset = cumulativeOffset;
                          cumulativeOffset += dash;
                          const isHovered = severityTooltip?.visible && severityTooltip?.severity === item.type;
                          return (
                            <circle key={idx} cx={size / 2} cy={size / 2} r={radius} fill="none"
                              stroke={item.color}
                              strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                              strokeDasharray={`${dash - 2} ${circumference}`}
                              strokeDashoffset={-offset} strokeLinecap="butt"
                              style={{ cursor: "pointer", transition: "stroke-width 0.2s ease, opacity 0.2s ease", opacity: severityTooltip?.visible && !isHovered ? 0.4 : 1 }}
                              onMouseEnter={(e) => {
                                const containerRect = e.target.closest(".severity-card").getBoundingClientRect();
                                const x = e.clientX - containerRect.left + 15;
                                const y = e.clientY - containerRect.top - 40;
                                setSeverityTooltip({ visible: true, x, y, severity: item.type, count: item.count, percentage: item.percentage });
                              }}
                              onMouseLeave={handleSeverityLeave} />
                          );
                        })}
                      </svg>
                      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", color: "#ffffff", fontSize: "2rem", fontWeight: "700", letterSpacing: "-1px", lineHeight: 1, pointerEvents: "none" }}>
                        <div style={{ textAlign: "center" }}>
                          <div style={{ fontSize: "1rem", color: "#6b7280", fontFamily: "'SF Mono', monospace", textTransform: "uppercase", marginBottom: "3px" }}>Total</div>
                          {totalIncidents.toLocaleString()}
                        </div>
                      </div>
                      {severityTooltip?.visible && (
                        <div style={{ position: "absolute", top: severityTooltip.y, left: severityTooltip.x, transform: "translate(-50%, -110%)", background: "#1e1e2e", border: `1px solid ${severityDonutData.find((d) => d.type === severityTooltip.severity)?.color}`, borderRadius: "6px", padding: "6px 10px", color: "#fff", fontSize: "0.75rem", pointerEvents: "none", whiteSpace: "nowrap", zIndex: 10 }}>
                          <div style={{ fontWeight: 600 }}>{severityTooltip.severity}</div>
                          <div>{severityTooltip.count?.toLocaleString()} ({severityTooltip.percentage}%)</div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              <div className="severity-donut-legend-right">
                {severityDonutData.map((item, idx) => (
                  <div key={idx} className="legend-item-right">
                    <span style={{ display: "inline-block", width: "18px", height: "3px", borderRadius: "2px", background: item.color, flexShrink: 0 }} />
                    <div className="legend-text">
                      <span className="legend-type">{item.type}</span>
                      <div className="legend-stats">
                        <span className="legend-count">{item.count.toLocaleString()}</span>
                        <span className="legend-pct">({item.percentage}%)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Remediation Trend Chart - RECHARTS VERSION */}
          <div className="remediation-card">
            <div className="chart-header">
              <h3>REMEDIATION TREND</h3>
              <div className="remediation-legend">
                <span><span className="legend-line opened"></span> Case Opened</span>
                <span><span className="legend-line closed"></span> Case Closed</span>
              </div>
            </div>
            <div className="remediation-chart-container" style={{ height: "170px", width: "100%", marginLeft: "-12px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={remediationChartData}
                  margin={{ top: 5, right: 5, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="openedGradientRecharts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00D1FF" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#00D1FF" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="closedGradientRecharts" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFC107" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#FFC107" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6b7280"
                    tick={{ fontSize: 11, fontFamily: 'SF Mono, monospace' }}
                    axisLine={{ stroke: '#1f2937' }}
                    tickLine={false}
                    padding={{ left: 0, right: 0 }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    tick={{ fontSize: 11, fontFamily: 'SF Mono, monospace' }}
                    domain={[0, 40]}
                    ticks={[0, 10, 20, 30, 40]}
                    axisLine={{ stroke: '#1f2937' }}
                    tickLine={false}
                    width={30}
                    padding={{ top: 0, bottom: 0 }}
                  />
                  <Tooltip 
                    content={<CustomRemediationTooltip />}
                    cursor={{ stroke: '#374151', strokeDasharray: '3 3' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="opened" 
                    fill="url(#openedGradientRecharts)"
                    stroke="none"
                    name="Case Opened"
                    hide={false}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="closed" 
                    fill="url(#closedGradientRecharts)"
                    stroke="none"
                    name="Case Closed"
                    hide={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="opened" 
                    stroke="#00D1FF" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#00D1FF", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#00D1FF", strokeWidth: 2, stroke: "#fff" }}
                    name="Case Opened"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="closed" 
                    stroke="#FFC107" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#FFC107", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#FFC107", strokeWidth: 2, stroke: "#fff" }}
                    name="Case Closed"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            
            <div className="remediation-summary">
              <div className="summary-item">
                <span className="summary-label">Total Opened:</span>
                <span className="summary-value">{casesOpened.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Total Closed:</span>
                <span className="summary-value">{casesClosed.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Closure Rate:</span>
                <span className="summary-value">
                  {Math.round((casesClosed.reduce((a, b) => a + b, 0) / casesOpened.reduce((a, b) => a + b, 0)) * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 5: Live Traffic + AI Intelligence */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "20px" }}>

          {/* Live Statistics - Traffic Type Chart USING RECHARTS - FIXED Y-AXIS */}
          <div className="traffic-card">
            <div className="chart-header">
              <h3>LIVE STATISTICS</h3>
              <div className="traffic-legend">
                <span><span className="legend-bar malicious"></span> Malicious Traffic</span>
                <span><span className="legend-bar benign"></span> Benign Traffic</span>
              </div>
            </div>
            <div className="traffic-chart-container" style={{ height: "300px", width: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trafficChartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#6b7280"
                    tick={{ fontSize: 12, fontFamily: 'SF Mono, monospace' }}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    tick={{ fontSize: 12, fontFamily: 'SF Mono, monospace' }}
                    domain={[0, 900]}
                    ticks={[0, 100, 300, 500, 700, 900]}
                    tickFormatter={formatYAxis}
                  />
                  <Tooltip content={<CustomTrafficTooltip />} />

                  <Bar 
                    dataKey="malicious" 
                    fill="#B91C1C" 
                    name="Malicious"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar 
                    dataKey="benign" 
                    fill="#15803D" 
                    name="Benign"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="traffic-summary">
              <div className="summary-item">
                <span className="summary-label">Total Malicious:</span>
                <span className="summary-value malicious">{maliciousTraffic.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Total Benign:</span>
                <span className="summary-value benign">{benignTraffic.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Malicious %:</span>
                <span className="summary-value">
                  {Math.round((maliciousTraffic.reduce((a, b) => a + b, 0) / (maliciousTraffic.reduce((a, b) => a + b, 0) + benignTraffic.reduce((a, b) => a + b, 0))) * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* AI Intelligence */}
          <div className="ai-summary-card">
            <div className="card-header">
              <h3>AI INTELLIGENCE</h3>
              <span className="badge green">DEEP LEARNING</span>
            </div>
            <div className="ai-insights">
              <div className="insight-item">
                <div className="insight-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <div><strong>Anomaly Detected</strong><p>Unusual pattern from 185.142.53.12</p></div>
              </div>
              <div className="insight-item">
                <div className="insight-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M2 12h4M22 12h-4M12 2v4M12 22v-4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83" />
                  </svg>
                </div>
                <div><strong>Threat Correlation</strong><p>IP flagged as known C2 server</p></div>
              </div>
              <div className="insight-item">
                <div className="insight-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83" /><circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
                <div><strong>Risk Score</strong><p>Security posture: 84/100</p></div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 6: Global Threat Map */}
        <div className="chart-card" style={{ marginBottom: "20px" }}>
          <div className="chart-header">
            <h3>GLOBAL THREAT MAP</h3>
            <span className="chart-badge">REAL-TIME GEOLOCATION</span>
          </div>
          <div className="google-map-container" style={{ height: "380px" }}>
            <div ref={mapRef} className="google-map"></div>
            {!mapLoaded && (
              <div className="map-loading">
                <div className="loading-spinner"></div>
                <span>Loading map...</span>
              </div>
            )}
          </div>
          <div className="map-stats">
            <div className="map-stat"><span className="dot critical"></span> Critical: 2</div>
            <div className="map-stat"><span className="dot high"></span> High: 3</div>
            <div className="map-stat"><span className="dot medium"></span> Medium: 2</div>
            <div className="map-stat"><span className="dot low"></span> Low: 1</div>
          </div>
        </div>

        {/* ROW 7: Recent Alerts Table */}
        <div className="table-card">
          <div className="table-header">
            <h3>RECENT ALERTS</h3>
            <button className="view-all-btn">View All →</button>
          </div>
          <div className="table-wrapper">
            <table className="alerts-table">
              <thead>
                <tr>
                  <th>Severity</th><th>Type</th><th>Source</th><th>Time</th><th>Status</th><th>Risk</th><th></th>
                </tr>
              </thead>
              <tbody>
                {recentAlerts.map((alert) => {
                  const riskScore = Math.min(100, Number(alert.risk_score || 50));
                  return (
                    <tr key={alert.alert_id}>
                      <td>
                        <span className="severity-badge" style={{ background: getSeverityColor(alert.severity || "medium") + "20", color: getSeverityColor(alert.severity || "medium") }}>
                          {alert.severity || "unknown"}
                        </span>
                      </td>
                      <td>{alert.title || "Alert"}</td>
                      <td><code>{alert.source_ip || "--"}</code></td>
                      <td>{alert.detected_at ? new Date(alert.detected_at).toLocaleString() : "--"}</td>
                      <td>
                        <span className="status-badge" style={getStatusBadge(alert.status)}>{alert.status || "open"}</span>
                      </td>
                      <td>
                        <div className="risk-score">
                          <div className="risk-bar" style={{ width: `${riskScore}%`, background: riskScore > 80 ? "#FF3B3B" : riskScore > 60 ? "#FF9800" : "#00E676" }}></div>
                          <span>{riskScore}</span>
                        </div>
                      </td>
                      <td><button className="action-btn">View</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ROW 8: Top Attackers */}
        <div className="attackers-card" style={{ marginBottom: "20px" }}>
          <div className="card-header">
            <h3>TOP ATTACKERS</h3>
            <span className="badge green">LIVE</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "16px" }}>
            {topAttackers.slice(0, 5).map((attacker, index) => {
              const maxAttacks = topAttackers[0]?.attempts || 1;
              const barWidth = (attacker.attempts / maxAttacks) * 100;
              const severityColor = attacker.attempts > 2000 ? "#EF4444" : attacker.attempts > 1500 ? "#F59E0B" : "#3B82F6";
              return (
                <div key={attacker.ip} className="attacker-item-wrapper">
                  <div className="attacker-item">
                    <div className="attacker-info">
                      <div className="attacker-icon" style={{ backgroundColor: `${severityColor}22` }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: severityColor }}>
                          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                      </div>
                      <div className="attacker-details">
                        <div className="attacker-header">
                          <code className="attacker-ip-code">{attacker.ip}</code>
                          <span className="attacker-country-badge">{attacker.country}</span>
                        </div>
                        <div className="attacker-progress">
                          <div className="progress-bar-bg">
                            <div className="progress-bar-fill" style={{ width: `${barWidth}%`, backgroundColor: severityColor }} />
                          </div>
                        </div>
                        <div className="attacker-meta" style={{ flexDirection: "column", gap: "3px" }}>
                          <span className="attacker-type">{attacker.country || "Unknown"}</span>
                          <span className="attacker-lastseen">Last seen: Just now</span>
                        </div>
                      </div>
                    </div>
                    <div className="attacker-stats">
                      <span className="attack-count" style={{ color: severityColor }}>{attacker.attempts.toLocaleString()}</span>
                      {attacker.blocked && <span className="blocked-badge">Blocked</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="dashboard-footer">
          <p>Last updated: {new Date().toLocaleString()} | SOC v2.0</p>
        </div>
      </div>

      <style>{`
  * { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --neon-cyan: 187 94% 43%;
  }

  body {
    background: hsl(220 20% 4%);
    color: hsl(0 0% 98%);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: hsl(220 20% 4%); }
  ::-webkit-scrollbar-thumb { background: hsl(220 14% 18%); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: hsl(220 9% 46%); }

  .dashboard-container { display: flex; min-height: 100vh; background: hsl(220 20% 4%); font-family: 'Inter', 'SF Mono', monospace, system-ui; }
  .dashboard-main { flex: 1; padding: 20px 24px; overflow-x: auto; background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%); }
  .dashboard-header { display: flex; justify-content: flex-end; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 24px; }
        .dashboard-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }
  .header-actions { display: flex; gap: 10px; align-items: center; }

  .time-range-selector { display: flex; background: hsla(0,0%,100%,0.03); border-radius: 40px; padding: 3px; border: 1px solid hsla(187,94%,43%,0.15); }
  .time-btn { background: transparent; border: none; padding: 5px 14px; border-radius: 40px; color: hsl(220 9% 60%); cursor: pointer; font-size: 11px; font-family: 'SF Mono', monospace; transition: all 0.2s; }
  .time-btn.active { background: hsl(187 94% 43%); color: hsl(220 20% 4%); font-weight: 600; box-shadow: 0 0 15px hsla(187,94%,43%,0.3); }

  .refresh-btn { background: hsla(0,0%,100%,0.03); border: 1px solid hsla(187,94%,43%,0.2); padding: 6px 14px; border-radius: 40px; color: hsl(187 94% 43%); cursor: pointer; font-size: 11px; font-family: 'SF Mono', monospace; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
  .refresh-btn:hover { background: hsla(187,94%,43%,0.1); border-color: hsl(187 94% 43%); box-shadow: 0 0 10px hsla(187,94%,43%,0.2); }

  .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 20px; }
  .stat-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 14px 12px; display: flex; align-items: center; gap: 12px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
  .stat-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); transform: translateY(-2px); }
  .stat-icon { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: hsla(187,94%,43%,0.1); border-radius: 12px; color: hsl(187 94% 43%); transition: all 0.2s; }
  .stat-card:hover .stat-icon { background: hsla(187,94%,43%,0.2); box-shadow: 0 0 12px hsla(187,94%,43%,0.2); }
  .stat-info { flex: 1; }
  .stat-value { font-size: 20px; font-weight: 700; display: block; color: hsl(0 0% 98%); letter-spacing: -0.3px; }
  .stat-label { font-size: 9px; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); text-transform: uppercase; letter-spacing: 0.5px; }
  .stat-trend { font-size: 9px; padding: 2px 8px; border-radius: 20px; font-weight: 600; }
  .stat-trend.up { background: hsla(142,71%,45%,0.15); color: hsl(142 71% 45%); }
  .stat-trend.down { background: hsla(0,84%,60%,0.15); color: hsl(0 84% 60%); }

  .three-col-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 20px; }
  .two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }

  .chart-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
  .chart-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); }
  .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .chart-header h3 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); letter-spacing: 0.8px; }
  .chart-badge { background: hsla(187,94%,43%,0.12); color: hsl(187 94% 43%); padding: 3px 10px; border-radius: 20px; font-size: 8px; font-family: 'SF Mono', monospace; font-weight: 600; }
  .pulse { animation: glowPulse 2s ease-in-out infinite; }

  @keyframes glowPulse {
    0%, 100% { opacity: 0.6; box-shadow: 0 0 0 0 hsla(187,94%,43%,0.2); }
    50% { opacity: 1; box-shadow: 0 0 0 4px hsla(187,94%,43%,0.4); }
  }

  .chart-container { display: flex; gap: 8px; height: 140px; }
  .chart-y-axis { display: flex; flex-direction: column; justify-content: space-between; font-size: 9px; font-family: 'SF Mono', monospace; color: hsl(220 9% 46%); padding: 5px 0; height: 100%; }
  .chart-wrapper { flex: 1; position: relative; }
  .line-chart { width: 100%; height: 110px; }
  .chart-point { transition: r 0.2s ease; }
  .chart-point:hover { r: 7; filter: drop-shadow(0 0 4px currentColor); }

  .chart-tooltip { background: hsl(220 18% 8%); border: 1px solid hsl(187 94% 43%); border-radius: 8px; padding: 6px 12px; font-size: 11px; font-family: 'SF Mono', monospace; white-space: nowrap; z-index: 100; box-shadow: 0 4px 24px rgba(0,0,0,0.4); backdrop-filter: blur(8px); }
  .tooltip-time { color: hsl(187 94% 43%); font-weight: 600; }
  .tooltip-value { color: hsl(0 0% 98%); }
  .chart-x-labels { display: flex; justify-content: space-between; margin-top: 8px; font-size: 8px; font-family: 'SF Mono', monospace; color: hsl(220 9% 46%); }

  .threat-stats { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 12px; border-top: 1px solid hsla(187,94%,43%,0.08); }
  .threat-stat { display: flex; gap: 6px; align-items: baseline; flex-wrap: wrap; font-size: 10px; }
  .threat-stat .stat-label { color: hsl(220 9% 60%); }
  .threat-stat .stat-value-sm { color: hsl(187 94% 43%); font-weight: 600; }
  .threat-stat .stat-note { color: hsl(220 9% 46%); font-size: 9px; }

  /* Donut Chart */
  .thin-donut-layout { display: flex; align-items: center; justify-content: center; gap: 24px; flex-wrap: wrap; }
  .donut-legend-right { display: flex; flex-direction: column; gap: 12px; }
  .legend-item-right { display: flex; align-items: center; gap: 12px; }
  .legend-text { display: flex; flex-direction: column; }
  .legend-type { font-size: 11px; font-weight: 500; color: hsl(0 0% 98%); }
  .legend-stats { display: flex; gap: 8px; font-size: 9px; }
  .legend-count { color: hsl(187 94% 43%); font-weight: 500; }
  .legend-pct { color: hsl(220 9% 60%); }

  /* Severity Donut */
  .severity-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
  .severity-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5); border-color: hsla(187,94%,43%,0.3); }
  .severity-donut-layout { display: flex; align-items: center; justify-content: center; gap: 28px; flex-wrap: wrap; min-height: 180px; }
  .severity-donut-container { position: relative; }
  .severity-donut-legend-right { display: flex; flex-direction: column; gap: 12px; }
  .severity-summary { display: flex; justify-content: flex-end; gap: 24px; margin-top: 16px; padding-top: 12px; border-top: 1px solid hsla(187,94%,43%,0.08); }
  .critical-pct { color: hsl(0 84% 60%); }

  /* Remediation */
  .remediation-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
  .remediation-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5); border-color: hsla(187,94%,43%,0.3); }
  .remediation-legend { display: flex; gap: 20px; font-size: 9px; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); }
  .legend-line { display: inline-block; width: 18px; height: 2px; margin-right: 6px; vertical-align: middle; }
  .legend-line.opened { background: hsl(187 94% 43%); box-shadow: 0 0 4px hsla(187,94%,43%,0.5); }
  .legend-line.closed { background: hsl(38 92% 50%); box-shadow: 0 0 4px hsla(38,92%,50%,0.5); }
  .remediation-summary { display: flex; justify-content: flex-end; gap: 24px; margin-top: 16px; padding-top: 12px; border-top: 1px solid hsla(187,94%,43%,0.08); }

  /* Traffic Card with Recharts */
  .traffic-card { 
    background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); 
    border: 1px solid hsl(220 14% 18%); 
    border-radius: 12px; 
    padding: 18px; 
    transition: all 0.3s cubic-bezier(0.4,0,0.2,1); 
  }
  .traffic-card:hover { 
    box-shadow: 0 8px 32px rgba(0,0,0,0.5); 
    border-color: hsla(187,94%,43%,0.3); 
  }
  .traffic-legend { 
    display: flex; 
    gap: 20px; 
    font-size: 9px; 
    font-family: 'SF Mono', monospace; 
    color: hsl(220 9% 60%); 
  }
  .legend-bar { 
    display: inline-block; 
    width: 18px; 
    height: 10px; 
    margin-right: 6px; 
    border-radius: 3px; 
    vertical-align: middle; 
  }
  .legend-bar.malicious { 
    background: hsl(0 84% 60%); 
    box-shadow: 0 0 4px hsla(0,84%,60%,0.5); 
  }
  .legend-bar.benign { 
    background: hsl(142 71% 45%); 
    box-shadow: 0 0 4px hsla(142,71%,45%,0.5); 
  }
  .traffic-chart-container { 
    width: 100%; 
    height: 300px; 
  }

  /* Custom tooltip styles */
  .custom-tooltip {
    background: rgba(17, 24, 39, 0.95);
    border: 1px solid #00D1FF;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    box-shadow: 0 4px 24px rgba(0,0,0,0.5);
  }
  .tooltip-day {
    color: #00D1FF;
    font-weight: 600;
    margin-bottom: 5px;
  }

  .traffic-summary { display: flex; justify-content: flex-end; gap: 24px; margin-top: 16px; padding-top: 12px; border-top: 1px solid hsla(187,94%,43%,0.08); }

  .summary-item { display: flex; gap: 8px; font-size: 10px; }
  .summary-label { color: hsl(220 9% 60%); }
  .summary-value { color: hsl(187 94% 43%); font-weight: 600; }
  .summary-value.malicious { color: hsl(0 84% 60%); }
  .summary-value.benign { color: hsl(142 71% 45%); }

  /* Map */
  .google-map-container { height: 280px; position: relative; border-radius: 12px; overflow: hidden; border: 1px solid hsl(220 14% 18%); }
  .google-map { width: 100%; height: 100%; }
  .map-loading { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: hsla(220,20%,4%,0.9); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: hsl(187 94% 43%); font-size: 12px; }
  .loading-spinner { width: 32px; height: 32px; border: 2px solid hsla(187,94%,43%,0.2); border-top-color: hsl(187 94% 43%); border-radius: 50%; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .map-stats { display: flex; gap: 20px; justify-content: center; margin-top: 14px; }
  .map-stat { font-size: 10px; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); display: flex; align-items: center; gap: 6px; }
  .dot { width: 8px; height: 8px; border-radius: 50%; }
  .dot.critical { background: hsl(0 84% 60%); box-shadow: 0 0 4px hsla(0,84%,60%,0.5); }
  .dot.high { background: hsl(0 84% 60%); }
  .dot.medium { background: hsl(38 92% 50%); }
  .dot.low { background: hsl(142 71% 45%); }

  /* Table */
  .table-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; margin-bottom: 20px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
  .table-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5); border-color: hsla(187,94%,43%,0.3); }
  .table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .table-header h3 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); letter-spacing: 0.8px; }
  .view-all-btn { background: transparent; border: none; color: hsl(187 94% 43%); cursor: pointer; font-size: 10px; transition: opacity 0.2s; }
  .view-all-btn:hover { opacity: 0.8; }
  .table-wrapper { overflow-x: auto; }
  .alerts-table { width: 100%; border-collapse: collapse; }
  .alerts-table th, .alerts-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid hsla(187,94%,43%,0.05); font-size: 11px; }
  .alerts-table th { color: hsl(220 9% 60%); font-weight: 500; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
  .alerts-table tr:hover { background: hsl(220 18% 12%); transition: background 0.15s; }
  .severity-badge { padding: 3px 10px; border-radius: 20px; font-size: 9px; font-weight: 600; }
  .status-badge { padding: 3px 10px; border-radius: 20px; font-size: 9px; }
  .risk-score { display: flex; align-items: center; gap: 8px; width: 80px; }
  .risk-bar { height: 3px; border-radius: 3px; flex: 1; }
  .action-btn { background: hsla(187,94%,43%,0.08); border: 1px solid hsla(187,94%,43%,0.2); padding: 4px 12px; border-radius: 20px; color: hsl(187 94% 43%); cursor: pointer; font-size: 9px; transition: all 0.2s; }
  .action-btn:hover { background: hsla(187,94%,43%,0.2); }

  /* Attackers */
  .attackers-card, .ai-summary-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
  .attackers-card:hover, .ai-summary-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5); border-color: hsla(187,94%,43%,0.3); }
  .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
  .card-header h3 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: hsl(220 9% 60%); letter-spacing: 0.8px; }
  .badge { background: hsla(0,0%,100%,0.05); padding: 3px 10px; border-radius: 20px; font-size: 8px; color: hsl(220 9% 60%); font-weight: 500; }
  .badge.green { background: hsla(187,94%,43%,0.12); color: hsl(187 94% 43%); }
  .attacker-item-wrapper { cursor: pointer; }
  .attacker-item { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .attacker-info { flex: 1; display: flex; gap: 12px; }
  .attacker-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .attacker-details { flex: 1; }
  .attacker-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
  .attacker-ip-code { background: hsla(187,94%,43%,0.08); padding: 3px 8px; border-radius: 6px; font-size: 11px; font-family: 'SF Mono', monospace; color: hsl(187 94% 43%); font-weight: 500; }
  .attacker-country-badge { font-size: 9px; color: hsl(220 9% 60%); background: hsla(0,0%,100%,0.05); padding: 2px 6px; border-radius: 4px; }
  .attacker-progress { margin-bottom: 6px; }
  .progress-bar-bg { height: 4px; background: hsl(220 14% 18%); border-radius: 4px; overflow: hidden; }
  .progress-bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
  .attacker-meta { display: flex; gap: 12px; font-size: 9px; font-family: 'SF Mono', monospace; }
  .attacker-type { color: hsl(220 9% 60%); }
  .attacker-lastseen { color: hsl(220 9% 46%); }
  .attacker-stats { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
  .attack-count { font-size: 13px; font-weight: 700; font-family: 'SF Mono', monospace; }
  .blocked-badge { background: hsla(142,71%,45%,0.12); color: hsl(142 71% 45%); padding: 2px 8px; border-radius: 20px; font-size: 8px; font-weight: 500; }

  .ai-insights { display: flex; flex-direction: column; gap: 12px; }
  .insight-item { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid hsla(187,94%,43%,0.05); }
  .insight-icon { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; background: hsla(187,94%,43%,0.08); border-radius: 8px; color: hsl(187 94% 43%); }
  .insight-item strong { font-size: 11px; display: block; margin-bottom: 3px; color: hsl(0 0% 98%); }
  .insight-item p { font-size: 9px; color: hsl(220 9% 60%); }

  .dashboard-footer { text-align: center; padding: 20px 0; font-size: 9px; color: hsl(220 9% 46%); border-top: 1px solid hsla(187,94%,43%,0.06); }

  .funnel-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s cubic-bezier(0.4,0,0.2,1); }
  .funnel-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5); border-color: hsla(187,94%,43%,0.3); }
  .funnel-stage { transition: all 0.3s ease; cursor: pointer; }
  .funnel-stage:hover { filter: brightness(1.15) drop-shadow(0 0 12px hsla(187,94%,43%,0.4)); }

  code { font-family: 'SF Mono', monospace; }

  @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  .attacker-item-wrapper { animation: fadeInUp 0.4s ease-out forwards; opacity: 0; }
  .attacker-item-wrapper:nth-child(1) { animation-delay: 0.05s; }
  .attacker-item-wrapper:nth-child(2) { animation-delay: 0.1s; }
  .attacker-item-wrapper:nth-child(3) { animation-delay: 0.15s; }
  .attacker-item-wrapper:nth-child(4) { animation-delay: 0.2s; }
  .attacker-item-wrapper:nth-child(5) { animation-delay: 0.25s; }

  @media (max-width: 1200px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } .three-col-grid { grid-template-columns: 1fr; } }
  @media (max-width: 900px) { .two-col-grid, .bottom-row { grid-template-columns: 1fr; } .dashboard-main { padding: 16px; } }
  @media (max-width: 600px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .dashboard-header { flex-direction: column; align-items: flex-start; } }
`}</style>
    </div>
  );
}