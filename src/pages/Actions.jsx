import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import {
  Shield,
  ShieldOff,
  FileText,
  Search,
  Ticket,
  Plus,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  AlertTriangle,
  Clock,
  HardDrive,
  Network,
  Terminal,
  Activity,
  Play,
  Square,
  RotateCcw,
  Trash2,
  Lock,
  Unlock,
  Eye,
  Database,
  Server,
  Wifi,
  WifiOff,
  FolderOpen,
  Download,
  Ban,
  Circle,
  ChevronRight
} from "lucide-react";

export default function Actions() {
  const [selectedAction, setSelectedAction] = useState(null);
  const [showExecuteModal, setShowExecuteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFailureModal, setShowFailureModal] = useState(false);
  const [showReverseModal, setShowReverseModal] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionHistory, setActionHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [actionResult, setActionResult] = useState(null);
  
  // Form data for each action
  const [blockIpData, setBlockIpData] = useState({ ip: "", blockType: "both", duration: 24, isPermanent: false });
  const [unblockIpData, setUnblockIpData] = useState({ ip: "", reason: "" });
  const [isolateEndpointData, setIsolateEndpointData] = useState({ hostname: "", containmentLevel: "full", endpointDetails: null });
  const [releaseEndpointData, setReleaseEndpointData] = useState({ hostname: "", reason: "", endpointDetails: null });
  const [quarantineFileData, setQuarantineFileData] = useState({ endpoint: "", filePath: "", fileDetails: null });
  const [restoreFileData, setRestoreFileData] = useState({ endpoint: "", filePath: "", reason: "", fileDetails: null });
  const [startScanData, setStartScanData] = useState({ target: "", scanDepth: "quick" });
  const [createTicketData, setCreateTicketData] = useState({ title: "", priority: "high", description: "" });
  const [closeTicketData, setCloseTicketData] = useState({ ticketId: "", resolution: "mitigated" });
  
  // Dummy data for active scans
  const generateDummyScans = () => [
    { id: "SCN-20251125-089", target: "DESKTOP-FINANCE-03", ip: "192.168.10.45", type: "Full Scan", started: new Date(Date.now() - 3600000).toLocaleString(), progress: 42, filesScanned: 48234, totalFiles: 115000, threatsFound: 0, status: "running" },
    { id: "SCN-20251125-088", target: "SERVER-WEB-01", ip: "10.0.0.25", type: "Quick Scan", started: new Date(Date.now() - 1800000).toLocaleString(), progress: 95, filesScanned: 12450, totalFiles: 13100, threatsFound: 1, status: "running" },
    { id: "SCN-20251125-087", target: "LAPTOP-SALES-12", ip: "192.168.1.88", type: "Full Scan", started: new Date(Date.now() - 7200000).toLocaleString(), progress: 78, filesScanned: 89234, totalFiles: 114500, threatsFound: 3, status: "running" }
  ];

  const [activeScans, setActiveScans] = useState(generateDummyScans());
  const [showStopScanModal, setShowStopScanModal] = useState(false);
  const [scanToStop, setScanToStop] = useState(null);
  const [stopReason, setStopReason] = useState("");

  // Mock endpoint data for search
  const mockEndpoints = [
    { hostname: "DESKTOP-FINANCE-03", ip: "192.168.10.45", os: "Windows 11 Pro (22H2)", edr: "Wazuh v4.7.0", lastSeen: new Date().toLocaleString(), status: "online", isolatedAt: null },
    { hostname: "SERVER-WEB-01", ip: "10.0.0.25", os: "Windows Server 2022", edr: "Wazuh v4.7.0", lastSeen: new Date().toLocaleString(), status: "online", isolatedAt: null },
    { hostname: "LAPTOP-SALES-12", ip: "192.168.1.88", os: "Windows 11 Pro", edr: "Wazuh v4.7.0", lastSeen: new Date(Date.now() - 3600000).toLocaleString(), status: "offline", isolatedAt: new Date(Date.now() - 7200000).toLocaleString() }
  ];

  // Mock file details
  const getMockFileDetails = (filePath) => ({
    size: "2.4 MB",
    md5: "a3f5c8d9e2b1c4d5e6f7a8b9c0d1e2f3",
    sha256: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    created: new Date(Date.now() - 86400000).toLocaleString(),
    modified: new Date(Date.now() - 86400000).toLocaleString(),
    vtScore: "15/70",
    vtStatus: "Malicious"
  });

  // Generate dummy action history
  const generateDummyHistory = () => {
    const actions = ["Block IP Address", "Isolate Endpoint", "Quarantine File", "Start Scan", "Create Ticket"];
    const targets = ["185.142.53.12", "DESKTOP-FINANCE-03", "malware.exe", "SERVER-WEB-01", "Suspicious Activity Detected"];
    const statuses = ["completed", "completed", "failed", "completed", "pending"];
    const history = [];
    
    for (let i = 1; i <= 20; i++) {
      const date = new Date();
      date.setHours(date.getHours() - Math.floor(Math.random() * 48));
      history.push({
        id: i,
        action: actions[Math.floor(Math.random() * actions.length)],
        type: actions[Math.floor(Math.random() * actions.length)].toLowerCase().replace(/ /g, "_"),
        target: targets[Math.floor(Math.random() * targets.length)],
        timestamp: date.toISOString(),
        time: date.toLocaleTimeString(),
        date: date.toLocaleDateString(),
        status: statuses[Math.floor(Math.random() * statuses.length)],
        initiatedBy: ["Admin", "System", "Playbook", "Analyst"][Math.floor(Math.random() * 4)],
        actionId: `ACT-${String(i).padStart(4, '0')}`
      });
    }
    return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  };

  // Available actions - ONLY 5 ACTIONS with lucide icons
  const availableActions = [
    { id: "block_ip", name: "Block IP Address", icon: Ban, category: "Network", description: "Block malicious IP at firewall level", color: "#ff4444" },
    { id: "isolate_endpoint", name: "Isolate Endpoint", icon: WifiOff, category: "Endpoint", description: "Isolate compromised device from network", color: "#ff8800" },
    { id: "quarantine_file", name: "Quarantine File", icon: Trash2, category: "Endpoint", description: "Isolate suspicious file", color: "#00d4ff" },
    { id: "start_scan", name: "Start Scan", icon: Search, category: "Endpoint", description: "Initiate full system scan", color: "#c084fc" },
    { id: "create_ticket", name: "Create Ticket", icon: Ticket, category: "Management", description: "Create ticket in ITSM system", color: "#66ccff" }
  ];

  // Automated playbooks
  const playbooks = [
    { id: 1, name: "Brute Force Response", trigger: "5+ failed logins", actions: ["block_ip"], status: "active", lastRun: "2 min ago" },
    { id: 2, name: "Malware Containment", trigger: "Malware detection", actions: ["isolate_endpoint", "quarantine_file", "start_scan"], status: "active", lastRun: "15 min ago" },
    { id: 3, name: "Data Exfiltration", trigger: "Large outbound transfer", actions: ["block_ip", "create_ticket"], status: "active", lastRun: "1 hour ago" },
    { id: 4, name: "Suspicious Activity", trigger: "Abnormal behavior", actions: ["isolate_endpoint", "create_ticket"], status: "inactive", lastRun: "2 days ago" }
  ];

  const [history, setHistory] = useState([]);

  const toUiStatus = (status) => {
    if (status === "success") return "completed";
    if (status === "running") return "pending";
    return status || "pending";
  };

  const loadActionHistory = async () => {
    try {
      setLoadingHistory(true);
      const data = await api.listActions();
      if (data && data.rows && data.rows.length > 0) {
        const mapped = (data.rows || []).map((row) => ({
          id: row.action_id,
          action: row.action_type?.replaceAll("_", " ") || "action",
          type: row.action_type,
          target: row.target_entity || row.incident_title || "system",
          timestamp: row.created_at,
          time: new Date(row.created_at).toLocaleTimeString(),
          date: new Date(row.created_at).toLocaleDateString(),
          status: toUiStatus(row.status),
          initiatedBy: row.triggered_by_name || row.triggered_by_email || "System",
          actionId: `ACT-${row.action_id}`,
        }));
        setHistory(mapped);
        setActionHistory(mapped.slice(0, 10));
      } else {
        console.log("No data from database, using dummy history");
        const dummyHistory = generateDummyHistory();
        setHistory(dummyHistory);
        setActionHistory(dummyHistory.slice(0, 10));
      }
    } catch (error) {
      console.error("Failed to load actions, using dummy data", error);
      const dummyHistory = generateDummyHistory();
      setHistory(dummyHistory);
      setActionHistory(dummyHistory.slice(0, 10));
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadActionHistory();
  }, []);

  const handleExecuteAction = (action) => {
    setPendingAction(action);
    // Reset form data based on action
    if (action.id === "block_ip") setBlockIpData({ ip: "", blockType: "both", duration: 24, isPermanent: false });
    else if (action.id === "isolate_endpoint") setIsolateEndpointData({ hostname: "", containmentLevel: "full", endpointDetails: null });
    else if (action.id === "quarantine_file") setQuarantineFileData({ endpoint: "", filePath: "", fileDetails: null });
    else if (action.id === "start_scan") setStartScanData({ target: "", scanDepth: "quick" });
    else if (action.id === "create_ticket") setCreateTicketData({ title: "", priority: "high", description: "" });
    setShowExecuteModal(true);
  };

  const handleReverseAction = (action) => {
    setPendingAction(action);
    if (action.id === "block_ip") setUnblockIpData({ ip: "", reason: "" });
    else if (action.id === "isolate_endpoint") setReleaseEndpointData({ hostname: "", reason: "", endpointDetails: null });
    else if (action.id === "quarantine_file") setRestoreFileData({ endpoint: "", filePath: "", reason: "", fileDetails: null });
    else if (action.id === "create_ticket") setCloseTicketData({ ticketId: "", resolution: "mitigated" });
    setShowReverseModal(true);
  };

  const executeAction = async () => {
    let success = Math.random() > 0.2;
    let actionId = "";
    let target = "";
    let resultData = {};

    if (pendingAction.id === "block_ip") {
      target = blockIpData.ip;
      actionId = `BLK-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`;
      resultData = { expiresIn: blockIpData.isPermanent ? "Permanent" : `${blockIpData.duration} hours` };
    } 
    else if (pendingAction.id === "isolate_endpoint") {
      target = isolateEndpointData.hostname;
      actionId = `ISO-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`;
      resultData = { message: "All network traffic blocked" };
    }
    else if (pendingAction.id === "quarantine_file") {
      target = quarantineFileData.filePath.split('\\').pop();
      actionId = `QRN-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`;
      resultData = { message: "Hash blocked across all endpoints" };
    }
    else if (pendingAction.id === "start_scan") {
      target = startScanData.target;
      const newScan = {
        id: `SCN-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`,
        target: startScanData.target,
        ip: "192.168.10.45",
        type: startScanData.scanDepth === "quick" ? "Quick Scan" : "Full Scan",
        started: new Date().toLocaleString(),
        progress: 0,
        filesScanned: 0,
        totalFiles: startScanData.scanDepth === "quick" ? 13100 : 115000,
        threatsFound: 0,
        status: "running"
      };
      setActiveScans([newScan, ...activeScans]);
      actionId = newScan.id;
      resultData = { status: "Running" };
    }
    else if (pendingAction.id === "create_ticket") {
      target = createTicketData.title;
      actionId = `TKT-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(Math.random() * 1000)}`;
      resultData = { priority: createTicketData.priority };
    }

    if (success) {
      try {
        await api.createAction({
          actionType: pendingAction.id,
          executionMode: "manual",
          externalSystem: "IntelSOC",
          targetEntity: target,
          triggeredBy: null,
        });
      } catch (error) {
        console.error("Failed to persist action", error);
      }
      const newAction = {
        id: history.length + 1,
        action: pendingAction.name,
        type: pendingAction.id,
        target: target,
        timestamp: new Date().toISOString(),
        time: new Date().toLocaleTimeString(),
        date: new Date().toLocaleDateString(),
        status: "completed",
        initiatedBy: "Manual",
        actionId: actionId
      };
      setHistory([newAction, ...history]);
      setActionHistory([newAction, ...actionHistory].slice(0, 10));
      setActionResult({ success: true, actionId, target, resultData });
      setShowExecuteModal(false);
      setShowSuccessModal(true);
      loadActionHistory();
    } else {
      setActionResult({ success: false, target, error: "Operation failed. Please try again." });
      setShowExecuteModal(false);
      setShowFailureModal(true);
    }
  };

  const executeReverseAction = () => {
    let success = Math.random() > 0.2;
    
    if (success) {
      setShowReverseModal(false);
      setShowSuccessModal(true);
      setActionResult({ success: true, isReverse: true });
    } else {
      setShowReverseModal(false);
      setShowFailureModal(true);
      setActionResult({ success: false, error: "Reverse operation failed. Please try again." });
    }
  };

  const stopScan = () => {
    setActiveScans(activeScans.filter(scan => scan.id !== scanToStop.id));
    setShowStopScanModal(false);
    setScanToStop(null);
    setStopReason("");
    setShowSuccessModal(true);
    setActionResult({ success: true, message: `Scan ${scanToStop?.id} stopped successfully` });
  };

  const searchEndpoint = (hostname, isRelease = false) => {
    const endpoint = mockEndpoints.find(e => e.hostname === hostname);
    if (endpoint) {
      if (isRelease) {
        setReleaseEndpointData({ ...releaseEndpointData, endpointDetails: endpoint });
      } else {
        setIsolateEndpointData({ ...isolateEndpointData, endpointDetails: endpoint });
      }
    }
  };

  const searchFileDetails = (filePath) => {
    const details = getMockFileDetails(filePath);
    setQuarantineFileData({ ...quarantineFileData, fileDetails: details });
  };

  const handleRunPlaybook = (playbook) => {
    alert(`🚀 Playbook "${playbook.name}" triggered!\nActions: ${playbook.actions.length} actions will be executed.`);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "completed": return { bg: "rgba(68,170,68,0.15)", color: "#66ff66" };
      case "failed": return { bg: "rgba(255,68,68,0.15)", color: "#ff6666" };
      case "pending": return { bg: "rgba(255,136,0,0.15)", color: "#ffaa44" };
      default: return { bg: "rgba(136,136,136,0.15)", color: "#aaa" };
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "completed": return CheckCircle;
      case "failed": return XCircle;
      case "pending": return Clock;
      default: return AlertCircle;
    }
  };

  return (
    <div className="actions-container">
      <div className="actions-main">
        {/* Header */}
        <div className="actions-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 style={{ 
              fontSize: "20px", 
              fontWeight: "700", 
              color: "#f8fafc",
              letterSpacing: "-0.3px",
              margin: 0,
              fontFamily: "'Inter', sans-serif"
            }}>
              SECURITY ACTIONS
            </h1>
            <p style={{ 
              fontSize: "12px", 
              color: "hsl(220 9% 60%)",
              margin: "4px 0 0 0",
            }}>
              Automated Incident Response
            </p>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <Activity size={12} />
              <span>{history.filter(h => h.status === "completed").length} Today</span>
            </div>
            <button className="new-playbook-btn" onClick={() => alert("Create new playbook")}>
              <Plus size={12} /> New Playbook
            </button>
          </div>
        </div>

        {loadingHistory && <div className="loading-indicator"><RefreshCw size={14} className="spinner" /> Loading actions from database...</div>}

        {/* Quick Actions Grid */}
        <div className="section">
          <div className="section-header">
            <h2>QUICK RESPONSE</h2>
            <p>One-click security actions for immediate response</p>
          </div>
          <div className="actions-grid">
            {availableActions.map(action => {
              const ActionIcon = action.icon;
              return (
                <div key={action.id} className="action-card" onClick={() => handleExecuteAction(action)}>
                  <div className="action-card-icon" style={{ background: `${action.color}15`, color: action.color }}>
                    <ActionIcon size={20} />
                  </div>
                  <div className="action-card-info">
                    <h4>{action.name}</h4>
                    <p>{action.description}</p>
                    <span className="action-category">{action.category}</span>
                  </div>
                  <div className="action-card-execute">
                    <ChevronRight size={14} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Scans Feed */}
        <div className="section">
          <div className="section-header">
            <h2>Active Scans Feed</h2>
            <p>Real-time Scan Monitoring & Management</p>
          </div>
          <div className="active-scans-container">
            {activeScans.map(scan => (
              <div key={scan.id} className="scan-card">
                <div className="scan-header">
                  <span className={`scan-status ${scan.status === "running" ? "running" : "stopped"}`}>
                    <Circle size={8} fill={scan.status === "running" ? "#66ff66" : "#ff6666"} /> SCAN {scan.id}
                  </span>
                </div>
                <div className="scan-details">
                  <div><strong>Target:</strong> {scan.target} ({scan.ip})</div>
                  <div><strong>Type:</strong> {scan.type}</div>
                  <div><strong>Started:</strong> {scan.started}</div>
                  <div><strong>Progress:</strong> 
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${scan.progress}%` }}></div>
                    </div>
                    {scan.progress}%
                  </div>
                  <div><strong>Files Scanned:</strong> {scan.filesScanned.toLocaleString()} / {scan.totalFiles.toLocaleString()}</div>
                  <div><strong>Threats Found:</strong> {scan.threatsFound}</div>
                </div>
                <button className="stop-scan-btn" onClick={() => { setScanToStop(scan); setShowStopScanModal(true); }}>
                  <Square size={10} /> STOP SCAN
                </button>
              </div>
            ))}
            <div className="scans-actions">
              <button className="scans-action-btn" onClick={() => setActiveScans([])}><Square size={10} /> STOP ALL SCANS</button>
              <button className="scans-action-btn" onClick={() => alert("Exporting logs...")}><Download size={10} /> EXPORT SCAN LOGS</button>
            </div>
          </div>
        </div>

         {/* Action History */}
        <div className="section">
          <div className="section-header">
            <h2>Action History</h2>
            <p>Recent security actions and response logs</p>
          </div>
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr><th>Action</th><th>Target</th><th>Time</th><th>Date</th><th>By</th><th>Status</th><th>Reverse</th></tr>
              </thead>
              <tbody>
                {history.slice(0, 12).map(action => {
                  const statusStyle = getStatusColor(action.status);
                  const StatusIcon = getStatusIcon(action.status);
                  const actionDef = availableActions.find(a => a.name === action.action);
                  const ActionIcon = actionDef?.icon;
                  return (
                    <tr key={action.id}>
                      <td><div className="action-cell">{ActionIcon && <ActionIcon size={14} />}<span>{action.action}</span></div></td>
                      <td><code>{action.target}</code></td>
                      <td>{action.time}</td>
                      <td>{action.date}</td>
                      <td>{action.initiatedBy}</td>
                      <td><span className="status-badge" style={{ background: statusStyle.bg, color: statusStyle.color }}><StatusIcon size={8} /> {action.status}</span></td>
                      <td><button className="reverse-btn" onClick={() => handleReverseAction(actionDef)}><RotateCcw size={10} /> Reverse</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Automated Playbooks */}
        <div className="section">
          <div className="section-header">
            <h2>Automated Playbooks</h2>
            <p>Pre-configured response workflows triggered by security events</p>
          </div>
          <div className="playbooks-grid">
            {playbooks.map(playbook => (
              <div key={playbook.id} className={`playbook-card ${playbook.status}`}>
                <div className="playbook-header">
                  <div className="playbook-icon">
                    <Activity size={22} />
                  </div>
                  <div className="playbook-info">
                    <h4>{playbook.name}</h4>
                    <p>Trigger: {playbook.trigger}</p>
                  </div>
                  <span className={`playbook-status ${playbook.status}`}>
                    {playbook.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="playbook-actions">
                  <strong>Actions:</strong>
                  <div className="action-tags">
                    {playbook.actions.map(actionId => {
                      const action = availableActions.find(a => a.id === actionId);
                      const ActionIcon = action?.icon;
                      return <span key={actionId} className="action-tag">{ActionIcon && <ActionIcon size={8} />} {action?.name}</span>;
                    })}
                  </div>
                </div>
                <div className="playbook-footer">
                  <span className="last-run"><Clock size={8} /> Last: {playbook.lastRun}</span>
                  <button className="run-playbook-btn" onClick={() => handleRunPlaybook(playbook)}>
                    Run <ChevronRight size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

       

        {/* Footer */}
        <div className="actions-footer">
          <p>SOAR Platform | Automated Response | Firewall, EDR, SIEM Integration</p>
        </div>
      </div>

      {/* MODALS - Same structure but with updated icons */}
      {/* EXECUTE MODAL - BLOCK IP */}
      {showExecuteModal && pendingAction?.id === "block_ip" && (
        <div className="modal-overlay" onClick={() => setShowExecuteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Ban size={20} /><h3>BLOCK IP ADDRESS</h3><button className="modal-close" onClick={() => setShowExecuteModal(false)}>✕</button></div>
            <div className="modal-body">
              <p>Network Access Control - Layer 3 Response</p>
              <div className="form-group"><label>DESTINATION IP *</label><input type="text" placeholder="45.33.22.11" value={blockIpData.ip} onChange={(e) => setBlockIpData({...blockIpData, ip: e.target.value})} /></div>
              <div className="form-group"><label>BLOCK TYPE *</label>
                <div className="radio-group"><label><input type="radio" value="both" checked={blockIpData.blockType === "both"} onChange={() => setBlockIpData({...blockIpData, blockType: "both"})} /> Inbound & Outbound (Full block)</label></div>
                <div className="radio-group"><label><input type="radio" value="inbound" checked={blockIpData.blockType === "inbound"} onChange={() => setBlockIpData({...blockIpData, blockType: "inbound"})} /> Inbound Only</label></div>
                <div className="radio-group"><label><input type="radio" value="outbound" checked={blockIpData.blockType === "outbound"} onChange={() => setBlockIpData({...blockIpData, blockType: "outbound"})} /> Outbound Only</label></div>
              </div>
              <div className="form-group"><label>DURATION</label>
                <div className="radio-group"><label><input type="radio" checked={!blockIpData.isPermanent} onChange={() => setBlockIpData({...blockIpData, isPermanent: false})} /> Temporary <input type="number" min="1" max="168" value={blockIpData.duration} onChange={(e) => setBlockIpData({...blockIpData, duration: e.target.value})} disabled={blockIpData.isPermanent} style={{width: "60px", marginLeft: "5px"}} /> Hours</label></div>
                <div className="radio-group"><label><input type="radio" checked={blockIpData.isPermanent} onChange={() => setBlockIpData({...blockIpData, isPermanent: true})} /> Permanent</label></div>
              </div>
            </div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowExecuteModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeAction}>BLOCK</button></div>
          </div>
        </div>
      )}

      {/* EXECUTE MODAL - ISOLATE ENDPOINT */}
      {showExecuteModal && pendingAction?.id === "isolate_endpoint" && (
        <div className="modal-overlay" onClick={() => setShowExecuteModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><WifiOff size={20} /><h3>ISOLATE ENDPOINT</h3><button className="modal-close" onClick={() => setShowExecuteModal(false)}>✕</button></div>
            <div className="modal-body">
              <p>Host Isolation - Containment Response</p>
              <div className="form-group"><label>ENDPOINT NAME / HOSTNAME *</label><input type="text" placeholder="DESKTOP-FINANCE-03" value={isolateEndpointData.hostname} onChange={(e) => { setIsolateEndpointData({...isolateEndpointData, hostname: e.target.value}); searchEndpoint(e.target.value); }} /><button className="search-btn" onClick={() => searchEndpoint(isolateEndpointData.hostname)}><Search size={10} /> SEARCH ENDPOINTS</button></div>
              {isolateEndpointData.endpointDetails && (<div className="details-box"><strong>ENDPOINT DETAILS</strong><div>IP Address: {isolateEndpointData.endpointDetails.ip}</div><div>OS Version: {isolateEndpointData.endpointDetails.os}</div><div>EDR Agent: {isolateEndpointData.endpointDetails.edr}</div><div>Last Seen: {isolateEndpointData.endpointDetails.lastSeen}</div><div>Status: {isolateEndpointData.endpointDetails.status === "online" ? <><Wifi size={8} /> Online</> : <><WifiOff size={8} /> Offline</>}</div></div>)}
              <div className="form-group"><label>CONTAINMENT LEVEL *</label>
                <div className="radio-group"><label><input type="radio" value="full" checked={isolateEndpointData.containmentLevel === "full"} onChange={() => setIsolateEndpointData({...isolateEndpointData, containmentLevel: "full"})} /> Full Block (All network - Most secure)</label></div>
                <div className="radio-group"><label><input type="radio" value="soc" checked={isolateEndpointData.containmentLevel === "soc"} onChange={() => setIsolateEndpointData({...isolateEndpointData, containmentLevel: "soc"})} /> Keep SOC Access (Maintain management channel)</label></div>
              </div>
            </div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowExecuteModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeAction}>ISOLATE</button></div>
          </div>
        </div>
      )}

      {/* EXECUTE MODAL - QUARANTINE FILE */}
      {showExecuteModal && pendingAction?.id === "quarantine_file" && (
        <div className="modal-overlay" onClick={() => setShowExecuteModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Trash2 size={20} /><h3>QUARANTINE FILE</h3><button className="modal-close" onClick={() => setShowExecuteModal(false)}>✕</button></div>
            <div className="modal-body">
              <p>File System Response</p>
              <div className="form-group"><label>ENDPOINT *</label><select value={quarantineFileData.endpoint} onChange={(e) => setQuarantineFileData({...quarantineFileData, endpoint: e.target.value})}><option value="">Select endpoint</option><option>DESKTOP-FINANCE-03 (192.168.10.45) - Online</option><option>SERVER-WEB-01 (10.0.0.25) - Online</option><option>LAPTOP-SALES-12 (192.168.1.88) - Offline</option></select></div>
              <div className="form-group"><label>FILE PATH *</label><input type="text" placeholder="C:\Users\finance\Downloads\invoice_2024.exe" value={quarantineFileData.filePath} onChange={(e) => { setQuarantineFileData({...quarantineFileData, filePath: e.target.value}); searchFileDetails(e.target.value); }} /><button className="search-btn" onClick={() => searchFileDetails(quarantineFileData.filePath)}><FolderOpen size={10} /> BROWSE FILES ON ENDPOINT</button></div>
              {quarantineFileData.fileDetails && (<div className="details-box"><strong>FILE DETAILS</strong><div>File Size: {quarantineFileData.fileDetails.size}</div><div>MD5 Hash: {quarantineFileData.fileDetails.md5}</div><div>SHA256 Hash: {quarantineFileData.fileDetails.sha256}</div><div>Created Date: {quarantineFileData.fileDetails.created}</div><div>Modified Date: {quarantineFileData.fileDetails.modified}</div><div>VirusTotal: <Shield size={8} /> {quarantineFileData.fileDetails.vtScore} ({quarantineFileData.fileDetails.vtStatus})</div></div>)}
            </div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowExecuteModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeAction}>QUARANTINE</button></div>
          </div>
        </div>
      )}

      {/* EXECUTE MODAL - START SCAN */}
      {showExecuteModal && pendingAction?.id === "start_scan" && (
        <div className="modal-overlay" onClick={() => setShowExecuteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Search size={20} /><h3>START SCAN</h3><button className="modal-close" onClick={() => setShowExecuteModal(false)}>✕</button></div>
            <div className="modal-body">
              <p>Endpoint Detection & Response</p>
              <div className="form-group"><label>TARGET HOSTNAME *</label><input type="text" placeholder="DESKTOP-FINANCE-03" value={startScanData.target} onChange={(e) => setStartScanData({...startScanData, target: e.target.value})} /><button className="search-btn"><Search size={10} /> SEARCH ENDPOINTS</button></div>
              <div className="form-group"><label>SCAN DEPTH *</label>
                <div className="radio-group"><label><input type="radio" value="quick" checked={startScanData.scanDepth === "quick"} onChange={() => setStartScanData({...startScanData, scanDepth: "quick"})} /> Quick (Critical areas - ~2 min)</label></div>
                <div className="radio-group"><label><input type="radio" value="full" checked={startScanData.scanDepth === "full"} onChange={() => setStartScanData({...startScanData, scanDepth: "full"})} /> Full (Complete system - ~20 min)</label></div>
              </div>
            </div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowExecuteModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeAction}>SCAN</button></div>
          </div>
        </div>
      )}

      {/* EXECUTE MODAL - CREATE TICKET */}
      {showExecuteModal && pendingAction?.id === "create_ticket" && (
        <div className="modal-overlay" onClick={() => setShowExecuteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Ticket size={20} /><h3>CREATE TICKET</h3><button className="modal-close" onClick={() => setShowExecuteModal(false)}>✕</button></div>
            <div className="modal-body">
              <p>Incident Tracking</p>
              <div className="form-group"><label>TITLE *</label><input type="text" placeholder="Suspicious outbound traffic detected" value={createTicketData.title} onChange={(e) => setCreateTicketData({...createTicketData, title: e.target.value})} /></div>
              <div className="form-group"><label>PRIORITY *</label><div className="radio-group"><label><input type="radio" value="high" checked={createTicketData.priority === "high"} onChange={() => setCreateTicketData({...createTicketData, priority: "high"})} /> High</label><label><input type="radio" value="medium" checked={createTicketData.priority === "medium"} onChange={() => setCreateTicketData({...createTicketData, priority: "medium"})} /> Medium</label><label><input type="radio" value="low" checked={createTicketData.priority === "low"} onChange={() => setCreateTicketData({...createTicketData, priority: "low"})} /> Low</label></div></div>
              <div className="form-group"><label>DESCRIPTION</label><textarea placeholder="Anomaly detected from IP 45.33.22.11 to C2 endpoint" value={createTicketData.description} onChange={(e) => setCreateTicketData({...createTicketData, description: e.target.value})} rows="3"></textarea></div>
            </div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowExecuteModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeAction}>CREATE</button></div>
          </div>
        </div>
      )}

      {/* REVERSE MODAL - UNBLOCK IP */}
      {showReverseModal && pendingAction?.id === "block_ip" && (
        <div className="modal-overlay" onClick={() => setShowReverseModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Unlock size={20} /><h3>UNBLOCK IP</h3><button className="modal-close" onClick={() => setShowReverseModal(false)}>✕</button></div>
            <div className="modal-body"><p>Remove Network Restriction</p><div className="form-group"><label>IP ADDRESS *</label><input type="text" placeholder="45.33.22.11" value={unblockIpData.ip} onChange={(e) => setUnblockIpData({...unblockIpData, ip: e.target.value})} /></div><div className="form-group"><label>REASON</label><input type="text" placeholder="Threat mitigated / False positive" value={unblockIpData.reason} onChange={(e) => setUnblockIpData({...unblockIpData, reason: e.target.value})} /></div></div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowReverseModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeReverseAction}>UNBLOCK</button></div>
          </div>
        </div>
      )}

      {/* REVERSE MODAL - RELEASE ENDPOINT */}
      {showReverseModal && pendingAction?.id === "isolate_endpoint" && (
        <div className="modal-overlay" onClick={() => setShowReverseModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Wifi size={20} /><h3>RELEASE ENDPOINT</h3><button className="modal-close" onClick={() => setShowReverseModal(false)}>✕</button></div>
            <div className="modal-body"><p>Restore Network Access</p><div className="form-group"><label>ENDPOINT NAME / HOSTNAME *</label><input type="text" placeholder="DESKTOP-FINANCE-03" value={releaseEndpointData.hostname} onChange={(e) => { setReleaseEndpointData({...releaseEndpointData, hostname: e.target.value}); searchEndpoint(e.target.value, true); }} /><button className="search-btn" onClick={() => searchEndpoint(releaseEndpointData.hostname, true)}><Search size={10} /> SEARCH ENDPOINTS</button></div>
            {releaseEndpointData.endpointDetails && (<div className="details-box"><strong>ENDPOINT DETAILS</strong><div>IP Address: {releaseEndpointData.endpointDetails.ip}</div><div>OS Version: {releaseEndpointData.endpointDetails.os}</div><div>EDR Agent: {releaseEndpointData.endpointDetails.edr}</div><div>Isolated At: {releaseEndpointData.endpointDetails.isolatedAt || "N/A"}</div><div>Status: <WifiOff size={8} /> Network Blocked</div></div>)}
            <div className="form-group"><label>RELEASE REASON *</label><input type="text" placeholder="Threat contained / Investigation complete" value={releaseEndpointData.reason} onChange={(e) => setReleaseEndpointData({...releaseEndpointData, reason: e.target.value})} /></div></div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowReverseModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeReverseAction}>RELEASE</button></div>
          </div>
        </div>
      )}

      {/* REVERSE MODAL - RESTORE FILE */}
      {showReverseModal && pendingAction?.id === "quarantine_file" && (
        <div className="modal-overlay" onClick={() => setShowReverseModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><RotateCcw size={20} /><h3>RESTORE FILE</h3><button className="modal-close" onClick={() => setShowReverseModal(false)}>✕</button></div>
            <div className="modal-body"><p>Reverse Quarantine - Restore to Original Location</p><div className="form-group"><label>ENDPOINT *</label><select value={restoreFileData.endpoint} onChange={(e) => setRestoreFileData({...restoreFileData, endpoint: e.target.value})}><option value="">Select endpoint</option><option>DESKTOP-FINANCE-03</option><option>SERVER-WEB-01</option></select></div><div className="form-group"><label>FILE PATH *</label><input type="text" placeholder="C:\Users\finance\Downloads\invoice_2024.exe" value={restoreFileData.filePath} onChange={(e) => setRestoreFileData({...restoreFileData, filePath: e.target.value})} /></div><div className="form-group"><label>RESTORE REASON *</label><input type="text" placeholder="False positive - Legitimate file confirmed" value={restoreFileData.reason} onChange={(e) => setRestoreFileData({...restoreFileData, reason: e.target.value})} /></div></div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowReverseModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeReverseAction}>RESTORE</button></div>
          </div>
        </div>
      )}

      {/* REVERSE MODAL - CLOSE TICKET */}
      {showReverseModal && pendingAction?.id === "create_ticket" && (
        <div className="modal-overlay" onClick={() => setShowReverseModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><CheckCircle size={20} /><h3>CLOSE TICKET</h3><button className="modal-close" onClick={() => setShowReverseModal(false)}>✕</button></div>
            <div className="modal-body"><p>Resolve Incident</p><div className="form-group"><label>TICKET ID *</label><input type="text" placeholder="TKT-20251125-045" value={closeTicketData.ticketId} onChange={(e) => setCloseTicketData({...closeTicketData, ticketId: e.target.value})} /></div><div className="form-group"><label>RESOLUTION *</label><div className="radio-group"><label><input type="radio" value="mitigated" checked={closeTicketData.resolution === "mitigated"} onChange={() => setCloseTicketData({...closeTicketData, resolution: "mitigated"})} /> Mitigated</label><label><input type="radio" value="false-positive" checked={closeTicketData.resolution === "false-positive"} onChange={() => setCloseTicketData({...closeTicketData, resolution: "false-positive"})} /> False Positive</label><label><input type="radio" value="no-action" checked={closeTicketData.resolution === "no-action"} onChange={() => setCloseTicketData({...closeTicketData, resolution: "no-action"})} /> No Action Required</label></div></div></div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowReverseModal(false)}>CANCEL</button><button className="modal-confirm" onClick={executeReverseAction}>CLOSE</button></div>
          </div>
        </div>
      )}

      {/* STOP SCAN CONFIRMATION MODAL */}
      {showStopScanModal && scanToStop && (
        <div className="modal-overlay" onClick={() => setShowStopScanModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><Square size={20} /><h3>STOP SCAN CONFIRMATION</h3><button className="modal-close" onClick={() => setShowStopScanModal(false)}>✕</button></div>
            <div className="modal-body"><p>Are you sure you want to stop this scan?</p><div className="details-box"><div>Scan ID: {scanToStop.id}</div><div>Target: {scanToStop.target}</div><div>Progress: {scanToStop.progress}% completed</div></div><p className="warning"><AlertTriangle size={12} /> Warning: Stopping will leave {100 - scanToStop.progress}% of files unchecked</p><div className="form-group"><label>Reason (Optional):</label><input type="text" placeholder="Performance impact on critical system" value={stopReason} onChange={(e) => setStopReason(e.target.value)} /></div></div>
            <div className="modal-footer"><button className="modal-cancel" onClick={() => setShowStopScanModal(false)}>CANCEL</button><button className="modal-confirm" onClick={stopScan}>STOP</button></div>
          </div>
        </div>
      )}

      {/* SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="modal-overlay" onClick={() => setShowSuccessModal(false)}>
          <div className="modal-content success-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header success"><CheckCircle size={20} /><h3>SUCCESS</h3></div>
            <div className="modal-body"><p>{actionResult?.isReverse ? "Reverse operation completed successfully" : `${actionResult?.target} ${pendingAction?.name.toLowerCase()} successfully`}</p>{actionResult?.actionId && <div className="details-box"><div>Action ID: {actionResult.actionId}</div>{actionResult?.resultData?.expiresIn && <div>Block expires in: {actionResult.resultData.expiresIn}</div>}{actionResult?.resultData?.priority && <div>Priority: {actionResult.resultData.priority.toUpperCase()}</div>}</div>}</div>
            <div className="modal-footer"><button className="modal-confirm success-btn" onClick={() => setShowSuccessModal(false)}>DONE</button></div>
          </div>
        </div>
      )}

      {/* FAILURE MODAL */}
      {showFailureModal && (
        <div className="modal-overlay" onClick={() => setShowFailureModal(false)}>
          <div className="modal-content failure-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header failure"><XCircle size={20} /><h3>FAILURE</h3></div>
            <div className="modal-body"><p>Failed to {actionResult?.isReverse ? "reverse action" : `${pendingAction?.name.toLowerCase()} ${actionResult?.target || ""}`}</p><div className="details-box error"><div>Error: {actionResult?.error || "Operation failed. Please try again."}</div></div></div>
            <div className="modal-footer"><button className="modal-confirm retry-btn" onClick={() => { setShowFailureModal(false); if (pendingAction) handleExecuteAction(pendingAction); }}>RETRY</button></div>
          </div>
        </div>
      )}

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        :root {
          --background: 220 20% 4%;
          --foreground: 0 0% 98%;
          --card: 220 18% 8%;
          --neon-cyan: 187 94% 43%;
        }
        
        .actions-container { display: flex; min-height: 100vh; background: hsl(220 20% 4%); font-family: 'Inter', 'SF Mono', monospace, system-ui; }
        .actions-main { flex: 1; padding: 20px 24px; background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%); }
        
        .actions-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 24px; }
        .actions-title { font-size: 20px; font-weight: 700; color: #f8fafc; font-family: 'Inter', sans-serif; letter-spacing: -0.3px; }
        .actions-subtitle { color: hsl(220 9% 60%); font-size: 12px; margin-top: 4px; font-family: 'SF Mono', monospace; } 
        
        .header-stats { display: flex; gap: 10px; align-items: center; }
        .stat-badge { background: hsla(187, 94%, 43%, 0.08); border: 1px solid hsla(187, 94%, 43%, 0.15); padding: 6px 14px; border-radius: 40px; font-size: 11px; color: hsl(187 94% 43%); display: flex; align-items: center; gap: 6px; }
        .new-playbook-btn { background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%); border: none; padding: 6px 18px; border-radius: 40px; color: #050508; font-weight: 600; font-size: 11px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
        
        .loading-indicator { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; color: hsl(220 9% 60%); font-size: 11px; }
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        .section { margin-bottom: 28px; }
        .section-header { margin-bottom: 14px; }
        .section-header h2 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: white ; margin-bottom: 4px; letter-spacing: 0.8px; }
        .section-header p { font-size: 11px; color: hsl(220 9% 46%); }
        
        .actions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
        .action-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 12px; display: flex; align-items: center; gap: 12px; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
       .action-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); transform: translateY(-2px); }
        .action-card-icon { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 10px; flex-shrink: 0; }
        .action-card-info { flex: 1; }
        .action-card-info h4 { font-size: 13px; font-weight: 600; margin-bottom: 3px; color: hsl(0 0% 98%); }
        .action-card-info p { font-size: 9px; color: hsl(220 9% 60%); margin-bottom: 4px; }
        .action-category { font-size: 8px; font-family: 'SF Mono', monospace; background: hsla(0, 0%, 100%, 0.05); padding: 2px 6px; border-radius: 20px; color: hsl(220 9% 70%); }
        .action-card-execute { opacity: 0.4; transition: opacity 0.2s; color: hsl(187 94% 43%); }
        .action-card:hover .action-card-execute { opacity: 1; }
        
        .active-scans-container { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 14px; padding: 16px; }
        .scan-card { background: hsla(187, 94%, 43%, 0.05); border-radius: 10px; padding: 12px; margin-bottom: 12px; }
        .scan-header { margin-bottom: 10px; font-weight: 600; font-size: 11px; display: flex; align-items: center; gap: 6px; }
        .scan-status { color: #66ff66; display: flex; align-items: center; gap: 4px; }
        .scan-details { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; font-size: 11px; margin-bottom: 10px; color: hsl(220 9% 70%); }
        .progress-bar { background: rgba(255,255,255,0.1); height: 6px; border-radius: 3px; overflow: hidden; margin-top: 4px; }
        .progress-fill { background: #00d4ff; height: 100%; border-radius: 3px; transition: width 0.3s; }
        .stop-scan-btn { background: rgba(255,68,68,0.15); border: 1px solid rgba(255,68,68,0.3); padding: 5px 12px; border-radius: 20px; color: #ff6666; font-size: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
        .scans-actions { display: flex; gap: 10px; margin-top: 12px; }
        .scans-action-btn { background: hsla(187, 94%, 43%, 0.08); border: 1px solid hsla(187, 94%, 43%, 0.15); padding: 6px 12px; border-radius: 20px; color: hsl(187 94% 43%); font-size: 10px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
        
        .playbooks-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 12px; }
        .playbook-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); backdrop-filter: blur(10px); border: 1px solid hsl(220 14% 18%); border-radius: 14px; padding: 14px; transition: all 0.3s ease; }
        .playbook-card:hover { border-color: hsla(187, 94%, 43%, 0.3); transform: translateY(-2px); }
        .playbook-card.inactive { opacity: 0.6; }
        .playbook-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .playbook-icon { color: hsl(187 94% 43%); }
        .playbook-info h4 { font-size: 13px; font-weight: 600; color: hsl(0 0% 98%); }
        .playbook-info p { font-size: 9px; color: hsl(220 9% 60%); }
        .playbook-status { margin-left: auto; padding: 2px 8px; border-radius: 20px; font-size: 8px; font-family: 'SF Mono', monospace; }
        .playbook-status.active { background: rgba(68,170,68,0.15); color: #66ff66; }
        .playbook-status.inactive { background: rgba(136,136,136,0.15); color: #aaa; }
        .playbook-actions { margin-bottom: 10px; }
        .playbook-actions strong { font-size: 9px; color: hsl(220 9% 60%); display: block; margin-bottom: 5px; }
        .action-tags { display: flex; flex-wrap: wrap; gap: 5px; }
        .action-tag { background: hsla(187, 94%, 43%, 0.08); padding: 2px 6px; border-radius: 20px; font-size: 8px; color: hsl(187 94% 43%); display: inline-flex; align-items: center; gap: 3px; }
        .playbook-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid hsla(187, 94%, 43%, 0.08); }
        .last-run { font-size: 8px; color: hsl(220 9% 46%); display: flex; align-items: center; gap: 3px; }
        .run-playbook-btn { background: hsla(187, 94%, 43%, 0.08); border: 1px solid hsla(187, 94%, 43%, 0.15); padding: 3px 10px; border-radius: 20px; color: hsl(187 94% 43%); font-size: 9px; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; }
        
        .history-table-wrapper { overflow-x: auto; background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 14px; }
        .history-table { width: 100%; border-collapse: collapse; font-size: 11px; min-width: 800px; }
        .history-table th { text-align: left; padding: 10px 12px; color: hsl(220 9% 60%); font-weight: 500; font-family: 'SF Mono', monospace; border-bottom: 1px solid hsla(187, 94%, 43%, 0.08); font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
        .history-table td { padding: 9px 12px; border-bottom: 1px solid hsla(187, 94%, 43%, 0.05); color: hsl(220 9% 70%); }
        .action-cell { display: flex; align-items: center; gap: 6px; }
        .status-badge { padding: 2px 8px; border-radius: 20px; font-size: 9px; font-weight: 500; display: inline-flex; align-items: center; gap: 4px; }
        .reverse-btn { background: hsla(187, 94%, 43%, 0.08); border: 1px solid hsla(187, 94%, 43%, 0.15); padding: 4px 10px; border-radius: 20px; color: hsl(187 94% 43%); font-size: 9px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
        code { font-family: 'SF Mono', monospace; font-size: 10px; background: hsla(187, 94%, 43%, 0.05); padding: 2px 6px; border-radius: 4px; color: hsl(187 94% 43%); }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: #0d1117; border: 1px solid rgba(0,212,255,0.2); border-radius: 20px; width: 90%; max-width: 500px; overflow: hidden; }
        .modal-large { max-width: 700px; }
        .modal-header { display: flex; align-items: center; gap: 10px; padding: 16px 20px; background: rgba(0,0,0,0.3); border-bottom: 1px solid rgba(0,212,255,0.1); position: relative; }
        .modal-header h3 { font-size: 16px; font-weight: 600; color: #e0e0e0; flex: 1; }
        .modal-close { background: none; border: none; color: #8b8b9b; font-size: 18px; cursor: pointer; position: absolute; right: 20px; top: 16px; }
        .modal-body { padding: 20px; max-height: 60vh; overflow-y: auto; }
        .modal-body p { font-size: 11px; color: #a0a0b0; margin-bottom: 14px; }
        .form-group { margin-bottom: 16px; }
        .form-group label { display: block; font-size: 11px; font-weight: 600; color: #c0c0d0; margin-bottom: 6px; font-family: 'SF Mono', monospace; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; background: rgba(255,255,255,0.04); border: 1px solid rgba(0,212,255,0.15); border-radius: 8px; padding: 8px 12px; color: #e0e0e0; font-size: 11px; font-family: 'SF Mono', monospace; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #00d4ff; }
        .radio-group { margin-bottom: 8px; }
        .radio-group label { font-weight: normal; display: inline-flex; align-items: center; gap: 8px; margin-right: 20px; cursor: pointer; }
        .radio-group input[type="radio"] { width: auto; margin-right: 4px; }
        .search-btn { background: rgba(0,212,255,0.08); border: 1px solid rgba(0,212,255,0.15); padding: 6px 12px; border-radius: 8px; color: #00d4ff; font-size: 10px; cursor: pointer; margin-top: 6px; display: inline-flex; align-items: center; gap: 4px; }
        .details-box { background: rgba(0,212,255,0.05); border-radius: 10px; padding: 10px; margin: 12px 0; font-size: 10px; }
        .details-box strong { display: block; margin-bottom: 6px; color: #00d4ff; }
        .details-box div { margin-bottom: 4px; color: #a0a0b0; }
        .warning { color: #ffaa44; display: flex; align-items: center; gap: 6px; }
        .modal-footer { display: flex; gap: 12px; padding: 16px 20px; border-top: 1px solid rgba(0,212,255,0.1); }
        .modal-cancel { flex: 1; background: rgba(255,255,255,0.05); border: none; padding: 8px; border-radius: 40px; color: #a0a0b0; cursor: pointer; font-size: 11px; }
        .modal-confirm { flex: 1; background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%); border: none; padding: 8px; border-radius: 40px; color: white; font-weight: 600; font-size: 11px; cursor: pointer; }
        .success-modal .modal-header.success { background: rgba(68,170,68,0.1); border-bottom-color: rgba(68,170,68,0.3); }
        .success-modal .modal-icon { color: #66ff66; }
        .success-btn { background: linear-gradient(135deg, #44aa44 0%, #228822 100%); }
        .failure-modal .modal-header.failure { background: rgba(255,68,68,0.1); border-bottom-color: rgba(255,68,68,0.3); }
        .retry-btn { background: linear-gradient(135deg, #ff8800 0%, #cc6600 100%); }
        
        .actions-footer { text-align: center; padding: 20px 0 8px; font-size: 9px; font-family: 'SF Mono', monospace; color: hsl(220 9% 46%); border-top: 1px solid hsla(187, 94%, 43%, 0.08); }
        
        @media (max-width: 1024px) { .actions-main { padding: 16px; } .actions-grid { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .actions-header { flex-direction: column; align-items: flex-start; } .playbooks-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}