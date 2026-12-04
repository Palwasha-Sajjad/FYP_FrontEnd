import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Layers, Brain, Gauge, Monitor, ClipboardList, Server } from "lucide-react";
import logo from "../assets/intelsoc_logo.png";
import {AlertTriangle} from "lucide-react";
import useAuth from "../useAuth";
import { ROLE } from "../auth";

export default function Sidebar() {
  const location = useLocation();
  const { currentUser } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const isCollapsed = !isExpanded;

  const menuItems = useMemo(() => {
    const dashboardItem = [
      {
        path: "/dashboard",
        icon: LayoutDashboard,
        label: "Dashboard",
      },
    ];

    if (currentUser?.role === ROLE.USER) return dashboardItem;

    return [
      ...dashboardItem,
      {
        path: "/logs",
        icon: "M4 6h16M4 12h16M4 18h10",
        label: "Security Events",

      },
      {
        path: "/alerts",
        icon: AlertTriangle,
        label: "Alerts",

      },
      {
        path: "/threat-intel",
        icon: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.66 0 3-4 3-9s-1.34-9-3-9m0 18c-1.66 0-3-4-3-9s1.34-9 3-9",
        label: "Threat Intelligence",
      },
      {
        path: "/actions",
        icon: "M13 10V3L4 14h7v7l9-11h-7z",
        label: "Response Center",
      },
      {
        path: "/reports",
        icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
        label: "Reports",
      },
      {
        path: "/settings",
        icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
        label: "Settings",
      },
      {
        path: "/users",
        icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m20 0v-2a4 4 0 00-3-3.87m-5-9a4 4 0 11-8 0 4 4 0 018 0zm6 2a4 4 0 11-8 0 4 4 0 018 0z",
        label: "User Management",
      },
    ];
  }, [currentUser?.role]);

  const extra = [
    { path:"/incidents", icon:Layers, label:"Incidents" },
    { path:"/anomalies", icon:Brain, label:"AI Anomaly Detection" },
    { path:"/risk", icon:Gauge, label:"Risk Assessment" },
    { path:"/endpoints", icon:Monitor, label:"Endpoints & Devices" },
    { path:"/audit", icon:ClipboardList, label:"Audit Logs" },
    { path:"/system-health", icon:Server, label:"System Health" }
  ];
  const available = currentUser?.role === ROLE.USER ? menuItems : [...menuItems,...extra];
  const groups = [
    ["Workspace", ["/dashboard"]],
    ["Security Operations", ["/logs","/alerts","/incidents"]],
    ["Threat Analytics", ["/threat-intel","/anomalies","/risk"]],
    ["Response & Infrastructure", ["/actions","/endpoints"]],
    ["Management", ["/reports","/audit","/system-health","/users","/settings"]]
  ].map(([label,paths]) => [label,paths.map(path=>available.find(item=>item.path===path)).filter(Boolean)]).filter(([,items])=>items.length);
  const isActive = (path) => {
    if (path === "/dashboard" && location.pathname === "/dashboard")
      return true;
    if (path !== "/dashboard" && location.pathname.startsWith(path))
      return true;
    return false;
  };

  const Icon = ({ d, size = 18 }) => {
    // If it's a Lucide component, render it directly
    if (typeof d === 'object' && d?.$$typeof) {
      const LucideIcon = d;
      return <LucideIcon size={size} strokeWidth={1.5} className="nav-icon-svg" />;
    }
    // Otherwise render SVG path
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={d} />
      </svg>
    );
  };


  return (
    <div
      className={`sidebar ${isCollapsed ? "collapsed" : "expanded"}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="sidebar-logo">
        <div className="logo-icon2">
          <img
            src={logo}
            alt="IntelSOC Logo"
            className="hud-logo-img"
          />
        </div>
        {!isCollapsed && (
          <div className="logo-text">
            <span>
              Intel<span style={{ color: "#00D1FF" }}>SOC</span>
            </span>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {groups.map(([label,items]) => <div className="soc-nav-group" key={label}><div className="soc-nav-section" aria-hidden={isCollapsed}>{!isCollapsed && label}</div>{items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-item ${isActive(item.path) ? "active" : ""}`}
            data-tooltip={item.label}
            aria-label={item.label}
            title={isCollapsed ? item.label : undefined}
            aria-current={isActive(item.path) ? "page" : undefined}
          >
            <span className="nav-icon">
              <Icon d={item.icon} size={18} />
            </span>
            {!isCollapsed && (
              <>
                <span className="nav-label">{item.label}</span>
                {item.badge && <span className="nav-badge">{item.badge}</span>}
              </>
            )}
          </Link>
        ))}</div>)}
      </nav>

      <style>{`
        :root {
          --sidebar-bg: 220 20% 4%;
          --sidebar-border: 0 209 255;
          --neon-cyan: 187 94% 43%;
        }

        .sidebar {
          height: 100vh;
          background: hsl(220 20% 4%);
          background: linear-gradient(180deg, hsl(220 20% 4%) 0%, hsl(220 25% 6%) 100%);
          border-right: 1px solid hsla(187, 94%, 43%, 0.12);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 100;
          flex-shrink: 0;
          overflow: hidden;
          backdrop-filter: blur(4px);
          box-shadow: 4px 0 24px rgba(0, 0, 0, 0.3);
        }
        
        .sidebar.collapsed {
          width: 68px;
        }
        
        .sidebar.expanded {
          width: 240px;
        }
        
        .sidebar-logo {
          padding: 16px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.12);
          margin-bottom: 8px;
        }
        
        .logo-icon2 {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.15) 0%, hsla(187, 94%, 43%, 0.08) 100%);
          border-radius: 12px;
          color: hsl(187 94% 43%);
          transition: all 0.2s;
        }
        
        .logo-icon2:hover {
          background: hsla(187, 94%, 43%, 0.25);
          box-shadow: 0 0 12px hsla(187, 94%, 43%, 0.2);
        }
        
        .logo-text {
          font-size: 30px;
          font-weight: 1000;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }
        
        .sidebar-nav {
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 12px;
          text-decoration: none;
          color: hsl(220 9% 60%);
          transition: all 0.2s ease;
          position: relative;
        }
        
        .nav-item:hover {
          background: hsla(187, 94%, 43%, 0.08);
          color: hsl(0 0% 98%);
        }
        
        .nav-item.active {
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.12) 0%, hsla(187, 94%, 43%, 0.06) 100%);
          color: hsl(0 0% 100%);
          border: 1px solid hsla(187, 94%, 43%, 0.25);
          box-shadow: 0 2px 8px hsla(187, 94%, 43%, 0.1);
        }
        
        .nav-item.active::before {
          content: '';
          position: absolute;
          left: -12px;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 20px;
          background: hsl(187 94% 43%);
          border-radius: 3px;
          box-shadow: 0 0 8px hsl(187 94% 43%);
        }
        
        .sidebar.collapsed .nav-item.active::before {
          left: -12px;
        }
        
        .nav-icon {
          width: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .nav-icon-svg {
          stroke-width: 1.5px;
        }
        
        .nav-label {
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.3px;
        }
        
        .nav-badge {
          margin-left: auto;
          font-size: 9px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 20px;
          background: hsla(187, 94%, 43%, 0.15);
          color: hsl(187 94% 43%);
          letter-spacing: 0;
        }
        
        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid hsla(187, 94%, 43%, 0.1);
          margin-top: auto;
        }
        
        .user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          padding: 6px 8px;
          border-radius: 12px;
          background: hsla(0, 0%, 100%, 0.02);
          transition: all 0.2s;
        }
        
        .user-info:hover {
          background: hsla(187, 94%, 43%, 0.05);
        }
        
        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.15) 0%, hsla(187, 94%, 43%, 0.08) 100%);
          font-size: 14px;
          color: hsl(187 94% 43%);
        }
        
        .user-details {
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        
        .user-name {
          font-size: 12px;
          font-weight: 600;
          color: hsl(0 0% 98%);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .user-role {
          font-size: 9px;
          color: hsl(220 9% 60%);
          font-family: 'SF Mono', monospace;
          letter-spacing: 0.3px;
        }
        
        .logout-btn {
          width: 100%;
          border: 1px solid hsla(0, 84%, 60%, 0.25);
          border-radius: 10px;
          padding: 8px;
          color: hsl(0 84% 60%);
          background: hsla(0, 84%, 60%, 0.08);
          cursor: pointer;
          font-size: 11px;
          font-weight: 500;
          font-family: 'Inter', sans-serif;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .sidebar.collapsed .logout-btn {
          width: 40px;
          height: 40px;
          padding: 8px;
          border-radius: 10px;
          margin: 0 auto;
        }

        .sidebar.collapsed .logout-btn .logout-text {
          display: none;
        }

        .sidebar.expanded .logout-btn .logout-text {
          display: inline;
        }

        .logout-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .logout-btn:hover {
          background: hsla(0, 84%, 60%, 0.15);
          border-color: hsla(0, 84%, 60%, 0.4);
          color: hsl(0 100% 70%);
          transform: translateY(-1px);
          box-shadow: 0 0 10px hsla(0, 84%, 60%, 0.2);
        }

        .sidebar.collapsed .logout-btn:hover {
          width: auto;
          padding: 8px 14px;
        }

        .sidebar.collapsed .logout-btn:hover .logout-text {
          display: inline;
        }
        
        .hud-logo-img {
          width: 32px;
          height: 32px;
          object-fit: contain;
          filter: drop-shadow(0 0 8px hsla(187, 94%, 43%, 0.5));
        }
        
        /* Scrollbar for sidebar when expanded and content overflows */
        .sidebar.expanded .sidebar-nav {
          overflow-y: auto;
        }
        
        .sidebar.expanded .sidebar-nav::-webkit-scrollbar {
          width: 3px;
        }
        
        .sidebar.expanded .sidebar-nav::-webkit-scrollbar-track {
          background: hsla(0, 0%, 100%, 0.05);
          border-radius: 3px;
        }
        
        .sidebar.expanded .sidebar-nav::-webkit-scrollbar-thumb {
          background: hsla(187, 94%, 43%, 0.3);
          border-radius: 3px;
        }
        
        .sidebar.expanded .sidebar-nav::-webkit-scrollbar-thumb:hover {
          background: hsla(187, 94%, 43%, 0.5);
        }
        
        /* Tooltip for collapsed state on hover */
        .sidebar.collapsed .nav-item {
          position: relative;
        }
        
        .sidebar.collapsed .nav-item:hover::after {
          content: attr(data-tooltip);
          position: absolute;
          left: 100%;
          top: 50%;
          transform: translateY(-50%);
          margin-left: 12px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          color: hsl(187 94% 43%);
          padding: 6px 12px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 500;
          white-space: nowrap;
          border: 1px solid hsla(187, 94%, 43%, 0.3);
          backdrop-filter: blur(8px);
          z-index: 1000;
          pointer-events: none;
          font-family: 'SF Mono', monospace;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          letter-spacing: 0.3px;
        }
        
        /* Animation for expanded/collapsed transitions */
        .sidebar .nav-label,
        .sidebar .nav-badge,
        .sidebar .user-info,
        .sidebar .logo-text {
          animation: fadeIn 0.2s ease-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(-8px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        @keyframes glowPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        
        /* Optional: Add a subtle glow to the active nav item */
        .nav-item.active .nav-icon {
          color: hsl(187 94% 43%);
          filter: drop-shadow(0 0 4px hsla(187, 94%, 43%, 0.5));
        }
      `}</style>
    </div>
  );
}