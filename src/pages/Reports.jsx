import {useState,useEffect} from "react";
import {FileText,Shield,Globe,AlertTriangle,Activity,Target,CheckCircle,XCircle,Clock,Download,Eye,Trash2,Search,RefreshCw} from "lucide-react";
import {loadDashboard} from "../services/dashboardService";
import {DEMO_MODE} from "../auth";
import useAuth from "../useAuth";
import logo from "../assets/intelsoc_logo.png";
const store="intelsoc-reports-v1";
const templates=[
["overview","Security Overview Report",Shield,"#22d3ee","Events, alerts and security activity"],
["incident","Incident Investigation Report",AlertTriangle,"#ffaa44","Incident evidence and investigation outcomes"],
["intel","Threat Intelligence Report",Globe,"#ff6666","Indicator reputation and enrichment"],
["ai","AI Anomaly Report",Activity,"#a78bfa","LAnoBERT findings and available evaluation"],
["risk","Risk Assessment Report",Target,"#eab308","Recorded risk scores and contributing factors"],
["response","Response Execution Report",FileText,"#34d399","Requests, approvals and execution outcomes"]];
const actionNames={block_ip:"Block IP",kill_process:"Kill Process",lock_user:"Lock User",isolate_host:"Isolate Host",sinkhole_domain:"Sinkhole Domain",scan_endpoint:"Scan Endpoint",unblock_ip:"Unblock IP",unlock_user:"Unlock User",unisolate_host:"Unisolate Host",unsinkhole_domain:"Unsinkhole Domain"};
const blank={events:[],alerts:[],incidents:[],devices:[],indicators:[],anomalies:[],responses:[]};
const fmt=v=>v==null||v===""?"—":typeof v==="object"?JSON.stringify(v):String(v);
const stamp=x=>Date.parse(x.time||x.timestamp||x.created_at||x.detected_at||x.last||x.last_checked);
const date=v=>Number.isFinite(Date.parse(v))?new Date(v).toLocaleString():"—";
const read=()=>{try{const a=JSON.parse(localStorage.getItem(store));return Array.isArray(a)?a:[]}catch{return []}};
const field=(x,k)=>({id:x.id||x.event_id||x.alert_id||x.response_id,endpoint:x.device||x.hostname,action:actionNames[x.action]||x.action,time:x.time||x.timestamp||x.created_at||x.last||x.last_checked,risk:x.risk??x.risk_score,score:x.score??x.anomaly_score})[k]??x[k];
const columns={
overview:[["id","Alert ID"],["title","Detection"],["severity","Severity"],["endpoint","Endpoint"],["status","Status"],["time","Time"]],
incident:[["id","Incident ID"],["title","Incident"],["endpoint","Endpoint"],["severity","Severity"],["status","Status"],["notes","Notes"],["alerts","Related alerts"]],
intel:[["value","Indicator"],["type","Type"],["verdict","Verdict"],["provider","Providers"],["abuse","Abuse score"],["vt","VT detections"],["time","Last checked"]],
ai:[["id","Finding"],["event","Event"],["endpoint","Endpoint"],["score","Anomaly score"],["status","Status"],["time","Time"]],
risk:[["id","Alert ID"],["title","Detection"],["endpoint","Endpoint"],["risk","Risk"],["severity","Severity"],["risk_breakdown","Recorded factors"]],
response:[["id","Response ID"],["action","Action"],["endpoint","Endpoint"],["target","Target"],["status","Status"],["actor","Requested by"],["approvedBy","Approved by"],["result","Result"],["verified","Verified"],["time","Time"]]};
function download(report,format){const rows=report.rows,cols=report.columns;const esc=v=>'"'+fmt(v).replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';const body=format==="JSON"?JSON.stringify(report,null,2):[cols.map(x=>esc(x[1])).join(","),...rows.map(x=>cols.map(([k])=>esc(x[k])).join(","))].join("\n");const url=URL.createObjectURL(new Blob([body],{type:format==="JSON"?"application/json":"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=report.id+"."+format.toLowerCase();a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export default function Reports(){
 const {currentUser}=useAuth();
 const [data,setData]=useState(blank),[loading,setLoading]=useState(true),[error,setError]=useState(""),[rev,setRev]=useState(0),[tab,setTab]=useState("Generate Report");
 const [type,setType]=useState("overview"),[range,setRange]=useState("7d"),[from,setFrom]=useState(""),[to,setTo]=useState(""),[endpoint,setEndpoint]=useState("all"),[severity,setSeverity]=useState("all"),[verdict,setVerdict]=useState("all"),[incident,setIncident]=useState("all"),[action,setAction]=useState("all"),[format,setFormat]=useState("PDF");
 const [history,setHistory]=useState(()=>DEMO_MODE?read():[]),[preview,setPreview]=useState(null),[notice,setNotice]=useState(""),[generating,setGenerating]=useState(false),[query,setQuery]=useState(""),[historyType,setHistoryType]=useState("all"),[historyFormat,setHistoryFormat]=useState("all"),[historyStatus,setHistoryStatus]=useState("all"),[page,setPage]=useState(1),[remove,setRemove]=useState(null);
 useEffect(()=>{let active=true;setLoading(true);setError("");loadDashboard().then(v=>{if(active)setData(v)}).catch(e=>{if(active){setError(e.message);setData(blank)}}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[rev]);
 const canStore=DEMO_MODE&&["admin","analyst"].includes(currentUser?.role);
 const selectType=v=>{setType(v);setEndpoint("all");setSeverity("all");setVerdict("all");setIncident("all");setAction("all");setPreview(null)};
 const configure=fn=>v=>{fn(v);setPreview(null)};
 function build(){
  const end=range==="custom"?Date.parse(to+"T23:59:59.999"):Date.now(),start=range==="custom"?Date.parse(from+"T00:00:00"):end-({"24h":1,"7d":7,"30d":30}[range])*86400000;
  if(!Number.isFinite(start)||!Number.isFinite(end)||start>end)throw Error("Select a valid reporting period.");
  const scoped=rows=>rows.filter(x=>stamp(x)>=start&&stamp(x)<=end&&(endpoint==="all"||field(x,"endpoint")===endpoint)&&(severity==="all"||String(x.severity).toLowerCase()===severity.toLowerCase()));
  const alerts=scoped(data.alerts),events=scoped(data.events),incidents=scoped(data.incidents),responses=scoped(data.responses),anomalies=scoped(data.anomalies);
  let raw=type==="incident"?incidents.filter(x=>incident==="all"||field(x,"id")===incident):type==="intel"?data.indicators.filter(x=>stamp(x)>=start&&stamp(x)<=end&&(verdict==="all"||x.verdict===verdict)):type==="ai"?anomalies:type==="response"?responses.filter(x=>action==="all"||x.action===action):type==="risk"?alerts.filter(x=>field(x,"risk")!=null):alerts;
  const cols=columns[type],rows=raw.map(x=>Object.fromEntries(cols.map(([k])=>[k,field(x,k)??null])));
  const summary=type==="overview"?[["Security events",events.length],["Alerts",alerts.length],["Incidents",incidents.length]]:type==="intel"?[["Indicators",raw.length],["Malicious",raw.filter(x=>x.verdict==="Malicious").length],["Suspicious",raw.filter(x=>x.verdict==="Suspicious").length]]:type==="ai"?[["Anomaly findings",raw.length],["High scores (≥0.8)",raw.filter(x=>Number(field(x,"score"))>=.8).length]]:type==="response"?[["Responses",raw.length],["Verified successes",raw.filter(x=>String(x.status).toLowerCase()==="succeeded"&&!DEMO_MODE&&(x.verified===true||x.postcondition_verified===true)).length],["Unknown",raw.filter(x=>String(x.status).toLowerCase()==="unknown").length]]:[["Matching records",raw.length],["High / critical",raw.filter(x=>["high","critical"].includes(String(x.severity).toLowerCase())).length]];
  const distribution=(type==="intel"?["Malicious","Suspicious","Clean","Unknown"]:type==="response"?["Pending","Queued","Executing","Succeeded","Failed","Unknown","Rejected","Cancelled"]:["Critical","High","Medium","Low"]).map((label,i)=>({label,value:raw.filter(x=>String(type==="intel"?x.verdict:type==="response"?x.status:x.severity).toLowerCase()===label.toLowerCase()).length,color:["#dc4545","#e98b24","#d9b72a","#27965e","#dc4545","#8394a5","#b66a86","#8394a5"][i]}));
  return {id:"RPT-"+crypto.randomUUID(),type,title:templates.find(x=>x[0]===type)[1],format,created:new Date().toISOString(),actor:currentUser?.name||currentUser?.email||"Analyst",status:"Completed",source:DEMO_MODE?"Local illustrative workspace records":"Available backend records",filters:{from:new Date(start).toISOString(),to:new Date(end).toISOString(),endpoint,severity,verdict,incident,action},columns:cols,rows,summary,distribution,evaluation:type==="ai"?"Validated model precision, recall and F1 are not available.":undefined};
 }
 const persist=next=>{localStorage.setItem(store,JSON.stringify(next));setHistory(next)};
 const generate=save=>{if(loading||error)return;setNotice("");setGenerating(true);try{const report=build();if(save&&canStore)persist([report,...read()]);setPreview(report);if(save&&format!=="PDF")download(report,format);setNotice(save?(format==="PDF"?"Report prepared. Use Print / Save PDF in the preview.":"Report generated and exported."):"Preview generated.")}catch(e){setNotice(e.message)}finally{setGenerating(false)}};
 const print=()=>window.print();
 const open=r=>{setPreview(r);setTab("Generate Report");setNotice("")};
 const filtered=history.filter(r=>(historyType==="all"||r.type===historyType)&&(historyFormat==="all"||r.format===historyFormat)&&(historyStatus==="all"||r.status===historyStatus)&&[r.id,r.title,r.actor].some(x=>fmt(x).toLowerCase().includes(query.toLowerCase())));
 const pages=Math.max(1,Math.ceil(filtered.length/10)),p=Math.min(page,pages);
 const options=(label,value,onChange,values)=><div className="option-group"><label>{label}<select value={value} onChange={e=>onChange(e.target.value)}>{values.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>;
 const btn=(label,fn,disabled=false)=><button type="button" className="schedule-btn" onClick={fn} disabled={disabled}>{label}</button>;
 return (
 <div className="reports-container"><div className="reports-main">
 <div className="reports-header"><div><h1 className="reports-title">REPORTS & ANALYTICS</h1><p className="reports-subtitle">Generate, preview and export security reports</p></div><button className="schedule-btn" onClick={()=>setRev(x=>x+1)} disabled={loading}><RefreshCw size={12}/> Refresh records</button></div>
 {DEMO_MODE&&<p className="rp-notice">Local workspace · backend not connected</p>}{error&&<p role="alert" className="rp-notice">{error}</p>}
 <div className="rp-kpis">{[["Total Reports",FileText,"#22d3ee",history.length,"all"],["Completed",CheckCircle,"#34d399",history.filter(x=>x.status==="Completed").length,"Completed"],["Generating",Clock,"#ffaa44",generating?1:0,"Generating"],["Failed",XCircle,"#ff6666",history.filter(x=>x.status==="Failed").length,"Failed"]].map(([label,Icon,color,count,st])=><button key={label} className="template-card rp-kpi" onClick={()=>{setTab("Report History");setHistoryStatus(st);setPage(1)}}><span className="template-icon" style={{color,background:color+"15"}}><Icon size={18}/></span><div><strong>{count}</strong><small>{label}</small></div></button>)}</div>
 <div className="tab-navigation">{["Generate Report","Report History"].map((t,i)=><button key={t} className={"tab-btn "+(tab===t?"active":"")} onClick={()=>setTab(t)}>{i===0?<FileText size={12}/>:<Clock size={12}/>} {t}</button>)}</div>
 {tab==="Generate Report"?<>
 <section className="section"><div className="section-header"><h2>REPORT TEMPLATES</h2><p>Select a report aligned with IntelSOC security modules</p></div><div className="templates-grid">{templates.map(([id,title,Icon,color,desc])=><div key={id} className={"template-card "+(type===id?"rp-selected":"")}><div className="template-icon" style={{color,background:color+"15"}}><Icon size={18}/></div><div className="template-info"><h4>{title}</h4><p>{desc}</p></div><button className="template-btn" onClick={()=>selectType(id)}>{type===id?"Selected":"Select"}</button></div>)}</div></section>
 <section className="generator-card"><h3>REPORT CONFIGURATION</h3><div className="generator-options">
 {options("Report type",type,selectType,templates.map(t=>[t[0],t[1]]))}
 {options("Date range",range,configure(setRange),[["24h","Last 24 hours"],["7d","Last 7 days"],["30d","Last 30 days"],["custom","Custom range"]])}
 {range==="custom"&&<><div className="option-group"><label>From<input type="date" value={from} onChange={e=>configure(setFrom)(e.target.value)}/></label></div><div className="option-group"><label>To<input type="date" value={to} onChange={e=>configure(setTo)(e.target.value)}/></label></div></>}
 {type!=="intel"&&options("Endpoint",endpoint,configure(setEndpoint),[["all","All endpoints"],...data.devices.map(d=>[d.name||d.hostname,d.name||d.hostname])])}
 {["overview","incident","risk"].includes(type)&&options("Severity",severity,configure(setSeverity),[["all","All severities"],...["Critical","High","Medium","Low"].map(x=>[x,x])])}
 {type==="intel"&&options("Verdict",verdict,configure(setVerdict),[["all","All verdicts"],...["Malicious","Suspicious","Clean","Unknown"].map(x=>[x,x])])}
 {type==="incident"&&options("Incident",incident,configure(setIncident),[["all","All incidents"],...data.incidents.map(x=>[x.id,x.id+" · "+x.title])])}
 {type==="response"&&options("Action",action,configure(setAction),[["all","All ten actions"],...Object.entries(actionNames)])}
 {options("Format",format,configure(setFormat),["PDF","CSV","JSON"].map(x=>[x,x]))}
 </div><div className="rp-toolbar">{btn("Preview Report",()=>generate(false),loading||!!error)}<button className="generate-btn" disabled={loading||!!error||generating} onClick={()=>generate(true)}>Generate Report</button></div></section>
 {preview&&<><div className="rp-toolbar rp-print-controls">{btn("Print / Save PDF",print)}{btn("Export CSV",()=>download(preview,"CSV"))}{btn("Export JSON",()=>download(preview,"JSON"))}{btn("Close preview",()=>setPreview(null))}</div><article className="rp-paper"><header><img src={logo} alt="IntelSOC logo"/><div><h2>IntelSOC</h2><p>Security Operations Center</p></div></header><h1>{preview.title}</h1><p>{preview.id} · Generated {date(preview.created)}</p><p>Prepared by: {preview.actor}</p><p>Source: {preview.source}</p><p>Period: {date(preview.filters.from)} – {date(preview.filters.to)}</p><p>Filters: {Object.entries(preview.filters).filter(([k,v])=>!["from","to"].includes(k)&&v!=="all").map(([k,v])=>k+": "+v).join(" · ")||"All applicable records"}</p><h3>Executive summary</h3><div className="rp-summary">{preview.summary.map(([l,v])=><div key={l}><strong>{v}</strong><span>{l}</span></div>)}</div>{preview.evaluation&&<p>{preview.evaluation}</p>}{preview.distribution.some(x=>x.value>0)&&<><h3>Recorded distribution</h3>{preview.distribution.map(x=><div className="rp-bar" key={x.label}><span>{x.label}</span><div><i style={{width:(x.value/Math.max(1,...preview.distribution.map(y=>y.value))*100)+"%",background:x.color}}/></div><strong>{x.value}</strong></div>)}</>}<h3>Recorded findings ({preview.rows.length})</h3><div className="rp-paper-table"><table><thead><tr>{preview.columns.map(([k,l])=><th key={k}>{l}</th>)}</tr></thead><tbody>{preview.rows.map((x,i)=><tr key={i}>{preview.columns.map(([k])=><td key={k}>{fmt(x[k])}</td>)}</tr>)}</tbody></table></div>{!preview.rows.length&&<p>No matching records in this period.</p>}<footer>IntelSOC · Security report · {preview.id}</footer></article></>}
 </>:<section className="section"><div className="section-header"><h2>REPORT HISTORY</h2><p>Previously generated local report snapshots</p></div><div className="rp-toolbar"><div className="rp-search"><Search size={14}/><input aria-label="Search reports" placeholder="Search reports..." value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/></div>{options("Type",historyType,v=>{setHistoryType(v);setPage(1)},[["all","All types"],...templates.map(t=>[t[0],t[1]])])}{options("Format",historyFormat,v=>{setHistoryFormat(v);setPage(1)},[["all","All formats"],...["PDF","CSV","JSON"].map(x=>[x,x])])}{options("Status",historyStatus,v=>{setHistoryStatus(v);setPage(1)},[["all","All statuses"],...["Completed","Generating","Failed"].map(x=>[x,x])])}</div><div className="history-table-wrapper"><table className="history-table"><thead><tr>{["Report","Generated","Format","Records","Status","Actions"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{filtered.slice((p-1)*10,p*10).map(r=><tr key={r.id}><td className="report-name">{r.title}</td><td>{date(r.created)}</td><td><span className="format-badge">{r.format}</span></td><td>{r.rows?.length??0}</td><td><span className="status-completed">{r.status}</span></td><td><div className="action-buttons"><button className="action-icon" title="Preview" onClick={()=>open(r)}><Eye size={14}/></button><button className="action-icon" title="Download" onClick={()=>r.format==="PDF"?open(r):download(r,r.format)}><Download size={14}/></button><button className="action-icon" title="Delete" disabled={!canStore} onClick={()=>setRemove(r)}><Trash2 size={14}/></button></div></td></tr>)}{!filtered.length&&<tr><td colSpan={6} className="rp-empty">No matching generated reports.</td></tr>}</tbody></table></div><div className="rp-toolbar">{btn("Previous",()=>setPage(p-1),p===1)}<span>{p} / {pages} · {filtered.length} reports</span>{btn("Next",()=>setPage(p+1),p===pages)}</div></section>}
 {remove&&<div className="rp-overlay"><div className="generator-card"><h3>Delete report?</h3><p>{remove.title}</p><div className="rp-toolbar">{btn("Cancel",()=>setRemove(null))}{btn("Delete",()=>{try{if(canStore)persist(read().filter(x=>x.id!==remove.id));setRemove(null);setNotice("Report removed.")}catch(e){setNotice(e.message)}})}</div></div></div>}
 {notice&&<p className="rp-notice" role="status">{notice}</p>}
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
          --neon-cyan: 187 94% 43%;
        }

        .reports-container {
          display: flex;
          min-height: 100vh;
          background: hsl(220 20% 4%);
          font-family: 'Inter', 'SF Mono', monospace, system-ui;
        }

        .reports-main {
          flex: 1;
          padding: 20px 24px;
          background: radial-gradient(circle at 20% 10%, hsl(220 25% 6%) 0%, hsl(220 20% 4%) 100%);
        }

        .reports-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .reports-title {
          font-size: 22px;
          font-weight: 700;
          background: white;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          letter-spacing: -0.3px;
        }

        .reports-subtitle {
          color: hsl(220 9% 60%);
          font-size: 12px;
          font-family: 'SF Mono', monospace;
          margin-top: 4px;
        }

        .header-actions {
          display: flex;
          gap: 10px;
        }

        .schedule-btn {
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

        .schedule-btn:hover {
          background: hsla(187, 94%, 43%, 0.08);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        /* Tab Navigation */
        .tab-navigation {
          display: flex;
          gap: 4px;
          background: rgba(10, 10, 20, 0.6);
          border: 1px solid rgba(0,212,255,0.1);
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 20px;
          width: fit-content;
        }

        .tab-btn {
          background: transparent;
          border: none;
          padding: 8px 20px;
          border-radius: 8px;
          color: hsl(220 9% 60%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .tab-btn.active {
          background: hsla(187, 94%, 43%, 0.12);
          color: hsl(187 94% 43%);
        }

        .tab-btn:hover:not(.active) {
          background: rgba(255,255,255,0.03);
          color: hsl(0 0% 98%);
        }

        /* Report Generator */
        .generator-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 28px;
          transition: all 0.3s ease;
        }

        .generator-card:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .generator-card h3 {
          font-size: 12px;
          font-weight: 600;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          margin-bottom: 16px;
          letter-spacing: 0.8px;
        }

        .generator-options {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: flex-end;
        }

        .option-group {
          flex: 1;
          min-width: 160px;
        }

        .option-group label {
          display: block;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          margin-bottom: 5px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .option-group select {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          border-radius: 8px;
          padding: 8px 12px;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
        }

        .option-group select option {
          background: #0d1117;
        }

        .generate-btn {
          background: linear-gradient(135deg, #00d4ff 0%, #0099cc 100%);
          border: none;
          padding: 8px 20px;
          border-radius: 40px;
          color: #050508;
          font-weight: 600;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .generate-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,212,255,0.3);
        }

        .generate-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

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
          color: white;
          margin-bottom: 4px;
          letter-spacing: 0.8px;
        }

        .section-header p {
          font-size: 11px;
          color: hsl(220 9% 46%);
        }

        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 10px;
        }

        .template-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s ease;
        }

        .template-card:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
          transform: translateY(-2px);
        }

        .template-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .template-info {
          flex: 1;
        }

        .template-info h4 {
          font-size: 12px;
          font-weight: 600;
          color: hsl(0 0% 98%);
        }

        .template-info p {
          font-size: 9px;
          color: hsl(220 9% 60%);
        }

        .template-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 4px 12px;
          border-radius: 20px;
          color: hsl(187 94% 43%);
          font-size: 9px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .template-btn:hover {
          background: hsla(187, 94%, 43%, 0.15);
        }

        .history-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));

          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
        }

        .history-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 600px;
        }

        .history-table th {
          text-align: left;
          padding: 10px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .history-table td {
          padding: 9px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .report-name {
          font-weight: 500;
          color: hsl(0 0% 98%);
        }

        .date-cell, .size-cell {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
        }

        .format-badge {
          background: hsla(187, 94%, 43%, 0.08);
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(187 94% 43%);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .status-completed {
          color: #66ff66;
          font-size: 10px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .action-buttons {
          display: flex;
          gap: 6px;
        }

        .action-icon {
          background: hsla(0, 0%, 100%, 0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 4px 6px;
          border-radius: 6px;
          cursor: pointer;
          color: hsl(220 9% 60%);
          transition: all 0.2s;
        }

        .action-icon:hover {
          background: hsla(187, 94%, 43%, 0.1);
          color: hsl(187 94% 43%);
        }

        .settings-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          padding: 16px;
        }

        .setting-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.06);
        }

        .setting-row:last-child {
          border-bottom: none;
        }

        .setting-info {
          display: flex;
          gap: 10px;
          align-items: center;
        }

        .setting-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 8px;
          color: hsl(187 94% 43%);
        }

        .setting-info strong {
          font-size: 12px;
          display: block;
          margin-bottom: 2px;
          color: hsl(0 0% 98%);
        }

        .setting-info p {
          font-size: 9px;
          color: hsl(220 9% 46%);
        }

        .toggle-switch {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 22px;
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
          border-radius: 22px;
          transition: 0.2s;
        }

        .toggle-slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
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
          transform: translateX(22px);
        }

        .setting-select, .setting-input {
          background: rgba(255,255,255,0.04);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          border-radius: 8px;
          padding: 6px 12px;
          color: hsl(0 0% 98%);
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          min-width: 200px;
        }

        .setting-input::placeholder {
          color: hsl(220 9% 46%);
        }

        /* Audit Tab Styles */
        .audit-stats-row {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .audit-stat {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 100px;
          transition: all 0.3s ease;
        }

        .audit-stat:hover {
          transform: translateY(-2px);
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .audit-stat-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: hsla(187, 94%, 43%, 0.08);
          border-radius: 10px;
          color: hsl(187 94% 43%);
        }

        .audit-stat.critical .audit-stat-icon { color: #ff6666; }
        .audit-stat.warning .audit-stat-icon { color: #ffaa44; }
        .audit-stat.info .audit-stat-icon { color: #66ff66; }
        .audit-stat.users .audit-stat-icon { color: #c084fc; }

        .audit-stat-value {
          font-size: 22px;
          font-weight: 700;
          color: hsl(0 0% 98%);
          letter-spacing: -0.3px;
        }

        .audit-stat-label {
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 60%);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .audit-filters {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
          align-items: center;
        }

        .audit-search {
          flex: 1;
          min-width: 220px;
          display: flex;
          align-items: center;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          gap: 8px;
          transition: all 0.2s;
        }

        .audit-search:focus-within {
          border-color: hsla(187, 94%, 43%, 0.4);
          box-shadow: 0 0 0 2px hsla(187, 94%, 43%, 0.1);
        }

        .audit-search input {
          background: transparent;
          border: none;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          width: 100%;
          outline: none;
        }

        .audit-filter-select {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 40px;
          padding: 7px 14px;
          color: hsl(0 0% 98%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          cursor: pointer;
          transition: all 0.2s;
        }

        .audit-filter-select:hover {
          border-color: hsla(187, 94%, 43%, 0.3);
        }

        .export-audit-btn {
          background: hsla(187, 94%, 43%, 0.08);
          border: 1px solid hsla(187, 94%, 43%, 0.2);
          padding: 7px 16px;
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

        .export-audit-btn:hover {
          background: hsla(187, 94%, 43%, 0.15);
        }

        .audit-table-wrapper {
          overflow-x: auto;
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          margin-bottom: 20px;
        }

        .audit-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          min-width: 900px;
        }

        .audit-table th {
          text-align: left;
          padding: 12px 12px;
          color: hsl(220 9% 60%);
          font-weight: 500;
          font-family: 'SF Mono', monospace;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.08);
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .audit-table td {
          padding: 10px 12px;
          border-bottom: 1px solid hsla(187, 94%, 43%, 0.05);
          color: hsl(220 9% 70%);
        }

        .audit-timestamp {
          font-family: 'SF Mono', monospace;
          font-size: 10px;
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .audit-user {
          font-weight: 500;
          color: hsl(0 0% 98%);
        }

        .audit-action {
          color: hsl(187 94% 43%);
        }

        .audit-resource {
          font-size: 10px;
        }

        .audit-details {
          max-width: 250px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          color: hsl(220 9% 60%);
        }

        .audit-severity-badge {
          padding: 2px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .audit-status {
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 20px;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .audit-status.success {
          color: #66ff66;
        }

        .audit-status.failed {
          color: #ff6666;
        }

        .audit-pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .page-btn {
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          padding: 6px 14px;
          border-radius: 40px;
          color: hsl(0 0% 98%);
          cursor: pointer;
          font-size: 10px;
          font-family: 'SF Mono', monospace;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s;
        }

        .page-btn:hover:not(:disabled) {
          background: hsla(187, 94%, 43%, 0.08);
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
          background: hsla(0, 0%, 100%, 0.03);
          border: 1px solid hsla(187, 94%, 43%, 0.15);
          width: 30px;
          height: 30px;
          border-radius: 50%;
          color: hsl(0 0% 98%);
          cursor: pointer;
          font-size: 11px;
          font-family: 'SF Mono', monospace;
          transition: all 0.2s;
        }

        .page-num:hover {
          background: hsla(187, 94%, 43%, 0.08);
        }

        .page-num.active {
          background: #00d4ff;
          border-color: #00d4ff;
          color: #050508;
        }

        .compliance-card {
          background: linear-gradient(145deg, hsl(220 18% 8%), hsl(220 18% 6%));
          backdrop-filter: blur(10px);
          border: 1px solid hsl(220 14% 18%);
          border-radius: 14px;
          padding: 16px;
        }

        .compliance-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          color: hsl(187 94% 43%);
          font-size: 11px;
          font-family: 'SF Mono', monospace;
        }

        .compliance-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
        }

        .compliance-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .compliance-item span:first-child {
          font-size: 11px;
          font-weight: 600;
          color: hsl(220 9% 70%);
        }

        .compliant {
          color: #66ff66;
          font-size: 9px;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        .warning-status {
          color: #ffaa44;
          font-size: 9px;
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        .reports-footer {
          text-align: center;
          padding: 20px 0 8px;
          font-size: 9px;
          font-family: 'SF Mono', monospace;
          color: hsl(220 9% 46%);
          border-top: 1px solid hsla(187, 94%, 43%, 0.08);
          margin-top: 20px;
        }

        @media (max-width: 1024px) {
          .reports-main {
            padding: 16px;
          }
          
          .generator-options {
            flex-direction: column;
          }
          
          .generate-btn {
            width: 100%;
          }
          
          .templates-grid {
            grid-template-columns: 1fr;
          }

          .audit-stats-row {
            flex-direction: column;
          }
          
          .audit-filters {
            flex-direction: column;
          }
          
          .audit-search {
            width: 100%;
          }
          
          .export-audit-btn {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 768px) {
          .reports-header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .setting-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }
          
          .setting-select, .setting-input {
            width: 100%;
          }
        }
      
.app-layout .page-content .reports-container,.app-layout .page-content .reports-main{background:transparent!important;}
.reports-main{min-width:0;}
.app-layout .page-content .reports-container :is(.template-card,.generator-card,.history-table-wrapper,.tab-navigation){background:var(--soc-glass)!important;backdrop-filter:none!important;box-shadow:none;}
.app-layout .page-content .reports-container :is(.template-card,.generator-card):hover{background:var(--soc-glass-hover)!important;border-color:#00bcd459;}
.reports-container .rp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:20px;}
.reports-container .rp-kpi{min-height:84px;text-align:left;cursor:pointer;}
.reports-container .rp-kpi strong{display:block;font-size:14px;color:var(--soc-text);}
.reports-container .rp-kpi small{display:block;font-size:10px;text-transform:uppercase;color:var(--soc-muted);}
.reports-container .tab-navigation{width:100%;}
.reports-container .tab-btn.active{box-shadow:0 0 10px #00d4ff19;}
.reports-container .rp-selected{border-color:#00d4ff65;}
.reports-container .templates-grid{grid-template-columns:repeat(3,minmax(0,1fr));}
.reports-container .rp-toolbar{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap;margin:14px 0;font-size:11px;}
.reports-container .rp-notice{font:11px 'SF Mono',monospace;color:var(--soc-muted);margin:10px 0;}
.reports-container .rp-search{flex:1;min-width:180px;display:flex;align-items:center;gap:8px;border:1px solid var(--soc-border);border-radius:30px;padding:9px 12px;background:var(--soc-control);}
.reports-container .rp-search input{background:none;border:0;outline:0;color:var(--soc-text);width:100%;}
.reports-container .option-group input{display:block;width:100%;padding:8px;border:1px solid var(--soc-border);border-radius:8px;background:var(--soc-control);color:var(--soc-text);}
.reports-container .rp-empty{text-align:center;padding:30px;}
.reports-container button:disabled{opacity:.45;cursor:not-allowed;}
.reports-container .rp-paper{background:white;color:#173042;padding:32px;margin:16px auto;max-width:1100px;border-radius:6px;font:12px/1.5 Arial,sans-serif;}
.rp-paper header{display:flex;align-items:center;gap:12px;border-bottom:2px solid #078aa8;padding-bottom:16px;margin-bottom:22px;}
.rp-paper header img{width:52px;height:52px;object-fit:contain;}
.rp-paper h1{font-size:24px;margin:12px 0;}
.rp-paper h2{font-size:22px;}
.rp-paper h3{font-size:15px;margin:20px 0 10px;}
.rp-paper p{margin:5px 0;}
.rp-summary{display:flex;gap:10px;flex-wrap:wrap;}
.rp-summary>div{border:1px solid #d5dfe7;padding:12px;flex:1;}
.rp-summary strong,.rp-summary span{display:block;}
.rp-summary strong{font-size:24px;color:#087f9c;}
.rp-bar{display:flex;align-items:center;gap:10px;margin:8px 0;}
.rp-bar>span{width:90px;}
.rp-bar>div{flex:1;height:9px;background:#e7edf0;}
.rp-bar i{display:block;height:100%;}
.rp-paper-table{overflow:auto;}
.rp-paper table{width:100%;border-collapse:collapse;font-size:10px;}
.rp-paper th,.rp-paper td{border-bottom:1px solid #d5dfe7;text-align:left;padding:7px;overflow-wrap:anywhere;}
.rp-paper th{background:#e7edf0;}
.rp-paper footer{margin-top:24px;border-top:1px solid #d5dfe7;padding-top:10px;font-size:9px;}
.rp-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0008;z-index:10000;}
.reports-container .rp-overlay .generator-card{background:var(--soc-surface,#111b24)!important;min-width:280px;}
@media(max-width:900px){.reports-container .templates-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media(max-width:650px){.reports-container .templates-grid{grid-template-columns:1fr;}.reports-container .rp-kpis{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media print{body *{visibility:hidden!important;} .rp-paper,.rp-paper *{visibility:visible!important;} .rp-paper{position:absolute!important;left:0!important;top:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:12px!important;box-shadow:none!important;} .rp-paper-table{overflow:visible!important;} .rp-paper tr{break-inside:avoid;} .rp-paper thead{display:table-header-group;} .rp-paper *{print-color-adjust:exact;-webkit-print-color-adjust:exact;} }
`}</style>
 </div>
 );
}
