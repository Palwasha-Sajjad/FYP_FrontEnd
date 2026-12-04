import {useEffect,useState} from "react";
import useAuth from "../useAuth";
import {DEMO_MODE} from "../auth";
import {formatWorkspaceDate} from "../services/preferences";
import {listAccounts,createAccount,changeAccount,normalizeRole} from "../services/userDirectory";
import {Users as UsersIcon,CheckCircle,AlertCircle,Shield,ShieldAlert,ShieldCheck,User,RefreshCw,Edit2,Lock,Unlock,Trash2,Save,X,Mail,Clock,Circle,Eye,Key,Search} from "lucide-react";
const roles=[["administrator","Administrator",ShieldAlert,"#f87171","admin"],["analyst","Analyst",ShieldCheck,"#60a5fa","analyst"],["viewer","Viewer",Shield,"#6ee7b7","user"]];
const states=["active","invited","suspended","deactivated"];
const labels={active:"Active",invited:"Invited",suspended:"Suspended",deactivated:"Deactivated"};
const colors={active:"#6ee7b7",invited:"#ffaa44",suspended:"#f87171",deactivated:"#94a3b8"};
const empty={name:"",email:"",role:"viewer"};
export default function Users(){
 const {currentUser}=useAuth(),admin=normalizeRole(currentUser?.role)==="administrator";
 const [users,setUsers]=useState([]),[form,setForm]=useState(empty),[editing,setEditing]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[revision,setRevision]=useState(0),[query,setQuery]=useState(""),[roleFilter,setRoleFilter]=useState("all"),[statusFilter,setStatusFilter]=useState("all"),[page,setPage]=useState(1),[selected,setSelected]=useState(null),[confirm,setConfirm]=useState(null);
 useEffect(()=>{let live=true;setLoading(true);setError("");if(!admin){setUsers([]);setLoading(false);return}listAccounts(currentUser).then(v=>{if(live)setUsers(v)}).catch(e=>{if(live){setError(e.message);setUsers([])}}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[revision,admin,currentUser?.id]);
 useEffect(()=>{const handler=e=>{if(e.key==="Escape"){if(confirm)setConfirm(null);else setSelected(null)}};document.addEventListener("keydown",handler);return()=>document.removeEventListener("keydown",handler)},[confirm]);
 const reload=()=>setRevision(v=>v+1),self=u=>String(u.id)===String(currentUser?.user_id??currentUser?.id),allowed=u=>admin&&!busy&&!self(u),reset=()=>{setEditing(null);setForm(empty)};
 const detail=users.find(u=>u.id===selected);
 const count=(k,v)=>users.filter(u=>u[k]===v).length;
 const filtered=users.filter(u=>(roleFilter==="all"||u.role===roleFilter)&&(statusFilter==="all"||u.status===statusFilter)&&[u.name,u.email,u.id].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const pages=Math.max(1,Math.ceil(filtered.length/10)),p=Math.min(page,pages);
 const choose=(k,v)=>{setRoleFilter(k==="role"?v:"all");setStatusFilter(k==="status"?v:"all");setPage(1)};
 const edit=u=>{if(!allowed(u))return;setEditing(u.id);setForm({name:u.name,email:u.email,role:u.role});setNotice("");setSelected(null)};
 const ask=(u,op,value)=>{if(!allowed(u))return;setConfirm({u,op,value});setNotice("")};
 const save=async e=>{e.preventDefault();if(!admin||busy)return;setNotice("");setError("");if(editing){const u=users.find(x=>x.id===editing);if(u&&u.role!==form.role)ask(u,"role",form.role);else setNotice("No role change selected.");return}setBusy(true);try{setNotice(await createAccount(currentUser,form));reset();reload()}catch(e){setError(e.message)}finally{setBusy(false)}};
 const execute=async()=>{if(!confirm||busy||!allowed(confirm.u))return;setBusy(true);setError("");try{setNotice(await changeAccount(currentUser,confirm.u.id,confirm.op,confirm.value));if(confirm.op==="delete")setSelected(null);reset();setConfirm(null);reload()}catch(e){setError(e.message)}finally{setBusy(false)}};
 const exportCsv=()=>{const esc=v=>'"'+String(v??"").replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const cols=["id","name","email","role","status","last_login_at"];const csv=[cols.join(","),...filtered.map(u=>cols.map(k=>esc(u[k])).join(","))].join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="intelsoc-users.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const actionBtn=(Icon,label,cls,fn,disabled=false)=><button type="button" aria-label={label} title={label} className={"action-icon "+cls} disabled={disabled} onClick={fn}><Icon size={14}/></button>;
 const select=(value,fn,opts,label)=><select className="form-select" aria-label={label} value={value} onChange={e=>{fn(e.target.value);setPage(1)}}>{opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>;
 const stateBadge=u=><span className="status-badge" style={{background:(colors[u.status]||"#94a3b8")+"15",color:colors[u.status]||"#94a3b8"}}><Circle size={6} fill="currentColor"/>{labels[u.status]||u.status}</span>;
 const roleBadge=u=>{const [,label,Icon,color]=roles.find(r=>r[0]===u.role)||roles[2];return <span className="role-badge" style={{background:color+"15",color}}><Icon size={9}/>{label}</span>};
 const operationLabel=c=>c.op==="status"?(c.value==="active"?"Reactivate account":c.value==="suspended"?"Suspend account":"Deactivate account"):c.op==="role"?"Change role":c.op==="delete"?"Delete local account":c.op==="resend-invitation"?"Resend invitation":"Send password reset";
 return (
 <div className="users-dashboard"><div className="users-main"><div className="dashboard-header"><h1 className="users-title">USER MANAGEMENT</h1><button className="refresh-btn" disabled={loading||busy||!admin} onClick={reload}><RefreshCw size={12}/> Sync</button></div>
 {DEMO_MODE&&<p className="um-note">Local account directory · no actual account provisioning or email delivery</p>}{!admin&&<div className="info-banner modern-banner">Administrator authorization required.</div>}{loading&&<p className="um-note">Loading users...</p>}{error&&<div className="toast-message error" role="alert">{error}</div>}{notice&&<div className="toast-message info" role="status">{notice}</div>}
 <div className="stats-grid">{[["Total Users",UsersIcon,"#22d3ee",users.length,"all","all"],["Active",CheckCircle,"#34d399",count("status","active"),"status","active"],["Invited",Mail,"#ffaa44",count("status","invited"),"status","invited"],["Suspended",Lock,"#ff6666",count("status","suspended"),"status","suspended"],["Deactivated",User,"#94a3b8",count("status","deactivated"),"status","deactivated"],["Administrators",Shield,"#a78bfa",count("role","administrator"),"role","administrator"]].map(([l,Icon,c,n,k,v])=><button className="stat-card" key={l} onClick={()=>choose(k,v)}><div className="stat-icon" style={{color:c,background:c+"15"}}><Icon size={18}/></div><div className="stat-info"><span className="stat-value">{loading||error||!admin?"—":n}</span><span className="stat-label">{l}</span></div></button>)}</div>
 <div className="two-col-grid"><div className="chart-card"><div className="chart-header"><h3>{editing?"Update User":"Add User"}</h3><span className="chart-badge">{editing?"EDIT MODE":"NEW USER"}</span></div><form className="user-form" onSubmit={save}>
 <div className="form-group"><label><span className="label-text">Username</span><input className="form-input" required minLength={3} maxLength={64} readOnly={!!editing} disabled={!admin||busy} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Enter username"/></label></div>
 <div className="form-group"><label><span className="label-text">Email Address</span><input className="form-input" required type="email" maxLength={254} readOnly={!!editing} disabled={!admin||busy} value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="name@intelsoc.com"/></label></div>
 <div className="form-group"><label><span className="label-text">Role Assignment</span><select className="form-select" disabled={!admin||busy} value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}>{roles.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
 <p className="um-note">{editing?"Role changes are supported. Username and email are read-only.":"Invitation-based account creation. Recipients set their own password after activation."}</p><div className="form-actions"><button className="btn-primary" disabled={!admin||busy||loading} type="submit"><Save size={12}/>{editing?"Update Role":"Create User & Send Invitation"}</button>{editing&&<button className="btn-secondary" type="button" onClick={reset}><X size={12}/> Cancel</button>}</div></form></div>
 <div className="chart-card"><div className="chart-header"><h3>Role Distribution</h3><span className="chart-badge">ACCESS LEVELS</span></div><div className="role-distribution">{roles.map(([v,l,Icon,c,cls],i)=><div className="role-item" key={v}><div className="role-info"><span className="role-name" style={{color:c}}><Icon size={20}/> {l}s</span><span className="role-count">{count("role",v)}</span></div><div className="progress-bar"><div className={"progress-fill "+cls} style={{width:(users.length?count("role",v)/users.length*100:0)+"%"}}/></div><div className="role-desc">{["Administrative and account management permissions","Threat monitoring & investigation","Read-only authorized access"][i]}</div></div>)}</div><div className="role-note"><AlertCircle size={12}/>Role changes require administrator privileges</div></div></div>
 <div className="table-card"><div className="table-header"><h3>User Directory</h3><div className="table-actions"><span className="table-badge">{users.length} registered</span><button className="view-all-btn" disabled={!admin||loading} onClick={exportCsv}>Export →</button></div></div><div className="um-filters"><div className="um-search"><Search size={14}/><input aria-label="Search users" placeholder="Search users..." value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></div>{select(roleFilter,setRoleFilter,[["all","All roles"],...roles.map(x=>x.slice(0,2))],"Role filter")}{select(statusFilter,setStatusFilter,[["all","All statuses"],...states.map(x=>[x,labels[x]])],"Status filter")}</div>
 <div className="table-wrapper"><table className="users-table"><thead><tr>{["User","Email","Role","Status","Last Login","Actions"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{filtered.slice((p-1)*10,p*10).map(u=><tr key={u.id}><td><button className="um-user-link user-cell" onClick={()=>setSelected(u.id)}><div className="user-avatar">{u.name.charAt(0).toUpperCase()}</div><div className="user-info"><span className="user-name">{u.name}</span><span className="user-id">ID: {u.id}</span></div></button></td><td><span className="email-cell"><Mail size={10}/> {u.email}</span></td><td>{roleBadge(u)}</td><td>{stateBadge(u)}</td><td><span className="last-active"><Clock size={8}/> {u.last_login_at?formatWorkspaceDate(u.last_login_at):"—"}</span></td><td><div className="action-buttons">{actionBtn(Edit2,"Edit user","edit",()=>edit(u),!allowed(u))}{actionBtn(u.status==="active"?Lock:Unlock,u.status==="active"?"Suspend account":"Reactivate account",u.status==="active"?"suspend":"activate",()=>ask(u,"status",u.status==="active"?"suspended":"active"),!allowed(u)||u.status==="invited")}{actionBtn(Trash2,DEMO_MODE?"Delete local account":"Delete unavailable in backend","delete",()=>ask(u,"delete"),!allowed(u)||!DEMO_MODE)}</div></td></tr>)}{!filtered.length&&<tr><td colSpan={6} className="um-empty">{loading?"Loading...":error?"User directory unavailable.":"No matching accounts."}</td></tr>}</tbody></table></div><div className="um-pagination"><button className="refresh-btn" disabled={p===1} onClick={()=>setPage(p-1)}>Previous</button><span>{p} / {pages} · {filtered.length} accounts</span><button className="refresh-btn" disabled={p===pages} onClick={()=>setPage(p+1)}>Next</button></div></div><div className="dashboard-footer">Role-based access control | Account lifecycle management</div></div>
 {detail&&<div className="um-overlay" onClick={()=>setSelected(null)}><aside className="um-drawer" role="dialog" aria-modal="true" aria-label="User details" onClick={e=>e.stopPropagation()}><div className="chart-header"><h3>{detail.name}</h3>{actionBtn(X,"Close details","edit",()=>setSelected(null))}</div><div className="um-details">{[["Username",detail.name],["Email",detail.email],["Role",roleBadge(detail)],["Status",stateBadge(detail)],["Account ID",detail.id],["Created",detail.created_at?formatWorkspaceDate(detail.created_at):"—"],["Last login",detail.last_login_at?formatWorkspaceDate(detail.last_login_at):"—"],["Password changed",detail.password_changed_at?formatWorkspaceDate(detail.password_changed_at):"—"],["Created by",detail.created_by||"—"]].map(([l,v])=><div key={l}><span>{l}</span><strong>{v}</strong></div>)}</div><div className="um-filters">{actionBtn(Edit2,"Edit role","edit",()=>edit(detail),!allowed(detail))}{detail.status==="invited"&&<button className="refresh-btn" disabled={!allowed(detail)} onClick={()=>ask(detail,"resend-invitation")}>Resend invitation</button>}{detail.status==="active"&&<button className="refresh-btn" disabled={!allowed(detail)} onClick={()=>ask(detail,"reset-password")}>Send password reset</button>}{["active","suspended"].includes(detail.status)&&<button className="refresh-btn" disabled={!allowed(detail)} onClick={()=>ask(detail,"status","deactivated")}>Deactivate account</button>}</div></aside></div>}
 {confirm&&<div className="um-overlay um-confirm" onClick={()=>!busy&&setConfirm(null)}><section className="chart-card" role="dialog" aria-modal="true" aria-label="Confirm account change" onClick={e=>e.stopPropagation()}><h3>{operationLabel(confirm)}</h3><p className="um-note">{confirm.u.name} · {confirm.u.email}</p>{confirm.value&&<p className="um-note">New value: {confirm.value}</p>}<p className="um-note">{DEMO_MODE?"This affects the local directory only.":"The backend will validate permissions and account protections."}</p>{error&&<p role="alert" className="toast-message error">{error}</p>}<div className="form-actions"><button className="btn-secondary" disabled={busy} onClick={()=>setConfirm(null)}>Cancel</button><button className="btn-primary" disabled={busy} onClick={execute}>{busy?"Processing...":"Confirm"}</button></div></section></div>}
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
      
.app-layout .page-content .users-dashboard,.app-layout .page-content .users-main{background:transparent!important;}
.users-main{min-width:0;}
.app-layout .page-content .users-dashboard :is(.stat-card,.chart-card,.table-card){background:var(--soc-glass)!important;box-shadow:none;backdrop-filter:none!important;}
.app-layout .page-content .users-dashboard :is(.stat-card,.chart-card,.table-card):hover{background:var(--soc-glass-hover)!important;}
.users-dashboard .stat-card{text-align:left;min-width:0;cursor:pointer;gap:8px;}
.users-dashboard .stat-icon{flex-shrink:0;width:34px;height:34px;}
.users-dashboard .stats-grid{grid-template-columns:repeat(6,minmax(0,1fr));}
.users-dashboard .um-note{font-size:11px;color:var(--soc-muted);margin:10px 0;line-height:1.5;}
.users-dashboard .um-filters,.users-dashboard .um-pagination{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0;}
.users-dashboard .um-filters .form-select{width:auto;min-width:120px;}
.um-search{display:flex;align-items:center;gap:8px;flex:1;border:1px solid var(--soc-border);border-radius:30px;background:var(--soc-control);padding:8px 12px;min-width:180px;}
.um-search input{border:0;outline:0;background:none;color:var(--soc-text);font-size:11px;width:100%;}
.um-pagination{justify-content:flex-end;font-size:11px;}
.um-user-link{background:none;border:0;color:inherit;cursor:pointer;text-align:left;}
.um-empty{text-align:center!important;padding:30px!important;}
.users-dashboard button:disabled{opacity:.45;cursor:not-allowed;}
.um-overlay{position:fixed;inset:0;display:flex;justify-content:flex-end;background:#0008;z-index:10000;}
.um-drawer{width:min(480px,100vw);height:100%;overflow:auto;background:#0d151e;color:var(--soc-text);padding:24px;border-left:1px solid var(--soc-border);}
.um-details>div{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid var(--soc-border);padding:14px 0;font-size:12px;}
.um-details span{color:var(--soc-muted);}
.um-details strong{text-align:right;overflow-wrap:anywhere;min-width:0;}
.um-confirm{z-index:10001;align-items:center;justify-content:center;}
.app-layout .page-content .users-dashboard .um-confirm .chart-card{background:#0d151e!important;max-width:420px;width:90%;}
.app-layout[data-soc-theme="light"] .um-drawer,.app-layout[data-soc-theme="light"] .page-content .users-dashboard .um-confirm .chart-card{background:#f4f8fa!important;}
@media(max-width:1050px){.users-dashboard .stats-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(max-width:600px){.users-dashboard .stats-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
`}</style>
 </div>
 );
}
