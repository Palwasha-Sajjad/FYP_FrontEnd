import {usePreferences} from "../services/preferences";
import {loadDashboard} from "../services/dashboardService";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../useAuth";
import { ROLE_LABELS, ROLE, DEMO_MODE } from "../auth";
import { Search, Sun, Moon, X } from "lucide-react";
import api from "../services/api";
import {useSocTheme} from "../SocTheme";

const INITIAL_NOTIFICATIONS = [];

const formatRelativeTime = (timestamp) => {
  const diffMs = Math.max(Date.now() - timestamp, 1000);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
};

export default function Navbar() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [now, setNow] = useState(new Date());
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const prefs=usePreferences();
  useEffect(()=>{let live=true;const load=async()=>{try{const d=await loadDashboard();if(!live)return;const list=[];const add=(id,title,message,time,type)=>list.push({id,title,message,createdAt:Date.parse(time)||Date.now(),type,read:false});if(prefs.notifications.alerts)d.alerts.filter(x=>['high','critical'].includes(String(x.severity).toLowerCase())).slice(0,5).forEach(x=>add('alert-'+x.id,x.title,x.device,x.time,'critical'));if(prefs.notifications.approvals)d.responses.filter(x=>String(x.status).toLowerCase()==='pending').slice(0,5).forEach(x=>add('pending-'+x.id,'Response approval',x.action+' · '+x.device,x.time,'info'));if(prefs.notifications.results)d.responses.filter(x=>['succeeded','failed','unknown'].includes(String(x.status).toLowerCase())).slice(0,5).forEach(x=>add('result-'+x.id+'-'+x.status,'Response '+x.status,x.action+' · '+x.device,x.time,'info'));if(prefs.notifications.endpoints)d.devices.filter(x=>String(x.status).toLowerCase()==='offline').slice(0,5).forEach(x=>add('offline-'+x.id,'Endpoint offline',x.name,x.last,'info'));setNotifications(old=>list.sort((a,b)=>b.createdAt-a.createdAt).map(x=>({...x,read:old.find(y=>y.id===x.id)?.read||false})));}catch{if(live)setNotifications([])}};load();const timer=prefs.autoRefresh?setInterval(load,prefs.interval*1000):null;return()=>{live=false;if(timer)clearInterval(timer)}},[prefs]);
  const {theme,toggleTheme}=useSocTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [online, setOnline] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const searchButtonRef = useRef(null);
  const destinations = [
    ["Dashboard", "/dashboard", "overview activity"],
    ["Security Events", "/logs", "logs telemetry"],
    ["Alerts", "/alerts", "detections testing"],
    ["Incidents", "/incidents", "investigation cases"],
    ["AI Anomaly Detection", "/anomalies", "LAnoBERT model"],
    ["Risk Assessment", "/risk", "scoring"],
    ["Endpoints & Devices", "/endpoints", "SSH telemetry inventory"],
    ["Audit Logs", "/audit", "history accountability"],
    ["System Health", "/system-health", "workers services"],
    ["Threat Intelligence", "/threat-intel", "ioc threat intel"],
    ["Security Actions", "/actions", "response center"],
    ["Reports", "/reports", "analytics"],
    ["Settings", "/settings", "preferences"],
    ["User Management", "/users", "users accounts"],
  ].filter((item) => item[1] === "/dashboard" || [ROLE.ADMIN, ROLE.ANALYST].includes(currentUser?.role));
  const matches = destinations.filter(item => item.join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);
  useEffect(() => {
    if (DEMO_MODE) return;
    let active = true;
    const check = async () => {
      try { const health = await api.health(); if (active) setOnline(["ok", "healthy", "online"].includes(String(health?.status).toLowerCase())); }
      catch { if (active) setOnline(false); }
    };
    check();
    const timer = setInterval(check, 30000);
    return () => { active = false; clearInterval(timer); };
  }, []);
  const closeSearch = () => { setSearchOpen(false); setSearch(""); };
  const selectResult = (path) => { navigate(path); closeSearch(); };
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) { setSearchOpen(false); setSearch(""); }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    timeZone: prefs.timezone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    timeZone: prefs.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(now);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true })),
    );
  };

  const toggleNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id
          ? { ...notification, read: !notification.read }
          : notification,
      ),
    );
  };

  const BellIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );

  const UserIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );

  const SettingsIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const LogoutIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l4-4-4-4" />
      <path d="M20 13H9" />
    </svg>
  );

  return (
    <>
      {/* Animated Background Elements */}
      <div className="bg-glow"></div>
      <div className="bg-grid"></div>
      
      <nav className="navbar">
        <div className="navbar-left">
          <div ref={searchRef} className={`soc-search ${searchOpen ? "open" : ""}`}>
            <button ref={searchButtonRef} type="button" className="notification-btn" aria-label="Search workspaces" aria-expanded={searchOpen} onClick={() => searchOpen ? closeSearch() : setSearchOpen(true)}><Search size={19} strokeWidth={1.5} /></button>
            <div className="soc-search-field" inert={!searchOpen}>
              <input ref={inputRef} value={search} placeholder="Search workspaces..." aria-label="Search workspaces" onChange={e => setSearch(e.target.value)} onKeyDown={e => { if (e.key === "Escape") { closeSearch(); searchButtonRef.current?.focus(); } if (e.key === "Enter" && matches.length) selectResult(matches[0][1]); }} />
              <button type="button" aria-label="Close search" onClick={() => { closeSearch(); searchButtonRef.current?.focus(); }}><X size={16}/></button>
            </div>
            {searchOpen && <div className="soc-search-results" aria-label="Matching workspaces">
              {matches.length ? matches.map(([label, path]) => <button type="button" key={path} onClick={() => selectResult(path)}>{label}</button>) : <p>No matching workspaces</p>}
            </div>}
          </div>
        </div>

        <div className="navbar-right">
          <div className="datetime-widget" aria-label="Current date and time">
            <span className="date-time-text">
              {formattedDate} {formattedTime}
            </span>
          </div>

          <div className="notification-container" ref={notificationRef}>
            <button
              className="notification-btn"
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-label="Open notifications"
            >
              <BellIcon />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">
                <div className="dropdown-header">
                  <h4>Notifications</h4>
                  <button className="mark-all" onClick={markAllAsRead}>
                    Mark all read
                  </button>
                </div>
                <div className="notification-list">
                  {!notifications.length&&<p className="notification-item">No available notifications.</p>}
                  {notifications.map((notif) => (
                    <button
                      key={notif.id}
                      className={`notification-item ${notif.type} ${notif.read ? "read" : "unread"}`}
                      onClick={() => toggleNotificationRead(notif.id)}
                    >
                      <div className="notification-content">
                        <div className="notification-title">{notif.title}</div>
                        <div className="notification-message">{notif.message}</div>
                        <div className="notification-time">{formatRelativeTime(notif.createdAt)}</div>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="dropdown-footer">
                  <Link to="/alerts" onClick={() => setShowNotifications(false)}>
                    Open alert center
                  </Link>
                </div>
              </div>
            )}
          </div>

          <button type="button" className="notification-btn soc-theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"} onClick={toggleTheme}>{theme === "dark" ? <Sun size={20} strokeWidth={1.5} /> : <Moon size={20} strokeWidth={1.5} />}</button>
          <div className={`live-pill soc-status ${!online && !DEMO_MODE ? "offline" : ""}`} role="status" aria-label={DEMO_MODE ? "Live interface; backend disconnected" : online ? "Backend online" : "Backend offline"} title={DEMO_MODE ? "Live console clock and interface only; backend disconnected" : online ? "Backend health check successful" : "Backend health not confirmed"}>
            <span className="live-dot"></span><span className="live-text">{DEMO_MODE || online ? "LIVE" : "OFFLINE"}</span>
          </div>
          <div className="profile-container" ref={profileRef}>
            <button
              className="profile-btn"
              onClick={() => setShowProfileDropdown((prev) => !prev)}
            >
              <div className="profile-avatar">
                <UserIcon />
              </div>
              <div className="profile-info">
                <span className="profile-name">{currentUser?.name || "Unknown User"}</span>
                <span className="profile-role">{ROLE_LABELS[currentUser?.role] || "USER"}</span>
              </div>
            </button>

            {showProfileDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="profile-preview">
                    <div className="preview-avatar">
                      <UserIcon />
                    </div>
                    <div className="preview-info">
                      <div className="preview-name">{currentUser?.name || "Unknown User"}</div>
                      <div className="preview-email">{currentUser?.email || "-"}</div>
                    </div>
                  </div>
                </div>
                <div className="dropdown-items">
                  <Link to="/settings" className="dropdown-item" onClick={() => setShowProfileDropdown(false)}>
                    <span className="item-icon"><SettingsIcon /></span>
                    <span>Settings</span>
                  </Link>
                  <hr className="dropdown-divider" />
                  <button onClick={handleLogout} className="dropdown-item logout">
                    <span className="item-icon"><LogoutIcon /></span>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }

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

        /* Animated Background */
        .bg-glow {
          position: fixed;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 30% 40%, rgba(0,212,255,0.08) 0%, transparent 50%);
          pointer-events: none;
          z-index: 0;
        }

        .bg-grid {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
          z-index: 0;
        }

        .navbar {
          background: linear-gradient(180deg, hsl(220 20% 4%) 0%, hsl(220 25% 6%) 100%);
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 0 28px;
          height: 68px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 99;
          backdrop-filter: blur(12px);
          gap: 12px;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .navbar:hover {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .navbar-left, .navbar-right { 
          display: flex; 
          align-items: center; 
          position: relative;
          z-index: 1;
        }

        .navbar-left { gap: 14px; }
        .navbar-right { gap: 16px; }

        .navbar-title h2 {
          font-size: 16px; font-weight: 700; margin: 0;
          letter-spacing: -0.3px; font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #f8fafc 0%, #00D1FF 50%, #0891b2 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }

        .soc-title-wrap { display: flex; align-items: center; gap: 14px; }

        .live-pill {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 12px; border-radius: 999px;
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(155, 94%, 43%, 0.87);
          box-shadow: inset 0 0 10px hsla(187, 94%, 43%, 0.06), 0 0 14px hsla(187, 94%, 43%, 0.1);
          backdrop-filter: blur(8px);
        }

        .live-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: hsla(155, 94%, 43%, 0.87);
          box-shadow: 0 0 10px hsla(187, 94%, 43%, 0.9), 0 0 18px hsla(187, 94%, 43%, 0.5);
          animation: livePulse 1.5s infinite;
        }

        .live-text {
          font-size: 11px; font-weight: 700; letter-spacing: 1px;
          color: hsla(155, 94%, 43%, 0.87); font-family: 'SF Mono', monospace;
        }

        @keyframes livePulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.35); opacity: 0.65; }
          100% { transform: scale(1); opacity: 1; }
        }

        .datetime-widget {
          display: flex; align-items: center;
          padding: 8px 16px; border-radius: 12px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        }

        .datetime-widget:hover {
          border-color: hsla(187, 94%, 43%, 0.15);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
        }

        .date-time-text {
          font-size: 11px; color: hsl(187 94% 43%);
          font-family: 'SF Mono', monospace; font-weight: 600; letter-spacing: 0.3px;
        }

        .notification-container, .profile-container { position: relative; }

        .notification-btn {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%); color: hsl(220 9% 60%);
          border-radius: 12px; cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          width: 42px; height: 42px;
          display: grid; place-items: center; position: relative;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        }

        .profile-btn {
          display: flex; align-items: center; gap: 12px;
          padding: 6px 16px 6px 8px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%); border-radius: 60px; cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        }

        .notification-btn:hover { 
          border-color: hsla(187, 94%, 43%, 0.4); 
          background: hsla(187, 94%, 43%, 0.1);
          color: hsl(187 94% 43%);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), 0 0 20px hsla(187, 94%, 43%, 0.2);
          transform: translateY(-1px);
        }

        .profile-btn:hover { 
          border-color: hsla(187, 94%, 43%, 0.4); 
          background: linear-gradient(145deg, hsla(187, 94%, 43%, 0.08), hsla(187, 94%, 43%, 0.04));
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
          transform: translateY(-1px);
        }

        .profile-btn:active { transform: scale(0.98); }

        .notification-badge {
          position: absolute; top: -4px; right: -4px;
          min-width: 18px; height: 18px; border-radius: 999px;
          display: flex; align-items: center; justify-content: center;
          font-size: 9px; font-weight: 700;
          background: hsl(0 84% 60%); color: white;
          border: 2px solid hsl(220 20% 4%);
          box-shadow: 0 0 10px hsla(0, 84%, 60%, 0.5);
        }

        .notification-dropdown {
          position: absolute; right: 0; top: calc(100% + 12px);
          width: 360px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsla(187, 94%, 43%, 0.15); border-radius: 16px;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.04);
          overflow: hidden; backdrop-filter: blur(12px);
          animation: dropdownSlide 0.2s ease;
        }

        .profile-dropdown {
          position: absolute; right: 0; top: calc(100% + 12px);
          width: 320px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border-radius: 16px;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          overflow: hidden; z-index: 1000;
          animation: dropdownSlide 0.2s ease; backdrop-filter: blur(12px);
        }

        @keyframes dropdownSlide {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dropdown-header { 
          display: flex; justify-content: space-between; align-items: center; 
          padding: 16px 20px; border-bottom: 1px solid hsla(187, 94%, 43%, 0.12);
        }

        .profile-dropdown .dropdown-header {
          padding: 20px;
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.06) 0%, transparent 100%);
        }

        .dropdown-header h4 { 
          margin: 0; font-size: 14px; font-weight: 600;
          color: hsl(0 0% 98%); font-family: 'SF Mono', monospace;
          text-transform: uppercase; letter-spacing: 0.5px;
        }

        .mark-all { 
          background: none; border: none; 
          color: hsl(187 94% 43%); font-size: 11px; cursor: pointer;
          font-family: 'SF Mono', monospace; transition: opacity 0.2s;
        }

        .mark-all:hover { opacity: 0.8; }

        .notification-list { max-height: 320px; overflow: auto; }

        .notification-item {
          width: 100%; text-align: left; border: none;
          padding: 14px 20px; cursor: pointer; background: transparent;
          color: inherit; border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
          transition: all 0.2s;
        }

        .notification-item:hover { background: hsla(187, 94%, 43%, 0.06); }
        .notification-item.unread { 
          background: hsla(187, 94%, 43%, 0.04);
          border-left: 3px solid hsl(187 94% 43%);
        }

        .notification-item.critical .notification-title { color: hsl(0 84% 60%); }
        .notification-item.info .notification-title { color: hsl(187 94% 43%); }
        .notification-item.success .notification-title { color: hsl(142 71% 45%); }

        .notification-title { 
          font-size: 12px; font-weight: 600; color: hsl(0 0% 98%); margin-bottom: 4px;
        }

        .notification-message { 
          font-size: 11px; color: hsl(220 9% 60%); margin-top: 4px; line-height: 1.4;
        }
        .notification-time { 
          font-size: 9px; color: hsl(220 9% 46%); margin-top: 6px;
          font-family: 'SF Mono', monospace;
        }

        .dropdown-footer { 
          padding: 14px 20px; border-top: 1px solid hsla(187, 94%, 43%, 0.12); text-align: center;
        }

        .dropdown-footer a { 
          color: hsl(187 94% 43%); text-decoration: none; font-size: 11px;
          font-family: 'SF Mono', monospace; transition: opacity 0.2s;
        }

        .dropdown-footer a:hover { opacity: 0.8; }

        .profile-avatar { 
          width: 36px; height: 36px;
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.2) 0%, hsla(187, 94%, 43%, 0.1) 100%);
          border-radius: 50%; display: flex; align-items: center; justify-content: center; 
          color: hsl(187 94% 43%); border: 1px solid hsla(187, 94%, 43%, 0.3);
        }

        .profile-avatar svg { width: 18px; height: 18px; }

        .profile-info { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
        .profile-name { font-size: 13px; font-weight: 600; color: hsl(0 0% 98%); line-height: 1.3; }
        .profile-role { 
          font-size: 10px; color: hsl(187 94% 43%); font-weight: 500;
          letter-spacing: 0.3px; font-family: 'SF Mono', monospace;
        }

        .profile-preview { display: flex; gap: 14px; align-items: center; }

        .preview-avatar { 
          width: 56px; height: 56px;
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.2) 0%, hsla(187, 94%, 43%, 0.1) 100%);
          border-radius: 50%; display: flex; align-items: center; justify-content: center; 
          color: hsl(187 94% 43%); border: 1px solid hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 4px 12px hsla(187, 94%, 43%, 0.15);
        }

        .preview-avatar svg { width: 28px; height: 28px; }
        .preview-info { flex: 1; }
        .preview-name { font-weight: 700; font-size: 15px; color: hsl(0 0% 98%); margin-bottom: 4px; }
        .preview-email { font-size: 11px; color: hsl(220 9% 60%); font-family: 'SF Mono', monospace; }

        .dropdown-items { padding: 8px; }

        .dropdown-item {
          width: 100%; display: flex; align-items: center; gap: 12px;
          padding: 10px 12px; border-radius: 10px; border: none;
          background: transparent; color: hsl(0 0% 98%);
          text-decoration: none; font-size: 13px; cursor: pointer;
          font-weight: 500; transition: all 0.2s ease;
        }

        .dropdown-item:hover { background: hsla(187, 94%, 43%, 0.08); color: hsl(187 94% 43%); }
        .dropdown-item.logout:hover { background: hsla(0, 84%, 60%, 0.1); color: hsl(0 84% 60%); }

        .item-icon { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; }
        .item-icon svg { width: 16px; height: 16px; }

        .dropdown-divider { border: none; border-top: 1px solid hsla(187, 94%, 43%, 0.12); margin: 8px 0; }

        @media (max-width: 1100px) {
          .navbar { padding: 0 20px; }
          .navbar-title { display: none; }
          .profile-info { display: none; }
          .profile-btn { padding: 6px 8px; }
        }

        @media (max-width: 768px) {
          .navbar { padding: 0 16px; }
          .datetime-widget { padding: 6px 12px; }
          .date-time-text { font-size: 10px; }
          .notification-dropdown, .profile-dropdown { width: 300px; }
        }
        .navbar-left { flex: 1; min-width: 0; }
        .navbar-right { flex-shrink: 0; gap: 12px; }
        .soc-search { display:flex; align-items:center; position:relative; width:42px; max-width:100%; transition:width .28s ease; }
        .soc-search.open { width:340px; }
        .soc-search > button { flex-shrink:0; }
        .soc-search-field { display:flex; align-items:center; gap:6px; width:0; opacity:0; overflow:hidden; transition:width .28s ease, opacity .2s ease; }
        .soc-search.open .soc-search-field { width:100%; opacity:1; margin-left:8px; }
        .soc-search-field input { width:100%; min-width:0; height:40px; border:1px solid hsl(220 14% 18%); border-radius:10px; padding:0 10px; color:#dbe7ff; background:hsl(220 18% 8%); outline:none; }
        .soc-search-field input:focus { border-color:#00bcd4; }
        .soc-search-field button { background:none; border:0; color:inherit; cursor:pointer; display:grid; place-items:center; }
        .soc-search-results { position:absolute; top:calc(100% + 10px); left:0; width: min(340px, 75vw); max-height:340px; overflow:auto; background:hsl(220 18% 8%); border:1px solid hsl(220 14% 18%); border-radius:12px; padding:6px; box-shadow:0 12px 30px #0005; }
        .soc-search-results button { display:block; width:100%; text-align:left; background:transparent; color:inherit; padding:10px; border:0; border-radius:6px; cursor:pointer; }
        .soc-search-results button:hover,.soc-search-results button:focus-visible { background:rgba(0,209,255,.12); }
        .soc-search-results p { padding:10px; }
        .soc-status { padding:5px 8px; gap:5px; white-space:nowrap; }
        .soc-status .live-dot { width:6px; height:6px; }
        .soc-status .live-text { font-size:9px; letter-spacing:.5px; }
        .soc-status.offline { border-color:#8290a0; }
        .soc-status.offline .live-dot { background:#8290a0; animation:none; box-shadow:none; }
        .soc-status.offline .live-text { color:#8290a0; }
        .app-layout[data-soc-theme="light"] { background:#eef4f8; color:#203546; color-scheme:light; }
        .app-layout[data-soc-theme="light"] .navbar,
        .app-layout[data-soc-theme="light"] .sidebar { background:linear-gradient(145deg,#fff,#e8f1f6); color:#203546; border-color:#c6dce5; box-shadow:0 3px 14px #25475d14; }
        .app-layout[data-soc-theme="light"] :is(.notification-btn,.profile-btn,.datetime-widget,.notification-dropdown,.profile-dropdown,.soc-search-results,.soc-search-field input) { background:#f8fbfd; color:#203546; border-color:#c6dce5; box-shadow:none; }
        .app-layout[data-soc-theme="light"] :is(.profile-name,.preview-name,.dropdown-header h4,.dropdown-item,.notification-message,.notification-time,.nav-item) { color:#304b5f; }
        .app-layout[data-soc-theme="light"] :is(.date-time-text,.profile-role,.mark-all,.dropdown-footer a,.profile-avatar,.nav-item.active) { color:#007b94; }
        .app-layout[data-soc-theme="light"] .logo-text { background:#203546; background-clip:text; }
        .app-layout[data-soc-theme="light"] .bg-grid { background-image:linear-gradient(rgba(0,125,155,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(0,125,155,.07) 1px,transparent 1px); }
        .app-layout[data-soc-theme="light"] :is(.page-content,.dashboard-container,.dashboard-main) { background:transparent; color:#203546; }
        .app-layout[data-soc-theme="light"] :is(.stat-card,.chart-card,.severity-card,.remediation-card,.chart-tooltip) { background:linear-gradient(145deg,#fff,#f2f7fa); border-color:#c6dce5; box-shadow:0 3px 14px #25475d12; color:#203546; }
        .app-layout[data-soc-theme="light"] :is(.dashboard-header h1,.stat-value,.legend-type,.tooltip-value) { color:#203546 !important; }
        .app-layout[data-soc-theme="light"] :is(.stat-label,.chart-header h3,.dashboard-subtitle,.chart-x-labels,.chart-y-axis) { color:#506779; }
        @media(max-width:900px) { .navbar-right { gap:7px; } .soc-search.open { width:220px; } }
        @media(max-width:650px) { .navbar { padding:0 8px; gap:6px; } .navbar-right { gap:4px; } .navbar .notification-btn { width:32px; height:34px; } .datetime-widget { padding:4px 6px; max-width:115px; } .date-time-text { font-size:9px; } .soc-search.open .soc-search-field { position:absolute; top:44px; left:0; width:210px; background:inherit; } .soc-search.open .soc-search-results { top:91px; } .soc-status .live-text { display:none; } }
        @media(prefers-reduced-motion:reduce) { .soc-search,.soc-search-field { transition:none; } .soc-status .live-dot { animation:none; } }
      `}</style>
    </>
  );
}