import { useState } from "react";
import Sidebar from "../components/Sidebar";
import {
  FileText,
  TrendingUp,
  AlertTriangle,
  Shield,
  LayoutDashboard,
  Settings,
  Calendar,
  Download,
  Mail,
  Trash2,
  Search,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  BarChart3,
  Globe,
  Target,
  Zap,
  Eye,
  FileBarChart,
  FileSpreadsheet,
  FileJson,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Bell,
  Lock,
  Server,
  Database
} from "lucide-react";

export default function Reports() {
  const [reportType, setReportType] = useState("weekly");
  const [dateRange, setDateRange] = useState("last7days");
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("reports");

  // Generate dummy report templates
  const reportTemplates = [
    { id: 1, name: "Weekly Security Summary", type: "weekly", description: "Overview of security events and alerts for the week", icon: FileText, color: "#00d4ff" },
    { id: 2, name: "Threat Intelligence", type: "threat", description: "Analysis of threat indicators and intelligence feeds", icon: Globe, color: "#ff4444" },
    { id: 3, name: "Incident Response", type: "incident", description: "Summary of incidents, responses, and resolution status", icon: AlertTriangle, color: "#ff8800" },
    { id: 4, name: "Compliance Audit", type: "compliance", description: "Security compliance status and audit trail", icon: Shield, color: "#44aa44" },
    { id: 5, name: "Executive Dashboard", type: "executive", description: "High-level security metrics for management", icon: LayoutDashboard, color: "#c084fc" },
    { id: 6, name: "Custom Report", type: "custom", description: "Build custom report with parameters", icon: Settings, color: "#8b8b9b" }
  ];

  // Generate dummy report history
  const generateDummyHistory = () => {
    const reports = [];
    const dates = ["2024-03-15", "2024-03-14", "2024-03-13", "2024-03-08", "2024-03-07", "2024-03-06", "2024-03-05"];
    const names = ["Weekly Security Summary", "Threat Intelligence Report", "Incident Response Report", "Compliance Audit", "Executive Dashboard", "Monthly Security Report"];
    
    for (let i = 1; i <= 12; i++) {
      reports.push({
        id: i,
        name: names[Math.floor(Math.random() * names.length)],
        date: dates[Math.floor(Math.random() * dates.length)],
        format: ["PDF", "CSV", "JSON"][Math.floor(Math.random() * 3)],
        size: `${(Math.random() * 5 + 1).toFixed(1)} MB`,
        status: "completed"
      });
    }
    return reports.sort((a, b) => b.date.localeCompare(a.date));
  };

  // Generate dummy audit logs
  const generateDummyAuditLogs = () => {
    const logs = [];
    const users = ["admin@intelsoc.com", "security_analyst", "system", "api_gateway", "scheduler", "auditor"];
    const actions = ["Login", "Report Generated", "Config Change", "User Created", "Failed Login", "Alert Acknowledged", "Backup", "API Access", "Policy Applied", "Permission Change", "Scan Completed", "Log Rotation"];
    const resources = ["Authentication", "Reports", "Firewall Rules", "User Management", "Alerts", "Database", "API", "Security Policies", "RBAC", "Vulnerability Scan", "Log Management"];
    const severities = ["critical", "warning", "info"];
    
    for (let i = 1; i <= 50; i++) {
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 72));
      const severity = severities[Math.floor(Math.random() * severities.length)];
      const status = Math.random() > 0.1 ? "success" : "failed";
      
      logs.push({
        id: i,
        timestamp: `${date.toISOString().slice(0, 10)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`,
        user: users[Math.floor(Math.random() * users.length)],
        action: actions[Math.floor(Math.random() * actions.length)],
        resource: resources[Math.floor(Math.random() * resources.length)],
        details: `Detailed log entry for action ${i}`,
        status: status,
        severity: severity
      });
    }
    return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  };

  const reportHistory = generateDummyHistory();
  const auditLogs = generateDummyAuditLogs();

  // Audit stats
  const auditStats = {
    totalEvents: auditLogs.length,
    criticalEvents: auditLogs.filter(l => l.severity === "critical").length,
    warningEvents: auditLogs.filter(l => l.severity === "warning").length,
    infoEvents: auditLogs.filter(l => l.severity === "info").length,
    uniqueUsers: [...new Set(auditLogs.map(l => l.user))].length
  };

  const [auditSearchTerm, setAuditSearchTerm] = useState("");
  const [auditSeverity, setAuditSeverity] = useState("all");
  const [auditAction, setAuditAction] = useState("all");
  const [auditCurrentPage, setAuditCurrentPage] = useState(1);
  const auditItemsPerPage = 10;

  // Filter audit logs
  const filteredAuditLogs = auditLogs.filter(log => {
    const matchesSearch = auditSearchTerm === "" || 
      log.user.toLowerCase().includes(auditSearchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(auditSearchTerm.toLowerCase()) ||
      log.resource.toLowerCase().includes(auditSearchTerm.toLowerCase());
    const matchesSeverity = auditSeverity === "all" || log.severity === auditSeverity;
    const matchesAction = auditAction === "all" || log.action === auditAction;
    return matchesSearch && matchesSeverity && matchesAction;
  });

  const auditTotalPages = Math.ceil(filteredAuditLogs.length / auditItemsPerPage);
  const paginatedAuditLogs = filteredAuditLogs.slice(
    (auditCurrentPage - 1) * auditItemsPerPage,
    auditCurrentPage * auditItemsPerPage
  );

  // Get unique actions for filter
  const uniqueActions = [...new Set(auditLogs.map(l => l.action))];

  const handleGenerateReport = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      alert(`Report generated: ${reportTemplates.find(t => t.type === reportType)?.name}`);
    }, 2000);
  };

  const handleDownload = (report) => {
    alert(`Downloading ${report.name}...`);
  };

  const handleScheduleReport = () => {
    alert("Report scheduled for automatic delivery.");
  };

  const handleExportAudit = () => {
    alert("Exporting audit logs to CSV...");
  };

  const getSeverityBadge = (severity) => {
    switch(severity) {
      case "critical": return { bg: "rgba(255,68,68,0.15)", color: "#ff6666", label: "Critical", icon: AlertTriangle };
      case "warning": return { bg: "rgba(255,136,0,0.15)", color: "#ffaa44", label: "Warning", icon: AlertTriangle };
      default: return { bg: "rgba(68,170,68,0.15)", color: "#66ff66", label: "Info", icon: CheckCircle };
    }
  };

  const getFormatIcon = (format) => {
    switch(format) {
      case "PDF": return FileText;
      case "CSV": return FileSpreadsheet;
      case "JSON": return FileJson;
      default: return FileText;
    }
  };

  return (
    <div className="reports-container">
      {/* <Sidebar /> */}

      <div className="reports-main">
        {/* Header */}
        <div className="reports-header">
          <div>
            <h1 className="reports-title">REPORTS & ANALYTICS</h1>
            <p className="reports-subtitle">Generate, schedule, and export security reports</p>
          </div>
          <div className="header-actions">
            <button className="schedule-btn" onClick={handleScheduleReport}>
              <Calendar size={12} /> Schedule
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="tab-navigation">
          <button 
            className={`tab-btn ${activeTab === "reports" ? "active" : ""}`}
            onClick={() => setActiveTab("reports")}
          >
            <FileText size={14} />
            Reports
          </button>
          <button 
            className={`tab-btn ${activeTab === "audit" ? "active" : ""}`}
            onClick={() => setActiveTab("audit")}
          >
            <Activity size={14} />
            Audit Trail
          </button>
        </div>

        {/* REPORTS TAB */}
        {activeTab === "reports" && (
          <>
            {/* Report Generator */}
            <div className="generator-card">
              <h3>Generate Report</h3>
              <div className="generator-options">
                <div className="option-group">
                  <label>Report Type</label>
                  <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                    {reportTemplates.map((template) => (
                      <option key={template.id} value={template.type}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="option-group">
                  <label>Date Range</label>
                  <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="last7days">Last 7 Days</option>
                    <option value="last30days">Last 30 Days</option>
                    <option value="thismonth">This Month</option>
                    <option value="lastmonth">Last Month</option>
                  </select>
                </div>
                <div className="option-group">
                  <label>Format</label>
                  <select defaultValue="pdf">
                    <option value="pdf">PDF Document</option>
                    <option value="csv">CSV Export</option>
                    <option value="json">JSON Data</option>
                  </select>
                </div>
                <button className="generate-btn" onClick={handleGenerateReport} disabled={generating}>
                  {generating ? "Generating..." : "Generate →"}
                </button>
              </div>
            </div>

            {/* Report Templates */}
            <div className="section">
              <div className="section-header">
                <h2>Report Templates</h2>
                <p>Pre-configured reports for common use cases</p>
              </div>
              <div className="templates-grid">
                {reportTemplates.map((template) => {
                  const TemplateIcon = template.icon;
                  return (
                    <div key={template.id} className="template-card">
                      <div className="template-icon" style={{ background: `${template.color}15`, color: template.color }}>
                        <TemplateIcon size={18} />
                      </div>
                      <div className="template-info">
                        <h4>{template.name}</h4>
                        <p>{template.description}</p>
                      </div>
                      <button className="template-btn" onClick={() => setReportType(template.type)}>
                        Select
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Reports */}
            <div className="section">
              <div className="section-header">
                <h2>Recent Reports</h2>
                <p>Previously generated reports and exports</p>
              </div>
              <div className="history-table-wrapper">
                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Report Name</th>
                      <th>Date</th>
                      <th>Format</th>
                      <th>Size</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportHistory.slice(0, 8).map((report) => {
                      const FormatIcon = getFormatIcon(report.format);
                      return (
                        <tr key={report.id}>
                          <td className="report-name">{report.name}</td>
                          <td className="date-cell">{report.date}</td>
                          <td><span className="format-badge"><FormatIcon size={8} /> {report.format}</span></td>
                          <td className="size-cell">{report.size}</td>
                          <td><span className="status-completed"><CheckCircle size={8} /> Completed</span></td>
                          <td>
                            <div className="action-buttons">
                              <button className="action-icon" onClick={() => handleDownload(report)} title="Download">
                                <Download size={10} />
                              </button>
                              <button className="action-icon" title="Email">
                                <Mail size={10} />
                              </button>
                              <button className="action-icon" title="Delete">
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Report Settings */}
            <div className="section">
              <div className="section-header">
                <h2>Report Settings</h2>
                <p>Configure automated report delivery</p>
              </div>
              <div className="settings-card">
                <div className="setting-row">
                  <div className="setting-info">
                    <span className="setting-icon">
                      <Mail size={16} />
                    </span>
                    <div>
                      <strong>Email Reports</strong>
                      <p>Receive reports via email automatically</p>
                    </div>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <span className="setting-icon">
                      <Calendar size={16} />
                    </span>
                    <div>
                      <strong>Schedule Frequency</strong>
                      <p>Daily / Weekly / Monthly reports</p>
                    </div>
                  </div>
                  <select className="setting-select">
                    <option>Weekly (Monday)</option>
                    <option>Daily</option>
                    <option>Monthly (1st)</option>
                  </select>
                </div>
                <div className="setting-row">
                  <div className="setting-info">
                    <span className="setting-icon">
                      <Users size={16} />
                    </span>
                    <div>
                      <strong>Recipients</strong>
                      <p>Email addresses to receive reports</p>
                    </div>
                  </div>
                  <input type="email" placeholder="admin@intelsoc.com, team@example.com" className="setting-input" />
                </div>
              </div>
            </div>
          </>
        )}

        {/* AUDIT TRAIL TAB */}
        {activeTab === "audit" && (
          <>
            {/* Audit Stats */}
            <div className="audit-stats-row">
              <div className="audit-stat">
                <span className="audit-stat-icon">
                  <Database size={18} />
                </span>
                <div>
                  <div className="audit-stat-value">{auditStats.totalEvents}</div>
                  <div className="audit-stat-label">Total Events</div>
                </div>
              </div>
              <div className="audit-stat critical">
                <span className="audit-stat-icon">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <div className="audit-stat-value">{auditStats.criticalEvents}</div>
                  <div className="audit-stat-label">Critical</div>
                </div>
              </div>
              <div className="audit-stat warning">
                <span className="audit-stat-icon">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <div className="audit-stat-value">{auditStats.warningEvents}</div>
                  <div className="audit-stat-label">Warnings</div>
                </div>
              </div>
              <div className="audit-stat info">
                <span className="audit-stat-icon">
                  <CheckCircle size={18} />
                </span>
                <div>
                  <div className="audit-stat-value">{auditStats.infoEvents}</div>
                  <div className="audit-stat-label">Info</div>
                </div>
              </div>
              <div className="audit-stat users">
                <span className="audit-stat-icon">
                  <Users size={18} />
                </span>
                <div>
                  <div className="audit-stat-value">{auditStats.uniqueUsers}</div>
                  <div className="audit-stat-label">Unique Users</div>
                </div>
              </div>
            </div>

            {/* Audit Filters */}
            <div className="audit-filters">
              <div className="audit-search">
                <span className="search-icon"><Search size={14} /></span>
                <input
                  type="text"
                  placeholder="Search user, action, resource, or details..."
                  value={auditSearchTerm}
                  onChange={(e) => setAuditSearchTerm(e.target.value)}
                />
              </div>
              <select className="audit-filter-select" value={auditSeverity} onChange={(e) => setAuditSeverity(e.target.value)}>
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
              <select className="audit-filter-select" value={auditAction} onChange={(e) => setAuditAction(e.target.value)}>
                <option value="all">All Actions</option>
                {uniqueActions.map(action => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>
              <button className="export-audit-btn" onClick={handleExportAudit}>
                <Download size={12} /> Export CSV
              </button>
            </div>

            {/* Audit Table */}
            <div className="audit-table-wrapper">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>Details</th>
                    <th>Severity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedAuditLogs.map((log) => {
                    const severityStyle = getSeverityBadge(log.severity);
                    const SeverityIcon = severityStyle.icon;
                    return (
                      <tr key={log.id}>
                        <td className="audit-timestamp"><Clock size={10} /> {log.timestamp}</td>
                        <td className="audit-user">{log.user}</td>
                        <td className="audit-action">{log.action}</td>
                        <td className="audit-resource">{log.resource}</td>
                        <td className="audit-details" title={log.details}>{log.details}</td>
                        <td>
                          <span className="audit-severity-badge" style={{ background: severityStyle.bg, color: severityStyle.color }}>
                            <SeverityIcon size={8} /> {severityStyle.label}
                          </span>
                        </td>
                        <td>
                          <span className={`audit-status ${log.status}`}>
                            {log.status === "success" ? <CheckCircle size={8} /> : <XCircle size={8} />}
                            {log.status === "success" ? " Success" : " Failed"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Audit Pagination */}
            {auditTotalPages > 1 && (
              <div className="audit-pagination">
                <button 
                  className="page-btn" 
                  onClick={() => setAuditCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={auditCurrentPage === 1}
                >
                  <ChevronLeft size={10} /> Prev
                </button>
                <div className="page-numbers">
                  {Array.from({ length: Math.min(5, auditTotalPages) }, (_, i) => {
                    let pageNum;
                    if (auditTotalPages <= 5) {
                      pageNum = i + 1;
                    } else if (auditCurrentPage <= 3) {
                      pageNum = i + 1;
                    } else if (auditCurrentPage >= auditTotalPages - 2) {
                      pageNum = auditTotalPages - 4 + i;
                    } else {
                      pageNum = auditCurrentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        className={`page-num ${auditCurrentPage === pageNum ? "active" : ""}`}
                        onClick={() => setAuditCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button 
                  className="page-btn" 
                  onClick={() => setAuditCurrentPage(prev => Math.min(auditTotalPages, prev + 1))}
                  disabled={auditCurrentPage === auditTotalPages}
                >
                  Next <ChevronRight size={10} />
                </button>
              </div>
            )}

            {/* Compliance Info */}
            <div className="compliance-card">
              <div className="compliance-header">
                <Shield size={16} />
                <strong>Compliance Status</strong>
              </div>
              <div className="compliance-grid">
                <div className="compliance-item">
                  <span>SOX</span>
                  <span className="compliant"><CheckCircle size={8} /> Compliant</span>
                </div>
                <div className="compliance-item">
                  <span>GDPR</span>
                  <span className="compliant"><CheckCircle size={8} /> Compliant</span>
                </div>
                <div className="compliance-item">
                  <span>HIPAA</span>
                  <span className="compliant"><CheckCircle size={8} /> Compliant</span>
                </div>
                <div className="compliance-item">
                  <span>PCI DSS</span>
                  <span className="warning-status"><AlertTriangle size={8} /> Review Required</span>
                </div>
                <div className="compliance-item">
                  <span>ISO 27001</span>
                  <span className="compliant"><CheckCircle size={8} /> Compliant</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="reports-footer">
          <p>PDF / CSV / JSON Export | Automated Delivery | Custom Templates | Complete Audit Trail</p>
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
          --neon-cyan: 187 94% 43%;
        }

        .reports-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .reports-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .reports-title {
          font-size: 22px;
          font-weight: 700;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }

        .reports-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }

        .header-actions {
          display: flex;
          gap: 10px;
        }

        .schedule-btn {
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

        .schedule-btn:hover {
          background: hsla(187, 94%, 43%, 0.08);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        /* Tab Navigation */
        .tab-navigation {
          display: flex;
          gap: 4px;
          background: rgba(10, 10, 20, 0.6);
          border: 1px solid rgba(0,212,255,0.1);
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 20px;
          width: fit-content;
        }

        .tab-btn {
          background: transparent;
          border: none;
          padding: 8px 20px;
          border-radius: 8px;
          color: hsl(220 9% 60%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .tab-btn.active {
          background: hsla(187, 94%, 43%, 0.12);
          color: hsl(187 94% 43%);
        }

        .tab-btn:hover:not(.active) {
          background: rgba(255,255,255,0.03);
          color: hsl(0 0% 98%);
        }

        /* Report Generator */
        .generator-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 28px;
          transition: all 0.3s ease;
        }

        .generator-card:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .generator-card h3 {
          font-size: 12px;
          font-weight: 600;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-bottom: 16px;
          letter-spacing: 0.8px;
        }

        .generator-options {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: flex-end;
        }

        .option-group {
          flex: 1;
          min-width: 160px;
        }

        .option-group label {
          display: block;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          margin-bottom: 5px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .option-group select {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          border-radius: 8px;
          padding: 8px 12px;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
        }

        .option-group select option {
          background: #0d1117;
        }

        .generate-btn {
          background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
          border: none;
          padding: 8px 20px;
          border-radius: 40px;
          color: #050508;
          font-weight: 600;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .generate-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,212,255,0.3);
        }

        .generate-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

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
          color: white;
          margin-bottom: 4px;
          letter-spacing: 0.8px;
        }

        .section-header p {
          font-size: 11px;
          color: hsl(220 9% 46%);
        }

        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 10px;
        }

        .template-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s ease;
        }

        .template-card:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
          transform: translateY(-2px);
        }

        .template-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .template-info {
          flex: 1;
        }

        .template-info h4 {
          font-size: 12px;
          font-weight: 600;
          color: hsl(0 0% 98%);
        }

        .template-info p {
          font-size: 9px;
          color: hsl(220 9% 60%);
        }

        .template-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 4px 12px;
          border-radius: 20px;
          color: hsl(187 94% 43%);
          font-size: 9px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .template-btn:hover {
          background: hsla(187, 94%, 43%, 0.15);
        }

        .history-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 600px;
        }

        .history-table th {
          text-align: left;
          padding: 10px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .history-table td {
          padding: 9px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .report-name {
          font-weight: 500;
          color: hsl(0 0% 98%);
        }

        .date-cell, .size-cell {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
        }

        .format-badge {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .status-completed {
          color: #66ff66;
          font-size: 10px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .action-buttons {
          display: flex;
          gap: 6px;
        }

        .action-icon {
          background: hsla(0, 0%, 100%, 0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 4px 6px;
          border-radius: 6px;
          cursor: pointer;
          color: hsl(220 9% 60%);
          transition: all 0.2s;
        }

        .action-icon:hover {
          background: hsla(187, 94%, 43%, 0.1);
          color: hsl(187 94% 43%);
        }

        .settings-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          padding: 16px;
        }

        .setting-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
        }

        .setting-row:last-child {
          border-bottom: none;
        }

        .setting-info {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .setting-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 8px;
          color: hsl(187 94% 43%);
        }

        .setting-info strong {
          font-size: 12px;
          display: block;
          margin-bottom: 2px;
          color: hsl(0 0% 98%);
        }

        .setting-info p {
          font-size: 9px;
          color: hsl(220 9% 46%);
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 22px;
        }

        .toggle-switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .toggle-slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #2a2a3a;
          border-radius: 22px;
          transition: 0.2s;
        }

        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 3px;
          bottom: 3px;
          background-color: #e0e0e0;
          border-radius: 50%;
          transition: 0.2s;
        }

        input:checked + .toggle-slider {
          background-color: #00d4ff;
        }

        input:checked + .toggle-slider:before {
          transform: translateX(22px);
        }

        .setting-select, .setting-input {
          background: rgba(255,255,255,0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          border-radius: 8px;
          padding: 6px 12px;
          color: hsl(0 0% 98%);
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          min-width: 200px;
        }

        .setting-input::placeholder {
          color: hsl(220 9% 46%);
        }

        /* Audit Tab Styles */
        .audit-stats-row {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .audit-stat {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 100px;
          transition: all 0.3s ease;
        }

        .audit-stat:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .audit-stat-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 10px;
          color: hsl(187 94% 43%);
        }

        .audit-stat.critical .audit-stat-icon { color: #ff6666; }
        .audit-stat.warning .audit-stat-icon { color: #ffaa44; }
        .audit-stat.info .audit-stat-icon { color: #66ff66; }
        .audit-stat.users .audit-stat-icon { color: #c084fc; }

        .audit-stat-value {
          font-size: 22px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          letter-spacing: -0.3px;
        }

        .audit-stat-label {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .audit-filters {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          align-items: center;
        }

        .audit-search {
          flex: 1;
          min-width: 220px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          gap: 8px;
          transition: all 0.2s;
        }

        .audit-search:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .audit-search input {
          background: transparent;
          border: none;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          width: 100%;
          outline: none;
        }

        .audit-filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          transition: all 0.2s;
        }

        .audit-filter-select:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .export-audit-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 7px 16px;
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

        .export-audit-btn:hover {
          background: hsla(187, 94%, 43%, 0.15);
        }

        .audit-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          margin-bottom: 20px;
        }

        .audit-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 900px;
        }

        .audit-table th {
          text-align: left;
          padding: 12px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .audit-table td {
          padding: 10px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .audit-timestamp {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .audit-user {
          font-weight: 500;
          color: hsl(0 0% 98%);
        }

        .audit-action {
          color: hsl(187 94% 43%);
        }

        .audit-resource {
          font-size: 10px;
        }

        .audit-details {
          max-width: 250px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: hsl(220 9% 60%);
        }

        .audit-severity-badge {
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .audit-status {
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 20px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .audit-status.success {
          color: #66ff66;
        }

        .audit-status.failed {
          color: #ff6666;
        }

        .audit-pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .page-btn {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 14px;
          border-radius: 40px;
          color: hsl(0 0% 98%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s;
        }

        .page-btn:hover:not(:disabled) {
          background: hsla(187, 94%, 43%, 0.08);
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
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          width: 30px;
          height: 30px;
          border-radius: 50%;
          color: hsl(0 0% 98%);
          cursor: pointer;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .page-num:hover {
          background: hsla(187, 94%, 43%, 0.08);
        }

        .page-num.active {
          background: #00d4ff;
          border-color: #00d4ff;
          color: #050508;
        }

        .compliance-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          padding: 16px;
        }

        .compliance-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: hsl(187 94% 43%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
        }

        .compliance-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
        }

        .compliance-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .compliance-item span:first-child {
          font-size: 11px;
          font-weight: 600;
          color: hsl(220 9% 70%);
        }

        .compliant {
          color: #66ff66;
          font-size: 9px;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        .warning-status {
          color: #ffaa44;
          font-size: 9px;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        .reports-footer {
          text-align: center;
          padding: 20px 0 8px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
          margin-top: 20px;
        }

        @media (max-width: 1024px) {
          .reports-main {
            padding: 16px;
          }
          
          .generator-options {
            flex-direction: column;
          }
          
          .generate-btn {
            width: 100%;
          }
          
          .templates-grid {
            grid-template-columns: 1fr;
          }

          .audit-stats-row {
            flex-direction: column;
          }
          
          .audit-filters {
            flex-direction: column;
          }
          
          .audit-search {
            width: 100%;
          }
          
          .export-audit-btn {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 768px) {
          .reports-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .setting-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
          
          .setting-select, .setting-input {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}