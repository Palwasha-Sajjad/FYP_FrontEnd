import {useRefreshPreference,formatWorkspaceDate} from "../services/preferences";
import {useState,useEffect,useMemo} from "react";
import {useNavigate,useLocation} from "react-router-dom";
import {Shield,ShieldOff,Lock,Unlock,Terminal,Globe,Wifi,WifiOff,Search,Activity,Clock,CheckCircle,XCircle,AlertCircle,RotateCcw,RefreshCw,ChevronRight,X,Download,Ban} from "lucide-react";
import {loadDashboard} from "../services/dashboardService";
import {DEMO_MODE} from "../auth";
import useAuth from "../useAuth";
const prefix="intelsoc-unified-workspaces-v2-";
const catalog=[
 ["block_ip","Block IP",Ban,"#ff6666","Network","Restrict communication with a validated IP"],
 ["kill_process","Kill Process",Terminal,"#ffaa44","Process","Request termination of a verified process"],
 ["lock_user","Lock User",Lock,"#ffcc44","Account","Restrict a compromised local account"],
 ["isolate_host","Isolate Host",WifiOff,"#a78bfa","Endpoint","Contain an endpoint with management access preserved"],
 ["sinkhole_domain","Sinkhole Domain",Globe,"#22d3ee","Network","Restrict resolution of a validated domain"],
 ["scan_endpoint","Scan Endpoint",Search,"#34d399","Scanner","Request a supported security scan"],
 ["unblock_ip","Unblock IP",ShieldCheckIcon,"#34d399","Reversal","Review an existing IP restriction"],
 ["unlock_user","Unlock User",Unlock,"#34d399","Reversal","Review an existing account restriction"],
 ["unisolate_host","Unisolate Host",Wifi,"#34d399","Reversal","Review an existing isolation record"],
 ["unsinkhole_domain","Unsinkhole Domain",Globe,"#34d399","Reversal","Review an existing domain restriction"]
];
function ShieldCheckIcon(props){return <Shield {...props}/>}
const reversal={block_ip:"unblock_ip",lock_user:"unlock_user",isolate_host:"unisolate_host",sinkhole_domain:"unsinkhole_domain"};
const names=Object.fromEntries(catalog.map(x=>[x[0],x[1]]));
const tabs=["Action Catalog","Approvals & Recommendations","Active Responses","Execution History","Reversal Management","Automation Policies"];
const tones={Pending:"#ffaa44",Recommended:"#a78bfa",Queued:"#60a5fa",Executing:"#22d3ee",Succeeded:"#34d399",Failed:"#ff6666",Unknown:"#94a3b8",Rejected:"#fb7185",Cancelled:"#94a3b8",Reversed:"#a78bfa"};
const blank={responses:[],devices:[],alerts:[],incidents:[]};
const fmt=v=>v==null||v===""?"—":String(v);
const date=v=>Number.isFinite(Date.parse(v))?formatWorkspaceDate(v):"—";
const read=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(prefix+k));return Array.isArray(v)?v:f}catch{return f}};
const write=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
const status=v=>Object.keys(tones).find(k=>k.toLowerCase()===String(v).toLowerCase())||({running:"Executing",pending_approval:"Pending"})[String(v).toLowerCase()]||"Unknown";
const norm=r=>({...r,id:r.id||r.response_id||r.action_id,action:r.action||r.action_type,device:r.device||r.hostname,deviceId:r.deviceId||r.device_id,target:r.target||r.target_entity,time:r.time||r.created_at,actor:r.actor||r.requested_by,approvedBy:r.approvedBy||r.approved_by,status:status(r.status)});
function targetValid(action,v){if(!v||v.length>253||/[\r\n\0]/.test(v))return false;if(action==="block_ip"){if(v.includes(":")){try{return new URL("http://["+v+"]/").hostname.length>2}catch{return false}}return /^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(v)&&v.split(".").every(n=>Number(n)<=255)}if(action==="sinkhole_domain")return v.includes(".")&&v.split(".").every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s));return true}
export default function Actions(){
 const navigate=useNavigate(),location=useLocation(),{currentUser}=useAuth();
 const [data,setData]=useState(blank),[loading,setLoading]=useState(true),[error,setError]=useState(""),[rev,setRev]=useState(0),[tab,setTab]=useState(tabs[0]),[q,setQ]=useState(""),[stateFilter,setStateFilter]=useState("all"),[actionFilter,setActionFilter]=useState("all"),[page,setPage]=useState(1),[size,setSize]=useState(10),[sort,setSort]=useState(-1),[selected,setSelected]=useState(null),[drawerTab,setDrawerTab]=useState("Overview"),[modal,setModal]=useState(null),[notice,setNotice]=useState("");
 const canEdit=DEMO_MODE&&["admin","analyst"].includes(currentUser?.role),canApprove=DEMO_MODE&&currentUser?.role==="admin";
 const refresh=()=>setRev(x=>x+1);
 useEffect(()=>{let active=true;setLoading(true);setError("");loadDashboard().then(v=>{if(active)setData(v)}).catch(e=>{if(active){setError(e.message);setData(blank)}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[rev]);
 useRefreshPreference(refresh);
 useEffect(()=>{const p=new URLSearchParams(location.search);if(p.get("id"))setSelected(p.get("id"));if(p.get("q")){setQ(p.get("q"));setTab("Execution History")}},[location.search]);
 useEffect(()=>{const handler=e=>{if(e.key==="Escape"){if(modal)setModal(null);else setSelected(null)}};document.addEventListener("keydown",handler);return()=>document.removeEventListener("keydown",handler)},[modal]);
 const records=useMemo(()=>data.responses.map(norm),[data]);
 const detail=records.find(r=>String(r.id)===String(selected));
 const available=data.devices.filter(d=>String(d.status).toLowerCase()==="online"&&!d.protected);
 const deviceFor=r=>data.devices.find(d=>r.deviceId&&(d.id||d.device_id)===r.deviceId||d.name===r.device);
 const eligibleDevice=r=>available.some(d=>d.name===r.device&&(!r.deviceId||(d.id||d.device_id)===r.deviceId));
 const reversed=r=>records.some(x=>x.reversalOf===r.id&&x.status==="Succeeded");
 const canReverse=r=>r.status==="Succeeded"&&!!reversal[r.action]&&!records.some(x=>x.reversalOf===r.id&&!["Rejected","Failed","Cancelled"].includes(x.status))&&(DEMO_MODE||r.verified===true||r.postcondition_verified===true);
 const active=r=>["Queued","Executing"].includes(r.status);
 const pending=r=>["Pending","Recommended"].includes(r.status);
 const metrics=[["Pending Approval",Clock,"#ffaa44",r=>r.status==="Pending","Pending","Approvals & Recommendations"],["Executing",Activity,"#22d3ee",r=>r.status==="Executing","Executing","Active Responses"],["Succeeded",CheckCircle,"#34d399",r=>r.status==="Succeeded","Succeeded","Execution History"],["Failed",XCircle,"#ff6666",r=>r.status==="Failed","Failed","Execution History"],["Unknown",AlertCircle,"#94a3b8",r=>r.status==="Unknown","Unknown","Execution History"],["Reversed",RotateCcw,"#a78bfa",r=>r.status==="Reversed"||reversed(r),"Reversed","Execution History"]];
 const changeTab=t=>{setTab(t);setStateFilter("all");setActionFilter("all");setQ("");setPage(1);setNotice("")};
 const scoped=records.filter(r=>tab==="Approvals & Recommendations"?pending(r):tab==="Active Responses"?active(r):tab==="Reversal Management"?!!reversal[r.action]&&["Succeeded","Reversed"].includes(r.status)||Object.values(reversal).includes(r.action):true);
 const filtered=scoped.filter(r=>(stateFilter==="all"||r.status===stateFilter||stateFilter==="Reversed"&&reversed(r))&&(actionFilter==="all"||r.action===actionFilter)&&[r.id,names[r.action],r.device,r.target,r.actor,r.status,r.incident].some(v=>fmt(v).toLowerCase().includes(q.trim().toLowerCase()))).sort((a,b)=>((Date.parse(a.time)||0)-(Date.parse(b.time)||0))*sort);
 const pages=Math.max(1,Math.ceil(filtered.length/size)),p=Math.min(page,pages),shown=filtered.slice((p-1)*size,p*size);
 const open=r=>{setSelected(r.id);setDrawerTab("Overview");setNotice("")};
 const audit=(action,resource,reason)=>write("audits",[{id:"AUD-"+crypto.randomUUID(),time:new Date().toISOString(),actor:currentUser?.name||"Analyst",role:currentUser?.role,action,resource,result:"Recorded",detail:reason},...read("audits",[])]);
 const persist=(rows,action,id,reason)=>{write("responses",rows);setData(d=>({...d,responses:rows}));audit(action,id,reason)};
 const request=(action,r=null,parent=null)=>{if(!canEdit)return;setNotice("");setModal({kind:"request",action,device:parent?.device||r?.device||"",target:parent?.target||(r?.target==="Process identity"?"":r?.target)||"",incident:r?.incident==="—"?"":r?.incident||parent?.incident||"",alert:r?.alert||parent?.alert||"",recommendation:r?.id||"",parent,reason:"",confirmed:false,pid:"",processStart:"",executable:"",scope:"quick"})};
 const decision=(r,operation)=>{setNotice("");setModal({kind:"decision",record:r,operation,reason:"",confirmed:false})};
 const submit=e=>{e.preventDefault();if(!modal?.confirmed||!modal.reason.trim()||!canEdit)return;try{const all=read("responses",data.responses);if(modal.kind==="decision"){const old=all.find(x=>String(x.id)===String(modal.record.id)),r=old&&norm(old);if(!r)throw Error("Response record no longer exists.");const op=modal.operation;if(op==="approve"&&(!canApprove||r.status!=="Pending"||!eligibleDevice(r)))throw Error("Approval requires an administrator and an eligible endpoint.");if(op==="reject"&&(!canApprove||!pending(r)))throw Error("Rejection is not available.");if(op==="cancel"&&r.status!=="Queued")throw Error("Only locally queued requests can be cancelled.");const next=op==="approve"?"Queued":op==="reject"?"Rejected":"Cancelled";const updated={...old,status:next,...(op==="approve"?{approvedBy:currentUser.name,approvedAt:new Date().toISOString()}:{}),result:op==="approve"?"Local approval recorded; awaiting backend dispatch":"Local decision recorded",history:[...(old.history||[]),{time:new Date().toISOString(),action:next,actor:currentUser.name,reason:modal.reason.trim()}]};persist(all.map(x=>x.id===old.id?updated:x),op+" response",old.id,modal.reason.trim());setNotice("Decision recorded locally. No endpoint contacted.");}else{const dev=available.find(d=>d.name===modal.device);if(!dev)throw Error("Select an online, non-protected endpoint.");let target=modal.action==="isolate_host"?dev.name:modal.action==="scan_endpoint"?modal.scope:modal.action==="kill_process"?modal.pid:modal.target.trim();if(!targetValid(modal.action,target))throw Error("Enter a valid action target.");if(modal.action==="kill_process"&&(!/^[1-9]\d*$/.test(modal.pid)||!modal.processStart.trim()||!modal.executable.trim()))throw Error("PID, process start time and executable evidence are required.");if(modal.parent){const parent=all.find(x=>x.id===modal.parent.id);if(!parent||status(parent.status)!=="Succeeded"||reversal[parent.action]!==modal.action||parent.device!==dev.name||all.some(x=>x.reversalOf===parent.id&&!["Rejected","Failed","Cancelled"].includes(status(x.status))))throw Error("Original response is not eligible for reversal.");target=parent.target;}const id="RSP-"+crypto.randomUUID(),entry={id,action:modal.action,device:dev.name,deviceId:dev.id||dev.device_id,target,incident:modal.incident||"—",alert:modal.alert||undefined,reversalOf:modal.parent?.id,recommendationId:modal.recommendation||undefined,mode:"Manual",status:"Pending",time:new Date().toISOString(),actor:currentUser.name,reason:modal.reason.trim(),notes:[],parameters:modal.action==="kill_process"?{pid:Number(modal.pid),process_start:modal.processStart,executable:modal.executable}:modal.action==="scan_endpoint"?{scope:modal.scope}:undefined,result:"Awaiting authorization; no endpoint contacted"};persist([entry,...all],"Request response",id,entry.reason);setTab("Approvals & Recommendations");setStateFilter("all");setQ("");setPage(1);setSelected(id);setDrawerTab("Overview");setNotice("Pending request recorded locally. No endpoint contacted.");}setModal(null)}catch(e){setNotice(e.message)}};
 const btn=(label,fn,disabled=false)=><button type="button" className="reverse-btn" disabled={disabled} onClick={fn}>{label}</button>;
 const badge=r=><span className="status-badge" style={{color:tones[r.status]||tones.Unknown,background:(tones[r.status]||tones.Unknown)+"15"}}>{r.status}</span>;
 const fields=items=><dl className="rc-fields">{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl>;
 const exportRows=()=>{const rows=filtered.map(r=>({id:r.id,action:r.action,endpoint:r.device,target:r.target,status:r.status,mode:r.mode,requested_by:r.actor,approved_by:r.approvedBy,time:r.time}));const url=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="intelsoc-responses.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const controls=r=><div className="rc-buttons">{btn("View",()=>open(r))}{r.status==="Recommended"&&btn("Create request",()=>request(r.action,r),!canEdit)}{r.status==="Pending"&&btn("Approve",()=>decision(r,"approve"),!canApprove)}{pending(r)&&btn("Reject",()=>decision(r,"reject"),!canApprove)}{r.status==="Queued"&&btn("Cancel",()=>decision(r,"cancel"),!canEdit)}{canReverse(r)&&btn(names[reversal[r.action]],()=>request(reversal[r.action],null,r),!canEdit)}</div>;
 return (
 <div className="actions-container"><div className="actions-main">
 <div className="actions-header"><div><h1 className="actions-title">RESPONSE CENTER</h1><p className="actions-subtitle">SSH-based security response and execution management</p></div><button className="reverse-btn" disabled={loading} onClick={refresh}><RefreshCw size={12}/> Refresh</button></div>
 {DEMO_MODE&&<p className="rc-notice">Local workspace · backend not connected · response requests do not execute on endpoints</p>}{error&&<p role="alert" className="rc-notice">{error} {btn("Retry",refresh)}</p>}
 <div className="rc-kpis">{metrics.map(([label,Icon,color,test,st,t])=><button className="rc-kpi action-card" key={label} onClick={()=>{changeTab(t);setStateFilter(st)}}><div className="action-card-icon" style={{color,background:color+"15"}}><Icon size={19}/></div><div><strong>{loading&&!records.length||error?"—":records.filter(test).length}</strong><small>{label}</small></div></button>)}</div>
 <div className="rc-tabs rc-main-tabs" role="tablist">{tabs.map((t,i)=>{const Icon=[Shield,CheckCircle,Activity,Clock,RotateCcw,Lock][i];return <button role="tab" aria-selected={tab===t} key={t} className={tab===t?"active":""} onClick={()=>changeTab(t)}><Icon size={12}/> {t}</button>})}</div>
 {tab==="Action Catalog"?<div className="section"><div className="section-header"><h2>QUICK RESPONSE</h2><p>Configure a response request for manual authorization</p></div><div className="actions-grid">{catalog.slice(0,6).map(([id,label,Icon,color,category,desc])=><button className="action-card" key={id} onClick={()=>request(id)} disabled={!canEdit}><div className="action-card-icon" style={{color,background:color+"15"}}><Icon size={20}/></div><div className="action-card-info"><h4>{label}</h4><p>{desc}</p><span className="action-category">{category}</span></div><span className="action-card-execute"><ChevronRight size={14}/></span></button>)}</div><div className="section-header rc-reversal-head"><h2>REVERSAL ACTIONS</h2><p>Linked to eligible original containment records</p></div><div className="actions-grid rc-reversals">{catalog.slice(6).map(([id,label,Icon,color,category,desc])=><button key={id} className="action-card" onClick={()=>{changeTab("Reversal Management");setActionFilter(Object.keys(reversal).find(k=>reversal[k]===id)||"all")}}><div className="action-card-icon" style={{color,background:color+"15"}}><Icon size={20}/></div><div className="action-card-info"><h4>{label}</h4><p>{desc}</p></div><ChevronRight size={14}/></button>)}</div></div>:tab==="Automation Policies"?<section className="action-card rc-policy"><div className="section-header"><h2>RESPONSE AUTHORIZATION POLICY</h2><p>Read-only project policy reference; live policy state requires backend verification.</p></div>{fields([["Automatic response",DEMO_MODE?"Disabled in local workspace":"Not verified"],["Conditional future automation","Block IP only"],["Other primary actions","Manual authorization"],["Protected endpoints","Excluded from local requests"],["Execution","Backend authorization required"],["Reversal","Linked successful original action"],["Policy changes","Not available from this frontend"]])}</section>:<>
 {tab==="Active Responses"&&<section className="section"><div className="section-header"><h2>ACTIVE ENDPOINT SCANS</h2><p>Scanner progress and completion evidence when available</p></div><div className="active-scans-container">{records.filter(r=>r.action==="scan_endpoint"&&active(r)).length?records.filter(r=>r.action==="scan_endpoint"&&active(r)).map(r=><div className="scan-card" key={r.id}><div className="scan-header">{r.id} {badge(r)}</div><div className="scan-details"><div>Endpoint: {fmt(r.device)}</div><div>Scanner: {fmt(r.scanner|| (deviceFor(r)?.platform==="Windows"?"Microsoft Defender":deviceFor(r)?.platform==="Linux"?"ClamAV":null))}</div><div>Scope: {fmt(r.parameters?.scope||r.target)}</div><div>Progress: {typeof r.progress==="number"&&r.progress>=0&&r.progress<=100?r.progress+"%":"Not reported"}{typeof r.progress==="number"&&r.progress>=0&&r.progress<=100&&<div className="progress-bar"><div className="progress-fill" style={{width:r.progress+"%"}}/></div>}</div><div>Threats found: {fmt(r.threats_found)}</div><div>Result: {fmt(r.result)}</div></div>{btn("View evidence",()=>open(r))}</div>):<p className="rc-notice">No queued or executing scans in the available records.</p>}</div></section>}
 <div className="section"><div className="section-header"><h2>{tab.toUpperCase()}</h2><p>Review recorded responses and their lifecycle</p></div><div className="rc-toolbar"><div className="rc-search"><Search size={14}/><input aria-label="Search responses" placeholder="Search response, endpoint or target..." value={q} onChange={e=>{setQ(e.target.value);setPage(1)}}/></div><select aria-label="Status" value={stateFilter} onChange={e=>{setStateFilter(e.target.value);setPage(1)}}><option value="all">All statuses</option>{Object.keys(tones).map(x=><option key={x}>{x}</option>)}</select><select aria-label="Action" value={actionFilter} onChange={e=>{setActionFilter(e.target.value);setPage(1)}}><option value="all">All actions</option>{catalog.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>{btn("Export JSON",exportRows)}{btn("Reset",()=>{setQ("");setStateFilter("all");setActionFilter("all");setPage(1)})}</div>
 <div className="history-table-wrapper"><table className="history-table"><thead><tr>{["Response ID","Action","Endpoint","Target","Mode","Requested by","Approved by","Timestamp","Status","Controls"].map(l=><th key={l}>{l==="Timestamp"?<button className="rc-sort" onClick={()=>{setSort(s=>-s);setPage(1)}}>Timestamp {sort===-1?"↓":"↑"}</button>:l}</th>)}</tr></thead><tbody>{shown.length?shown.map(r=><tr key={r.id}><td><code>{r.id}</code></td><td>{names[r.action]||fmt(r.action)}</td><td>{fmt(r.device)}</td><td>{fmt(r.target)}</td><td>{fmt(r.mode)}</td><td>{fmt(r.actor)}</td><td>{fmt(r.approvedBy)}</td><td>{date(r.time)}</td><td>{badge(r)}</td><td>{controls(r)}</td></tr>):<tr><td colSpan={10} className="rc-empty">{loading?"Loading response records...":error?"Response records unavailable.":"No matching response records."}</td></tr>}</tbody></table></div><div className="rc-toolbar rc-pagination"><span>{filtered.length} records</span><select aria-label="Page size" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,25,50].map(v=><option key={v}>{v}</option>)}</select>{btn("Previous",()=>setPage(p-1),p===1)}<span>{p} / {pages}</span>{btn("Next",()=>setPage(p+1),p===pages)}</div></div></>}
 {notice&&!modal&&!detail&&<p role="status" className="rc-notice">{notice}</p>}<div className="actions-footer">Security orchestration | Manual authorization | Verified execution evidence</div></div>
 {detail&&<div className="rc-overlay" onClick={()=>setSelected(null)}><aside className="rc-drawer" role="dialog" aria-modal="true" aria-label="Response details" onClick={e=>e.stopPropagation()}><header className="rc-drawer-head"><div><h2>{names[detail.action]||detail.action}</h2><p>{detail.id} · {badge(detail)}</p></div><button className="reverse-btn" aria-label="Close" onClick={()=>setSelected(null)}><X size={18}/></button></header><div className="rc-tabs">{["Overview","Authorization","Execution","Evidence","Timeline"].map(t=><button key={t} className={drawerTab===t?"active":""} onClick={()=>setDrawerTab(t)}>{t}</button>)}</div><div className="rc-drawer-body">
 {drawerTab==="Overview"&&<>{fields([["Response ID",detail.id],["Action",names[detail.action]],["Endpoint",detail.device],["Target",detail.target],["Mode",detail.mode],["Justification",detail.reason],["Created",date(detail.time)],["Incident",detail.incident],["Alert",detail.alert],["Original response",detail.reversalOf]])}{detail.alert&&btn("Open alert",()=>navigate("/alerts?id="+encodeURIComponent(detail.alert)))}{detail.incident&&detail.incident!=="—"&&btn("Open incident",()=>navigate("/incidents?id="+encodeURIComponent(detail.incident)))}</>}
 {drawerTab==="Authorization"&&fields([["Requested by",detail.actor],["Approved by",detail.approvedBy],["Approved at",date(detail.approvedAt||detail.approved_at)],["Status",detail.status],["Authorization reference",detail.authorization_id]])}
 {drawerTab==="Execution"&&<>{fields([["Transport","SSH-based project architecture"],["Status",detail.status],["Attempt ID",detail.attempt_id],["Started",date(detail.started_at)],["Finished",date(detail.completed_at)],["Result",detail.result],["Error",detail.error]])}{detail.parameters&&<pre>{JSON.stringify(detail.parameters,null,2)}</pre>}</>}
 {drawerTab==="Evidence"&&<>{fields([["Verification",DEMO_MODE?"No real endpoint evidence":detail.verified===true||detail.postcondition_verified===true?"Verified":"Not verified"],["Evidence reference",detail.evidence_id]])}{!DEMO_MODE&&detail.evidence?<pre>{JSON.stringify(detail.evidence,null,2)}</pre>:<p className="rc-notice">Independent execution evidence is not available.</p>}</>}
 {drawerTab==="Timeline"&&<>{fields([["Request created",date(detail.time)],["Current recorded status",detail.status]])}{(detail.history||[]).map((x,i)=><div className="rc-timeline" key={i}>{date(x.time)} · {x.action} · {fmt(x.actor)}<p>{fmt(x.reason)}</p></div>)}</>}
 <div className="rc-buttons rc-detail-controls">{controls(detail)}</div>{notice&&!modal&&<p role="status" className="rc-notice">{notice}</p>}</div></aside></div>}
 {modal&&<div className="modal-overlay rc-modal" onClick={()=>setModal(null)}><form className="modal-content" role="dialog" aria-modal="true" onSubmit={submit} onClick={e=>e.stopPropagation()}><div className="modal-header"><Shield size={20}/><h3>{modal.kind==="request"?names[modal.action]:"Review "+modal.operation}</h3><button type="button" className="modal-close" aria-label="Close" onClick={()=>setModal(null)}>×</button></div><div className="modal-body"><p>Local record only. Endpoint execution requires backend authorization.</p>
 {modal.kind==="request"?<><div className="form-group"><label>ENDPOINT<select required value={modal.device} disabled={!!modal.parent} onChange={e=>setModal(m=>({...m,device:e.target.value}))}><option value="">Select registered endpoint</option>{available.map(d=><option key={d.id||d.device_id}>{d.name}</option>)}</select></label></div>
 {modal.parent?<div className="form-group"><label>ORIGINAL RESPONSE<input readOnly value={modal.parent.id+" · "+modal.parent.target}/></label></div>:modal.action==="kill_process"?<><div className="form-group"><label>PID<input required inputMode="numeric" value={modal.pid} onChange={e=>setModal(m=>({...m,pid:e.target.value}))}/></label></div><div className="form-group"><label>PROCESS START TIME<input required value={modal.processStart} onChange={e=>setModal(m=>({...m,processStart:e.target.value}))}/></label></div><div className="form-group"><label>EXECUTABLE IDENTITY<input required value={modal.executable} onChange={e=>setModal(m=>({...m,executable:e.target.value}))}/></label></div></>:modal.action==="scan_endpoint"?<div className="form-group"><label>SCAN SCOPE<select value={modal.scope} onChange={e=>setModal(m=>({...m,scope:e.target.value}))}><option value="quick">Quick (requested)</option><option value="full">Full (requested)</option></select></label></div>:modal.action==="isolate_host"?<p>Containment requires verified management connectivity and a recovery plan at the backend.</p>:<div className="form-group"><label>{modal.action==="block_ip"?"IP ADDRESS":modal.action==="lock_user"?"LOCAL USER ACCOUNT":"DOMAIN"}<input required value={modal.target} onChange={e=>setModal(m=>({...m,target:e.target.value}))}/></label></div>}
 <div className="form-group"><label>RELATED INCIDENT<select value={modal.incident} onChange={e=>setModal(m=>({...m,incident:e.target.value}))}><option value="">None</option>{data.incidents.map(x=><option key={x.id} value={x.id}>{x.id} · {x.title}</option>)}</select></label></div></>:fields([["Response",modal.record.id],["Action",names[modal.record.action]],["Endpoint",modal.record.device],["Target",modal.record.target]])}
 <div className="form-group"><label>JUSTIFICATION<textarea required rows={3} value={modal.reason} onChange={e=>setModal(m=>({...m,reason:e.target.value}))}/></label></div><label className="rc-confirm"><input type="checkbox" checked={modal.confirmed} onChange={e=>setModal(m=>({...m,confirmed:e.target.checked}))}/> I reviewed the target and potential impact.</label>{notice&&<p role="alert" className="rc-notice">{notice}</p>}</div><div className="modal-footer"><button type="button" className="modal-cancel" onClick={()=>setModal(null)}>Cancel</button><button className="modal-confirm" type="submit" disabled={!modal.confirmed||!modal.reason.trim()}>{modal.kind==="request"?"Request Response":"Confirm decision"}</button></div></form></div>}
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
        
        .action-tags { display: flex; flex-wrap: wrap; gap: 5px; }
        .action-tag { background: hsla(187, 94%, 43%, 0.08); padding: 2px 6px; border-radius: 20px; font-size: 8px; color: hsl(187 94% 43%); display: inline-flex; align-items: center; gap: 3px; }
        .last-run { font-size: 8px; color: hsl(220 9% 46%); display: flex; align-items: center; gap: 3px; }
        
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
      
.app-layout .page-content .actions-container,.app-layout .page-content .actions-main{background:transparent!important;}
.actions-main{min-width:0;}
.app-layout .page-content .actions-container :is(.action-card,.history-table-wrapper,.active-scans-container,.scan-card){background:var(--soc-glass)!important;backdrop-filter:none!important;box-shadow:none;}
.app-layout .page-content .actions-container :is(.action-card,.scan-card):hover{background:var(--soc-glass-hover)!important;border-color:#00bcd459;}
.actions-container .rc-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:20px;}
.actions-container .rc-kpi{min-width:0;min-height:84px;padding:14px 10px;gap:8px;text-align:left;}
.actions-container .rc-kpi .action-card-icon{width:34px;height:34px;}
.actions-container .rc-kpi strong{font-size:14px;display:block;color:var(--soc-text);}
.actions-container .rc-kpi small{display:block;font-size:9px;text-transform:uppercase;color:var(--soc-muted);overflow-wrap:anywhere;}
.actions-container .actions-grid{grid-template-columns:repeat(3,minmax(0,1fr));}
.actions-container .rc-reversals{grid-template-columns:repeat(2,minmax(0,1fr));}
.actions-container .action-card{text-align:left;min-width:0;}
.actions-container .rc-reversal-head{margin-top:24px;}
.actions-container .rc-tabs{display:flex;flex-wrap:wrap;gap:14px;border-bottom:1px solid var(--soc-border);margin-bottom:20px;}
.actions-container .rc-tabs button{border:0;border-bottom:2px solid transparent;color:var(--soc-muted);background:none;padding:12px 4px;font-size:11px;cursor:pointer;}
.actions-container .rc-tabs button.active{color:var(--soc-accent);border-color:var(--soc-accent);}
.actions-container .rc-notice{font:11px 'SF Mono',monospace;color:var(--soc-muted);margin:8px 0 14px;}
.actions-container .rc-toolbar,.actions-container .rc-buttons{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;}
.actions-container .rc-toolbar select,.actions-container .rc-search{background:var(--soc-control);color:var(--soc-text);border:1px solid var(--soc-border);border-radius:30px;padding:8px 12px;font-size:11px;}
.actions-container .rc-search{display:flex;align-items:center;gap:8px;flex:1;min-width:180px;}
.actions-container .rc-search input{background:transparent;border:0;outline:0;color:var(--soc-text);width:100%;font-size:11px;}
.actions-container .rc-pagination{justify-content:flex-end;margin-top:14px;font-size:11px;}
.actions-container .rc-pagination>span:first-child{margin-right:auto;}
.actions-container .history-table{min-width:1000px;}
.actions-container .history-table tr:hover{background:var(--soc-glass-hover);}
.actions-container .rc-sort{background:none;color:inherit;border:0;font:inherit;cursor:pointer;}
.actions-container .rc-empty{text-align:center;padding:30px;}
.actions-container .rc-policy{display:block;cursor:default;padding:20px;}
.actions-container .rc-policy:hover{transform:none;}
.actions-container .rc-fields>div{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid var(--soc-border);font-size:12px;}
.actions-container .rc-fields dt{color:var(--soc-muted);}
.actions-container .rc-fields dd{margin:0;text-align:right;min-width:0;overflow-wrap:anywhere;}
.actions-container button:disabled{opacity:.5;cursor:not-allowed;}
.rc-overlay{position:fixed;inset:0;background:#0008;z-index:10000;display:flex;justify-content:flex-end;}
.rc-drawer{width:min(650px,100vw);height:100%;background:#0d151e;color:var(--soc-text);border-left:1px solid var(--soc-border);display:flex;flex-direction:column;animation:rc-slide .24s ease-out;}
@keyframes rc-slide{from{transform:translateX(100%)}to{transform:translateX(0)}}
.rc-drawer-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:24px;}
.rc-drawer .rc-tabs{padding:0 20px;margin-bottom:0;}
.rc-drawer-body{flex:1;overflow:auto;padding:20px 24px;font-size:12px;}
.rc-drawer-body pre{white-space:pre-wrap;overflow-wrap:anywhere;}
.rc-detail-controls{margin-top:20px;}
.rc-timeline{padding:12px 0;border-bottom:1px solid var(--soc-border);}
.actions-container .rc-modal{z-index:10001;}
.actions-container .rc-modal .modal-content{max-height:90vh;overflow:auto;}
.actions-container .rc-confirm{display:flex;align-items:center;gap:8px;font-size:11px;}
.app-layout[data-soc-theme="light"] .rc-drawer{background:#f4f8fa;}
@media(max-width:1000px){.actions-container .rc-kpis{grid-template-columns:repeat(3,minmax(0,1fr));}.actions-container .actions-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media(max-width:650px){.actions-container .rc-kpis{grid-template-columns:repeat(2,minmax(0,1fr));}.actions-container .actions-grid{grid-template-columns:1fr;}}
@media(prefers-reduced-motion:reduce){.rc-drawer{animation:none;}}

.actions-container .rc-main-tabs {display:flex;gap:4px;margin-bottom:24px;background:var(--soc-glass,rgba(10,10,20,.6));border:1px solid var(--soc-border,hsl(220 14% 18%));border-radius:12px;padding:4px;flex-wrap:wrap;}
.actions-container .rc-main-tabs button {display:flex;align-items:center;gap:8px;padding:8px 18px;border:0;border-radius:10px;background:transparent;color:var(--soc-muted,hsl(220 9% 60%));font:11px 'SF Mono',monospace;transition:all .2s;white-space:nowrap;}
.actions-container .rc-main-tabs button:hover {color:var(--soc-text);background:rgba(255,255,255,.05);}
.actions-container .rc-main-tabs button.active {background:hsla(187,94%,43%,.12);color:var(--soc-accent,#00d4ff);box-shadow:0 0 10px rgba(0,212,255,.1);}
`}</style>
 </div>
 );
}
