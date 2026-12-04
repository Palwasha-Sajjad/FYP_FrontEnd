import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../useAuth";
import { ROLE_LABELS } from "../auth";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "Critical Alert",
    message: "Suspicious activity detected from 185.142.53.12",
    createdAt: Date.now() - 2 * 60 * 1000,
    type: "critical",
    read: false,
  },
  {
    id: 2,
    title: "System Update",
    message: "Threat intelligence feed updated",
    createdAt: Date.now() - 60 * 60 * 1000,
    type: "info",
    read: false,
  },
  {
    id: 3,
    title: "Report Ready",
    message: "Weekly security summary available",
    createdAt: Date.now() - 3 * 60 * 60 * 1000,
    type: "success",
    read: true,
  },
];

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
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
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
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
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
          <div className="navbar-title">
            <div className="soc-title-wrap">
              <h2>SECURITY OPERATIONS CENTER</h2>
              <div className="live-pill">
                <span className="live-dot"></span>
                <span className="live-text">LIVE</span>
              </div>
            </div>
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
      `}</style>
    </>
  );
}