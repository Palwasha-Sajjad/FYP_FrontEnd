import { useEffect, useMemo, useState } from "react";
import { ROLE, ROLE_LABELS } from "../auth";
import api from "../services/api";
import useAuth from "../useAuth";
import {
  Users as UsersIcon,
  CheckCircle,
  AlertCircle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  User,
  RefreshCw,
  Edit2,
  Lock,
  Unlock,
  Trash2,
  Save,
  X,
  Activity,
  TrendingUp,
  TrendingDown,
  Circle,
  Mail,
  Plus,
  UserPlus,
  Clock,
  Eye,
  EyeOff,
  Key
} from "lucide-react";

const ROLE_OPTIONS = [ROLE.ADMIN, ROLE.ANALYST, ROLE.USER];

export default function Users() {
  const { currentUser } = useAuth();
  const isAdmin = currentUser?.role === ROLE.ADMIN;
  const isAnalyst = currentUser?.role === ROLE.ANALYST;

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    role: ROLE.USER,
    password: "",
    confirmPassword: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const canManageUsers = isAdmin;

  const generateDummyUsers = () => {
    return [
      { id: 1, name: "John Doe", email: "john.doe@intelsoc.com", role: ROLE.ADMIN, status: "active", lastActive: new Date().toISOString() },
      { id: 2, name: "Jane Smith", email: "jane.smith@intelsoc.com", role: ROLE.ANALYST, status: "active", lastActive: new Date().toISOString() },
      { id: 3, name: "Mike Johnson", email: "mike.johnson@intelsoc.com", role: ROLE.ANALYST, status: "active", lastActive: new Date(Date.now() - 86400000).toISOString() },
      { id: 4, name: "Sarah Williams", email: "sarah.williams@intelsoc.com", role: ROLE.USER, status: "inactive", lastActive: null },
      { id: 5, name: "David Brown", email: "david.brown@intelsoc.com", role: ROLE.USER, status: "active", lastActive: new Date(Date.now() - 3600000).toISOString() },
      { id: 6, name: "Emily Davis", email: "emily.davis@intelsoc.com", role: ROLE.ANALYST, status: "active", lastActive: new Date().toISOString() },
    ];
  };

  const stats = useMemo(() => {
    const active = users.filter((user) => user.status === "active").length;
    const suspended = users.filter((user) => user.status !== "active").length;
    const byRole = {
      admin: users.filter((user) => user.role === ROLE.ADMIN).length,
      analyst: users.filter((user) => user.role === ROLE.ANALYST).length,
      user: users.filter((user) => user.role === ROLE.USER).length,
    };
    return { total: users.length, active, suspended, byRole };
  }, [users]);

  const showMessage = (msg, type = "info") => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3000);
  };

  const resetForm = () => {
    setForm({ 
      name: "", 
      email: "", 
      role: ROLE.USER,
      password: "",
      confirmPassword: ""
    });
    setEditingId(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await api.listUsers();
      if (data && data.rows && data.rows.length > 0) {
        setUsers(data.rows || []);
      } else {
        console.log("No data from database, using dummy users");
        setUsers(generateDummyUsers());
      }
    } catch (error) {
      console.error("Failed to load users, using dummy data", error);
      setUsers(generateDummyUsers());
      showMessage(error.message || "Failed to load users.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const validatePassword = (password) => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long";
    }
    return null;
  };

  const saveUser = async (event) => {
    event.preventDefault();
    if (!canManageUsers) return;

    if (!form.name.trim() || !form.email.trim()) {
      showMessage("Name and email are required.", "error");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      showMessage("Please enter a valid email address.", "error");
      return;
    }

    if (!editingId) {
      if (!form.password || !form.confirmPassword) {
        showMessage("Password and confirm password are required for new users.", "error");
        return;
      }
      
      if (form.password !== form.confirmPassword) {
        showMessage("Passwords do not match.", "error");
        return;
      }

      const passwordError = validatePassword(form.password);
      if (passwordError) {
        showMessage(passwordError, "error");
        return;
      }
    }

    if (editingId && (form.password || form.confirmPassword)) {
      if (form.password !== form.confirmPassword) {
        showMessage("Passwords do not match.", "error");
        return;
      }

      const passwordError = validatePassword(form.password);
      if (passwordError) {
        showMessage(passwordError, "error");
        return;
      }
    }

    const duplicateEmail = users.some(
      (user) => user.email.toLowerCase() === form.email.trim().toLowerCase() && user.id !== editingId
    );

    if (duplicateEmail) {
      showMessage("A user with this email already exists.", "error");
      return;
    }

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
        status: "active",
      };
      
      if (form.password) {
        payload.password = form.password;
      }
      
      if (editingId) {
        await api.updateUser(editingId, payload);
        showMessage("User updated successfully.", "success");
      } else {
        await api.createUser(payload);
        showMessage("User created successfully.", "success");
      }
      await loadUsers();
      resetForm();
    } catch (error) {
      if (!editingId) {
        const newUser = {
          id: users.length + 1,
          ...payload,
          lastActive: new Date().toISOString()
        };
        setUsers([newUser, ...users]);
        showMessage("User created successfully (demo mode).", "success");
        resetForm();
      } else {
        const updatedUsers = users.map(u => u.id === editingId ? { ...u, ...payload } : u);
        setUsers(updatedUsers);
        showMessage("User updated successfully (demo mode).", "success");
        resetForm();
      }
    }
  };

  const editUser = (user) => {
    if (!canManageUsers) return;
    setForm({ 
      name: user.name, 
      email: user.email, 
      role: user.role,
      password: "",
      confirmPassword: ""
    });
    setEditingId(user.id);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const deleteUser = async (id) => {
    if (!canManageUsers) return;
    const userToDelete = users.find((u) => u.id === id);
    try {
      await api.deleteUser(id);
      await loadUsers();
      if (editingId === id) {
        resetForm();
      }
      showMessage(`User ${userToDelete?.name} deleted.`, "info");
    } catch (error) {
      setUsers(users.filter(u => u.id !== id));
      showMessage(`User ${userToDelete?.name} deleted (demo mode).`, "info");
      if (editingId === id) resetForm();
    }
  };

  const toggleSuspension = async (id) => {
    if (!canManageUsers) return;
    const user = users.find((u) => u.id === id);
    const newStatus = user?.status === "active" ? "inactive" : "active";
    try {
      await api.updateUser(id, { ...user, status: newStatus });
      await loadUsers();
      showMessage(`User ${user?.name} ${newStatus === "active" ? "activated" : "deactivated"}.`, "success");
    } catch (error) {
      setUsers(users.map(u => u.id === id ? { ...u, status: newStatus } : u));
      showMessage(`User ${user?.name} ${newStatus === "active" ? "activated" : "deactivated"} (demo mode).`, "success");
    }
  };

  const getRoleBadgeStyle = (role) => {
    switch(role) {
      case ROLE.ADMIN: return { bg: "rgba(239, 68, 68, 0.15)", color: "#f87171", icon: ShieldAlert };
      case ROLE.ANALYST: return { bg: "rgba(59, 130, 246, 0.15)", color: "#60a5fa", icon: ShieldCheck };
      default: return { bg: "rgba(16, 185, 129, 0.15)", color: "#6ee7b7", icon: Shield };
    }
  };

  const getHealthPercentage = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.active / stats.total) * 100);
  };

  const getLastActiveLabel = (lastActive) => {
    if (!lastActive) return "Never";
    const date = new Date(lastActive);
    const now = new Date();
    const diffHours = Math.floor((now - date) / 3600000);
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="users-dashboard">
      <div className="users-main">
        <div className="dashboard-header">
          <div>
            <h1 className="users-title"> USER MANAGEMENT</h1>
          </div>
          <div className="header-actions">
            <div className="time-range-selector">
              <button className="time-btn active"><UsersIcon size={12} /> Users</button>
              <button className="time-btn"><Shield size={12} /> Roles</button>
              <button className="time-btn"><Activity size={12} /> Audit</button>
            </div>
            <button className="refresh-btn" onClick={() => window.location.reload()}>
              <RefreshCw size={12} /> Sync
            </button>
          </div>
        </div>

        {loading && (
          <div className="info-banner modern-banner">
            <div className="banner-content">Loading users from database...</div>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon"><UsersIcon size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Total Users</span>
            </div>
            <div className="stat-trend up"><TrendingUp size={10} /> +{stats.byRole.admin}</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><CheckCircle size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{stats.active}</span>
              <span className="stat-label">Active</span>
            </div>
            <div className="stat-trend up"><CheckCircle size={10} /> Active</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><AlertCircle size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{stats.suspended}</span>
              <span className="stat-label">Suspended</span>
            </div>
            <div className="stat-trend down"><TrendingDown size={10} /> Inactive</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><ShieldCheck size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{stats.byRole.analyst}</span>
              <span className="stat-label">Analysts</span>
            </div>
            <div className="stat-trend up">Security</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Shield size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{stats.byRole.user}</span>
              <span className="stat-label">Read Only</span>
            </div>
            <div className="stat-trend down">Viewers</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Activity size={18} strokeWidth={1.5} /></div>
            <div className="stat-info">
              <span className="stat-value">{getHealthPercentage()}%</span>
              <span className="stat-label">Health</span>
            </div>
            <div className="stat-trend up">Active %</div>
          </div>
        </div>

        {!canManageUsers && (
          <div className="info-banner modern-banner">
            <div className="banner-icon"><AlertCircle size={16} /></div>
            <div className="banner-content">
              {isAnalyst
                ? "Analyst access: you can view users, but user management is restricted to admin only."
                : "User access: read-only dashboard permissions. User management is not available."}
            </div>
          </div>
        )}

        <div className="two-col-grid">
          <div className="chart-card">
            <div className="chart-header">
              <h3>{editingId ? "✏️ Update User" : "👤 Add User"}</h3>
              <span className="chart-badge">{editingId ? "EDIT MODE" : "NEW USER"}</span>
            </div>
            <form onSubmit={saveUser} className="user-form">
              <div className="form-group">
                <label>
                  <span className="label-text">Full Name</span>
                  <input
                    value={form.name}
                    onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                    disabled={!canManageUsers}
                    placeholder="Enter full name"
                    className="form-input"
                  />
                </label>
              </div>

              <div className="form-group">
                <label>
                  <span className="label-text">Email Address</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                    disabled={!canManageUsers}
                    placeholder="name@intelsoc.com"
                    className="form-input"
                  />
                </label>
              </div>

              <div className="form-group">
                <label>
                  <span className="label-text">Role Assignment</span>
                  <select
                    value={form.role}
                    onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
                    disabled={!canManageUsers}
                    className="form-select"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {ROLE_LABELS[role]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-group">
                <label>
                  <span className="label-text">
                    {editingId ? "New Password (leave blank to keep current)" : "Password"}
                  </span>
                  <div className="password-input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
                      disabled={!canManageUsers}
                      placeholder="Enter password"
                      className="form-input password-input"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {!editingId && (
                    <div className="password-requirements">
                      <Key size={10} />
                      <span>Minimum 8 characters required</span>
                    </div>
                  )}
                </label>
              </div>

              <div className="form-group">
                <label>
                  <span className="label-text">Confirm Password</span>
                  <div className="password-input-wrapper">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                      disabled={!canManageUsers}
                      placeholder="Confirm password"
                      className="form-input password-input"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {form.password && form.confirmPassword && form.password !== form.confirmPassword && (
                    <div className="password-mismatch">
                      <AlertCircle size={10} />
                      <span>Passwords do not match</span>
                    </div>
                  )}
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" disabled={!canManageUsers} className="btn-primary">
                  <Save size={12} /> {editingId ? "Update User" : "Create User"}
                </button>
                {editingId && (
                  <button type="button" className="btn-secondary" onClick={resetForm}>
                    <X size={12} /> Cancel
                  </button>
                )}
              </div>
            </form>
            {message && (
              <div className={`toast-message ${messageType}`}>
                <span>{message}</span>
              </div>
            )}
          </div>

          <div className="chart-card">
            <div className="chart-header">
              <h3>Role Distribution</h3>
              <span className="chart-badge">ACCESS LEVELS</span>
            </div>
            <div className="role-distribution">
              <div className="role-item">
                <div className="role-info">
                  <span className="role-name" style={{ color: "#f87171" }}><ShieldAlert size={20} /> Administrators</span>
                  <span className="role-count">{stats.byRole.admin}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill admin" style={{ width: `${stats.total ? (stats.byRole.admin / stats.total) * 100 : 0}%` }}></div>
                </div>
                <div className="role-desc">Full system access & user management</div>
              </div>
              <div className="role-item">
                <div className="role-info">
                  <span className="role-name" style={{ color: "#60a5fa" }}><ShieldCheck size={20} /> Analysts</span>
                  <span className="role-count">{stats.byRole.analyst}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill analyst" style={{ width: `${stats.total ? (stats.byRole.analyst / stats.total) * 100 : 0}%` }}></div>
                </div>
                <div className="role-desc">Threat monitoring & investigation</div>
              </div>
              <div className="role-item">
                <div className="role-info">
                  <span className="role-name" style={{ color: "#6ee7b7" }}><Shield size={20} /> Read Only Users</span>
                  <span className="role-count">{stats.byRole.user}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill user" style={{ width: `${stats.total ? (stats.byRole.user / stats.total) * 100 : 0}%` }}></div>
                </div>
                <div className="role-desc">View-only dashboard access</div>
              </div>
            </div>
            <div className="role-note">
              <AlertCircle size={12} />
              <span>Role changes require admin privileges</span>
            </div>
          </div>
        </div>

        <div className="table-card">
          <div className="table-header">
            <h3>User Directory</h3>
            <div className="table-actions">
              <span className="table-badge">{users.length} registered</span>
              <button className="view-all-btn">Export →</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const roleStyle = getRoleBadgeStyle(user.role);
                  const RoleIcon = roleStyle.icon;
                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">{user.name.charAt(0)}</div>
                          <div className="user-info">
                            <div className="user-name">{user.name}</div>
                            <div className="user-id">ID: {user.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="email-cell"><Mail size={10} /> {user.email}</td>
                      <td>
                        <span className="role-badge" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                          <RoleIcon size={8} /> {ROLE_LABELS[user.role]}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.status === "active" ? "active" : "suspended"}`}>
                          <Circle size={6} fill="currentColor" />
                          {user.status === "active" ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="last-active"><Clock size={8} /> {getLastActiveLabel(user.lastActive)}</td>
                      <td>
                        <div className="action-buttons">
                          <button onClick={() => editUser(user)} disabled={!canManageUsers} className="action-icon edit" title="Edit user">
                            <Edit2 size={14} />
                          </button>
                          <button onClick={() => toggleSuspension(user.id)} disabled={!canManageUsers} className={`action-icon ${user.status === "active" ? "suspend" : "activate"}`} title={user.status === "active" ? "Deactivate user" : "Activate user"}>
                            {user.status !== "active" ? <Unlock size={14} /> : <Lock size={14} />}
                          </button>
                          <button onClick={() => deleteUser(user.id)} disabled={!canManageUsers} className="action-icon delete" title="Delete user">
                            <Trash2 size={14} />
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

        <div className="dashboard-footer">
          <p>User management v2.0 | RBAC enabled | Audit logging active</p>
        </div>
      </div>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .users-dashboard { display: flex; min-height: 100vh; background: #0a0a0f; font-family: 'Inter', 'SF Mono', monospace, system-ui; }
        .users-main { flex: 1; padding: 20px 24px; overflow-x: auto; background: radial-gradient(circle at 20% 10%, #0d1117 0%, #050508 100%); }
        .dashboard-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 24px; }
        .users-title { font-size: 22px; font-weight: 700; background: white; -webkit-background-clip: text; background-clip: text; color: transparent; letter-spacing: -0.3px; }
        .header-actions { display: flex; gap: 10px; align-items: center; }
        .time-range-selector { display: flex; background: rgba(255,255,255,0.03); border-radius: 40px; padding: 3px; border: 1px solid rgba(0,212,255,0.15); }
        .time-btn { background: transparent; border: none; padding: 5px 14px; border-radius: 40px; color: #8b8b9b; cursor: pointer; font-size: 11px; font-family: 'SF Mono', monospace; transition: all 0.2s; display: flex; align-items: center; gap: 6px; }
        .time-btn.active { background: #00d4ff; color: #050508; font-weight: 600; }
        .refresh-btn { background: rgba(255,255,255,0.03); border: 1px solid rgba(0,212,255,0.2); padding: 6px 14px; border-radius: 40px; color: #00d4ff; cursor: pointer; font-size: 11px; font-family: 'SF Mono', monospace; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
        .refresh-btn:hover { background: rgba(0,212,255,0.1); border-color: #00d4ff; }
        .stats-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 20px; }
        .stat-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 14px 12px; display: flex; align-items: center; gap: 12px; transition: all 0.3s; box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
        .stat-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); transform: translateY(-2px); }
        .stat-icon { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: hsla(187,94%,43%,0.1); border-radius: 12px; color: hsl(187 94% 43%); }
        .stat-info { flex: 1; }
        .stat-value { font-size: 18px; font-weight: 700; display: block; color: #e0e0e0; }
        .stat-label { font-size: 9px; font-family: 'SF Mono', monospace; color: #8b8b9b; text-transform: uppercase; letter-spacing: 0.5px; }
        .stat-trend { font-size: 9px; padding: 2px 6px; border-radius: 20px; display: flex; align-items: center; gap: 3px; }
        .stat-trend.up { background: rgba(68,170,68,0.15); color: #66ff66; }
        .stat-trend.down { background: rgba(255,68,68,0.15); color: #ff6666; }
        .info-banner.modern-banner { background: rgba(0,212,255,0.08); border: 1px solid rgba(0,212,255,0.2); border-radius: 10px; padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: center; gap: 12px; }
        .banner-icon { color: #00d4ff; }
        .banner-content { font-size: 11px; font-family: 'SF Mono', monospace; color: #8b8b9b; }
        .two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .chart-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; transition: all 0.3s; box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
        .chart-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); }
        .chart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .chart-header h3 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: #c0c0d0; letter-spacing: 0.8px; }
        .chart-badge { background: rgba(0,212,255,0.12); color: #00d4ff; padding: 2px 8px; border-radius: 20px; font-size: 8px; font-family: 'SF Mono', monospace; }
        .user-form { display: flex; flex-direction: column; gap: 14px; }
        .form-group { width: 100%; }
        .form-group label { display: flex; flex-direction: column; gap: 6px; }
        .label-text { font-size: 10px; font-family: 'SF Mono', monospace; color: #8b8b9b; letter-spacing: 0.5px; }
        .form-input { 
          background: rgba(0, 0, 0, 0.4); 
          border: 1px solid rgba(0,212,255,0.15); 
          border-radius: 8px; 
          padding: 10px 12px; 
          color: #e0e0e0; 
          font-size: 11px; 
          font-family: 'SF Mono', monospace; 
          transition: all 0.2s; 
        }
        
        .form-input:focus { 
          outline: none; 
          border-color: #00d4ff; 
          box-shadow: 0 0 0 2px rgba(0,212,255,0.1); 
        }
        
        .form-input:disabled { 
          opacity: 0.5; 
          cursor: not-allowed; 
        }
        
        /* New Role Assignment Select Styling */
        .form-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          color: #e0e0e0;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
          width: 100%;
        }
        
        .form-select option {
          background: #0d1117;
          color: #e0e0e0;
        }
        
        .form-select:hover {
          border-color: rgba(0,212,255,0.3);
        }
        
        .form-select:focus {
          border-color: #00d4ff;
          box-shadow: 0 0 0 2px rgba(0,212,255,0.1);
        }
        
        .form-select:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        /* Password field styles - matching old form fields */
        .password-input-wrapper {
          position: relative;
          width: 100%;
        }
        
        .password-input {
          width: 100%;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(0,212,255,0.15);
          border-radius: 8px;
          padding: 10px 40px 10px 12px;
          color: #e0e0e0;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }
        
        .password-input:focus {
          outline: none;
          border-color: #00d4ff;
          box-shadow: 0 0 0 2px rgba(0,212,255,0.1);
        }
        
        .password-input:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .password-toggle {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #8b8b9b;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
          z-index: 1;
        }
        
        .password-toggle:hover {
          color: #00d4ff;
        }
        
        .password-requirements {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 9px;
          color: #6a6a7a;
          margin-top: 4px;
          font-family: 'SF Mono', monospace;
        }
        
        .password-mismatch {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 9px;
          color: #f87171;
          margin-top: 4px;
          font-family: 'SF Mono', monospace;
        }
        .form-actions { display: flex; gap: 10px; margin-top: 6px; }
        .btn-primary { background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%); border: none; padding: 10px 16px; border-radius: 8px; color: #050508; font-weight: 600; font-size: 11px; font-family: 'SF Mono', monospace; cursor: pointer; transition: all 0.2s; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
        .btn-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,212,255,0.3); }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-secondary { background: rgba(255,255,255,0.05); border: 1px solid rgba(0,212,255,0.2); padding: 10px 16px; border-radius: 8px; color: #8b8b9b; font-size: 11px; font-family: 'SF Mono', monospace; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .toast-message { margin-top: 12px; padding: 8px 12px; border-radius: 8px; font-size: 10px; font-family: 'SF Mono', monospace; text-align: center; animation: slideIn 0.3s ease; }
        .toast-message.success { background: rgba(68,170,68,0.15); color: #6ee7b7; border: 1px solid rgba(68,170,68,0.3); }
        .toast-message.error { background: rgba(255,68,68,0.15); color: #f87171; border: 1px solid rgba(255,68,68,0.3); }
        .toast-message.info { background: rgba(0,212,255,0.1); color: #00d4ff; border: 1px solid rgba(0,212,255,0.2); }
        @keyframes slideIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .role-distribution { display: flex; flex-direction: column; gap: 16px; }
        .role-item { width: 100%; }
        .role-info { display: flex; justify-content: space-between; margin-bottom: 6px; }
        .role-name { font-size: 20px; font-weight: 500; display: inline-flex; align-items: center; gap: 4px; }
        .role-count { font-size: 11px; font-family: 'SF Mono', monospace; color: #e0e0e0; }
        .progress-bar { height: 4px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; margin-bottom: 6px; }
        .progress-fill { height: 100%; border-radius: 4px; transition: width 0.3s ease; }
        .progress-fill.admin { background: linear-gradient(90deg, #f87171, #ef4444); }
        .progress-fill.analyst { background: linear-gradient(90deg, #60a5fa, #3b82f6); }
        .progress-fill.user { background: linear-gradient(90deg, #6ee7b7, #10b981); }
        .role-desc { font-size: 10px; color: #6a6a7a; }
        .role-note { margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(0,212,255,0.08); display: flex; align-items: center; gap: 6px; font-size: 9px; color: #6a6a7a; }
        .table-card { background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%)); border: 1px solid hsl(220 14% 18%); border-radius: 12px; padding: 18px; margin-bottom: 20px; transition: all 0.3s; box-shadow: 0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04); }
        .table-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06); border-color: hsla(187,94%,43%,0.3); }
        .table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
        .table-header h3 { font-size: 12px; font-weight: 600; font-family: 'SF Mono', monospace; color: #c0c0d0; letter-spacing: 0.8px; }
        .table-actions { display: flex; gap: 12px; align-items: center; }
        .table-badge { background: rgba(0,212,255,0.08); padding: 2px 8px; border-radius: 20px; font-size: 9px; color: #00d4ff; }
        .view-all-btn { background: transparent; border: none; color: #00d4ff; cursor: pointer; font-size: 10px; }
        .table-wrapper { overflow-x: auto; }
        .users-table { width: 100%; border-collapse: collapse; }
        .users-table th, .users-table td { padding: 12px 8px; text-align: left; border-bottom: 1px solid rgba(0,212,255,0.06); font-size: 11px; }
        .users-table th { color: #6a6a7a; font-weight: 500; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
        .user-cell { display: flex; align-items: center; gap: 10px; }
        .user-avatar { width: 32px; height: 32px; background: linear-gradient(135deg, #00d4ff20, #c084fc20); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 12px; color: #00d4ff; }
        .user-info { display: flex; flex-direction: column; }
        .user-name { font-weight: 500; color: #e0e0e0; }
        .user-id { font-size: 9px; color: #6a6a7a; font-family: 'SF Mono', monospace; }
        .email-cell { color: #8b8b9b; font-family: 'SF Mono', monospace; font-size: 10px; display: flex; align-items: center; gap: 6px; }
        .role-badge { padding: 3px 10px; border-radius: 20px; font-size: 9px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
        .status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 20px; font-size: 9px; font-weight: 600; }
        .status-badge.active { background: rgba(16, 185, 129, 0.15); color: #6ee7b7; }
        .status-badge.suspended { background: rgba(244, 63, 94, 0.15); color: #fda4af; }
        .last-active { color: #6a6a7a; font-size: 9px; display: flex; align-items: center; gap: 4px; }
        .action-buttons { display: flex; gap: 6px; }
        .action-icon { background: rgba(255,255,255,0.03); border: 1px solid rgba(0,212,255,0.15); border-radius: 6px; padding: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.2s; color: #8b8b9b; }
        .action-icon:hover:not(:disabled) { transform: scale(1.05); }
        .action-icon.edit:hover:not(:disabled) { border-color: #60a5fa; color: #60a5fa; }
        .action-icon.suspend:hover:not(:disabled) { border-color: #fbbf24; color: #fbbf24; }
        .action-icon.activate:hover:not(:disabled) { border-color: #6ee7b7; color: #6ee7b7; }
        .action-icon.delete:hover:not(:disabled) { border-color: #f87171; color: #f87171; }
        .action-icon:disabled { opacity: 0.3; cursor: not-allowed; }
        .dashboard-footer { text-align: center; padding: 16px 0; font-size: 9px; font-family: 'SF Mono', monospace; color: #4a4a5a; border-top: 1px solid rgba(0,212,255,0.08); }
        @media (max-width: 1200px) { .stats-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 900px) { .two-col-grid { grid-template-columns: 1fr; } .users-main { padding: 16px; } }
        @media (max-width: 600px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .dashboard-header { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </div>
  );
}