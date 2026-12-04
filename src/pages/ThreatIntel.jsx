import {useEffect,useState,useMemo,useRef} from "react";
import {useNavigate,useLocation} from "react-router-dom";
import {Globe,AlertTriangle,AlertCircle,Database,RefreshCw,Search,Shield,ShieldAlert,ShieldCheck,Clock,Tag,Eye,X,ChevronRight,ChevronDown,Copy,Bookmark} from "lucide-react";
import {loadDashboard} from "../services/dashboardService";
import {api} from "../services/api";
import {DEMO_MODE} from "../auth";
import useAuth from "../useAuth";
const prefix="intelsoc-unified-workspaces-v2-";
const blank={indicators:[],alerts:[],events:[],incidents:[],devices:[],responses:[]};
const initial={q:"",type:"all",verdict:"all",provider:"all",cache:"all",watch:"all"};
const columns=[["type","Type"],["value","Indicator"],["verdict","Verdict"],["abuse","Abuse Score"],["vt","VT Detections"],["provider","Providers"],["first","First Seen"],["last","Last Checked"],["cache","Cache"],["tags","Tags"],["watch","Watchlist"]];
const defaults=columns.slice(0,9).map(x=>x[0]);
const colors={Malicious:"#ff6666",Suspicious:"#ffaa44",Clean:"#34d399",Unknown:"#94a3b8"};
const fmt=v=>v==null||v===""?"—":String(v);
const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString():"—";
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(prefix+k))??f}catch{return f}};
const write=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
const norm=x=>({...x,id:x.id||x.intel_id,value:x.value||x.indicator_value,type:x.type||x.indicator_type||"Unknown",verdict:colors[x.verdict]?x.verdict:({malicious:"Malicious",suspicious:"Suspicious",clean:"Clean",benign:"Clean"})[String(x.verdict||"").toLowerCase()]||"Unknown",provider:x.provider||x.source||"Unknown",abuse:x.abuse??x.abuse_confidence_score??null,vt:x.vt??x.vt_detections??null,first:x.first||x.first_seen,last:x.last||x.last_checked,cache:x.cached===true?"Cached":x.cached===false?"Fresh":"Unknown",watch:!!x.watch,tags:Array.isArray(x.tags)?x.tags:typeof x.tags==="string"?x.tags.split(",").map(s=>s.trim()).filter(Boolean):[]});
const same=(a,b)=>String(a||"").toLowerCase()===String(b||"").toLowerCase();
function valid(value,type){if(type==="IP"){if(value.includes(":")){try{return new URL("http://["+value+"]/").hostname.length>2}catch{return false}}return /^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(value)&&value.split(".").every(n=>Number(n)<=255)}return value.length<=253&&value.includes(".")&&value.split(".").every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(s))}
export default function ThreatIntel(){
 const navigate=useNavigate(),location=useLocation(),{currentUser}=useAuth();
 const [data,setData]=useState(blank),[loading,setLoading]=useState(true),[error,setError]=useState(""),[revision,setRevision]=useState(0);
 const [filter,setFilter]=useState(()=>({...initial,q:new URLSearchParams(location.search).get("q")||""})),[visible,setVisible]=useState(defaults),[sort,setSort]=useState({key:"last",dir:-1}),[size,setSize]=useState(10),[page,setPage]=useState(1),[advanced,setAdvanced]=useState(false),[tools,setTools]=useState(false),[showCols,setShowCols]=useState(false);
 const [lookup,setLookup]=useState(""),[kind,setKind]=useState("IP"),[lookupMessage,setLookupMessage]=useState(""),[selected,setSelected]=useState(null),[tab,setTab]=useState("Overview"),[notice,setNotice]=useState(""),[request,setRequest]=useState(null);
 const trigger=useRef(null),closeRef=useRef(null);
 const canEdit=DEMO_MODE&&["admin","analyst"].includes(currentUser?.role);
 const refresh=()=>setRevision(v=>v+1);
 useEffect(()=>{let live=true;setLoading(true);setError("");const run=async()=>{if(DEMO_MODE)return loadDashboard();const res=await api.readTable("threat_intel",300);if(!Array.isArray(res?.rows))throw Error("Threat intelligence records unavailable.");return {...blank,indicators:res.rows}};run().then(v=>{if(live)setData(v)}).catch(e=>{if(live){setError(e.message);setData(blank)}}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[revision]);
 useEffect(()=>{const q=new URLSearchParams(location.search);setFilter(f=>({...f,q:q.get("q")||""}));setPage(1)},[location.search]);
 const rows=useMemo(()=>data.indicators.map(norm),[data]);
 const detail=rows.find(x=>x.id===selected)||null;
 const providers=[["VirusTotal","#22d3ee","IP / Domain"],["AbuseIPDB","#ffaa44","IP Address"]];
 const providerMatches=(x,p)=>p==="VirusTotal"?/virustotal/i.test(x.provider):/abuseipdb/i.test(x.provider);
 const filtered=rows.filter(x=>(filter.type==="all"||x.type===filter.type)&&(filter.verdict==="all"||x.verdict===filter.verdict)&&(filter.provider==="all"||providerMatches(x,filter.provider))&&(filter.cache==="all"||x.cache===filter.cache)&&(filter.watch==="all"||x.watch===true)&&[x.value,x.type,x.provider,x.verdict,...x.tags].some(v=>fmt(v).toLowerCase().includes(filter.q.trim().toLowerCase())));
 const ordered=[...filtered].sort((a,b)=>(["first","last"].includes(sort.key)?(Date.parse(a[sort.key])||0)-(Date.parse(b[sort.key])||0):["abuse","vt"].includes(sort.key)?(a[sort.key]??-1)-(b[sort.key]??-1):fmt(a[sort.key]).localeCompare(fmt(b[sort.key]),undefined,{numeric:true}))*sort.dir);
 const pages=Math.max(1,Math.ceil(ordered.length/size)),p=Math.min(page,pages),shown=ordered.slice((p-1)*size,p*size),cols=columns.filter(([k])=>visible.includes(k));
 const change=(k,v)=>{setFilter(f=>({...f,[k]:v}));setPage(1)};
 const reset=()=>{setFilter(initial);setVisible(defaults);setSort({key:"last",dir:-1});setPage(1);setSize(10)};
 const open=(x,el)=>{trigger.current=el;setSelected(x.id);setTab("Overview");setNotice("");setRequest(null)};
 const close=()=>{setSelected(null);setRequest(null);trigger.current?.focus()};
 useEffect(()=>{if(!selected)return;closeRef.current?.focus();const handler=e=>{if(e.key==="Escape"){setSelected(null);setRequest(null);trigger.current?.focus()}};document.addEventListener("keydown",handler);return()=>document.removeEventListener("keydown",handler)},[selected]);
 const go=(path,q)=>navigate(path+"?"+new URLSearchParams(q).toString());
 const audit=(action,resource)=>write("audits",[{id:"AUD-"+crypto.randomUUID(),time:new Date().toISOString(),actor:currentUser?.name||"Analyst",role:currentUser?.role,action,resource,result:"Recorded",detail:"Local workspace operation"},...read("audits",[])]);
 const toggleWatch=x=>{if(!canEdit)return;try{const updated=data.indicators.map(y=>(y.id||y.intel_id)===x.id?{...y,watch:!x.watch}:y);write("indicators",updated);setData(d=>({...d,indicators:updated}));audit(x.watch?"Remove from watchlist":"Add to watchlist",x.id);setNotice(x.watch?"Removed from watchlist.":"Added to watchlist.")}catch(e){setNotice(e.message)}};
 const doLookup=e=>{e.preventDefault();const value=lookup.trim().toLowerCase();if(!valid(value,kind)){setLookupMessage("Enter a valid "+(kind==="IP"?"IP address":"domain")+".");return}const x=rows.find(x=>same(x.value,value)&&same(x.type,kind));if(x){open(x);setLookupMessage("Stored indicator result found.")}else setLookupMessage("No stored result. External provider lookup requires a connected backend service.");};
 const save=()=>{try{localStorage.setItem("intelsoc-ti-view",JSON.stringify({filter,visible,sort,size}));setNotice("View saved.")}catch{setNotice("Unable to save view.")}};
 const restore=()=>{try{const v=JSON.parse(localStorage.getItem("intelsoc-ti-view"));if(!v){setNotice("No saved view.");return}setFilter({...initial,...v.filter});setVisible(columns.map(x=>x[0]).filter(k=>v.visible?.includes(k)).length?v.visible:defaults);setSort(columns.some(x=>x[0]===v.sort?.key)?v.sort:{key:"last",dir:-1});setSize([10,25,50].includes(v.size)?v.size:10);setPage(1);setNotice("View restored.")}catch{setNotice("Unable to restore view.")}};
 const exportRows=format=>{const esc=v=>'"'+fmt(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const records=ordered.map(x=>Object.fromEntries(cols.map(([k])=>[k,x[k]??null])));const content=format==="json"?JSON.stringify(records,null,2):[cols.map(x=>esc(x[1])).join(","),...records.map(x=>cols.map(([k])=>esc(x[k])).join(","))].join("\n");const url=URL.createObjectURL(new Blob([content],{type:format==="json"?"application/json":"text/csv"}));const a=document.createElement("a");a.href=url;a.download="intelsoc-indicators."+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const related=x=>data.alerts.filter(a=>same(a.ip||a.source_ip,x.value)||same(a.domain,x.value));
 const events=x=>data.events.filter(e=>same(e.ip||e.src_ip||e.source_ip,x.value)||same(e.domain,x.value));
 const linked=x=>data.responses.filter(a=>same(a.target,x.value));
 const eligible=x=>["IP","Domain"].includes(x.type);
 const available=data.devices.filter(d=>String(d.status).toLowerCase()==="online"&&!d.protected);
 const startRequest=(x,parent)=>{if(!canEdit||!eligible(x))return;setRequest({device:parent?.device||"",reason:"",confirmed:false,parent,action:parent?(parent.action==="block_ip"?"unblock_ip":"unsinkhole_domain"):x.type==="IP"?"block_ip":"sinkhole_domain"});setNotice("")};
 const submit=e=>{e.preventDefault();if(!canEdit||!detail||!request?.confirmed||!request.reason.trim())return;const dev=available.find(d=>d.name===request.device);if(!dev||!valid(detail.value,detail.type)){setNotice("A valid indicator and eligible endpoint are required.");return}try{const all=read("responses",data.responses);if(request.parent&&!all.some(x=>x.id===request.parent.id&&x.status==="Succeeded"&&x.device===dev.name&&same(x.target,detail.value))){setNotice("Original successful response unavailable.");return}const item={id:"RSP-"+crypto.randomUUID(),action:request.action,device:dev.name,deviceId:dev.id,target:detail.value,indicator:detail.id,incident:"—",mode:"Manual",status:"Pending",time:new Date().toISOString(),actor:currentUser?.name||"Analyst",reason:request.reason.trim(),reversalOf:request.parent?.id,notes:[],result:"Awaiting authorization; no endpoint contacted"};const updated=[item,...all];write("responses",updated);setData(d=>({...d,responses:updated}));audit("Request response",item.id);setRequest(null);setNotice("Pending request recorded locally. No endpoint contacted.")}catch(e){setNotice(e.message)}};
 const btn=(label,fn,disabled=false)=><button type="button" className="sync-btn" onClick={fn} disabled={disabled}>{label}</button>;
 const options=(k,label,values)=><select className="filter-select" aria-label={label} value={filter[k]} onChange={e=>change(k,e.target.value)}><option value="all">All {label}</option>{values.map(v=><option key={v}>{v}</option>)}</select>;
 const verdict=x=><span className="category-badge" style={{color:colors[x.verdict],background:colors[x.verdict]+"15"}}>{x.verdict}</span>;
 const fields=items=><dl className="ti-fields">{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{fmt(v)}</dd></div>)}</dl>;
 const copy=async x=>{try{await navigator.clipboard.writeText(x.value);setNotice("Indicator copied.")}catch{setNotice("Clipboard unavailable.")}};
 const cell=(x,k)=>k==="verdict"?verdict(x):k==="value"?<code className="indicator-value">{x.value}</code>:k==="type"?<span className="indicator-type">{x.type}</span>:k==="abuse"&&x.abuse!=null?<div className="confidence-bar"><span className="ti-progress"><i style={{width:Math.max(0,Math.min(100,Number(x.abuse)))+"%",background:colors[x.verdict]}}/></span><span className="confidence-text">{x.abuse}%</span></div>:["first","last"].includes(k)?date(x[k]):k==="tags"?<div className="tags">{x.tags.map(t=><span className="tag" key={t}><Tag size={8}/>{t}</span>)}</div>:k==="watch"?x.watch?"Watched":"—":fmt(x[k]);
 return (
 <div className="threat-container"><div className="threat-main">
 <div className="threat-header"><div><h1 className="threat-title">THREAT INTELLIGENCE</h1><p className="threat-subtitle">Indicator Reputation & Multi-Source Enrichment</p></div><button className="sync-btn" onClick={refresh} disabled={loading}><RefreshCw size={12}/> Refresh records</button></div>
 {DEMO_MODE&&<p className="ti-notice">Local workspace · backend not connected</p>}{error&&<p role="alert" className="ti-notice">{error} {btn("Retry",refresh)}</p>}
 <div className="threat-stats">{[["Total Indicators",Database,"#22d3ee","all"],["Malicious",ShieldAlert,"#ff6666","Malicious"],["Suspicious",AlertTriangle,"#ffaa44","Suspicious"],["Clean",ShieldCheck,"#34d399","Clean"]].map(([label,Icon,color,v])=><button key={label} className="stat-card-mini" onClick={()=>change("verdict",v)}><span className="stat-icon" style={{color,background:color+"15"}}><Icon size={18} strokeWidth={1.5}/></span><div><div className="stat-value">{loading&&!rows.length||error?"—":(v==="all"?rows.length:rows.filter(x=>x.verdict===v).length).toLocaleString()}</div><div className="stat-label">{label}</div></div></button>)}</div>
 <div className="section"><div className="section-header"><h2>THREAT INTELLIGENCE PROVIDERS</h2><p>Stored enrichment results and provider availability</p></div><div className="feeds-grid ti-providers">{providers.map(([name,color,types])=>{const records=rows.filter(x=>providerMatches(x,name));return <div key={name} className="feed-card"><div className="feed-header"><div className="feed-icon" style={{color,background:color+"15"}}><Shield size={18}/></div><div className="feed-info"><h4>{name}</h4><span className="feed-type">{types}</span></div><span className="feed-status" style={{color:"#94a3b8"}}>Not checked</span></div><div className="feed-stats"><div className="feed-stat"><span className="stat-num">{records.length}</span><span className="stat-name">Stored indicators</span></div><div className="feed-stat"><span className="stat-num">—</span><span className="stat-name">Last successful lookup</span></div><div className="feed-stat"><span className="stat-num">—</span><span className="stat-name">Provider errors</span></div></div></div>})}</div></div>
 <section className="feed-card ti-lookup"><div className="section-header"><h2>INDICATOR LOOKUP</h2><p>Find an existing enrichment result by IP or domain.</p></div><form className="indicator-filters" onSubmit={doLookup}><select className="filter-select" aria-label="Indicator type" value={kind} onChange={e=>{setKind(e.target.value);setLookupMessage("")}}><option value="IP">IP Address</option><option>Domain</option></select><div className="search-box"><Search size={14}/><input aria-label="Indicator to look up" value={lookup} placeholder={kind==="IP"?"Enter IP address":"Enter domain"} onChange={e=>setLookup(e.target.value)}/></div><button className="sync-btn" type="submit"><Search size={12}/> Lookup</button></form><p className="ti-notice">{lookupMessage||("Applicable providers: "+(kind==="IP"?"VirusTotal, AbuseIPDB":"VirusTotal"))}</p></section>
 <div className="section"><div className="section-header"><h2>THREAT INDICATORS</h2><p>Investigate stored indicator records</p></div><div className="indicator-filters"><div className="search-box"><Search size={14}/><input aria-label="Search indicators" value={filter.q} placeholder="Search indicators, providers or tags..." onChange={e=>change("q",e.target.value)}/></div>{options("type","Types",[...new Set(rows.map(x=>x.type))])}{options("verdict","Verdicts",Object.keys(colors))}{btn("Filters",()=>setAdvanced(v=>!v))}<select className="filter-select" aria-label="Export" value="" onChange={e=>{if(e.target.value)exportRows(e.target.value)}}><option value="">Export</option><option value="csv">CSV</option><option value="json">JSON</option></select>{btn("View options",()=>setTools(v=>!v))}</div>
 {advanced&&<div className="ti-controls">{options("provider","Providers",providers.map(x=>x[0]))}{options("cache","Cache states",["Cached","Fresh","Unknown"])}{options("watch","Indicators",["Watched"])}{btn("Done",()=>setAdvanced(false))}{btn("Clear",()=>{setFilter(f=>({...f,provider:"all",cache:"all",watch:"all"}));setPage(1)})}</div>}
 {tools&&<div className="ti-controls">{btn("Columns",()=>setShowCols(v=>!v))}{btn("Save view",save)}{btn("Restore",restore)}{btn("Reset",reset)}</div>}{tools&&showCols&&<div className="ti-controls">{columns.map(([k,l])=><label key={k}><input type="checkbox" checked={visible.includes(k)} disabled={visible.length===1&&visible.includes(k)} onChange={()=>setVisible(v=>v.includes(k)?v.filter(x=>x!==k):[...v,k])}/> {l}</label>)}</div>}
 <div className="indicators-table-wrapper">{loading&&!rows.length?<div className="loading-state"><RefreshCw className="loading-spinner"/>Loading indicators...</div>:<table className="indicators-table"><thead><tr>{cols.map(([k,l])=><th key={k}><button className="ti-sort" onClick={()=>{setSort(s=>({key:k,dir:s.key===k?-s.dir:1}));setPage(1)}}>{l}{sort.key===k?(sort.dir===1?" ↑":" ↓"):""}</button></th>)}<th>View</th></tr></thead><tbody>{shown.length?shown.map(x=><tr key={x.id} onClick={e=>open(x,e.currentTarget.querySelector("button"))}>{cols.map(([k])=><td key={k}>{cell(x,k)}</td>)}<td><button className="sync-btn" aria-label={"View "+x.value} onClick={e=>{e.stopPropagation();open(x,e.currentTarget)}}><ChevronRight size={14}/></button></td></tr>):<tr><td colSpan={cols.length+1} className="no-results">{error?"Indicator data unavailable":"No indicators match your filters."}</td></tr>}</tbody></table>}</div>
 <div className="ti-controls ti-pagination"><span>Showing {ordered.length?(p-1)*size+1:0}–{Math.min(p*size,ordered.length)} of {ordered.length}</span><select className="filter-select" aria-label="Page size" value={size} onChange={e=>{setSize(Number(e.target.value));setPage(1)}}>{[10,25,50].map(v=><option key={v}>{v}</option>)}</select>{btn("Previous",()=>setPage(p-1),p===1)}<span>{p} / {pages}</span>{btn("Next",()=>setPage(p+1),p===pages)}</div></div>
 {!detail&&notice&&<p role="status" className="ti-notice">{notice}</p>}<div className="threat-footer">Indicator reputation | Enrichment evidence | Manual response authorization</div></div>
 {detail&&<div className="ti-overlay" onClick={close}><aside className="ti-drawer" role="dialog" aria-modal="true" aria-label="Indicator investigation" onClick={e=>e.stopPropagation()}><header className="ti-head"><div><h2>{detail.value}</h2><p className="ti-notice">{detail.id} · {detail.type} {verdict(detail)}</p></div><button ref={closeRef} className="sync-btn" onClick={close} aria-label="Close"><X size={18}/></button></header><div className="ti-tabs" role="tablist">{["Overview","Provider Results","Related Activity","History","Response"].map(t=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?"active":""} onClick={()=>{setTab(t);setRequest(null);setNotice("")}}>{t}</button>)}</div><div className="ti-body" role="tabpanel">
 {tab==="Overview"&&fields([["Indicator",detail.value],["Type",detail.type],["Verdict",detail.verdict],["Providers",detail.provider],["Cache",detail.cache],["Watchlist",detail.watch?"Watched":"Not watched"],["First seen",date(detail.first)],["Last checked",date(detail.last)],["Tags",detail.tags.join(", ")]])}
 {tab==="Provider Results"&&<div className="ti-providers">{providers.map(([name,color])=><section className="feed-card" key={name}><h3>{name}</h3><div className="ti-score" style={{color}}>{name==="VirusTotal"?fmt(detail.vt):detail.abuse==null?"—":detail.abuse+"%"}</div><p>{name==="VirusTotal"?"Recorded detection count":detail.type==="IP"?"Recorded abuse confidence":"Not applicable to domains"}</p>{fields([["Cache",detail.cache],["Last checked",date(detail.last)]])}</section>)}</div>}
 {tab==="Related Activity"&&<>{fields([["Related events",events(detail).length],["Related alerts",related(detail).length],["Linked incidents",new Set(related(detail).map(a=>a.incident||a.incident_id).filter(x=>x&&x!=="—")).size],["Affected endpoints",new Set(related(detail).map(a=>a.device||a.hostname).filter(Boolean)).size]])}{related(detail).map(a=><div className="ti-related" key={a.id||a.alert_id}><span>{a.title} · {a.device}</span>{btn("Open alert",()=>go("/alerts",{id:a.id||a.alert_id}))}</div>)}{btn("Search events",()=>go("/logs",{q:detail.value}))}{btn("Search alerts",()=>go("/alerts",{q:detail.value}))}</>}
 {tab==="History"&&<>{fields([["First observed",date(detail.first)],["Last recorded check",date(detail.last)],["Current verdict",detail.verdict],["Cache state",detail.cache]])}{Array.isArray(detail.history)&&detail.history.length?detail.history.map((x,i)=><pre key={i}>{JSON.stringify(x,null,2)}</pre>):<p className="ti-notice">No separate historical lookup records available.</p>}</>}
 {tab==="Response"&&<><h3>Response requests</h3><p>{eligible(detail)?detail.type==="IP"?"Block IP":"Sinkhole Domain":"No applicable action"}</p>{btn("Request response",()=>startRequest(detail),!canEdit||!eligible(detail))}{linked(detail).map(x=><div className="ti-related" key={x.id}><span>{x.action} · {x.status} · {x.device}</span>{x.status==="Succeeded"&&["block_ip","sinkhole_domain"].includes(x.action)&&btn(x.action==="block_ip"?"Unblock IP":"Unsinkhole Domain",()=>startRequest(detail,x),!canEdit)}</div>)}{request&&<form className="ti-request" onSubmit={submit}><label>Endpoint<select required className="filter-select" value={request.device} disabled={!!request.parent} onChange={e=>setRequest(q=>({...q,device:e.target.value}))}><option value="">Select eligible endpoint</option>{available.map(d=><option key={d.id}>{d.name}</option>)}</select></label><label>Target<input readOnly value={detail.value}/></label><label>Justification<textarea required value={request.reason} onChange={e=>setRequest(q=>({...q,reason:e.target.value}))}/></label><label><input type="checkbox" checked={request.confirmed} onChange={e=>setRequest(q=>({...q,confirmed:e.target.checked}))}/> Record pending request only</label><button className="sync-btn" type="submit" disabled={!request.confirmed||!request.device||!request.reason.trim()}>Record request</button>{btn("Cancel",()=>setRequest(null))}</form>}</>}
 <div className="ti-controls ti-drawer-actions">{btn("Copy indicator",()=>copy(detail))}{btn(detail.watch?"Remove watchlist":"Add to watchlist",()=>toggleWatch(detail),!canEdit)}{btn("Refresh stored result",refresh,loading)}</div>{notice&&<p role="status" className="ti-notice">{notice}</p>}</div></aside></div>}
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
          --neon-cyan: 187 94% 43%;
        }

        .threat-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .threat-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
        }

        /* Header */
        .threat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .threat-title {
          font-size: 22px;
          font-weight: 700;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }

        .threat-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }

        .sync-btn {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 16px;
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

        .sync-btn:hover {
          background: hsla(187, 94%, 43%, 0.08);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        /* Stats */
        .threat-stats {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .stat-card-mini {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 10px 16px;
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;
          min-width: 110px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04);
        }

        .stat-card-mini:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .stat-card-mini .stat-icon {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 10px;
          color: hsl(187 94% 43%);
        }

        .stat-card-mini .stat-value {
          font-size: 20px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          letter-spacing: -0.3px;
        }

        .stat-card-mini .stat-label {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        /* Sections */
        .section {
          margin-bottom: 28px;
        }

        .section-header {
          margin-bottom: 14px;
        }

        .section-header h2 {
          font-size: 12px;
          font-weight: 600;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-bottom: 4px;
          letter-spacing: 0.8px;
        }

        .section-header p {
          font-size: 11px;
          color: hsl(220 9% 46%);
        }

        /* Feeds Grid - 3 cards that span full width */
        .feeds-grid.three-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .feed-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 14px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .feed-card:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
        }

        .feed-card.inactive {
          opacity: 0.5;
        }

        .feed-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .feed-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .feed-info {
          flex: 1;
        }

        .feed-info h4 {
          font-size: 14px;
          font-weight: 600;
          color: hsl(0 0% 98%);
        }

        .feed-type {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
        }

        .feed-status {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          flex-shrink: 0;
        }

        .feed-status.active {
          color: #66ff66;
        }

        .feed-status.inactive {
          color: hsl(220 9% 46%);
        }

        .feed-stats {
          display: flex;
          gap: 20px;
          padding-top: 12px;
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        .feed-stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .feed-stat .stat-num {
          font-size: 14px;
          font-weight: 600;
          color: hsl(0 0% 98%);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .feed-stat .stat-name {
          font-size: 8px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        /* Filters */
        .indicator-filters {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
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

        .search-box:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .search-icon {
          opacity: 0.5;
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

        .filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 8px 20px;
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

        /* Table */
        .indicators-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
        }

        .indicators-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 900px;
        }

        .indicators-table th {
          text-align: left;
          padding: 12px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          background: rgba(0, 0, 0, 0.2);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .indicators-table td {
          padding: 10px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .indicators-table tr:hover {
          background: hsla(187, 94%, 43%, 0.02);
        }

        .indicator-type-cell {
          width: 70px;
        }

        .indicator-type {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .indicator-value {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
          background: hsla(187, 94%, 43%, 0.04);
          padding: 2px 8px;
          border-radius: 4px;
          color: hsl(0 0% 98%);
        }

        .category-badge {
          padding: 3px 10px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .category-badge.malicious {
          background: rgba(255, 68, 68, 0.12);
          color: #ff6666;
        }

        .category-badge.suspicious {
          background: rgba(255, 136, 0, 0.12);
          color: #ffaa44;
        }

        .category-badge.info {
          background: rgba(68, 170, 68, 0.12);
          color: #66ff66;
        }

        .confidence-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 90px;
        }

        .confidence-fill {
          height: 4px;
          border-radius: 4px;
          flex: 1;
          transition: width 0.3s ease;
        }

        .confidence-text {
          font-size: 10px;
          min-width: 35px;
          color: hsl(220 9% 70%);
          font-family: 'SF Mono', monospace;
        }

        .date-cell {
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
        }

        .tags {
          display: flex;
          gap: 4px;
          flex-wrap: wrap;
        }

        .tag {
          background: hsla(0, 0%, 100%, 0.04);
          padding: 2px 7px;
          border-radius: 4px;
          font-size: 7px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          display: inline-flex;
          align-items: center;
          gap: 3px;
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

        /* No Results */
        .no-results {
          text-align: center;
          padding: 50px 20px;
          color: hsl(220 9% 60%);
        }

        .no-results svg {
          margin-bottom: 12px;
          opacity: 0.5;
        }

        .reset-btn {
          margin-top: 12px;
          background: hsla(187, 94%, 43%, 0.1);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 6px 16px;
          border-radius: 20px;
          color: hsl(187 94% 43%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .reset-btn:hover {
          background: hsla(187, 94%, 43%, 0.2);
          border-color: hsla(187, 94%, 43%, 0.4);
        }

        /* Footer */
        .threat-footer {
          text-align: center;
          padding: 20px 0 8px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
        }

        code {
          font-family: 'SF Mono', monospace;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .threat-main {
            padding: 16px;
          }
          
          .feeds-grid.three-cards {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }

        @media (max-width: 768px) {
          .threat-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .indicator-filters {
            flex-direction: column;
            align-items: stretch;
          }
          
          .search-box {
            min-width: 100%;
          }
        }
      
.app-layout .page-content .threat-container,.app-layout .page-content .threat-main{background:transparent!important;}
.threat-main{min-width:0;}
.app-layout .page-content .threat-container :is(.stat-card-mini,.feed-card,.indicators-table-wrapper,.ti-controls){background:var(--soc-glass)!important;backdrop-filter:none!important;box-shadow:none;}
.app-layout .page-content .threat-container :is(.stat-card-mini,.feed-card):hover{background:var(--soc-glass-hover)!important;border-color:#00bcd459;}
.app-layout .page-content .threat-container :is(.search-box,.filter-select){background:var(--soc-control)!important;backdrop-filter:none!important;}
.app-layout .page-content .threat-container .indicators-table th{background:transparent;}
.threat-main .threat-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));}
.threat-main .stat-card-mini{min-width:0;min-height:84px;text-align:left;cursor:pointer;}
.threat-main .stat-card-mini .stat-icon{flex-shrink:0;}
.threat-container .ti-providers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;}
.threat-main .ti-lookup{margin-bottom:24px;}
.threat-main .ti-lookup .indicator-filters{margin-bottom:8px;}
.threat-container .ti-notice{font:11px 'SF Mono',monospace;color:var(--soc-muted);margin:8px 0 12px;}
.threat-container .ti-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px;margin-bottom:12px;border-radius:8px;font-size:11px;}
.threat-container .ti-pagination{justify-content:flex-end;margin-top:12px;}
.threat-container .ti-pagination>span:first-child{margin-right:auto;}
.threat-container .ti-sort{border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:left;}
.threat-container .indicators-table tbody tr{cursor:pointer;}
.threat-container .ti-progress{width:48px;height:4px;background:#8494a220;border-radius:4px;}
.threat-container .ti-progress i{display:block;height:100%;border-radius:4px;}
.threat-container button:disabled{opacity:.45;cursor:not-allowed;}
.ti-overlay{position:fixed;inset:0;background:#0008;z-index:10000;display:flex;justify-content:flex-end;}
.ti-drawer{width:min(650px,100vw);height:100%;background:#0d151e;color:var(--soc-text);border-left:1px solid var(--soc-border);display:flex;flex-direction:column;box-shadow:-12px 0 40px #0005;animation:ti-slide .24s ease-out;}
@keyframes ti-slide{from{transform:translateX(100%)}to{transform:translateX(0)}}
.ti-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:24px;}
.ti-head h2{overflow-wrap:anywhere;}
.ti-tabs{display:flex;gap:12px;overflow-x:auto;padding:0 20px;border-bottom:1px solid var(--soc-border);}
.ti-tabs button{background:none;border:0;border-bottom:2px solid transparent;color:var(--soc-muted);padding:12px 3px;white-space:nowrap;font-size:11px;cursor:pointer;}
.ti-tabs button.active{color:var(--soc-accent);border-bottom-color:var(--soc-accent);}
.ti-body{flex:1;overflow:auto;padding:20px 24px;font-size:12px;}
.ti-fields>div,.ti-related{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--soc-border);}
.ti-fields dt{color:var(--soc-muted);}
.ti-fields dd{margin:0;text-align:right;overflow-wrap:anywhere;min-width:0;}
.ti-score{font-size:28px;font-weight:700;margin:10px 0;}
.ti-drawer-actions{margin-top:18px;}
.ti-request{display:flex;flex-direction:column;gap:10px;margin-top:16px;}
.ti-request label{display:block;}
.ti-request :is(input:not([type=checkbox]),textarea,select){display:block;width:100%;padding:9px;border:1px solid var(--soc-border);border-radius:8px;background:var(--soc-input);color:var(--soc-text);margin-top:5px;}
.app-layout[data-soc-theme="light"] .ti-drawer{background:#f4f8fa;}
@media(max-width:760px){.threat-main .threat-stats{grid-template-columns:repeat(2,minmax(0,1fr));}.threat-container .ti-providers{grid-template-columns:1fr;}}
@media(prefers-reduced-motion:reduce){.ti-drawer{animation:none;}}
`}</style>
 </div>
 );
}
