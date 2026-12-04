import { useState } from "react";
import {useSocTheme} from "../SocTheme";
import Sidebar from "../components/Sidebar";
import {
  User,
  Shield,
  Settings as SettingsIcon,
  Bell,
  Plug,
  Key,
  Save,
  Eye,
  EyeOff,
  Monitor,
  Globe,
  Clock,
  HardDrive,
  Mail,
  AlertTriangle,
  CheckCircle,
  Lock,
  Unlock,
  Server,
  Database,
  Wifi,
  RefreshCw,
  ChevronRight,
  Activity,
  Smartphone,
  Laptop,
  Tablet,
  MapPin,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  Moon,
  Sun,
  Users,
  Calendar,
  FileText,
  Zap,
  ShieldCheck,
  Fingerprint,
  KeyRound
} from "lucide-react";

export default function Settings() {
  const {mode,theme,setMode}=useSocTheme();
  const [activeTab, setActiveTab] = useState("profile");
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState({
    systemName: "IntelSOC",
    timezone: "UTC+5",
    logRetention: "90",
    emailAlerts: true,
    emailAddress: "admin@intelsoc.com",
    criticalAlertsOnly: false,
    dailyDigest: true,
    mfaEnabled: true,
    sessionTimeout: "30",
    maxLoginAttempts: "5",
    ipWhitelist: "192.168.1.0/24, 10.0.0.0/8",
    abuseipdbKey: "••••••••••••••••",
    virustotalKey: "••••••••••••••••",
    alienvaultKey: "••••••••••••••••",
    fullName: "SOC Administrator",
    role: "Security Administrator",
    department: "Security Operations Center",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const handleChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = () => {
    alert("Settings saved successfully!");
  };

  const handleTestConnection = (service) => {
    alert(`Testing ${service}... Connection successful!`);
  };

  const handleUpdatePassword = () => {
    if (settings.newPassword !== settings.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }
    alert("Password updated successfully!");
    setSettings({ ...settings, currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Shield },
    { id: "system", label: "System", icon: SettingsIcon },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "integrations", label: "Integrations", icon: Plug },
    { id: "api", label: "API Keys", icon: Key }
  ];

  return (
    <div className="settings-container">
      {/* <Sidebar /> */}
      
      <div className="settings-main">
        {/* Header */}
        <div className="settings-header">
          <div>
            <h1 className="settings-title">SETTINGS</h1>
            <p className="settings-subtitle">Manage your system configuration</p>
          </div>
          <button className="save-btn" onClick={handleSave}>
            <Save size={12} /> Save Changes
          </button>
        </div>

        {/* Tabs */}
        <div className="settings-tabs">
          {tabs.map(tab => {
            const TabIcon = tab.icon;
            return (
              <button 
                key={tab.id}
                className={`tab ${activeTab === tab.id ? "active" : ""}`} 
                onClick={() => setActiveTab(tab.id)}
              >
                <TabIcon size={12} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Profile Settings */}
        {activeTab === "profile" && (
          <div className="settings-section">
            <div className="settings-card">
              <div className="profile-header">
                <div className="profile-pic-avatar">
                  <User size={32} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="profile-name">{settings.fullName}</h3>
                  <p className="profile-email">{settings.emailAddress}</p>
                </div>
              </div>

              <div className="profile-fields">
                <div className="setting-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    value={settings.fullName} 
                    onChange={(e) => handleChange("fullName", e.target.value)} 
                  />
                </div>
                <div className="setting-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    value={settings.emailAddress} 
                    onChange={(e) => handleChange("emailAddress", e.target.value)} 
                  />
                </div>
                <div className="setting-group">
                  <label>Role</label>
                  <input 
                    type="text" 
                    value={settings.role} 
                    readOnly 
                    className="readonly"
                  />
                </div>
                <div className="setting-group">
                  <label>Department</label>
                  <input 
                    type="text" 
                    value={settings.department} 
                    onChange={(e) => handleChange("department", e.target.value)} 
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === "security" && (
          <div className="settings-section">
            {/* Password Section */}
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Lock size={20} strokeWidth={1.5} />
                </div>
                <h3>Password</h3>
              </div>
              <div className="setting-group">
                <label>Current Password</label>
                <div className="password-input-wrapper">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={settings.currentPassword}
                    onChange={(e) => handleChange("currentPassword", e.target.value)}
                    placeholder="Enter current password"
                  />
                  <button 
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div className="password-grid">
                <div className="setting-group">
                  <label>New Password</label>
                  <input 
                    type="password"
                    value={settings.newPassword}
                    onChange={(e) => handleChange("newPassword", e.target.value)}
                    placeholder="Enter new password"
                  />
                </div>
                <div className="setting-group">
                  <label>Confirm Password</label>
                  <input 
                    type="password"
                    value={settings.confirmPassword}
                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <button className="update-password-btn" onClick={handleUpdatePassword}>
                <KeyRound size={12} /> Update Password
              </button>
            </div>

            {/* Two-Factor Authentication */}
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Fingerprint size={20} strokeWidth={1.5} />
                </div>
                <div>
                  <h3>Two-Factor Authentication</h3>
                  <p className="card-subtitle">Add an extra layer of security</p>
                </div>
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Enable 2FA</strong>
                  <p>Require authentication code on login</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={settings.mfaEnabled} onChange={(e) => handleChange("mfaEnabled", e.target.checked)} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              {settings.mfaEnabled && (
                <div className="mfa-status">
                  <CheckCircle size={14} />
                  <span>2FA is currently enabled via Authenticator App</span>
                </div>
              )}
            </div>

            {/* Active Sessions */}
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Monitor size={20} strokeWidth={1.5} />
                </div>
                <h3>Active Sessions</h3>
              </div>
              <div className="sessions-list">
                <div className="session-item current">
                  <div className="session-info">
                    <div className="session-device">
                      <Monitor size={14} />
                      Chrome on Windows
                    </div>
                    <div className="session-location"><MapPin size={10} /> New York, US • Now</div>
                  </div>
                  <div className="session-badge">Current</div>
                </div>
                <div className="session-item">
                  <div className="session-info">
                    <div className="session-device">
                      <Monitor size={14} />
                      Firefox on macOS
                    </div>
                    <div className="session-location"><MapPin size={10} /> San Francisco, US • 2h ago</div>
                  </div>
                  <button className="revoke-btn">Revoke</button>
                </div>
                <div className="session-item">
                  <div className="session-info">
                    <div className="session-device">
                      <Smartphone size={14} />
                      Safari on iPhone
                    </div>
                    <div className="session-location"><MapPin size={10} /> Austin, US • 1d ago</div>
                  </div>
                  <button className="revoke-btn">Revoke</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Settings */}
        {activeTab === "system" && (
          <div className="settings-section">
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Moon size={20} strokeWidth={1.5} />
                </div>
                <div>
                  <h3>Appearance</h3>
                  <p className="card-subtitle">Customize the dashboard theme</p>
                </div>
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Dark Mode</strong>
                  <p>Enable dark theme</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" aria-label="Dark Mode" checked={theme==="dark"} onChange={e=>setMode(e.target.checked?"dark":"light")} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-group">
                <label>Theme</label>
                <select aria-label="Theme" value={mode} onChange={e=>setMode(e.target.value)}>
                  <option value="dark">Dark Mode</option>
                  <option value="light">Light Mode</option>
                  <option value="system">System Default</option>
                </select>
              </div>
              <div className="setting-group">
                <label>Dashboard Layout</label>
                <select defaultValue="default">
                  <option>Default</option>
                  <option>Compact</option>
                  <option>Detailed</option>
                </select>
              </div>
            </div>

            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Globe size={20} strokeWidth={1.5} />
                </div>
                <h3>System Configuration</h3>
              </div>
              <div className="setting-group">
                <label>System Name</label>
                <input type="text" value={settings.systemName} onChange={(e) => handleChange("systemName", e.target.value)} />
                <p className="setting-hint">Display name for the SOC system</p>
              </div>
              <div className="setting-group">
                <label>Timezone</label>
                <select value={settings.timezone} onChange={(e) => handleChange("timezone", e.target.value)}>
                  <option>UTC+0</option>
                  <option>UTC+5 (Pakistan)</option>
                  <option>UTC+8 (China)</option>
                  <option>UTC-5 (US Eastern)</option>
                </select>
              </div>
              <div className="setting-group">
                <label>Log Retention (days)</label>
                <input type="number" value={settings.logRetention} onChange={(e) => handleChange("logRetention", e.target.value)} />
                <p className="setting-hint">How long to keep logs before deletion</p>
              </div>
            </div>

            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <RefreshCw size={20} strokeWidth={1.5} />
                </div>
                <h3>Dashboard Preferences</h3>
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Auto Refresh</strong>
                  <p>Automatically refresh dashboard data</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" defaultChecked />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-group">
                <label>Refresh Interval</label>
                <select>
                  <option>15 seconds</option>
                  <option>30 seconds</option>
                  <option selected>1 minute</option>
                  <option>5 minutes</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Notification Settings */}
        {activeTab === "notifications" && (
          <div className="settings-section">
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Mail size={20} strokeWidth={1.5} />
                </div>
                <h3>Email Notifications</h3>
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Enable Email Alerts</strong>
                  <p>Receive security alerts via email</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={settings.emailAlerts} onChange={(e) => handleChange("emailAlerts", e.target.checked)} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-group">
                <label>Email Address</label>
                <input type="email" value={settings.emailAddress} onChange={(e) => handleChange("emailAddress", e.target.value)} />
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Critical Alerts Only</strong>
                  <p>Only send for critical severity alerts</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={settings.criticalAlertsOnly} onChange={(e) => handleChange("criticalAlertsOnly", e.target.checked)} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="toggle-group">
                <div className="toggle-info">
                  <strong>Daily Digest</strong>
                  <p>Receive daily summary of activities</p>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={settings.dailyDigest} onChange={(e) => handleChange("dailyDigest", e.target.checked)} />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Integrations */}
        {activeTab === "integrations" && (
          <div className="settings-section">
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Plug size={20} strokeWidth={1.5} />
                </div>
                <h3>Threat Intelligence Feeds</h3>
              </div>
              <div className="integration-item">
                <div className="integration-info">
                  <strong>AbuseIPDB</strong>
                  <p>IP reputation database</p>
                </div>
                <div className="integration-actions">
                  <input type="password" value={settings.abuseipdbKey} onChange={(e) => handleChange("abuseipdbKey", e.target.value)} placeholder="API Key" />
                  <button className="test-btn" onClick={() => handleTestConnection("AbuseIPDB")}>Test</button>
                </div>
              </div>
              <div className="integration-item">
                <div className="integration-info">
                  <strong>VirusTotal</strong>
                  <p>File and URL scanning</p>
                </div>
                <div className="integration-actions">
                  <input type="password" value={settings.virustotalKey} onChange={(e) => handleChange("virustotalKey", e.target.value)} placeholder="API Key" />
                  <button className="test-btn" onClick={() => handleTestConnection("VirusTotal")}>Test</button>
                </div>
              </div>
              <div className="integration-item">
                <div className="integration-info">
                  <strong>AlienVault OTX</strong>
                  <p>Open threat exchange</p>
                </div>
                <div className="integration-actions">
                  <input type="password" value={settings.alienvaultKey} onChange={(e) => handleChange("alienvaultKey", e.target.value)} placeholder="API Key" />
                  <button className="test-btn" onClick={() => handleTestConnection("AlienVault OTX")}>Test</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* API Keys */}
        {activeTab === "api" && (
          <div className="settings-section">
            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <Key size={20} strokeWidth={1.5} />
                </div>
                <h3>API Access</h3>
              </div>
              <div className="api-key-item">
                <div className="api-key-info">
                  <strong>Default API Key</strong>
                  <p>Full access to all endpoints</p>
                  <code>intelsoc_live_8f7e2d1c9a4b6e3f</code>
                </div>
                <button className="danger-btn"><Trash2 size={12} /> Revoke</button>
              </div>
              <div className="api-key-item">
                <div className="api-key-info">
                  <strong>Read-Only Key</strong>
                  <p>Access to dashboard and logs only</p>
                  <code>intelsoc_ro_3a7b9c2d1e4f5a6b</code>
                </div>
                <button className="danger-btn"><Trash2 size={12} /> Revoke</button>
              </div>
              <button className="new-key-btn"><Plus size={12} /> Generate New Key</button>
            </div>

            <div className="settings-card">
              <div className="card-header">
                <div className="card-icon">
                  <FileText size={20} strokeWidth={1.5} />
                </div>
                <h3>API Documentation</h3>
              </div>
              <p>Base URL: <code>https://api.intelsoc.com/v1</code></p>
              <div className="api-endpoints">
                <div className="endpoint">
                  <span className="method get">GET</span>
                  <code>/alerts</code>
                </div>
                <div className="endpoint">
                  <span className="method get">GET</span>
                  <code>/logs</code>
                </div>
                <div className="endpoint">
                  <span className="method post">POST</span>
                  <code>/actions/block</code>
                </div>
              </div>
              <button className="secondary-btn"><ExternalLink size={12} /> View Full Docs</button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="settings-footer">
          <p>Changes require restart for some modules</p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .settings-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .settings-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .settings-title {
          font-size: 22px;
          font-weight: 700;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }

        .settings-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }

        .save-btn {
          background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
          border: none;
          padding: 8px 20px;
          border-radius: 40px;
          color: #050508;
          font-weight: 600;
          font-size: 11px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .save-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 212, 255, 0.3);
        }

        .settings-tabs {
          display: flex;
          gap: 4px;
          margin-bottom: 24px;
          background: rgba(10, 10, 20, 0.6);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 4px;
          flex-wrap: wrap;
        }

        .tab {
          background: transparent;
          border: none;
          padding: 8px 18px;
          border-radius: 10px;
          color: hsl(220 9% 60%);
          cursor: pointer;
          transition: all 0.2s;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tab:hover {
          color: hsl(0 0% 98%);
          background: rgba(255, 255, 255, 0.05);
        }

        .tab.active {
          background: hsla(187, 94%, 43%, 0.12);
          color: hsl(187 94% 43%);
          box-shadow: 0 0 10px rgba(0, 212, 255, 0.1);
        }

        .settings-section {
          display: flex;
          flex-direction: column;
          gap: 20px;
          animation: fadeIn 0.3s ease-out;
        }

        .settings-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 16px;
          padding: 24px;
          transition: all 0.3s ease;
        }

        .settings-card:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .card-icon {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #00d4ff20, #0099cc10);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: hsl(187 94% 43%);
        }

        .settings-card h3 {
          font-size: 14px;
          font-weight: 600;
          font-family: 'SF Mono', monospace;
          color: hsl(0 0% 98%);
          margin: 0;
          letter-spacing: 0.3px;
        }

        .card-subtitle {
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          margin-top: 2px;
        }

        .setting-group {
          margin-bottom: 20px;
        }

        .setting-group:last-child {
          margin-bottom: 0;
        }

        .setting-group label {
          display: block;
          font-size: 11px;
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 70%);
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .setting-group input, 
        .setting-group select, 
        .setting-group textarea {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 8px;
          padding: 10px 14px;
          color: hsl(0 0% 98%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s ease;
        }

        .setting-group input.readonly {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .setting-group input:focus, 
        .setting-group select:focus, 
        .setting-group textarea:focus {
          outline: none;
          border-color: hsl(187 94% 43%);
          box-shadow: 0 0 0 2px rgba(0, 212, 255, 0.1);
        }

        .setting-group textarea {
          resize: vertical;
        }

        .setting-hint {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          margin-top: 6px;
        }

        .toggle-group {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
        }

        .toggle-group:last-child {
          border-bottom: none;
        }

        .toggle-info strong {
          display: block;
          font-size: 12px;
          color: hsl(0 0% 98%);
          margin-bottom: 4px;
        }

        .toggle-info p {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 48px;
          height: 24px;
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
          border-radius: 24px;
          transition: 0.2s;
        }

        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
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
          transform: translateX(24px);
        }

        /* Profile Styles */
        .profile-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.1);
        }

        .profile-pic-avatar {
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #00d4ff, #0099cc);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .profile-name {
          font-size: 18px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          margin: 0 0 4px 0;
        }

        .profile-email {
          font-size: 11px;
          color: hsl(220 9% 60%);
          margin: 0;
        }

        .profile-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Password Styles */
        .password-input-wrapper {
          position: relative;
        }

        .password-input-wrapper input {
          padding-right: 40px;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: hsl(220 9% 60%);
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
        }

        .password-toggle:hover {
          color: hsl(187 94% 43%);
        }

        .password-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }

        .update-password-btn {
          background: hsla(187, 94%, 43%, 0.1);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 10px 20px;
          border-radius: 8px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 11px;
          font-weight: 500;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .update-password-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
        }

        /* MFA Status */
        .mfa-status {
          margin-top: 16px;
          padding: 12px;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.2);
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #10b981;
          font-size: 11px;
        }

        /* Sessions Styles */
        .sessions-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .session-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: rgba(255,255,255,0.03);
          border-radius: 10px;
          transition: all 0.2s ease;
        }

        .session-item.current {
          border-left: 3px solid #10b981;
        }

        .session-device {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: hsl(0 0% 98%);
          margin-bottom: 4px;
        }

        .session-location {
          font-size: 9px;
          color: hsl(220 9% 46%);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .session-badge {
          font-size: 9px;
          padding: 2px 8px;
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border-radius: 12px;
        }

        .revoke-btn {
          background: rgba(255,68,68,0.1);
          border: 1px solid rgba(255,68,68,0.2);
          padding: 6px 14px;
          border-radius: 6px;
          color: #ff6666;
          cursor: pointer;
          font-size: 9px;
          transition: all 0.2s ease;
        }

        .revoke-btn:hover {
          background: rgba(255,68,68,0.2);
        }

        /* Integration Styles */
        .integration-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
          flex-wrap: wrap;
          gap: 12px;
        }

        .integration-item:last-child {
          border-bottom: none;
        }

        .integration-info strong {
          display: block;
          font-size: 12px;
          color: hsl(0 0% 98%);
        }

        .integration-info p {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          margin-top: 2px;
        }

        .integration-actions {
          display: flex;
          gap: 10px;
        }

        .integration-actions input {
          background: rgba(255,255,255,0.04);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 8px;
          padding: 8px 12px;
          color: hsl(0 0% 98%);
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          min-width: 200px;
        }

        .test-btn, .secondary-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 8px 16px;
          border-radius: 8px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 10px;
          font-weight: 500;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .test-btn:hover, .secondary-btn:hover {
          background: hsla(187, 94%, 43%, 0.15);
          transform: translateY(-1px);
        }

        /* API Keys Styles */
        .danger-btn {
          background: rgba(255,68,68,0.1);
          border: 1px solid rgba(255,68,68,0.2);
          padding: 8px 16px;
          border-radius: 8px;
          color: #ff6666;
          cursor: pointer;
          font-size: 10px;
          font-weight: 500;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .danger-btn:hover {
          background: rgba(255,68,68,0.2);
          transform: translateY(-1px);
        }

        .new-key-btn {
          background: hsla(187, 94%, 43%, 0.06);
          border: 1px dashed hsla(187, 94%, 43%, 0.3);
          padding: 12px;
          border-radius: 10px;
          color: hsl(187 94% 43%);
          width: 100%;
          cursor: pointer;
          margin-top: 16px;
          font-size: 11px;
          font-weight: 500;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .new-key-btn:hover {
          background: hsla(187, 94%, 43%, 0.1);
          border-color: hsla(187, 94%, 43%, 0.5);
        }

        .api-key-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
        }

        .api-key-item:last-child {
          border-bottom: none;
        }

        .api-key-info strong {
          font-size: 12px;
          color: hsl(0 0% 98%);
        }

        .api-key-info p {
          font-size: 9px;
          color: hsl(220 9% 46%);
          margin: 4px 0;
        }

        .api-key-info code {
          display: block;
          background: hsla(187, 94%, 43%, 0.06);
          padding: 6px 10px;
          border-radius: 6px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          margin-top: 6px;
          color: hsl(187 94% 43%);
        }

        .api-endpoints {
          margin: 16px 0;
        }

        .endpoint {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 0;
        }

        .method {
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 8px;
          font-weight: 700;
        }

        .method.get {
          background: rgba(68,170,68,0.12);
          color: #66ff66;
        }

        .method.post {
          background: rgba(0,212,255,0.12);
          color: #00d4ff;
        }

        .settings-footer {
          text-align: center;
          padding: 20px 0;
          margin-top: 20px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        @media (max-width: 1024px) {
          .settings-main {
            padding: 16px;
          }
          
          .integration-actions {
            flex-direction: column;
            width: 100%;
          }
          
          .integration-actions input {
            width: 100%;
          }
        }

        @media (max-width: 768px) {
          .settings-main {
            padding: 16px;
          }
          
          .settings-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .settings-tabs {
            flex-direction: column;
          }
          
          .settings-card {
            padding: 18px;
          }

          .password-grid {
            grid-template-columns: 1fr;
          }

          .session-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }

          .api-key-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}