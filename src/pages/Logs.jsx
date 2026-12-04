import { useState, useEffect, useMemo, useRef } from "react";
import { useLocation,useNavigate } from "react-router-dom";
import { Database,Monitor,Terminal,ShieldAlert,Search,Download,RefreshCw,ChevronLeft,ChevronRight,Eye,X,Columns3,Check,Copy,RotateCcw } from "lucide-react";
import { AreaChart,Area,XAxis,YAxis,CartesianGrid,Tooltip,ResponsiveContainer } from "recharts";
import {loadDashboard} from "../services/dashboardService";

const columns=[["time","Timestamp"],["id","Record ID"],["eventId","Event ID"],["device","Endpoint"],["platform","OS"],["source","Source"],["user","User"],["ip","Source IP"],["title","Event description"],["severity","Severity"],["analysis","Analysis status"]];
const defaults=columns.slice(0,9).map(x=>x[0]);
const ranges={"1h":1,"24h":24,"7d":168,"30d":720};
const fmt=v=>v==null||v===""?"—":String(v);
const stamp=v=>Date.parse(v);
const date=v=>Number.isFinite(stamp(v))?new Date(v).toLocaleString():"—";
const empty={events:[],alerts:[],incidents:[],devices:[],anomalies:[],indicators:[]};
const initial={q:"",platform:"all",source:"all",device:"all",severity:"all",analysis:"all",range:"24h"};
const key="intelsoc-security-events-view-v1";
function normalize(data){
 const dev=new Map(data.devices.map(x=>[x.id||x.device_id,x]));
 const alerts=new Map(data.alerts.map(x=>[x.id||x.alert_id,x]));
 const findings=new Map(data.anomalies.map(x=>[x.event||x.event_id,x]));
 return data.events.map(e=>{
  const raw=e.raw_event??e.raw_log??null,id=e.id||e.event_id,deviceId=e.deviceId||e.device_id,endpoint=dev.get(deviceId);
  const alert=alerts.get(e.alert||e.alert_id);
  const anomaly=findings.get(id);
  const platform=e.platform||endpoint?.platform||"Unknown";
  return {...e,id,eventId:e.eventId??raw?.EventID??raw?.event_id??e.event_type??e.type,device:e.device||e.hostname||endpoint?.name||endpoint?.hostname||"—",deviceId,platform:platform.toLowerCase()==="windows"?"Windows":platform.toLowerCase()==="linux"?"Linux":platform,time:e.time||e.timestamp,source:e.source,user:e.user??raw?.TargetUserName,ip:e.ip??e.src_ip,title:e.title||e.message||e.event_type,severity:e.severity||alert?.severity||"Unclassified",analysis:alert?"Flagged":e.analysis_status||"Unknown",alertRecord:alert,anomaly,raw,normalized:e.normalized||{schema_version:e.schema_version??null,event_id:id,device_id:deviceId??null,timestamp:e.time||e.timestamp,source:e.source,hostname:e.device||e.hostname,event_type:e.type||e.event_type,src_ip:e.ip==="—"?null:e.ip??e.src_ip??null,message:e.message??e.title}};
 });
}
export default function Logs(){
 const location=useLocation(),navigate=useNavigate();
 const [filter,setFilter]=useState(()=>({...initial,q:new URLSearchParams(location.search).get("q")||""}));
 const [data,setData]=useState(empty),[loading,setLoading]=useState(true),[error,setError]=useState(""),[revision,setRevision]=useState(0),[now,setNow]=useState(Date.now());
 const [visible,setVisible]=useState(defaults),[showColumns,setShowColumns]=useState(false),[sort,setSort]=useState({key:"time",dir:-1}),[page,setPage]=useState(1),[size,setSize]=useState(12);
 const [selected,setSelected]=useState(null),[tab,setTab]=useState("Overview"),[notice,setNotice]=useState("");
 const trigger=useRef(null),closeRef=useRef(null);
 const refresh=()=>setRevision(v=>v+1);
 useEffect(()=>{let alive=true;setLoading(true);setError("");loadDashboard().then(v=>{if(alive){setData(v);setNow(Date.now())}}).catch(e=>{if(alive){setData(empty);setError(e.message)}}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[revision]);
 useEffect(()=>{const id=setInterval(refresh,30000);return()=>clearInterval(id)},[]);
 useEffect(()=>{setFilter(f=>({...f,q:new URLSearchParams(location.search).get("q")||""}));setPage(1)},[location.search]);
 const logs=useMemo(()=>normalize(data),[data]);
 const start=now-ranges[filter.range]*3600000;
 const period=logs.filter(e=>stamp(e.time)>=start&&stamp(e.time)<=now);
 const counts=[period.length,period.filter(e=>e.platform==="Windows").length,period.filter(e=>e.platform==="Linux").length,period.filter(e=>e.analysis==="Flagged").length];
 const filtered=period.filter(e=>[["platform",filter.platform],["source",filter.source],["device",filter.device],["severity",filter.severity],["analysis",filter.analysis]].every(([k,v])=>v==="all"||e[k]===v)&&columns.some(([k])=>fmt(e[k]).toLowerCase().includes(filter.q.trim().toLowerCase())));
 const ordered=[...filtered].sort((a,b)=>(sort.key==="time"?stamp(a.time)-stamp(b.time):fmt(a[sort.key]).localeCompare(fmt(b[sort.key]),undefined,{numeric:true}))*sort.dir);
 const totalPages=Math.max(1,Math.ceil(ordered.length/size)),currentPage=Math.min(page,totalPages),rows=ordered.slice((currentPage-1)*size,currentPage*size);
 const activeColumns=columns.filter(([k])=>visible.includes(k));
 const bins=Array.from({length:12},(_,i)=>{const from=start+i*(now-start)/12,to=start+(i+1)*(now-start)/12;return {label:new Date(from).toLocaleString("en-GB",filter.range==="1h"||filter.range==="24h"?{hour:"2-digit",minute:"2-digit"}:{day:"2-digit",month:"short",hour:"2-digit"}),interval:date(from)+" – "+date(to),count:filtered.filter(e=>stamp(e.time)>=from&&(i===11?stamp(e.time)<=to:stamp(e.time)<to)).length}});
 const change=(k,v)=>{setFilter(f=>({...f,[k]:v}));setPage(1)};
 const reset=()=>{setFilter(initial);setVisible(defaults);setSort({key:"time",dir:-1});setSize(12);setPage(1);setNotice("")};
 const kpi=i=>{setFilter(f=>({...f,platform:i===1?"Windows":i===2?"Linux":"all",analysis:i===3?"Flagged":"all"}));setPage(1)};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({filter,visible,sort,size}));setNotice("View saved.")}catch{setNotice("Unable to save view.")}};
 const restore=()=>{try{const v=JSON.parse(localStorage.getItem(key));if(!v){setNotice("No saved view.");return}setFilter({...initial,...v.filter,range:ranges[v.filter?.range]?v.filter.range:"24h"});setVisible(columns.map(x=>x[0]).filter(k=>v.visible?.includes(k)).length?v.visible:defaults);setSort(columns.some(x=>x[0]===v.sort?.key)?v.sort:{key:"time",dir:-1});setSize([10,12,25,50].includes(v.size)?v.size:12);setPage(1);setNotice("View restored.")}catch{setNotice("Unable to restore view.")}};
 function exportRows(format){const records=ordered.map(e=>Object.fromEntries(activeColumns.map(([k])=>[k,e[k]??null])));const csv=v=>'"'+fmt(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const content=format==="json"?JSON.stringify(records,null,2):[activeColumns.map(x=>csv(x[1])).join(","),...records.map(e=>activeColumns.map(([k])=>csv(e[k])).join(","))].join("\n");const url=URL.createObjectURL(new Blob([content],{type:format==="json"?"application/json":"text/csv"}));const a=document.createElement("a");a.href=url;a.download="intelsoc-security-events."+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Exported "+records.length+" records.")};
 const open=(e,el)=>{trigger.current=el;setSelected(e);setTab("Overview");setNotice("")};
 const close=()=>{setSelected(null);trigger.current?.focus()};
 useEffect(()=>{if(!selected)return;closeRef.current?.focus();const handler=e=>{if(e.key==="Escape"){setSelected(null);trigger.current?.focus()}if(e.key==="Tab"){const nodes=Array.from(document.querySelectorAll(".event-drawer button:not(:disabled),.event-drawer [tabindex='0']"));if(nodes.length){const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}};document.addEventListener("keydown",handler);return()=>document.removeEventListener("keydown",handler)},[selected]);
 const go=(p,id,q)=>navigate(p+"?"+new URLSearchParams({...id?{id}:{},...q?{q}:{}}).toString());
 const detail=selected&&logs.find(e=>e.id===selected.id)||selected;
 const relatedIncident=detail?.alertRecord&&data.incidents.find(x=>(detail.alertRecord.incident&&x.id===detail.alertRecord.incident)||(detail.alertRecord.incident_id&&x.incident_id===detail.alertRecord.incident_id)||(detail.alertRecord.id&&x.alerts?.includes(detail.alertRecord.id)));
 const details=items=><dl className="event-fields">{items.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{fmt(value)}</dd></div>)}</dl>;
 const copy=async v=>{try{await navigator.clipboard.writeText(JSON.stringify(v,null,2));setNotice("JSON copied.")}catch{setNotice("Clipboard unavailable; select the JSON manually.")}};
 const options=(k,label)=><select aria-label={label} className="filter-select" value={filter[k]} onChange={e=>change(k,e.target.value)}><option value="all">All {label}</option>{[...new Set(logs.map(e=>e[k]).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select>;
 const cell=(e,k)=>k==="time"?<div className="timestamp-cell">{Number.isFinite(stamp(e.time))?new Date(e.time).toLocaleTimeString():"—"}<div className="timestamp-date">{Number.isFinite(stamp(e.time))?new Date(e.time).toLocaleDateString():""}</div></div>:k==="id"||k==="ip"?<code className="ip-code">{fmt(e[k])}</code>:k==="platform"||k==="source"?<span className={"category-tag "+(e[k]==="Linux"?"linux-tag":"")}>{fmt(e[k])}</span>:k==="severity"||k==="analysis"?<span className={"status-code "+(e[k]==="Flagged"||["High","Critical"].includes(e[k])?"warning":"")}>{fmt(e[k])}</span>:fmt(e[k]);
 return (<div className="logs-container"><div className="logs-main">
 <div className="logs-header"><div><h1 className="logs-title">SECURITY EVENTS</h1><p className="logs-subtitle">Windows & Linux Security Telemetry Monitoring</p></div><div className="header-actions"><button className="export-btn" onClick={()=>exportRows("csv")}><Download size={12}/> Export</button><button className="refresh-btn" onClick={refresh} disabled={loading}><RefreshCw size={12}/> Refresh</button></div></div>
 {data.preview&&<p className="logs-subtitle event-notice">Local workspace · backend not connected</p>}
 {error&&<p role="alert" className="event-notice">{error} <button className="refresh-btn" onClick={refresh}>Retry</button></p>}
 <div className="stats-row">{[[Database,"Total Events",""],[Monitor,"Windows Events",""],[Terminal,"Linux Events","info"],[ShieldAlert,"Flagged Events","warning"]].map(([Icon,label,tone],i)=><button key={label} type="button" className={"stat-mini "+tone} onClick={()=>kpi(i)}><span className="stat-mini-icon"><Icon size={20} strokeWidth={1.5}/></span><div><div className="stat-mini-value">{error||loading&&!data.events.length?"—":counts[i].toLocaleString()}</div><div className="stat-mini-label">{label}</div></div></button>)}</div>
 <section className="event-volume-card"><div className="event-chart-head"><h3>EVENT VOLUME</h3><span className="category-tag" title={data.preview?"Local record refresh":"Source status"}>{error?"UNAVAILABLE":"LIVE"}</span></div><div style={{height:190,width:"100%"}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={bins} margin={{top:8,right:15,left:0,bottom:0}}><defs><linearGradient id="events-volume-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00D1FF" stopOpacity={.28}/><stop offset="100%" stopColor="#00D1FF" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#263743" strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{fontSize:10}} stroke="#8494a5"/><YAxis allowDecimals={false} domain={[0,"auto"]} tick={{fontSize:10}} stroke="#8494a5" width={32}/><Tooltip cursor={{stroke:"#64748b",strokeDasharray:"3 3"}} content={({active,payload})=>active&&payload?.length?<div className="event-tooltip"><strong>{payload[0].payload.interval}</strong><div>{payload[0].value} events</div></div>:null}/><Area type="monotone" dataKey="count" stroke="#00D1FF" strokeWidth={2} fill="url(#events-volume-fill)" dot={{r:3,fill:"#00D1FF"}} activeDot={{r:6,stroke:"#fff"}}/></AreaChart></ResponsiveContainer></div><div className="event-chart-foot"><span>Peak: {Math.max(0,...bins.map(x=>x.count))} events</span><span>Total: {filtered.length.toLocaleString()} events</span></div></section>
 <div className="filters-bar"><div className="search-box"><span className="search-icon"><Search size={14}/></span><input aria-label="Search security events" placeholder="Search records, IP, hostname or user..." value={filter.q} onChange={e=>change("q",e.target.value)}/></div>{options("platform","OS")}{options("source","Sources")}{options("device","Endpoints")}{options("severity","Severities")}{options("analysis","Analysis states")}<select aria-label="Time range" className="filter-select" value={filter.range} onChange={e=>change("range",e.target.value)}>{Object.keys(ranges).map(v=><option key={v}>{v}</option>)}</select></div>
 <div className="event-table-tools"><button className="export-btn" onClick={()=>setShowColumns(v=>!v)} aria-expanded={showColumns}><Columns3 size={12}/> Columns</button><button className="export-btn" onClick={()=>exportRows("csv")}>CSV</button><button className="export-btn" onClick={()=>exportRows("json")}>JSON</button><button className="export-btn" onClick={save}><Check size={12}/> Save view</button><button className="export-btn" onClick={restore}><RotateCcw size={12}/> Restore</button><button className="export-btn" onClick={reset}>Reset</button><span className="filter-results">{filtered.length} records</span></div>
 {showColumns&&<div className="event-column-picker">{columns.map(([k,label])=><label key={k}><input type="checkbox" checked={visible.includes(k)} disabled={visible.length===1&&visible.includes(k)} onChange={()=>setVisible(v=>v.includes(k)?v.filter(x=>x!==k):[...v,k])}/>{label}</label>)}</div>}
 {notice&&!detail&&<p role="status" className="event-notice">{notice}</p>}
 <div className="table-wrapper">{loading&&!data.events.length?<div className="loading-state"><RefreshCw size={28} className="loading-spinner"/>Loading events...</div>:<table className="logs-table"><thead><tr>{activeColumns.map(([k,label])=><th key={k} aria-sort={sort.key===k?(sort.dir===1?"ascending":"descending"):"none"}><button className="event-sort" onClick={()=>{setSort(s=>({key:k,dir:s.key===k?-s.dir:1}));setPage(1)}}>{label}{sort.key===k?(sort.dir===1?" ↑":" ↓"):""}</button></th>)}<th>View</th></tr></thead><tbody>{rows.length?rows.map(e=><tr key={e.id} className="log-row" onClick={ev=>open(e,ev.currentTarget.querySelector("button"))}>{activeColumns.map(([k])=><td key={k}>{cell(e,k)}</td>)}<td><button className="event-view" title="View event" aria-label={"View "+e.id} onClick={ev=>{ev.stopPropagation();open(e,ev.currentTarget)}}><Eye size={15}/></button></td></tr>):<tr><td colSpan={activeColumns.length+1} className="event-empty">{error?"Event data unavailable":"No events match the current filters."}</td></tr>}</tbody></table>}</div>
 <div className="pagination event-pagination"><span className="filter-results">Showing {ordered.length?(currentPage-1)*size+1:0}–{Math.min(currentPage*size,ordered.length)} of {ordered.length}</span><select aria-label="Rows per page" className="filter-select" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,12,25,50].map(v=><option key={v}>{v}</option>)}</select><button className="page-btn" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={12}/> Prev</button><div className="page-numbers">{Array.from({length:Math.min(5,totalPages)},(_,i)=>Math.min(Math.max(1,currentPage-2),Math.max(1,totalPages-4))+i).map(v=><button key={v} className={"page-num "+(v===currentPage?"active":"")} onClick={()=>setPage(v)}>{v}</button>)}</div><button className="page-btn" disabled={currentPage===totalPages} onClick={()=>setPage(currentPage+1)}>Next <ChevronRight size={12}/></button></div>
 <div className="logs-footer">SIEM Integration | Windows & Linux Telemetry | Security Event Investigation</div>
 </div>
 {detail&&<div className="event-overlay" onClick={close}><aside className="event-drawer" role="dialog" aria-modal="true" aria-label="Event investigation" onClick={e=>e.stopPropagation()}><header className="event-drawer-head"><div><h2>{detail.title}</h2><p className="logs-subtitle">{detail.id} · {detail.device}</p></div><button ref={closeRef} className="event-view" aria-label="Close event details" onClick={close}><X size={20}/></button></header><div className="event-tabs" role="tablist">{["Overview","Normalized fields","Raw log","Related activity","AI analysis"].map(t=><button role="tab" aria-selected={tab===t} key={t} className={tab===t?"active":""} onClick={()=>{setTab(t);setNotice("")}}>{t}</button>)}</div><div className="event-drawer-body" role="tabpanel">
 {tab==="Overview"&&details([["Record ID",detail.id],["Event ID",detail.eventId],["Endpoint",detail.device],["OS",detail.platform],["Source",detail.source],["User",detail.user],["Source IP",detail.ip],["Message",detail.message||detail.title],["Timestamp",date(detail.time)],["Severity",detail.severity],["Analysis status",detail.analysis]])}
 {tab==="Normalized fields"&&<><pre>{JSON.stringify(detail.normalized,null,2)}</pre><button className="export-btn" onClick={()=>copy(detail.normalized)}><Copy size={12}/> Copy JSON</button></>}
 {tab==="Raw log"&&(detail.raw!=null?<><pre>{JSON.stringify(detail.raw,null,2)}</pre><button className="export-btn" onClick={()=>copy(detail.raw)}><Copy size={12}/> Copy raw log</button></>:<p className="event-empty">Original raw log is not available for this record.</p>)}
 {tab==="Related activity"&&<>{details([["Linked alert",detail.alertRecord?.id||detail.alertRecord?.alert_id],["Related incident",relatedIncident?.id||relatedIncident?.incident_id],["Endpoint",detail.device],["Source IP",detail.ip]])}<div className="event-related">{detail.alertRecord&&<button className="export-btn" onClick={()=>go("/alerts",detail.alertRecord.id||detail.alertRecord.alert_id,detail.alertRecord.title)}>Open alert</button>}{relatedIncident&&<button className="export-btn" onClick={()=>go("/incidents",relatedIncident.id||relatedIncident.incident_id)}>Open incident</button>}{detail.deviceId&&<button className="export-btn" onClick={()=>go("/endpoints",detail.deviceId)}>Endpoint profile</button>}{detail.ip&&detail.ip!=="—"&&<button className="export-btn" onClick={()=>go("/threat-intel",null,detail.ip)}>Threat intelligence</button>}</div></>}
 {tab==="AI analysis"&&<><h3>LAnoBERT</h3>{detail.anomaly?<>{details([["Finding",detail.anomaly.id],["Anomaly score",detail.anomaly.score],["Score reference",0.8],["Classification",Number(detail.anomaly.score)>=.8?"High score":"Below reference"],["Recorded status",detail.anomaly.status]])}{data.preview&&<p className="logs-subtitle">Local illustrative model finding.</p>}<button className="export-btn" onClick={()=>go("/anomalies",detail.anomaly.id)}>View AI finding</button></>:<p className="event-empty">No AI analysis result available for this event.</p>}</>}
 {notice&&<p role="status" className="event-notice">{notice}</p>}</div></aside></div>}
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

  .logs-container {
    display: flex;
    min-height: 100vh;
    background: hsl(220 20% 4%);
    font-family: 'Inter', 'SF Mono', monospace, system-ui;
  }

  .logs-main {
    flex: 1;
    padding: 20px 24px;
    background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
  }

  /* Header */
  .logs-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 24px;
  }

  .logs-title {
    font-size: 22px;
    font-weight: 700;
    background: white;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    letter-spacing: -0.3px;
  }

  .logs-subtitle {
    color: hsl(220 9% 60%);
    font-size: 12px;
    font-family: 'SF Mono', monospace;
    margin-top: 4px;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .export-btn, .refresh-btn {
    background: hsla(0, 0%, 100%, 0.03);
    border: 1px solid hsla(187, 94%, 43%, 0.15);
    padding: 6px 14px;
    border-radius: 40px;
    color: hsl(187 94% 43%);
    cursor: pointer;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: all 0.2s;
  }

  .export-btn:hover, .refresh-btn:hover {
    background: hsla(187, 94%, 43%, 0.08);
    border-color: hsla(187, 94%, 43%, 0.3);
  }

  /* Stats Row */
  .stats-row {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
  }

  .stat-mini {
    background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
    border: 1px solid hsl(220 14% 18%);
    border-radius: 12px;
    padding: 10px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    min-width: 100px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .stat-mini:hover {
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
    border-color: hsla(187, 94%, 43%, 0.3);
    transform: translateY(-2px);
  }

  .stat-mini-icon {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: hsla(187, 94%, 43%, 0.1);
    border-radius: 10px;
    color: hsl(187 94% 43%);
  }

  .stat-mini-value {
    font-size: 20px;
    font-weight: 700;
    color: hsl(0 0% 98%);
    letter-spacing: -0.3px;
  }

  .stat-mini-label {
    font-size: 9px;
    font-family: 'SF Mono', monospace;
    color: hsl(220 9% 60%);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .stat-mini.critical .stat-mini-icon { color: #ff6666; background: rgba(255,68,68,0.1); }
  .stat-mini.warning .stat-mini-icon { color: #ffaa44; background: rgba(255,136,0,0.1); }
  .stat-mini.info .stat-mini-icon { color: #66ff66; background: rgba(68,170,68,0.1); }

  /* Filters */
  .filters-bar {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    align-items: center;
  }

        .search-box {
          flex: 1;
          min-width: 240px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 8px 16px;
          gap: 8px;
          transition: all 0.2s;
        }

  .search-icon {
    opacity: 0.5;
    color: #8b8b9b;
    display: flex;
    align-items: center;
  }

  .search-box input {
    background: transparent;
    border: none;
    color: #e0e0e0;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    width: 100%;
    outline: none;
  }

  .search-box input::placeholder {
    color: #5a5a6a;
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
  }

  .filter-select option {
    background: #0d1117;
    color: #e0e0e0;
  }

  .filter-results {
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    color: #5a5a6a;
    margin-left: auto;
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

  /* Table */
        /* Table */
        .table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
        }

  .logs-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px;
    min-width: 1100px;
  }

  .logs-table th {
    text-align: left;
    padding: 12px 10px;
    color: #6a6a7a;
    font-weight: 500;
    font-family: 'SF Mono', monospace;
    border-bottom: 1px solid rgba(0,212,255,0.08);
    background: rgba(0,0,0,0.2);
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .logs-table td {
    padding: 10px 10px;
    border-bottom: 1px solid rgba(0,212,255,0.05);
    vertical-align: middle;
  }

  .log-row:hover {
    background: rgba(0,212,255,0.02);
  }

  .log-row.critical td {
    background: rgba(255,68,68,0.02);
  }

  .severity-cell {
    width: 85px;
  }

  .severity-badge {
    padding: 3px 8px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .timestamp-cell {
    font-family: 'SF Mono', monospace;
    font-size: 10px;
    white-space: nowrap;
  }

  .timestamp-date {
    font-size: 8px;
    color: #5a5a6a;
  }

  .ip-cell {
    white-space: nowrap;
  }

  .ip-code {
    background: rgba(0,212,255,0.06);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'SF Mono', monospace;
    font-size: 10px;
    color: #00d4ff;
    display: inline-block;
  }

  .ip-location-wrapper {
    display: flex;
    align-items: center;
    gap: 3px;
    margin-top: 4px;
    font-size: 8px;
    color: #5a5a6a;
  }

  .uptime-cell {
    min-width: 100px;
  }

  .uptime-bar-container {
    background: rgba(255,255,255,0.05);
    border-radius: 10px;
    height: 4px;
    width: 80px;
    overflow: hidden;
    margin-bottom: 4px;
  }

  .uptime-bar {
    height: 100%;
    border-radius: 10px;
    transition: width 0.3s ease;
  }

  .uptime-value {
    font-size: 10px;
    font-weight: 600;
    font-family: 'SF Mono', monospace;
  }

  .uptime-label {
    font-size: 8px;
    font-weight: normal;
    color: #5a5a6a;
  }

  .downtime-cell {
    white-space: nowrap;
  }

  .downtime-count {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    color: #ffaa44;
  }

  .last-downtime-cell {
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    white-space: nowrap;
  }

  .last-downtime {
    color: #8b8b9b;
  }

  .downtime-badge {
    background: rgba(255,68,68,0.15);
    color: #ff6666;
    padding: 1px 4px;
    border-radius: 4px;
    font-size: 7px;
    margin-left: 6px;
    white-space: nowrap;
  }

  .action-cell {
    font-weight: 500;
    max-width: 160px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .category-tag {
    background: rgba(0,212,255,0.08);
    padding: 2px 6px;
    border-radius: 20px;
    font-size: 8px;
    font-family: 'SF Mono', monospace;
    color: #00d4ff;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .status-code {
    padding: 2px 6px;
    border-radius: 20px;
    font-size: 9px;
    font-weight: 500;
    display: inline-block;
  }

  .status-code.success {
    background: rgba(68,170,68,0.12);
    color: #66ff66;
  }

  .status-code.warning {
    background: rgba(255,136,0,0.12);
    color: #ffaa44;
  }

  .status-code.error {
    background: rgba(255,68,68,0.12);
    color: #ff6666;
  }

  /* Pagination */
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
  }

  .page-btn {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(0,212,255,0.15);
    padding: 6px 14px;
    border-radius: 40px;
    color: #e0e0e0;
    cursor: pointer;
    font-size: 10px;
    font-family: 'SF Mono', monospace;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s;
  }

  .page-btn:hover:not(:disabled) {
    background: rgba(0,212,255,0.08);
    border-color: rgba(0,212,255,0.3);
  }

  .page-btn:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .page-numbers {
    display: flex;
    gap: 5px;
  }

  .page-num {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(0,212,255,0.15);
    width: 30px;
    height: 30px;
    border-radius: 50%;
    color: #e0e0e0;
    cursor: pointer;
    font-size: 11px;
    font-family: 'SF Mono', monospace;
    transition: all 0.2s;
  }

  .page-num:hover {
    background: rgba(0,212,255,0.08);
    border-color: rgba(0,212,255,0.3);
  }

  .page-num.active {
    background: #00d4ff;
    border-color: #00d4ff;
    color: #050508;
  }

  /* Footer */
  .logs-footer {
    text-align: center;
    padding: 16px 0;
    font-size: 9px;
    font-family: 'SF Mono', monospace;
    color: #4a4a5a;
    border-top: 1px solid rgba(0,212,255,0.08);
  }

  code {
    font-family: 'SF Mono', monospace;
  }

  /* Animations */
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Responsive */
  @media (max-width: 1200px) {
    .logs-main {
      padding: 16px;
    }
    
    .filters-bar {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-results {
      margin-left: 0;
      text-align: center;
    }
    
    .stats-row {
      flex-direction: column;
    }
  }

  .logs-main {min-width:0;}
  .logs-main .stats-row {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
  .logs-main .stat-mini {text-align:left;cursor:pointer;min-width:0;}
  .logs-main .stat-mini-icon {flex-shrink:0;}
  .logs-main .filters-bar {flex-direction:row;align-items:center;gap:10px;margin-top:18px;margin-bottom:12px;}
  .logs-main .search-box {min-width:200px;}
  .logs-main .filter-select {max-width:190px;}
  .logs-main .event-volume-card {background:linear-gradient(145deg,rgba(18,24,31,.48),rgba(12,18,24,.45));border:1px solid hsl(220 14% 18%);border-radius:12px;padding:18px;transition:all .3s;}
  .logs-main .event-volume-card:hover {border-color:hsla(187,94%,43%,.3);box-shadow:0 8px 32px rgba(0,0,0,.3);}
  .event-chart-head,.event-chart-foot {display:flex;align-items:center;justify-content:space-between;gap:12px;font:11px 'SF Mono',monospace;color:var(--soc-muted,#8998a8);}
  .event-chart-head h3 {font-size:12px;letter-spacing:.7px;}
  .event-chart-foot {margin-top:8px;}
  .event-tooltip {background:var(--soc-input,#111827);border:1px solid #00d1ff;color:var(--soc-text,#fff);border-radius:8px;padding:10px;font-size:11px;}
  .event-tooltip strong {color:var(--soc-accent,#00d1ff);}
  .event-table-tools,.event-column-picker,.event-related {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;}
  .event-column-picker {padding:12px;border:1px solid var(--soc-border,#29343e);border-radius:10px;}
  .event-column-picker label {display:flex;align-items:center;gap:5px;font-size:11px;}
  .event-sort {border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-transform:inherit;text-align:left;}
  .logs-main .logs-table {min-width:940px;}
  .logs-main .log-row {cursor:pointer;}
  .logs-main .logs-table td {overflow-wrap:anywhere;}
  .logs-main .category-tag.linux-tag {color:#a78bfa;background:#a78bfa15;}
  .event-view {display:inline-flex;align-items:center;justify-content:center;background:transparent;color:var(--soc-accent,#00d4ff);border:1px solid #00d4ff25;border-radius:7px;padding:6px;cursor:pointer;}
  .event-view:hover {background:#00d4ff15;}
  .event-empty {text-align:center;padding:28px!important;color:var(--soc-muted,#8998a8);font-size:12px;}
  .event-notice {margin:8px 0 14px;color:var(--soc-muted,#8998a8);font-size:11px;}
  .logs-main .event-pagination {justify-content:flex-end;margin-top:16px;flex-wrap:wrap;}
  .logs-main .event-pagination .filter-results {margin:0 auto 0 0;}
  .event-overlay {position:fixed;inset:0;background:#0008;z-index:10000;display:flex;justify-content:flex-end;}
  .event-drawer {width:min(620px,100vw);height:100%;background:#0d151e;color:var(--soc-text,#dbe7ff);border-left:1px solid var(--soc-border,#29343e);box-shadow:-12px 0 40px #0005;display:flex;flex-direction:column;animation:events-slide .24s ease-out;}
  @keyframes events-slide {from{transform:translateX(100%)}to{transform:translateX(0)}}
  .event-drawer-head {display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:24px;}
  .event-drawer-head h2 {font-size:20px;font-weight:650;}
  .event-tabs {display:flex;gap:10px;overflow-x:auto;padding:0 20px;border-bottom:1px solid var(--soc-border,#29343e);}
  .event-tabs button {background:none;border:0;border-bottom:2px solid transparent;color:var(--soc-muted,#8998a8);white-space:nowrap;font-size:11px;padding:12px 4px;cursor:pointer;}
  .event-tabs button.active {color:var(--soc-accent,#00d4ff);border-bottom-color:var(--soc-accent,#00d4ff);}
  .event-drawer-body {flex:1;overflow:auto;padding:20px 24px;}
  .event-fields > div {display:grid;grid-template-columns:minmax(100px,1fr) minmax(0,1.7fr);gap:14px;padding:12px 0;border-bottom:1px solid var(--soc-border,#29343e);font-size:12px;}
  .event-fields dt {color:var(--soc-muted,#8998a8);}
  .event-fields dd {margin:0;text-align:right;overflow-wrap:anywhere;}
  .event-drawer-body pre {background:var(--soc-input,#080e15);border:1px solid var(--soc-border,#29343e);border-radius:8px;padding:16px;margin-bottom:12px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;}
  .event-related {margin-top:18px;}
  .app-layout[data-soc-theme="light"] .event-drawer {background:#f4f8fa;}
  .app-layout[data-soc-theme="light"] .logs-main .stat-mini-value {color:var(--soc-text);}
  .app-layout[data-soc-theme="light"] .logs-main .event-volume-card {background:var(--soc-surface);}
  @media(max-width:750px){.logs-main .stats-row {grid-template-columns:repeat(2,minmax(0,1fr));}.logs-main .filters-bar {align-items:stretch;}.event-drawer-head,.event-drawer-body {padding:16px;}}
  @media(prefers-reduced-motion:reduce){.event-drawer{animation:none;}}
`}</style>
    </div>
  );
}
