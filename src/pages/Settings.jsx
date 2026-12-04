import {useState} from "react";
import {useSocTheme} from "../SocTheme";
import useAuth from "../useAuth";
import {DEMO_MODE,ROLE_LABELS} from "../auth";
import api from "../services/api";
import {readPreferences,savePreferences} from "../services/preferences";
import {detectionRules,ruleSource} from "../services/detectionRules";
import {User,Shield,Settings as SettingsIcon,Bell,Plug,Key,Save,Eye,EyeOff,Monitor,Globe,Lock,RefreshCw,Moon,KeyRound,FileText,Search,Fingerprint,Mail} from "lucide-react";
const tabs=[["profile","Profile",User],["security","Security",Shield],["system","System",SettingsIcon],["notifications","Notifications",Bell],["integrations","Integrations",Plug],["api","API Access",Key],["rules","Detection Rules",FileText]];
export default function Settings(){
 const {mode,theme,setMode}=useSocTheme(),{currentUser}=useAuth();
 const [activeTab,setActiveTab]=useState("profile"),[prefs,setPrefs]=useState(readPreferences),[notice,setNotice]=useState(""),[password,setPassword]=useState({current:"",next:"",confirm:""}),[showPassword,setShowPassword]=useState(false),[checking,setChecking]=useState(false),[health,setHealth]=useState("Not checked"),[query,setQuery]=useState(""),[os,setOs]=useState("all"),[severity,setSeverity]=useState("all"),[selected,setSelected]=useState(null);
 const name=currentUser?.name||currentUser?.username||"—",email=currentUser?.email||"—",role=ROLE_LABELS[currentUser?.role]||currentUser?.role||"—";
 const change=(key,value)=>{setPrefs(p=>({...p,[key]:value}));setNotice("")};
 const save=()=>{if(prefs.emailAlerts&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(prefs.alertEmail||email))){setNotice("Enter a valid alert email address.");return}try{savePreferences(prefs);setNotice("Workspace preferences saved on this browser.")}catch(e){setNotice("Could not save preferences: "+e.message)}};
 const check=async()=>{if(DEMO_MODE){setHealth("Local workspace — backend disconnected");return}setChecking(true);try{const v=await api.health();setHealth(["ok","healthy","online"].includes(String(v?.status).toLowerCase())?"Backend reachable":"Unexpected health response")}catch(e){setHealth("Health check failed: "+e.message)}finally{setChecking(false)}};
 const switchTab=t=>{setActiveTab(t);setNotice("");setPassword({current:"",next:"",confirm:""});setShowPassword(false)};
 const header=(Icon,title,sub)=><div className="card-header"><div className="card-icon"><Icon size={20} strokeWidth={1.5}/></div><div><h3>{title}</h3>{sub&&<p className="card-subtitle">{sub}</p>}</div></div>;
 const field=(label,value)=><div className="setting-group"><label>{label}<input className="readonly" readOnly value={value}/></label></div>;
 const select=(label,value,fn,values,disabled=false)=><div className="setting-group"><label>{label}<select disabled={disabled} value={value} onChange={e=>fn(e.target.value)}>{values.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>;
 const toggle=(label,desc,value,fn)=><div className="toggle-group"><div className="toggle-info"><strong>{label}</strong><p>{desc}</p></div><label className="toggle-switch"><input type="checkbox" aria-label={label} checked={value} onChange={e=>fn(e.target.checked)}/><span className="toggle-slider"/></label></div>;
 const rows=detectionRules.filter(r=>(os==="all"||r.os===os)&&(severity==="all"||r.severity.includes(severity))&&[r.id,r.name,r.source].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return (
 <div className="settings-container"><div className="settings-main">
 <div className="settings-header"><div><h1 className="settings-title">SETTINGS</h1><p className="settings-subtitle">Manage your system configuration</p></div><button className="save-btn" onClick={save}><Save size={12}/> Save Changes</button></div>
 <div className="settings-tabs" role="tablist">{tabs.map(([id,label,Icon])=><button key={id} role="tab" aria-selected={activeTab===id} className={"tab "+(activeTab===id?"active":"")} onClick={()=>switchTab(id)}><Icon size={12}/> {label}</button>)}</div>
 {notice&&<p className="st-notice" role="status">{notice}</p>}
 {activeTab==="profile"&&<div className="settings-section"><div className="settings-card"><div className="profile-header"><div className="profile-pic-avatar"><User size={32} strokeWidth={1.5}/></div><div><h3 className="profile-name">{name}</h3><p className="profile-email">{email}</p></div></div><div className="profile-fields">{field("Full Name / Username",name)}{field("Email",email)}{field("Role",role)}<p className="setting-hint">Authenticated account information. Profile editing is unavailable because a self-service profile update endpoint is not exposed by the inspected backend.</p></div></div></div>}
 {activeTab==="security"&&<div className="settings-section"><div className="settings-card">{header(Lock,"Password","Account security")}<div className="setting-group"><label>Current Password</label><div className="password-input-wrapper"><input aria-label="Current password" type={showPassword?"text":"password"} autoComplete="current-password" value={password.current} onChange={e=>setPassword(p=>({...p,current:e.target.value}))}/><button className="password-toggle" aria-label="Show or hide current password" onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={14}/>:<Eye size={14}/>}</button></div></div><div className="password-grid">{[["next","New Password"],["confirm","Confirm Password"]].map(([k,l])=><div className="setting-group" key={k}><label>{l}<input type="password" autoComplete="new-password" maxLength={128} value={password[k]} onChange={e=>setPassword(p=>({...p,[k]:e.target.value}))}/></label></div>)}</div>{password.next&&password.next.length<15&&<p className="setting-hint">Use at least 15 characters.</p>}{password.confirm&&password.confirm!==password.next&&<p className="setting-hint">Passwords do not match.</p>}<button className="update-password-btn" disabled><KeyRound size={12}/> Update Password</button><p className="setting-hint">The backend password-change route requires secure cookie authentication; current frontend authentication integration is pending.</p></div><div className="settings-card">{header(Fingerprint,"Two-Factor Authentication","Add an extra layer of security")}{toggle("Enable 2FA","Require authentication code on login",!!prefs.mfaRequested,v=>change("mfaRequested",v))}<p className="setting-hint">Local preference only. MFA enrollment and enforcement are not available until backend support is verified.</p></div><div className="settings-card">{header(Monitor,"Current Session")}<div className="session-item current"><div className="session-info"><div className="session-device"><Monitor size={14}/> Current browser workspace</div><div className="session-location">{email} · {role}</div></div><span className="session-badge">Current</span></div><p className="setting-hint">Other sessions and MFA status are not available.</p></div></div>}
 {activeTab==="system"&&<div className="settings-section"><div className="settings-card">{header(Moon,"Appearance","Customize the dashboard theme")}{toggle("Dark Mode","Enable dark theme",theme==="dark",v=>setMode(v?"dark":"light"))}{select("Theme",mode,setMode,[["dark","Dark Mode"],["light","Light Mode"],["system","System Default"]])}</div><div className="settings-card">{header(Globe,"System Configuration")}{field("System Name","IntelSOC")}{select("Timezone",prefs.timezone,v=>change("timezone",v),["Asia/Karachi","UTC","Europe/London","America/New_York"].map(v=>[v,v]))}{field("Log Retention","Backend-managed")}</div><div className="settings-card">{header(RefreshCw,"Dashboard Preferences")}{toggle("Auto Refresh","Refresh monitoring records automatically",prefs.autoRefresh,v=>change("autoRefresh",v))}{select("Refresh Interval",String(prefs.interval),v=>change("interval",Number(v)),[[15,"15 seconds"],[30,"30 seconds"],[60,"1 minute"],[300,"5 minutes"]],!prefs.autoRefresh)}<p className="setting-hint">Save Changes applies timezone and refresh preferences to supported workspace views.</p></div></div>}
 {activeTab==="notifications"&&<div className="settings-section"><div className="settings-card">{header(Bell,"In-app Notifications","Control notifications shown in the topbar")}{[["alerts","Critical & High Alerts","Priority security findings"],["approvals","Response Approvals","Pending response requests"],["results","Response Results","Recorded response outcomes"],["endpoints","Endpoint Availability","Offline endpoints"]].map(([k,l,d])=><div key={k}>{toggle(l,d,prefs.notifications[k],v=>change("notifications",{...prefs.notifications,[k]:v}))}</div>)}<p className="setting-hint">Save Changes to apply.</p></div><div className="settings-card">{header(Mail,"Email Notifications")}{toggle("Enable Email Alerts","Receive security alerts via email",!!prefs.emailAlerts,v=>change("emailAlerts",v))}<div className="setting-group"><label>Email Address<input type="email" value={prefs.alertEmail??email} onChange={e=>change("alertEmail",e.target.value)}/></label></div>{toggle("Critical Alerts Only","Only send for critical severity alerts",!!prefs.criticalAlertsOnly,v=>change("criticalAlertsOnly",v))}{toggle("Daily Digest","Receive daily summary of activities",!!prefs.dailyDigest,v=>change("dailyDigest",v))}<p className="setting-hint">Saved local preferences only. Security-alert email delivery is not connected.</p></div></div>}
 {activeTab==="integrations"&&<div className="settings-section"><div className="settings-card">{header(Plug,"Threat Intelligence Feeds")}{[["AbuseIPDB","IP reputation database"],["VirusTotal","Indicator reputation and analysis"]].map(([l,d])=><div className="integration-item" key={l}><div className="integration-info"><strong>{l}</strong><p>{d}</p></div><div className="integration-actions"><span className="setting-hint">Server-managed credentials · Not checked</span></div></div>)}<p className="setting-hint">Provider-specific health checks require backend support. No API secrets are stored in this browser.</p></div></div>}
 {activeTab==="api"&&<div className="settings-section"><div className="settings-card">{header(Key,"API Access")}<div className="integration-item"><div className="integration-info"><strong>Backend connectivity</strong><p>{health}</p></div><button className="test-btn" disabled={checking||DEMO_MODE} onClick={check}>{checking?"Checking...":"Test connection"}</button></div><p className="setting-hint">{DEMO_MODE?"Local workspace — live backend disconnected.":"Checks the configured backend health endpoint."}</p></div><div className="settings-card">{header(FileText,"API Configuration")}{field("Credential management","Server-managed")}{field("Authentication","Backend session integration required")}<p className="setting-hint">API keys are not generated, displayed or revoked from this frontend.</p></div></div>}
 {activeTab==="rules"&&<div className="settings-section"><div className="settings-card">{header(FileText,"Detection Rules","Registered Windows and Linux backend rules")}<p className="st-notice">17 registered rules · 12 Windows · 5 Linux · Backend source {ruleSource.slice(0,7)}. Runtime status not checked.</p><div className="st-rule-filters"><div className="setting-group"><label>Search rules<input value={query} placeholder="Rule ID, name or source..." onChange={e=>setQuery(e.target.value)}/></label></div>{select("Operating System",os,setOs,[["all","All OS"],["Windows","Windows"],["Linux","Linux"]])}{select("Severity",severity,setSeverity,[["all","All severities"],["Medium","Medium"],["High","High"]])}</div><div className="st-rule-table"><table><thead><tr>{["Rule ID","Detection","OS","Source","Severity","Status"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><button className="test-btn" onClick={()=>setSelected(selected?.id===r.id?null:r)}>{r.id}</button></td><td>{r.name}</td><td>{r.os}</td><td>{r.source}</td><td style={{color:r.severity.includes("High")?"#ffaa44":"#eab308"}}>{r.severity}</td><td>Registered</td></tr>)}</tbody></table>{!rows.length&&<p className="st-notice">No matching rules.</p>}</div>{selected&&<div className="st-rule-detail"><h3>{selected.id} · {selected.name}</h3><p>{selected.os} · {selected.source} · {selected.severity}</p><p className="setting-hint">Registered in the inspected analysis worker. Rule thresholds and enablement are backend-managed.</p><button className="test-btn" onClick={()=>setSelected(null)}>Close details</button></div>}<p className="setting-hint">Showing {rows.length} of {detectionRules.length} rules. Read-only catalog; no rule configuration is modified.</p></div></div>}
 <div className="settings-footer"><p>Workspace preferences are local; security configuration is backend-managed.</p></div></div>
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
      
.app-layout .page-content .settings-container,.app-layout .page-content .settings-main{background:transparent!important;}
.app-layout .page-content .settings-container .settings-card{background:var(--soc-glass)!important;backdrop-filter:none!important;box-shadow:none;}
.app-layout .page-content .settings-container .settings-card:hover{background:var(--soc-glass-hover)!important;}
.settings-container button:disabled{opacity:.45;cursor:not-allowed;}
.settings-container .st-notice{font-size:11px;color:var(--soc-muted);margin:10px 0 16px;}
.settings-container .st-rule-filters{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-start;}
.settings-container .st-rule-filters .setting-group{flex:1;min-width:150px;margin-bottom:12px;}
.settings-container .st-rule-table{overflow-x:auto;}
.settings-container .st-rule-table table{width:100%;border-collapse:collapse;min-width:680px;font-size:11px;}
.settings-container .st-rule-table :is(th,td){padding:10px;text-align:left;border-bottom:1px solid var(--soc-border);color:var(--soc-text);}
.settings-container .st-rule-table th{font-size:10px;text-transform:uppercase;color:var(--soc-muted);}
.settings-container .st-rule-table tbody tr:hover{background:var(--soc-glass-hover);}
.settings-container .st-rule-detail{padding:14px;margin-top:12px;border:1px solid var(--soc-border);border-radius:10px;}
.settings-container .st-rule-detail p{font-size:11px;margin:8px 0;}
`}</style>
 </div>
 );
}
