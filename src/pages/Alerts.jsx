import {useState,useEffect,useMemo} from "react";
import {useNavigate,useLocation} from "react-router-dom";
import {AlertCircle,AlertTriangle,Info,Shield,Activity,Search,RefreshCw,CheckCircle,ShieldOff,Eye,Globe,Target,Clock,ChevronDown,ChevronUp,X,Bell,Download,LayoutGrid,List} from "lucide-react";
import {loadDashboard} from "../services/dashboardService";
import useAuth from "../useAuth";
const prefix="intelsoc-unified-workspaces-v2-";
const empty={alerts:[],events:[],incidents:[],devices:[],anomalies:[],indicators:[],responses:[]};
const initial={q:"",severity:"all",status:"all",platform:"all",device:"all",detection:"all",ti:"all",range:"24h"};
const hours={"1h":1,"24h":24,"7d":168,"30d":720};
const columns=[["id","Alert ID"],["title","Detection"],["severity","Severity"],["risk","Risk"],["device","Endpoint"],["ip","Source IP"],["ti","TI Verdict"],["status","Status"],["time","Detected"],["platform","OS"],["rule","Rule ID"],["user","Account"],["mitre","MITRE"],["count","Occurrences"],["detection","Detection source"],["incident","Incident"]];
const defaultCols=columns.slice(0,9).map(x=>x[0]);
const statuses=["Open","Acknowledged","Resolved","False Positive"];
const actions={block_ip:"Block IP",kill_process:"Kill Process",lock_user:"Lock User",isolate_host:"Isolate Host",sinkhole_domain:"Sinkhole Domain",scan_endpoint:"Scan Endpoint",unblock_ip:"Unblock IP",unlock_user:"Unlock User",unisolate_host:"Unisolate Host",unsinkhole_domain:"Unsinkhole Domain"};
const reversal={block_ip:"unblock_ip",lock_user:"unlock_user",isolate_host:"unisolate_host",sinkhole_domain:"unsinkhole_domain"};
const fmt=v=>v==null||v===""?"—":String(v);
const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString():"—";
const status=v=>({new:"Open",open:"Open",investigating:"Acknowledged",acknowledged:"Acknowledged",resolved:"Resolved",false_positive:"False Positive","false positive":"False Positive"})[String(v).toLowerCase()]||fmt(v);
const severity=v=>{const k=String(v).toLowerCase();return ["critical","high","medium","low"].includes(k)?k:"unknown"};
const colors={critical:"#ff6666",high:"#ffaa44",medium:"#ffdd44",low:"#66cc88",unknown:"#94a3b8"};
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??f}catch{return f}};
const write=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
function normalize(a){return {...a,id:a.id||a.alert_id,title:a.title||"Security alert",severity:severity(a.severity),risk:a.risk??a.risk_score??null,device:a.device||a.hostname,deviceId:a.deviceId||a.device_id,ip:a.ip||a.source_ip,platform:a.platform||a.os,rule:a.rule||a.rule_id,mitre:a.mitre||a.mitre_id,time:a.time||a.detected_at||a.created_at,incident:a.incident||a.incident_id,ti:a.ti||a.ti_verdict||"Unknown",detection:a.detection_source||(a.rule||a.rule_id?"Rule-based":"Unknown"),status:status(a.status)}}
export default function Alerts(){
 const navigate=useNavigate(),location=useLocation(),{currentUser}=useAuth();
 const params=new URLSearchParams(location.search),detailId=params.get("id");
 const [filter,setFilter]=useState(()=>({...initial,q:params.get("q")||""})),[data,setData]=useState(empty),[loading,setLoading]=useState(true),[error,setError]=useState(""),[rev,setRev]=useState(0),[now,setNow]=useState(Date.now());
 const [advanced,setAdvanced]=useState(false),[toolsOpen,setToolsOpen]=useState(false);
 const [view,setView]=useState("Cards"),[expanded,setExpanded]=useState(null),[visible,setVisible]=useState(defaultCols),[showCols,setShowCols]=useState(false),[sort,setSort]=useState({key:"time",dir:-1}),[size,setSize]=useState(12),[page,setPage]=useState(1),[tab,setTab]=useState("Overview"),[note,setNote]=useState(""),[notice,setNotice]=useState(""),[request,setRequest]=useState(null);
 const canEdit=data.preview&&["admin","analyst"].includes(currentUser?.role);
 const refresh=()=>setRev(x=>x+1);
 useEffect(()=>{let active=true;setLoading(true);setError("");loadDashboard().then(v=>{if(active){setData(v);setNow(Date.now())}}).catch(e=>{if(active){setData(empty);setError(e.message)}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[rev]);
 useEffect(()=>{const t=setInterval(refresh,30000);return()=>clearInterval(t)},[]);
 useEffect(()=>{const q=new URLSearchParams(location.search);if(q.has("q")){setFilter(f=>({...f,q:q.get("q")}));setPage(1)}setTab("Overview");setNote("");setRequest(null)},[location.search]);
 const alerts=useMemo(()=>data.alerts.map(normalize),[data]);
 const span=hours[filter.range]*3600000,start=now-span;
 const period=alerts.filter(a=>Date.parse(a.time)>=start&&Date.parse(a.time)<=now),prior=alerts.filter(a=>Date.parse(a.time)>=start-span&&Date.parse(a.time)<start);
 const definitions=[["Total Alerts",Bell,"new",()=>true,"all","all"],["Critical",AlertCircle,"critical",a=>a.severity==="critical","critical","all"],["High Severity",AlertTriangle,"high",a=>a.severity==="high","high","all"],["Open Alerts",Eye,"new",a=>a.status==="Open","all","Open"],["Acknowledged",CheckCircle,"medium",a=>a.status==="Acknowledged","all","Acknowledged"],["Resolved",Shield,"low",a=>a.status==="Resolved","all","Resolved"]];
 const matchesAnalysis=a=>{const value=filter.detection,origin=String(a.detection).toLowerCase();if(value==="all")return true;if(value==="Rule-Based")return !!a.rule||/rule/.test(origin);if(value==="Threat Intelligence")return /threat.intel|reputation/.test(origin)||!!data.indicators.find(x=>x.value===a.ip&&x.verdict&&x.verdict!=="Unknown")||["Malicious","Suspicious","Clean","Benign"].includes(a.ti);if(value==="LAnoBERT"){const ids=new Set(data.events.filter(e=>(e.alert||e.alert_id)===a.id||a.event_ids?.includes(e.id||e.event_id)).map(e=>e.id||e.event_id));return /lanobert|anomaly/.test(origin)||data.anomalies.some(x=>ids.has(x.event||x.event_id));}return false};
 const filtered=period.filter(a=>["severity","status","platform","device","ti"].every(k=>filter[k]==="all"||a[k]===filter[k])&&matchesAnalysis(a)&&columns.some(([k])=>fmt(a[k]).toLowerCase().includes(filter.q.trim().toLowerCase())));
 const ordered=[...filtered].sort((a,b)=>(sort.key==="time"?Date.parse(a.time)-Date.parse(b.time):sort.key==="risk"?(a.risk??-1)-(b.risk??-1):fmt(a[sort.key]).localeCompare(fmt(b[sort.key]),undefined,{numeric:true}))*sort.dir);
 const pages=Math.max(1,Math.ceil(ordered.length/size)),p=Math.min(page,pages),rows=ordered.slice((p-1)*size,p*size),cols=columns.filter(([k])=>visible.includes(k));
 const selected=alerts.find(a=>a.id===detailId);
 const change=(k,v)=>{setFilter(f=>({...f,[k]:v}));setPage(1)};
 const reset=()=>{setFilter(initial);setVisible(defaultCols);setSort({key:"time",dir:-1});setPage(1);setSize(12);setNotice("")};
 const go=(path,id,q)=>navigate(path+"?"+new URLSearchParams({...id?{id}:{},...q?{q}:{}}).toString());
 const investigate=a=>go("/alerts",a.id);
 const evidence=a=>data.events.filter(e=>(e.alert||e.alert_id)===a.id||a.event_ids?.includes(e.id||e.event_id));
 const ai=a=>{const ids=new Set(evidence(a).map(e=>e.id||e.event_id));return data.anomalies.filter(x=>ids.has(x.event||x.event_id))};
 const linked=a=>data.responses.filter(x=>x.alert===a.id||x.alert_id===a.id||a.incident&&x.incident===a.incident);
 const incident=a=>data.incidents.find(x=>a.incident&&(x.id||x.incident_id)===a.incident);
 const ti=a=>data.indicators.find(x=>x.value===a.ip);
 const audit=(action,resource,detail)=>{const entry={id:"AUD-"+crypto.randomUUID(),time:new Date().toISOString(),actor:currentUser?.name||"Analyst",role:currentUser?.role,action,resource,result:"Recorded",detail};write("audits",[entry,...read("audits",[])])};
 const update=(a,patch,operation)=>{if(!canEdit)return;try{const list=read("alerts",data.alerts),updated=list.map(x=>(x.id||x.alert_id)===a.id?{...x,...patch,history:[...(x.history||[]),{time:new Date().toISOString(),action:operation,actor:currentUser?.name||"Analyst"}]}:x);write("alerts",updated);setData(d=>({...d,alerts:updated}));audit(operation,a.id,"Local alert update");setNotice("Alert updated.")}catch(e){setNotice(e.message)}};
 const setStatus=(a,v)=>{if(!statuses.includes(v)||v===a.status)return;if(["Resolved","False Positive"].includes(v)&&!note.trim()){setNotice("Enter a resolution note before closing the alert.");return}update(a,{status:v,...note.trim()?{notes:[...(a.notes||[]),note.trim()]}:{}}, "Status changed to "+v);setNote("")};
 const save=()=>{try{localStorage.setItem("intelsoc-alert-view",JSON.stringify({filter,visible,sort,size,view}));setNotice("View saved.")}catch{setNotice("Unable to save view.")}};
 const restore=()=>{try{const v=JSON.parse(localStorage.getItem("intelsoc-alert-view"));if(!v){setNotice("No saved view.");return}setFilter({...initial,...v.filter,detection:v.filter?.detection==="Rule-based"?"Rule-Based":(["all","Rule-Based","Threat Intelligence","LAnoBERT"].includes(v.filter?.detection)?v.filter.detection:"all"),range:hours[v.filter?.range]?v.filter.range:"24h"});setVisible(columns.map(x=>x[0]).filter(k=>v.visible?.includes(k)).length?v.visible:defaultCols);setSort(columns.some(x=>x[0]===v.sort?.key)?v.sort:{key:"time",dir:-1});setSize([10,12,25,50].includes(v.size)?v.size:12);setView(v.view==="Table"?"Table":"Cards");setPage(1);setNotice("View restored.")}catch{setNotice("Unable to restore view.")}};
 const exportRows=format=>{const esc=v=>'"'+fmt(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const rec=ordered.map(a=>Object.fromEntries(cols.map(([k])=>[k,a[k]??null])));const content=format==="json"?JSON.stringify(rec,null,2):[cols.map(x=>esc(x[1])).join(","),...rec.map(a=>cols.map(([k])=>esc(a[k])).join(","))].join("\n");const url=URL.createObjectURL(new Blob([content],{type:format==="json"?"application/json":"text/csv"}));const el=document.createElement("a");el.href=url;el.download="intelsoc-alerts."+format;el.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const openRequest=(a,action,parent)=>{if(!canEdit)return;const chosen=action&&actions[action]?action:"scan_endpoint";setRequest({alert:a,action:chosen,parent,target:parent?.target||(chosen==="block_ip"?a.ip:chosen==="lock_user"?a.user:chosen==="isolate_host"?a.device:chosen==="scan_endpoint"?"quick":""),reason:"",confirmed:false});setNotice("")};
 const submitRequest=e=>{e.preventDefault();if(!canEdit||!request?.confirmed||!request.reason.trim()||!request.target?.trim())return;try{const a=request.alert,device=data.devices.find(x=>x.name===a.device||a.deviceId&&(x.id||x.device_id)===a.deviceId);if(!device||device.protected||String(device.status).toLowerCase()!=="online"){setNotice("An online, non-protected endpoint is required.");return}const list=read("responses",data.responses);if(request.parent&&!list.some(x=>x.id===request.parent.id&&x.status==="Succeeded"&&reversal[x.action]===request.action)){setNotice("Original successful response is unavailable.");return}const entry={id:"RSP-"+crypto.randomUUID(),action:request.action,device:a.device,deviceId:a.deviceId,target:request.target.trim(),alert:a.id,incident:a.incident||"—",risk:a.risk,mode:"Manual",status:"Pending",time:new Date().toISOString(),actor:currentUser?.name||"Analyst",reason:request.reason.trim(),reversalOf:request.parent?.id,notes:[],result:"Awaiting authorization; no endpoint contacted"};const updated=[entry,...list];write("responses",updated);setData(d=>({...d,responses:updated}));audit("Request response",entry.id,"Local pending request; no endpoint contacted");setRequest(null);setNotice("Request recorded locally, awaiting authorization. No endpoint contacted.")}catch(e){setNotice(e.message)}};
 const badge=(a)=><span className="alert-badge" style={{color:colors[a.severity],background:colors[a.severity]+"18",boxShadow:"0 0 6px "+colors[a.severity]+"25"}}>{a.severity.toUpperCase()}</span>;
 const statusColor=v=>({"Open":"#22d3ee","Acknowledged":"#a78bfa","Resolved":"#34d399","False Positive":"#94a3b8"})[v]||"#94a3b8";
 const statusBadge=a=>{const color=statusColor(a.status),Icon=({Open:Bell,Acknowledged:Eye,Resolved:CheckCircle,"False Positive":ShieldOff})[a.status]||Info;return <span className="status-badge" style={{color,borderColor:color+"40",background:color+"15"}}><Icon size={10}/>{a.status}</span>};
 const fields=items=><dl className="alert-fields">{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl>;
 const btn=(label,fn,disabled=false)=><button className="response-btn" onClick={fn} disabled={disabled}>{label}</button>;
 const options=(k,label,values)=><select className="filter-select" aria-label={label} value={filter[k]} onChange={e=>change(k,e.target.value)}><option value="all">All {label}</option>{(values||[...new Set(alerts.map(x=>x[k]).filter(Boolean))].sort()).map(v=><option key={v} value={v}>{v}</option>)}</select>;
 const recommended=a=>actions[a.action]?a.action:undefined;
 const associatedAI=period.flatMap(ai),enriched=period.filter(a=>ti(a)),uniqueAI=[...new Map(associatedAI.map(x=>[x.id,x])).values()];
 return (
 <div className="alerts-container"><div className="alerts-main">
 {data.preview&&<p className="alert-notice">Local workspace · backend not connected</p>}
 {error&&<p role="alert" className="alert-notice">{error} {btn("Retry",refresh)}</p>}
 {selected?<>
 <div className="alert-page-head">{btn("← All Alerts",()=>navigate("/alerts"))}<div className="response-buttons">{btn("Request Response",()=>openRequest(selected,recommended(selected)),!canEdit)}{btn("Open Incident",()=>go("/incidents",selected.incident),!incident(selected))}</div></div>
 <h1 className="alert-detail-title">{selected.title}</h1><p className="alert-notice">{selected.id} · {fmt(selected.device)} · {date(selected.time)}</p>
 <div className="alert-stats">{[["Severity",selected.severity,AlertTriangle,"critical"],["Risk Score",selected.risk==null?"—":selected.risk+"/100",Target,"high"],["TI Verdict",selected.ti,Globe,"new"],["Status",selected.status,CheckCircle,"low"]].map(([label,value,Icon,tone])=><div key={label} className={"alert-stat-card "+tone}><div className={"stat-glow "+tone}/><div className="alert-stat-icon"><Icon size={20}/></div><div><div className="alert-stat-value alert-detail-value" style={label==="Status"?{color:statusColor(value)}:undefined}>{value}</div><div className="alert-stat-label">{label}</div></div></div>)}</div>
 <section className="alert-card alert-investigation"><div className="alert-tabs" role="tablist">{["Overview","Evidence","Threat Intel","Risk","AI Analysis","Response","Timeline"].map(t=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?"active":""} onClick={()=>{setTab(t);setNotice("")}}>{t}</button>)}</div>
 <div className="alert-investigation-body" role="tabpanel">
 {tab==="Overview"&&<div className="expanded-grid"><section><h3>Finding details</h3>{fields([["Alert ID",selected.id],["Rule",selected.rule],["Endpoint",selected.device],["Platform",selected.platform],["Source",selected.source],["Account",selected.user],["Source IP",selected.ip],["MITRE ATT&CK",selected.mitre],["Occurrences",selected.count],["Incident",selected.incident],["Description",selected.description]])}</section><section><h3>Investigation controls</h3><label>Status <select className="filter-select" value={selected.status} disabled={!canEdit} onChange={e=>setStatus(selected,e.target.value)}>{[...new Set([selected.status,...statuses])].map(x=><option key={x}>{x}</option>)}</select></label><textarea className="alert-note" placeholder="Investigation or resolution note" value={note} disabled={!canEdit} onChange={e=>setNote(e.target.value)}/>{btn("Add note",()=>{update(selected,{notes:[...(selected.notes||[]),note.trim()]},"Investigation note added");setNote("")},!canEdit||!note.trim())}{(selected.notes||[]).map((n,i)=><p key={i} className="alert-note-item">{typeof n==="string"?n:JSON.stringify(n)}</p>)}{!canEdit&&<p className="alert-notice">Live write API not connected or read-only account.</p>}</section></div>}
 {tab==="Evidence"&&<><h3>Contributing security events</h3>{evidence(selected).length?evidence(selected).map(e=><div className="alert-evidence-row" key={e.id||e.event_id}><div><strong>{e.title||e.message||e.event_type}</strong><p>{e.id||e.event_id} · {date(e.time||e.timestamp)}</p></div>{btn("View event",()=>go("/logs",null,e.id||e.event_id))}</div>):<p>No linked evidence available.</p>}</>}
 {tab==="Threat Intel"&&<><h3>Indicator enrichment</h3>{fields([["Indicator",selected.ip],["Verdict",ti(selected)?.verdict||selected.ti],["Provider",ti(selected)?.provider],["Abuse score",ti(selected)?.abuse],["VT detections",ti(selected)?.vt],["Last seen",date(ti(selected)?.last)]])}{btn("Threat Intelligence",()=>go("/threat-intel",null,selected.ip))}</>}
 {tab==="Risk"&&<><h3>Recorded risk assessment</h3><div className="alert-risk-number">{selected.risk==null?"—":selected.risk+"/100"}</div>{fields([["Detection severity",selected.severity],["Rule",selected.rule],["Threat intelligence",selected.ti],["AI findings",ai(selected).length],["Endpoint criticality",data.devices.find(d=>d.name===selected.device)?.criticality],["Risk breakdown",selected.risk_breakdown?JSON.stringify(selected.risk_breakdown):"Not provided"]])}{btn("Open Risk Assessment",()=>go("/risk",selected.id))}</>}
 {tab==="AI Analysis"&&<><h3>LAnoBERT</h3>{ai(selected).length?ai(selected).map(x=><div key={x.id} className="alert-evidence-row"><div>{x.id} · Score {fmt(x.score)}<p>{fmt(x.status)}{data.preview?" · Local illustrative finding":""}</p></div>{btn("View finding",()=>go("/anomalies",x.id))}</div>):<p>No linked model finding available.</p>}{btn("AI Anomaly Detection",()=>navigate("/anomalies"))}</>}
 {tab==="Response"&&<><h3>Recommended response</h3><p>{recommended(selected)?actions[recommended(selected)]:"No recorded recommendation"}</p>{btn("Request Response",()=>openRequest(selected,recommended(selected)),!canEdit)}<h3>Response history</h3>{linked(selected).length?linked(selected).map(x=><div className="alert-evidence-row" key={x.id}><div>{actions[x.action]||x.action} · {x.status}<p>{x.id} · {fmt(x.result)}</p></div>{x.status==="Succeeded"&&reversal[x.action]&&btn(actions[reversal[x.action]],()=>openRequest(selected,reversal[x.action],x),!canEdit)}</div>):<p>No linked responses.</p>}{btn("Response Center",()=>navigate("/actions"))}</>}
 {tab==="Timeline"&&<><h3>Recorded activity</h3>{[{time:selected.time,action:"Alert generated",actor:selected.rule},...(selected.history||[]),...linked(selected).map(x=>({time:x.time,action:"Response "+x.status,actor:x.actor}))].sort((a,b)=>Date.parse(a.time)-Date.parse(b.time)).map((x,i)=><div className="alert-evidence-row" key={i}><div><strong>{x.action}</strong><p>{fmt(x.actor)}</p></div><span>{date(x.time)}</span></div>)}</>}
 </div></section>
 </>:<>
 <div className="alert-stats">{definitions.map(([label,Icon,tone,test,sev,st],i)=>{const count=period.filter(test).length,prev=prior.filter(test).length,delta=count-prev,trend=!prior.length?"—":delta===0?"0":(delta>0?"↑":"↓")+Math.abs(delta);return <button key={label} type="button" className={"alert-stat-card "+tone} onClick={()=>{setFilter(f=>({...f,severity:sev,status:st}));setPage(1)}}><div className={"stat-glow "+tone}/><div className="alert-stat-icon" style={{color:["#22d3ee","#ff6666","#ffaa44","#22d3ee","#a78bfa","#34d399"][i],background:["#22d3ee15","#ff666615","#ffaa4415","#22d3ee15","#a78bfa15","#34d39915"][i]}}><Icon size={20} strokeWidth={1.5}/></div><div className="alert-stat-copy"><div className="alert-stat-value">{loading&&!alerts.length||error?"—":count}</div><div className="alert-stat-label">{label}</div></div><span className={"stat-trend "+(!prior.length||!delta?"neutral":(delta>0)===(i>=4)?"up":"down")} title="Compared with previous period; current record states">{trend}</span></button>})}</div>
 <div className="alert-filters"><div className="search-box"><Search size={14}/><input aria-label="Search alerts" placeholder="Search alerts, endpoint, IP or user..." value={filter.q} onChange={e=>change("q",e.target.value)}/>{filter.q&&<button className="search-clear" onClick={()=>change("q","")}><X size={12}/></button>}</div>{options("severity","Severities",["critical","high","medium","low","unknown"])}{options("status","Statuses",statuses)}<select className="filter-select" aria-label="Time range" value={filter.range} onChange={e=>change("range",e.target.value)}>{Object.keys(hours).map(v=><option key={v}>{v}</option>)}</select><button className="response-btn" aria-expanded={advanced} onClick={()=>setAdvanced(v=>!v)}>Filters {["platform","device","detection","ti"].filter(k=>filter[k]!=="all").length||""} <ChevronDown size={11}/></button><button className="action-icon" title="Refresh" onClick={refresh} disabled={loading}><RefreshCw size={14}/></button></div>
 {advanced&&<div className="alert-control-panel"><div className="alert-control-heading">Advanced Filters</div>{options("platform","OS")}{options("device","Endpoints")}{options("detection","Detection / Analysis",["Rule-Based","Threat Intelligence","LAnoBERT"])}{options("ti","TI verdicts")}<button className="response-btn" onClick={()=>setAdvanced(false)}>Done</button><button className="response-btn" onClick={()=>{setFilter(f=>({...f,platform:"all",device:"all",detection:"all",ti:"all"}));setPage(1)}}>Clear advanced filters</button></div>}
 <div className="alert-tools alert-primary-tools"><div className="alert-view-toggle" role="group" aria-label="Alert display">{["Cards","Table"].map(v=><button key={v} className={"response-btn "+(view===v?"active":"")} aria-pressed={view===v} onClick={()=>{setView(v);setShowCols(false)}}>{v==="Cards"?<LayoutGrid size={13}/>:<List size={13}/>} {v}</button>)}</div><select aria-label="Export alerts" className="filter-select" value="" onChange={e=>{if(e.target.value)exportRows(e.target.value)}}><option value="">Export</option><option value="csv">CSV</option><option value="json">JSON</option></select><button className="response-btn" aria-expanded={toolsOpen} onClick={()=>setToolsOpen(v=>!v)}>View options <ChevronDown size={11}/></button><span className="filter-results">{filtered.length} alerts found</span></div>
 {toolsOpen&&<div className="alert-control-panel"><div className="alert-control-heading">View options</div>{view==="Table"&&<button className="response-btn" aria-expanded={showCols} onClick={()=>setShowCols(v=>!v)}>Columns</button>}{btn("Save view",save)}{btn("Restore",restore)}{btn("Reset",()=>{reset();setShowCols(false)})}<select aria-label="Sort alerts" className="filter-select" value={sort.key+":"+sort.dir} onChange={e=>{const [key,dir]=e.target.value.split(":");setSort({key,dir:Number(dir)});setPage(1)}}>{[["time:-1","Newest first"],["time:1","Oldest first"],["risk:-1","Highest risk"],["risk:1","Lowest risk"],...(!["time","risk"].includes(sort.key)?[[sort.key+":"+sort.dir,"Column sort"]]:[])].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>}
 {toolsOpen&&showCols&&view==="Table"&&<div className="alert-control-panel alert-column-panel">{columns.map(([k,l])=><label key={k}><input type="checkbox" checked={visible.includes(k)} disabled={visible.length===1&&visible.includes(k)} onChange={()=>setVisible(v=>v.includes(k)?v.filter(x=>x!==k):[...v,k])}/> {l}</label>)}</div>}
 {loading&&!alerts.length?<div className="loading-state"><RefreshCw className="loading-spinner"/>Loading alerts...</div>:!rows.length?<div className="no-alerts"><CheckCircle size={32}/><h3>{error?"Alert data unavailable":"No alerts match your filters"}</h3>{btn("Reset filters",reset)}</div>:view==="Cards"?<div className="alerts-timeline">{rows.map(a=>{const color=colors[a.severity],Icon=a.severity==="critical"?AlertCircle:a.severity==="low"?Info:AlertTriangle;return <div key={a.id} className={"alert-card "+a.severity} style={{borderLeftColor:color}}><div className="alert-card-header" onClick={()=>setExpanded(expanded===a.id?null:a.id)}><div className="alert-icon" style={{color,background:color+"18"}}><Icon size={18}/></div><div className="alert-info"><div className="alert-title"><span className="alert-type">{a.title}</span>{badge(a)}{statusBadge(a)}</div><div className="alert-meta"><span>{a.id}</span><span><Clock size={10}/> {date(a.time)}</span><span>Rule: {fmt(a.rule)}</span><span className="meta-item risk">Risk: {fmt(a.risk)}</span><span>{fmt(a.platform)}</span></div></div><div className="alert-actions" onClick={e=>e.stopPropagation()}><button className="action-icon" title="Acknowledge" disabled={!canEdit||a.status!=="Open"} onClick={()=>update(a,{status:"Acknowledged"},"Alert acknowledged")}><CheckCircle size={14}/></button><button className="action-icon" title="Request response" disabled={!canEdit} onClick={()=>openRequest(a,recommended(a))}><ShieldOff size={14}/></button><button className={"action-icon expand "+(expanded===a.id?"active":"")} aria-expanded={expanded===a.id} title="Details" onClick={()=>setExpanded(expanded===a.id?null:a.id)}>{expanded===a.id?<ChevronUp size={14}/>:<ChevronDown size={14}/>}</button></div></div><div className="alert-details"><div className="detail-grid"><div className="detail-item"><span className="detail-label">Source IP:</span><code>{fmt(a.ip)}</code><span className="detail-label">Endpoint:</span><code>{fmt(a.device)}</code><span className="detail-label">Account:</span><span className="detail-value">{fmt(a.user)}</span></div><div className="detail-item"><span className="detail-label">Description:</span><span className="detail-value">{a.description||a.title}</span></div></div></div>{expanded===a.id&&<div className="alert-expanded"><div className="expanded-grid"><div className="expanded-section"><h4>Threat Intelligence</h4><p>{fmt(a.ti)} · {fmt(ti(a)?.provider)}</p><p>Linked events: {evidence(a).length}</p></div><div className="expanded-section"><h4>Recommended Actions</h4><p>{recommended(a)?actions[recommended(a)]:"Review evidence before selecting a response"}</p></div></div><div className="response-buttons">{btn("Investigate Alert",()=>investigate(a))}{btn("Open Incident",()=>go("/incidents",a.incident),!incident(a))}{btn("Request Response",()=>openRequest(a,recommended(a)),!canEdit)}</div></div>}</div>})}</div>:<div className="alert-table-wrap"><table className="alert-table"><thead><tr>{cols.map(([k,l])=><th key={k}><button onClick={()=>{setSort(s=>({key:k,dir:s.key===k?-s.dir:1}));setPage(1)}}>{l}{sort.key===k?(sort.dir===1?" ↑":" ↓"):""}</button></th>)}<th>Investigate</th></tr></thead><tbody>{rows.map(a=><tr key={a.id} onClick={()=>investigate(a)}>{cols.map(([k])=><td key={k}>{k==="severity"?badge(a):k==="status"?statusBadge(a):k==="time"?date(a.time):fmt(a[k])}</td>)}<td>{btn("View",()=>investigate(a))}</td></tr>)}</tbody></table></div>}
 <div className="alert-tools alert-pagination"><span>{ordered.length?(p-1)*size+1:0}–{Math.min(p*size,ordered.length)} of {ordered.length}</span><select className="filter-select" aria-label="Page size" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,12,25,50].map(x=><option key={x}>{x}</option>)}</select>{btn("Previous",()=>setPage(p-1),p===1)}<span>{p} / {pages}</span>{btn("Next",()=>setPage(p+1),p===pages)}</div>
 <div className="ai-insights-bar"><div className="ai-insight"><div className="ai-icon"><Activity size={16}/></div><div><strong>LAnoBERT Insights</strong><p>{period.filter(a=>ai(a).length).length} linked alerts · {uniqueAI.filter(x=>Number(x.score)>=.8).length} high-score findings · Mean {uniqueAI.length?(uniqueAI.reduce((n,x)=>n+Number(x.score||0),0)/uniqueAI.length).toFixed(2):"—"}</p>{btn("View AI Analysis",()=>navigate("/anomalies"))}</div></div><div className="ai-insight"><div className="ai-icon"><Globe size={16}/></div><div><strong>Threat Intelligence Insights</strong><p>{enriched.length} linked alerts · {enriched.filter(a=>ti(a)?.verdict==="Malicious").length} malicious · {enriched.filter(a=>ti(a)?.verdict==="Suspicious").length} suspicious</p>{btn("View Threat Intelligence",()=>navigate("/threat-intel"))}</div></div></div>
 </>}
 {notice&&!request&&<p role="status" className="alert-notice">{notice}</p>}
 <div className="alerts-footer">Security alert investigation | Manual response authorization</div>
 {request&&<div className="alert-request-overlay" onClick={()=>setRequest(null)}><form className="alert-card alert-request" onClick={e=>e.stopPropagation()} onSubmit={submitRequest}><div className="alert-page-head"><h3>Request Response</h3><button type="button" className="action-icon" onClick={()=>setRequest(null)} aria-label="Close"><X size={16}/></button></div><p>{request.alert.id} · {fmt(request.alert.device)}</p><label>Action<select className="filter-select" value={request.action} disabled={!!request.parent} onChange={e=>setRequest(x=>({...x,action:e.target.value,target:e.target.value==="block_ip"?x.alert.ip:e.target.value==="lock_user"?x.alert.user:e.target.value==="isolate_host"?x.alert.device:e.target.value==="scan_endpoint"?"quick":""}))}>{Object.entries(actions).filter(([k])=>request.parent?k===request.action:!Object.values(reversal).includes(k)).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Target<input required className="alert-note" value={request.target||""} readOnly={!!request.parent} onChange={e=>setRequest(x=>({...x,target:e.target.value}))}/></label><label>Justification<textarea required className="alert-note" value={request.reason} onChange={e=>setRequest(x=>({...x,reason:e.target.value}))}/></label><label><input type="checkbox" checked={request.confirmed} onChange={e=>setRequest(x=>({...x,confirmed:e.target.checked}))}/> Record pending request; no execution or approval implied.</label>{notice&&<p role="alert">{notice}</p>}<button type="submit" className="response-btn primary" disabled={!request.confirmed||!request.reason.trim()||!request.target?.trim()}>Record Request</button></form></div>}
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
          --card-foreground: 0 0% 98%;
          --popover: 220 18% 6%;
          --popover-foreground: 0 0% 98%;
          --primary: 217 91% 60%;
          --primary-foreground: 0 0% 100%;
          --secondary: 220 14% 14%;
          --secondary-foreground: 0 0% 98%;
          --muted: 220 14% 18%;
          --muted-foreground: 220 9% 46%;
          --accent: 217 91% 60%;
          --accent-foreground: 0 0% 100%;
          --destructive: 0 84% 60%;
          --destructive-foreground: 0 0% 98%;
          --border: 220 14% 18%;
          --input: 220 14% 18%;
          --ring: 217 91% 60%;
          --radius: 0.75rem;

          --neon-blue: 217 91% 60%;
          --neon-cyan: 187 94% 43%;
          --neon-red: 0 84% 60%;
          --neon-orange: 38 92% 50%;
          --neon-green: 142 71% 45%;
          --neon-purple: 270 60% 55%;
          --glow-blue: 0 0 20px hsla(217, 91%, 60%, 0.4);
          --glow-cyan: 0 0 20px hsla(187, 94%, 43%, 0.4);
          --glow-red: 0 0 20px hsla(0, 84%, 60%, 0.4);
          --glow-green: 0 0 20px hsla(142, 71%, 45%, 0.4);
        }

        body {
          background: hsl(220 20% 4%);
          color: hsl(0 0% 98%);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .alerts-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .alerts-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
          overflow-x: auto;
        }

        /* Stats Cards */
        .alert-stats {
          display: flex;
          gap: 14px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .alert-stat-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(12px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 130px;
          position: relative;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }

        .alert-stat-card:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          background: hsl(220 18% 8%);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .stat-glow {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(90deg, transparent, hsl(187 94% 43%), transparent);
        }

        .stat-glow.critical { background: linear-gradient(90deg, transparent, hsl(0 84% 60%), transparent); }
        .stat-glow.high { background: linear-gradient(90deg, transparent, hsl(38 92% 50%), transparent); }
        .stat-glow.medium { background: linear-gradient(90deg, transparent, hsl(38 92% 50%), transparent); }
        .stat-glow.low { background: linear-gradient(90deg, transparent, hsl(142 71% 45%), transparent); }
        .stat-glow.new { background: linear-gradient(90deg, transparent, hsl(187 94% 43%), transparent); }

        .alert-stat-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 12px;
          color: hsl(187 94% 43%);
        }

        .alert-stat-value {
          font-size: 26px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          line-height: 1;
          letter-spacing: -0.3px;
        }

        .alert-stat-label {
          font-size: 9px;
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-top: 4px;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .stat-trend {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: 20px;
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .stat-trend.up { background: hsla(142, 71%, 45%, 0.15); color: hsl(142 71% 45%); }
        .stat-trend.down { background: hsla(0, 84%, 60%, 0.15); color: hsl(0 84% 60%); }
        .stat-trend.neutral { background: hsla(220, 9%, 46%, 0.15); color: hsl(220 9% 46%); }

        .stat-badge {
          font-size: 8px;
          background: hsla(0, 84%, 60%, 0.15);
          padding: 3px 8px;
          border-radius: 20px;
          color: hsl(0 84% 60%);
          margin-left: auto;
          font-family: 'SF Mono', monospace;
        }

        /* Filters */
        .alert-filters {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
          align-items: center;
        }

        .search-box {
          flex: 2;
          min-width: 260px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(8px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 16px;
          gap: 10px;
          transition: all 0.2s;
        }

        .search-box:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .search-icon {
          opacity: 0.6;
          color: hsl(220 9% 60%);
          display: flex;
          align-items: center;
        }

        .search-box input {
          background: transparent;
          border: none;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          width: 100%;
          outline: none;
        }

        .search-box input::placeholder {
          color: hsl(220 9% 46%);
        }

        .search-clear {
          background: none;
          border: none;
          color: hsl(220 9% 60%);
          cursor: pointer;
          padding: 0 4px;
          display: flex;
          align-items: center;
        }

        .filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
           backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          color: #e0e0e0;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          outline: none;
          transition: all 0.2s;
        }

        .filter-select option {
          background: #0d1117;
          color: #e0e0e0;
        }

        .filter-select:hover {
          border-color: rgba(0,212,255,0.3);
        }

        .filter-results {
          margin-left: auto;
          background: hsla(187, 94%, 43%, 0.05);
          padding: 5px 14px;
          border-radius: 40px;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
        }

        .result-count {
          font-weight: 700;
          color: hsl(187 94% 43%);
          margin-right: 4px;
        }

        .result-label {
          color: hsl(220 9% 60%);
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #00d4ff;
          gap: 16px;
        }

        .loading-spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Alert Cards */
        .alerts-timeline {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 24px;
        }

        .alert-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border-left-width: 4px;
        }

        .alert-card:hover {
          transform: translateX(4px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .alert-card-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          cursor: pointer;
        }

        .alert-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 12px;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .alert-info {
          flex: 1;
        }

        .alert-title {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 8px;
        }

        .alert-type {
          font-weight: 700;
          font-size: 14px;
          color: hsl(0 0% 98%);
          letter-spacing: -0.2px;
        }

        .alert-badge, .status-badge {
          padding: 3px 12px;
          border-radius: 40px;
          font-size: 8px;
          font-weight: 600;
          letter-spacing: 0.5px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .status-badge {
          border: 1px solid;
        }

        .alert-meta {
          display: flex;
          gap: 16px;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .meta-item.risk {
          color: hsl(38 92% 50%);
        }

        .alert-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }

        .action-icon {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsl(220 14% 18%);
          padding: 8px 10px;
          border-radius: 8px;
          cursor: pointer;
          color: hsl(220 9% 60%);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .action-icon:hover {
          background: hsla(187, 94%, 43%, 0.12);
          color: hsl(187 94% 43%);
          transform: scale(1.02);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .action-icon.expand.active {
          background: hsla(187, 94%, 43%, 0.15);
          color: hsl(187 94% 43%);
        }

        /* Alert Details */
        .alert-details {
          padding: 0 20px 16px 20px;
          border-top: 1px solid hsla(187, 94%, 43%, 0.06);
          background: hsla(0, 0%, 0%, 0.2);
        }

        .detail-grid {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-item {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          font-size: 10px;
        }

        .detail-item.full-width {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }

        .detail-label {
          color: hsl(220 9% 46%);
          font-weight: 600;
          font-size: 9px;
          letter-spacing: 0.3px;
          font-family: 'SF Mono', monospace;
        }

        .detail-value {
          color: hsl(220 9% 70%);
        }

        .detail-value.user {
          color: hsl(187 94% 43%);
        }

        .detail-arrow {
          color: hsl(220 9% 36%);
        }

        .detail-item code {
          background: hsla(187, 94%, 43%, 0.06);
          padding: 3px 8px;
          border-radius: 6px;
          font-family: 'SF Mono', monospace;
          font-size: 9px;
          color: hsl(187 94% 43%);
        }

        /* Expanded Section */
        .alert-expanded {
          padding: 20px;
          background: hsla(0, 0%, 0%, 0.3);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .expanded-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .expanded-section {
          margin-bottom: 0;
        }

        .expanded-section h4 {
          font-size: 10px;
          font-weight: 600;
          color: hsl(187 94% 43%);
          margin-bottom: 8px;
          letter-spacing: 0.3px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'SF Mono', monospace;
        }

        .expanded-section p {
          font-size: 11px;
          color: hsl(220 9% 70%);
          line-height: 1.5;
        }

        .threat-tags {
          display: flex;
          gap: 8px;
          margin-top: 10px;
          flex-wrap: wrap;
        }

        .tag {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 8px;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-family: 'SF Mono', monospace;
        }

        .response-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-top: 8px;
        }

        .response-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 14px;
          border-radius: 30px;
          color: hsl(220 9% 70%);
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          transition: all 0.2s;
        }

        .response-btn.primary {
          background: hsla(187, 94%, 43%, 0.15);
          color: hsl(187 94% 43%);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .response-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          transform: translateY(-1px);
        }

        /* No Alerts */
        .no-alerts {
          text-align: center;
          padding: 60px 20px;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(8px);
          border-radius: 12px;
          border: 1px dashed hsla(187, 94%, 43%, 0.2);
        }

        .no-alerts-icon {
          display: inline-block;
          margin-bottom: 16px;
          color: hsl(187 94% 43%);
          opacity: 0.5;
        }

        .no-alerts h3 {
          font-size: 16px;
          margin-bottom: 6px;
          color: hsl(0 0% 98%);
        }

        .no-alerts p {
          color: hsl(220 9% 46%);
          font-size: 11px;
        }

        .reset-filters-btn {
          margin-top: 16px;
          background: hsla(187, 94%, 43%, 0.1);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 6px 16px;
          border-radius: 30px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .reset-filters-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          border-color: hsla(187, 94%, 43%, 0.4);
        }

        /* AI Insights */
        .ai-insights-bar {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        .ai-insight {
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.05), hsla(187, 94%, 43%, 0.01));
          border: 1px solid hsla(187, 94%, 43%, 0.1);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          gap: 14px;
          align-items: flex-start;
          transition: all 0.2s;
        }

        .ai-insight:hover {
          border-color: hsla(187, 94%, 43%, 0.25);
          background: linear-gradient(135deg, hsla(187, 94%, 43%, 0.08), hsla(187, 94%, 43%, 0.02));
        }

        .ai-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.1);
          border-radius: 10px;
          color: hsl(187 94% 43%);
          flex-shrink: 0;
        }

        .ai-insight strong {
          font-size: 11px;
          display: block;
          margin-bottom: 4px;
          color: hsl(0 0% 98%);
        }

        .ai-insight p {
          font-size: 10px;
          color: hsl(220 9% 60%);
          line-height: 1.4;
        }

        /* Footer */
        .alerts-footer {
          text-align: center;
          padding: 16px 0;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .footer-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: hsl(220 9% 46%);
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: hsl(142 71% 45%);
          box-shadow: 0 0 6px hsla(142, 71%, 45%, 0.8);
          animation: pulse-glow 1.5s infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; box-shadow: 0 0 0 0 hsla(142, 71%, 45%, 0.2); }
          50% { opacity: 1; box-shadow: 0 0 0 3px hsla(142, 71%, 45%, 0.1); }
        }

        .separator {
          color: hsl(220 14% 18%);
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .alerts-main {
            padding: 16px;
          }
          
          .expanded-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .alert-filters {
            flex-direction: column;
            align-items: stretch;
          }
          
          .filter-results {
            margin-left: 0;
            text-align: center;
          }
          
          .ai-insights-bar {
            grid-template-columns: 1fr;
          }
          
          .alert-title {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 768px) {
          .alert-stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          }
          
          .alert-card-header {
            flex-wrap: wrap;
          }
          
          .alert-actions {
            margin-left: auto;
          }
        }
      
.alerts-main{min-width:0;}
.alerts-main .alert-stats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;}
.alerts-main .alert-stat-card{min-width:0;min-height:84px;padding:14px 10px;gap:6px;text-align:left;cursor:pointer;}
.alerts-main .alert-stat-icon{width:34px;height:34px;flex-shrink:0;}
.alerts-main .alert-stat-copy{flex:1;min-width:0;}
.alerts-main .alert-stat-label{overflow-wrap:normal;white-space:normal;letter-spacing:.15px;}
.alerts-main .alert-stat-copy .alert-stat-value{font-size:14px;line-height:1.3;}
.alerts-main .alert-stat-copy .alert-stat-label{font-size:9px;overflow-wrap:anywhere;}
.alerts-main .alert-filters{gap:10px;margin-bottom:12px;}
.alerts-main .alert-filters .search-box{min-width:180px;flex:1;}
.alerts-main .alert-primary-tools{margin-bottom:18px;}
.alerts-main .alert-view-toggle{display:flex;gap:4px;}
.alerts-main .alert-view-toggle button,.alerts-main .alert-primary-tools button,.alerts-main .alert-filters>.response-btn{display:inline-flex;align-items:center;gap:5px;}
.alerts-main .alert-view-toggle button.active{color:var(--soc-accent,#00d1ff);border-color:#00d1ff65;background:#00d1ff12;}
.alerts-main .alert-control-panel{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 14px;padding:12px;border:1px solid var(--soc-border,#26343e);border-radius:12px;background:transparent;}
.alerts-main .alert-control-heading{width:100%;font-size:11px;color:var(--soc-muted,#8495a5);}
.alerts-main .alert-column-panel label{font-size:11px;display:flex;align-items:center;gap:4px;}
.alerts-main .alert-control-panel .filter-select{max-width:210px;}
.alerts-main .stat-trend{flex-shrink:0;padding:2px 5px;white-space:nowrap;font-size:9px;}
.alerts-main .alert-detail-value{font-size:17px;overflow-wrap:anywhere;}
.alerts-main .alert-tools,.alerts-main .alert-page-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-bottom:16px;}
.alerts-main .alert-tools label{font-size:11px;}
.alerts-main .alert-page-head{justify-content:space-between;}
.alerts-main .alert-notice{font:11px 'SF Mono',monospace;color:var(--soc-muted,#8495a5);margin:8px 0 15px;}
.alerts-main .alert-detail-title{font-size:23px;font-weight:700;}
.alerts-main .alert-table-wrap{overflow:auto;border:1px solid var(--soc-border,#26343e);border-radius:12px;}
.alerts-main .alert-table{border-collapse:collapse;width:100%;min-width:950px;font-size:11px;}
.alerts-main .alert-table td,.alerts-main .alert-table th{padding:12px 10px;text-align:left;border-bottom:1px solid #00d1ff14;}
.alerts-main .alert-table th{color:var(--soc-muted,#8495a5);font:10px 'SF Mono',monospace;}
.alerts-main .alert-table th button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;}
.alerts-main .alert-table tr:hover{background:#00d1ff08;cursor:pointer;}
.alerts-main .alert-pagination{justify-content:flex-end;margin-top:16px;font-size:11px;}
.alerts-main .alert-pagination>span:first-child{margin-right:auto;}
.alerts-main .alert-investigation{border-left-width:1px;}
.alerts-main .alert-investigation:hover{transform:none;}
.alerts-main .alert-tabs{display:flex;gap:15px;flex-wrap:wrap;padding:0 20px;border-bottom:1px solid #00d1ff22;}
.alerts-main .alert-tabs button{padding:14px 3px;color:var(--soc-muted,#8495a5);border:0;border-bottom:2px solid transparent;background:none;font-size:12px;cursor:pointer;}
.alerts-main .alert-tabs button.active{color:var(--soc-accent,#00d1ff);border-bottom-color:var(--soc-accent,#00d1ff);}
.alerts-main .alert-investigation-body{padding:24px;font-size:12px;}
.alerts-main .alert-investigation-body h3{font-size:14px;color:var(--soc-accent,#00d1ff);margin:12px 0;}
.alerts-main .alert-fields>div,.alerts-main .alert-evidence-row{display:flex;justify-content:space-between;align-items:center;gap:15px;border-bottom:1px solid #00d1ff14;padding:12px 0;}
.alerts-main .alert-fields dt,.alerts-main .alert-evidence-row p{color:var(--soc-muted,#8495a5);}
.alerts-main .alert-fields dd{margin:0;text-align:right;overflow-wrap:anywhere;min-width:0;}
.alerts-main .alert-note{display:block;width:100%;padding:10px;border:1px solid var(--soc-border,#26343e);border-radius:8px;background:var(--soc-input,#0d151e);color:var(--soc-text,#e6edf3);margin:10px 0;resize:vertical;}
.alerts-main .alert-note-item{padding:10px;border-bottom:1px solid #00d1ff14;}
.alerts-main .alert-risk-number{font-size:34px;color:#ffaa44;font-weight:700;}
.alerts-main button:disabled{opacity:.45;cursor:not-allowed;}
.alert-request-overlay{position:fixed;inset:0;z-index:10000;background:#0009;display:flex;align-items:center;justify-content:center;padding:18px;}
.alerts-main .alert-request{width:min(500px,100%);max-height:90vh;overflow:auto;padding:24px;background:var(--soc-surface,#101820);font-size:12px;display:flex;flex-direction:column;gap:14px;}
.alerts-main .alert-request:hover{transform:none;}
.alerts-main .alert-request label{display:block;}
.alerts-main .alert-request select{display:block;margin-top:8px;width:100%;}
@media(max-width:1000px){.alerts-main .alert-stats{grid-template-columns:repeat(3,minmax(0,1fr));}}
@media(max-width:650px){.alerts-main .alert-stats{grid-template-columns:repeat(2,minmax(0,1fr));}.alerts-main .expanded-grid{grid-template-columns:1fr;}}

/* Alerts: use the shared ambient grid without local opaque or blurred layers. */
.app-layout .page-content .alerts-container,
.app-layout .page-content .alerts-main {background:transparent!important;}
.app-layout .page-content .alerts-container :is(.alert-stat-card,.alerts-timeline .alert-card,.alert-investigation,.ai-insight,.ai-insights-bar,.alert-table-wrap,.alert-control-panel,.no-alerts) {
 background:var(--soc-glass,rgba(255,255,255,.025))!important;
 backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
 box-shadow:none;
}
.app-layout .page-content .alerts-container :is(.alert-stat-card,.alerts-timeline .alert-card,.alert-investigation,.ai-insight):hover {
 background:var(--soc-glass-hover,rgba(5,8,12,.42))!important;
 border-color:rgba(0,188,212,.35);
}
.app-layout .page-content .alerts-container :is(.alert-card-header,.alert-details,.alert-expanded,.expanded-section,.alert-investigation-body,.ai-insights-bar) {
 background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
}
.app-layout .page-content .alerts-container :is(.search-box,.filter-select,.filter-results) {
 background:var(--soc-control,rgba(10,15,20,.25))!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
}
.app-layout .page-content .alerts-container .alert-request {background:var(--soc-surface)!important;}
.app-layout .page-content .alerts-container .alert-card:hover {transform:none;}
.app-layout .page-content .alerts-container .alert-stat-card:hover {transform:translateY(-2px);}
.app-layout .page-content .alerts-container .alert-meta .meta-item {white-space:nowrap;}
`}</style>
 </div>
 );
}
