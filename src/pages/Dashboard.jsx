import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { loadDashboard, aggregateDashboard } from "../services/dashboardService";
import {
  TrendingUp,
  FileSearch,
  Brain,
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
  const navigate=useNavigate();
  const [selectedTimeRange,setSelectedTimeRange]=useState("24h");
  const [lastThreatSync,setLastThreatSync]=useState(null);
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [revision,setRevision]=useState(0);
  const [donutTooltip,setDonutTooltip]=useState(null);
  const [severityTooltip,setSeverityTooltip]=useState({visible:false});
  const refresh=()=>setRevision(v=>v+1);
  useEffect(()=>{let alive=true;setLoading(true);setError("");loadDashboard().then(v=>{if(alive){setData(v);setLastThreatSync(new Date())}}).catch(e=>{if(alive){setData(null);setError(e.message)}}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[revision]);
  useEffect(()=>{const id=setInterval(refresh,30000);return()=>clearInterval(id)},[]);
  useEffect(()=>{setDonutTooltip(null);setSeverityTooltip({visible:false})},[selectedTimeRange,revision]);
  const empty={events:[],alerts:[],incidents:[],devices:[],indicators:[],responses:[],anomalies:[]};
  const summary=useMemo(()=>aggregateDashboard(data||empty,selectedTimeRange,lastThreatSync?.getTime()||Date.now()),[data,selectedTimeRange,lastThreatSync]);
  const {stats,recentAlerts,topAttackers,threatTypes,severityDonutData,totalIncidents,funnel}=summary;
  const threatActivity=summary.activity.map(x=>x.value);
  const trendFor=(key,preferIncrease)=>{
    const current=stats[key],previous=summary.previousStats[key];
    if(!data||previous==null)return {text:"—",tone:"neutral",hint:"Historical comparison unavailable"};
    const delta=current-previous,arrow=delta>0?"↑":delta<0?"↓":"";
    const tone=delta===0?"neutral":((delta>0)===preferIncrease?"up":"down");
    return {text:delta===0?"0%":previous===0?arrow+Math.abs(delta):arrow+Math.round(Math.abs(delta)/previous*100)+"%",tone,hint:current+" vs "+previous+" in previous comparable period"};
  };
  const shortThreatLabel=(label)=>({"SSH brute-force attempt":"SSH Brute Force","Failed login correlation":"Failed Logins","Suspicious PowerShell execution":"PowerShell","Suspicious process creation":"Process Activity","SSH failed then successful login":"SSH Login Pattern","Repeated sudo authentication failures":"Sudo Failures","Repeated Windows failed logons":"Windows Logons","Potential account compromise":"Account Compromise"}[label]||label);

  const remediationChartData=summary.remediation;
  const casesOpened=remediationChartData.map(x=>x.opened),casesClosed=remediationChartData.map(x=>x.closed);
  const trafficChartData=summary.traffic,maliciousTraffic=trafficChartData.map(x=>x.malicious),benignTraffic=trafficChartData.map(x=>x.benign);
  const donutColors=["#1aff9c","#ff6b35","#ff4444","#44aa44","#c084fc"];
  const sum=a=>a.reduce((n,x)=>n+x,0);
  const pct=(a,b)=>b?Math.round(a/b*100):0;
  const display=v=>data?v:"—";
  const go=(path,q)=>navigate(path+(q?"?"+new URLSearchParams(q).toString():""));
  const activate=(fn)=>({role:"button",tabIndex:0,onClick:fn,onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}}});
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
              {entry.dataKey === 'opened' ? 'Succeeded' : 'Failed'}: {entry.value}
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

  const peakValue=Math.max(0,...threatActivity),lowValue=Math.min(...threatActivity);
  const peakLabel=summary.labels[threatActivity.indexOf(peakValue)],lowLabel=summary.labels[threatActivity.indexOf(lowValue)];
  const handleSeverityLeave=()=>setSeverityTooltip({visible:false});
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
              {["1h", "24h", "7d", "30d"].map((range) => (
                <button key={range} className={`time-btn ${selectedTimeRange === range ? "active" : ""}`} onClick={() => setSelectedTimeRange(range)}>
                  {range}
                </button>
              ))}
            </div>
            <button className="refresh-btn" onClick={refresh} disabled={loading}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 4v6h-6M1 20v-6h6" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {error && <p role="alert" className="dashboard-subtitle">{error} <button className="refresh-btn" onClick={refresh}>Retry</button></p>}
        {loading && !data && <p role="status" className="dashboard-subtitle">Loading security statistics…</p>}
        {data?.preview && <p className="dashboard-subtitle">Local workspace · backend not connected</p>}
        {/* ROW 1: Stats Grid */}
        <div className="stats-grid">
          {[
            { icon: <BarChart3 size={20} strokeWidth={1.5} />, value: display(stats.totalLogs.toLocaleString()), label: "Security Events", path:"/logs", trend:trendFor("totalLogs",true) },
            { icon: <AlertTriangle size={20} strokeWidth={1.5} />, value: display(stats.alerts), label: "Active Alerts", path:"/alerts", trend:trendFor("alerts",false) },
            { icon: <ShieldAlert size={20} strokeWidth={1.5} />, value: display(stats.highRisk), label: "High-Risk Alerts", path:"/risk", trend:trendFor("highRisk",false) },
            { icon: <Shield size={20} strokeWidth={1.5} />, value: display(stats.blockedIPs), label: "Successful Responses", path:"/actions", trend:trendFor("blockedIPs",true) },
            { icon: <Clock size={20} strokeWidth={1.5} />, value: display(stats.avgResponseTime), label: "Online Endpoints", path:"/endpoints", trend:trendFor("avgResponseTime",true) },
            { icon: <Activity size={20} strokeWidth={1.5} />, value: display(stats.activeIncidents), label: "Active Incidents", path:"/incidents", trend:trendFor("activeIncidents",false) },
          ].map((s, i) => (
            <div key={i} className="stat-card" {...activate(()=>go(s.path))}>
              <div className="stat-icon">{s.icon}</div>
              <div className="stat-info">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
              <span className={`stat-trend ${s.trend.tone}`} title={s.trend.hint}>{s.trend.text}</span>
              
            </div>
          ))}
        </div>

        {/* ROW 2: Threat Activity + Alert Funnel */}
        <div className="dashboard-pair" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "20px" }}>

          {/* Threat Activity Chart - RECHARTS VERSION */}
          <div className="chart-card">
            <div className="chart-header">
              <h3>THREAT ACTIVITY</h3>
              <span className="chart-badge pulse" title={data?.preview?"Live refresh of local workspace records; backend not connected":data?"Live data refresh":"Data unavailable"}>{data?"LIVE":"UNAVAILABLE"}</span>
            </div>
            <div style={{ height: "200px", width: "100%", marginLeft: "-12px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={summary.activity}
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
                    domain={[0, "auto"]}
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
                <span className="stat-value-sm">{display(peakValue)} events at {peakLabel}</span>
              </div>
              <div className="threat-stat">
                <span className="stat-label">Low:</span>
                <span className="stat-value-sm">{display(lowValue)} events at {lowLabel}</span>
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
                    <stop offset="0%" stopColor="var(--soc-funnel-top, #0d4a3a)" /><stop offset="100%" stopColor="var(--soc-funnel-bottom, #061a14)" />
                  </linearGradient>
                  <filter id="glow1">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
                <polygon points="120,52 560,52 470,178 210,178" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" {...activate(()=>go("/alerts"))}><title>{display(funnel[0])}</title></polygon>
                <ellipse cx="340" cy="52" rx="220" ry="18" fill="none" stroke="#00D1FF" strokeWidth="2.5" filter="url(#glow1)" opacity="0.7" />
                <ellipse cx="340" cy="52" rx="220" ry="18" fill="none" stroke="#00D1FF" strokeWidth="0.8" opacity="0.5" />
                <ellipse cx="340" cy="178" rx="130" ry="13" fill="none" stroke="#15e085" strokeWidth="2" filter="url(#glow1)" opacity="0.55" />
                <ellipse cx="340" cy="178" rx="130" ry="13" fill="none" stroke="#15e085" strokeWidth="0.7" opacity="0.45" />
                <text x="340" y="100" textAnchor="middle" fontFamily="monospace" fontSize="28" fontWeight="700" fill="var(--soc-funnel-text, #e8f8f2)">{display(funnel[0])}</text>
                <text x="340" y="125" textAnchor="middle" fontFamily="monospace" fontSize="20" fill="var(--soc-funnel-muted, #8ab8a8)">Alerts Generated</text>
                <polygon points="210,195 470,195 412,295 268,295" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" {...activate(()=>go("/alerts"))}><title>{display(funnel[1])}</title></polygon>
                <ellipse cx="340" cy="295" rx="72" ry="10" fill="none" stroke="#10b865" strokeWidth="2" filter="url(#glow1)" opacity="0.45" />
                <ellipse cx="340" cy="295" rx="72" ry="10" fill="none" stroke="#10b865" strokeWidth="0.7" opacity="0.4" />
                <text x="340" y="235" textAnchor="middle" fontFamily="monospace" fontSize="30" fontWeight="700" fill="var(--soc-funnel-text, #e8f8f2)">{display(funnel[1])}</text>
                <text x="340" y="260" textAnchor="middle" fontFamily="monospace" fontSize="20" fill="var(--soc-funnel-muted, #8ab8a8)">High / Critical Alerts</text>
                <polygon points="268,310 412,310 384,385 296,385" fill="url(#funnel-fill)" opacity="0.95" className="funnel-stage" {...activate(()=>go("/incidents"))}><title>{display(funnel[2])}</title></polygon>
                <ellipse cx="340" cy="385" rx="44" ry="9" fill="none" stroke="#0d9050" strokeWidth="2" filter="url(#glow1)" opacity="0.4" />
                <ellipse cx="340" cy="385" rx="44" ry="9" fill="none" stroke="#0d9050" strokeWidth="0.6" opacity="0.4" />
                <text x="340" y="340" textAnchor="middle" fontFamily="monospace" fontSize="27" fontWeight="700" fill="var(--soc-funnel-text, #e8f8f2)">{display(funnel[2])}</text>
                <text x="340" y="362" textAnchor="middle" fontFamily="monospace" fontSize="18" fill="var(--soc-funnel-muted, #8ab8a8)">Incidents Created</text>
                <polygon points="296,390 384,390 360,435 320,435" fill="url(#funnel-fill)" opacity="0.9" className="funnel-stage" {...activate(()=>go("/incidents"))}><title>{display(funnel[3])}</title></polygon>
                <ellipse cx="340" cy="435" rx="20" ry="6" fill="none" stroke="#0d9050" strokeWidth="1.5" filter="url(#glow1)" opacity="0.35" />
                <text x="340" y="410" textAnchor="middle" fontFamily="monospace" fontSize="20" fontWeight="700" fill="var(--soc-funnel-text, #e8f8f2)">{display(funnel[3])}</text>
                <text x="340" y="428" textAnchor="middle" fontFamily="monospace" fontSize="18" fill="var(--soc-funnel-muted, #8ab8a8)">Incidents Resolved</text>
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
                    <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", maxWidth: size }}>
                      <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)", overflow:"visible" }}>
                        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e1e2e" strokeWidth={strokeWidth} />
                        {threatTypes.map((item, idx) => {
                          const dash = total ? (item.count / total) * circumference : 0;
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
                              strokeDasharray={`${Math.max(0,dash - 2)} ${circumference}`}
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
                              onClick={()=>go("/alerts",{q:item.type})} onMouseLeave={() => setDonutTooltip(null)}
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
                      <span className="legend-type" title={item.type}>{shortThreatLabel(item.type)}</span>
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
                  {threatTypes[0]?shortThreatLabel(threatTypes[0].type):"—"}
                </span>
              </div>
            </div>
          </div>

          {/* Incident Count by Severity - Donut Chart */}
          <div className="severity-card">
            <div className="chart-header">
              <h3>INCIDENT COUNT BY SEVERITY</h3>
            </div>
            <div className="severity-donut-layout">
              <div className="severity-donut-container donut-container">
                {(() => {
                  const total = severityDonutData.reduce((sum, t) => sum + t.count, 0);
                  const size = 180;
                  const strokeWidth = 7;
                  const radius = (size - strokeWidth * 2) / 2;
                  const circumference = 2 * Math.PI * radius;
                  let cumulativeOffset = 0;
                  return (
                    <div style={{ position: "relative", width: "100%", aspectRatio: "1 / 1", maxWidth: size }}>
                      <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)", overflow:"visible" }}>
                        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e1e2e" strokeWidth={strokeWidth} />
                        {severityDonutData.map((item, idx) => {
                          const dash = total ? (item.count / total) * circumference : 0;
                          const offset = cumulativeOffset;
                          cumulativeOffset += dash;
                          const isHovered = severityTooltip?.visible && severityTooltip?.severity === item.type;
                          return (
                            <circle key={idx} cx={size / 2} cy={size / 2} r={radius} fill="none"
                              stroke={item.color}
                              strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                              strokeDasharray={`${Math.max(0,dash - 2)} ${circumference}`}
                              strokeDashoffset={-offset} strokeLinecap="butt"
                              style={{ cursor: "pointer", transition: "stroke-width 0.2s ease, opacity 0.2s ease", opacity: severityTooltip?.visible && !isHovered ? 0.4 : 1 }}
                              onMouseEnter={(e) => {
                                const containerRect = e.target.closest("svg").parentElement.getBoundingClientRect();
                                const x = e.clientX - containerRect.left + 15;
                                const y = e.clientY - containerRect.top - 40;
                                setSeverityTooltip({ visible: true, x, y, severity: item.type, count: item.count, percentage: item.percentage });
                              }}
                              onClick={()=>go("/incidents",{q:item.type})} onMouseLeave={handleSeverityLeave} />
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
              <h3>RESPONSE EXECUTION TREND</h3>
              <div className="remediation-legend">
                <span><span className="legend-line opened"></span> Succeeded</span>
                <span><span className="legend-line closed"></span> Failed</span>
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
                    domain={[0, "auto"]}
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
                    name="Succeeded"
                    hide={false}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="closed" 
                    fill="url(#closedGradientRecharts)"
                    stroke="none"
                    name="Failed"
                    hide={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="opened" 
                    stroke="#00D1FF" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#00D1FF", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#00D1FF", strokeWidth: 2, stroke: "#fff" }}
                    name="Succeeded"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="closed" 
                    stroke="#FFC107" 
                    strokeWidth={2}
                    dot={{ r: 4, fill: "#FFC107", strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: "#FFC107", strokeWidth: 2, stroke: "#fff" }}
                    name="Failed"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            
            <div className="remediation-summary">
              <div className="summary-item">
                <span className="summary-label">Succeeded:</span>
                <span className="summary-value">{casesOpened.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Failed:</span>
                <span className="summary-value">{casesClosed.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Success rate:</span>
                <span className="summary-value">
                  {pct(sum(casesOpened),sum(casesOpened)+sum(casesClosed)+sum(remediationChartData.map(x=>x.unknown)))}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 7: Recent Alerts Table */}
        <div className="table-card">
          <div className="table-header">
            <h3>RECENT ALERTS</h3>
            <button className="view-all-btn" onClick={()=>go("/alerts")}>View All →</button>
          </div>
          <div className="table-wrapper">
            <table className="alerts-table">
              <thead>
                <tr>
                  <th>Severity</th><th>Type</th><th>Endpoint</th><th>Source</th><th>Time</th><th>Status</th><th>Risk</th><th></th>
                </tr>
              </thead>
              <tbody>
                {recentAlerts.map((alert) => {
                  const riskScore = alert.risk_score==null?null:Math.max(0,Math.min(100,Number(alert.risk_score)));
                  return (
                    <tr key={alert.alert_id}>
                      <td>
                        <span className="severity-badge" style={{ background: getSeverityColor(alert.severity || "medium") + "20", color: getSeverityColor(alert.severity || "medium") }}>
                          {alert.severity || "unknown"}
                        </span>
                      </td>
                      <td>{alert.title || "Alert"}</td><td>{alert.device||alert.hostname||"—"}</td>
                      <td><code>{alert.source_ip || "--"}</code></td>
                      <td>{alert.detected_at ? new Date(alert.detected_at).toLocaleString() : "--"}</td>
                      <td>
                        <span className="status-badge" style={getStatusBadge(alert.status)}>{alert.status || "open"}</span>
                      </td>
                      <td>
                        <div className="risk-score">
                          <div className="risk-bar" style={{ width: `${riskScore??0}%`, background: riskScore > 80 ? "#FF3B3B" : riskScore > 60 ? "#FF9800" : "#00E676" }}></div>
                          <span>{riskScore??"—"}</span>
                        </div>
                      </td>
                      <td><button className="action-btn" onClick={()=>go("/alerts",{id:alert.alert_id,q:alert.title})}>View</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ROW 5: Live Traffic + AI Intelligence */}
        <div className="dashboard-pair" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px", marginBottom: "20px" }}>

          {/* Live Statistics - Traffic Type Chart USING RECHARTS - FIXED Y-AXIS */}
          <div className="traffic-card">
            <div className="chart-header">
              <h3>LIVE STATISTICS</h3>
              <div className="traffic-legend">
                <span><span className="legend-bar malicious"></span> Flagged Events</span>
                <span><span className="legend-bar benign"></span> Other Events</span>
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
                    domain={[0, "auto"]}
                    tickFormatter={formatYAxis}
                  />
                  <Tooltip content={<CustomTrafficTooltip />} />

                  <Bar 
                    dataKey="malicious" 
                    fill="#B91C1C" 
                    name="Flagged"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                  <Bar 
                    dataKey="benign" 
                    fill="#15803D" 
                    name="Other"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="traffic-summary">
              <div className="summary-item">
                <span className="summary-label">Flagged events:</span>
                <span className="summary-value malicious">{maliciousTraffic.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Other events:</span>
                <span className="summary-value benign">{benignTraffic.reduce((a, b) => a + b, 0)}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Flagged %:</span>
                <span className="summary-value">
                  {pct(sum(maliciousTraffic),sum(maliciousTraffic)+sum(benignTraffic))}%
                </span>
              </div>
            </div>
          </div>

          {/* AI Intelligence */}
          <div className="ai-summary-card" {...activate(()=>go("/anomalies"))}>
            <div className="card-header">
              <h3>AI INTELLIGENCE</h3>
              <span className="badge green">LAnoBERT</span>
            </div>
            <div className="ai-insights">
              {[
                {icon:FileSearch,label:"Analyzed Events",value:summary.analyzedEvents??"—",detail:"Events processed by the model",color:"#00D1FF"},
                {icon:Activity,label:"Detected Anomalies",value:display(summary.anomalies.length),detail:"Recorded anomaly findings",color:"#00D1FF"},
                {icon:AlertTriangle,label:"High-Score Anomalies",value:display(summary.anomalies.filter(a=>Number(a.score)>=0.8).length),detail:"Anomaly score ≥ 0.8",color:"#ffb547"},
                {icon:Brain,label:"Average Anomaly Score",value:summary.anomalies.length?(sum(summary.anomalies.map(a=>Number(a.score)||0))/summary.anomalies.length).toFixed(2):"—",detail:"Mean across recorded findings",color:"#c084fc"},
              ].map(({icon:Icon,label,value,detail,color})=>(
                <div key={label} className="insight-item">
                  <div className="insight-icon" style={{color,background:color+"15"}}><Icon size={18} strokeWidth={1.5}/></div>
                  <div className="insight-copy"><strong>{label}</strong><p>{detail}</p></div>
                  <span className="insight-value" style={{color}}>{value}</span>
                </div>
              ))}
            </div>
            <div className="ai-insight-link">View AI Anomaly Detection <span>→</span></div>
          </div>
        </div>

        {/* ROW 8: Top Attackers */}
        <div className="attackers-card" style={{ marginBottom: "20px" }}>
          <div className="card-header">
            <h3>TOP THREAT SOURCES</h3>
            <span className="badge green">BY ALERT COUNT</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "16px" }}>
            {topAttackers.slice(0, 5).map((attacker, index) => {
              const maxAttacks = topAttackers[0]?.attempts || 1;
              const barWidth = (attacker.attempts / maxAttacks) * 100;
              const severityColor = attacker.attempts > 2000 ? "#EF4444" : attacker.attempts > 1500 ? "#F59E0B" : "#3B82F6";
              return (
                <div key={attacker.ip} className="attacker-item-wrapper" {...activate(()=>go("/threat-intel",{q:attacker.ip}))}>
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
                          <span className="attacker-lastseen">Last seen: {attacker.last?new Date(attacker.last).toLocaleString():"—"}</span>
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
          <p>Last updated: {lastThreatSync?.toLocaleString()||"—"} | SOC v2.0</p>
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

  .dashboard-main .table-card {margin-bottom:20px;}
  .dashboard-main [role="button"] {cursor:pointer;}
  .dashboard-main [role="button"]:focus-visible {outline:2px solid #00d1ff;outline-offset:3px;}
  .dashboard-main .dashboard-pair > * {min-width:0;}
  @media (max-width: 900px) {.dashboard-main .dashboard-pair {grid-template-columns:1fr!important;}}
  .dashboard-main .stats-grid {grid-template-columns:repeat(6,minmax(0,1fr));}
  .dashboard-main .stat-card {min-width:0;gap:8px;}
  .dashboard-main .stat-info {min-width:0;}
  .dashboard-main .stat-icon {flex-shrink:0;}
  .dashboard-main .stat-trend {flex-shrink:0;white-space:nowrap;padding:2px 5px;}
  .dashboard-main .stat-trend.neutral {background:#8494a215;color:var(--soc-muted,#8494a2);}
  .dashboard-main .stat-label {overflow-wrap:anywhere;white-space:normal;display:block;}
  .dashboard-main .stat-card {display:grid;grid-template-columns:40px minmax(0,1fr);grid-template-rows:auto auto;column-gap:8px;row-gap:3px;align-items:center;}
  .dashboard-main .stat-card .stat-icon {grid-row:1 / 3;}
  .dashboard-main .stat-card .stat-info {display:block;grid-column:2;grid-row:1;}
  .dashboard-main .stat-card .stat-trend {grid-column:2;grid-row:2;justify-self:start;max-width:100%;}
  .dashboard-main .ai-summary-card {display:flex;flex-direction:column;min-width:0;}
  .dashboard-main .ai-insights {flex:1;display:grid;grid-template-rows:repeat(4,minmax(58px,1fr));gap:0;}
  .dashboard-main .ai-insights .insight-item {align-items:center;gap:10px;padding:12px 0;}
  .dashboard-main .ai-insights .insight-icon {width:36px;height:36px;flex-shrink:0;}
  .dashboard-main .insight-copy {flex:1;min-width:0;}
  .dashboard-main .insight-value {font:700 20px 'SF Mono',monospace;white-space:nowrap;}
  .dashboard-main .ai-insight-link {padding-top:15px;color:var(--soc-accent,#00cbe7);font-size:11px;display:flex;justify-content:space-between;gap:8px;}
  .app-layout[data-soc-theme="light"] .dashboard-main .insight-copy strong {color:var(--soc-text);}
  .app-layout[data-soc-theme="light"] .dashboard-main .insight-copy p {color:var(--soc-muted);}
  @media(max-width:1250px){.dashboard-main .stats-grid {grid-template-columns:repeat(3,minmax(0,1fr));}}
  @media(max-width:600px){.dashboard-main .stats-grid {grid-template-columns:repeat(2,minmax(0,1fr));}}
  /* Preserve original compact chart row: donut and legend stay side by side. */
  .dashboard-main .three-col-grid {grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;}
  .dashboard-main .three-col-grid > * {min-width:0;}
  .dashboard-main .three-col-grid :is(.thin-donut-layout,.severity-donut-layout) {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.8fr);gap:12px;align-items:center;min-height:200px;height:200px;flex-wrap:nowrap;padding:0;}
  .dashboard-main .three-col-grid :is(.thin-donut-container,.severity-donut-container) {width:100%;min-width:0;max-width:180px;margin:auto;}
  .dashboard-main .three-col-grid :is(.donut-legend-right,.severity-donut-legend-right) {min-width:0;gap:10px;}
  .dashboard-main .three-col-grid .legend-item-right {min-width:0;gap:8px;}
  .dashboard-main .three-col-grid .legend-text {min-width:0;}
  .dashboard-main .three-col-grid .legend-type {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;}
  .dashboard-main .three-col-grid .chart-header {gap:8px;min-height:28px;margin-bottom:16px;}
  .dashboard-main .three-col-grid .remediation-legend {gap:8px;flex-shrink:0;}
  .dashboard-main .three-col-grid .remediation-summary {gap:8px;justify-content:space-between;flex-wrap:wrap;}
  @media (max-width: 1200px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } .three-col-grid { grid-template-columns: 1fr; } }
  @media (max-width: 900px) { .dashboard-main .three-col-grid {grid-template-columns:1fr;} .two-col-grid, .bottom-row { grid-template-columns: 1fr; } .dashboard-main { padding: 16px; } }
  @media (max-width: 600px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .dashboard-header { flex-direction: column; align-items: flex-start; } }
`}</style>
    </div>
  );
}