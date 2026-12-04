import { DEMO_MODE } from '../auth';
import api from './api';
// Read the same preview records and IDs as the existing six workspaces.
// Live mode never falls back to preview records.
const devicesSeed=[['WIN-WS07','Windows','192.168.1.107','High'],['LINUX-SRV01','Linux','192.168.1.120','High'],['DESKTOP-D5RB0K5','Windows','192.168.1.116','Medium'],['WIN-ADMIN01','Windows','192.168.1.111','High'],['UBUNTU-LAB02','Linux','192.168.1.125','Medium'],['WIN-LAB03','Windows','192.168.1.113','Low'],['LINUX-DEV03','Linux','192.168.1.129','Medium'],['WIN-LAB04','Windows','192.168.1.114','Low'],['WIN-LAB05','Windows','192.168.1.115','Medium'],['UBUNTU-LAB04','Linux','192.168.1.130','Low'],['WIN-DEV06','Windows','192.168.1.126','Medium'],['LINUX-DEV05','Linux','192.168.1.131','Medium'],['WIN-WS08','Windows','192.168.1.108','High'],['WIN-WS09','Windows','192.168.1.109','Low'],['WIN-LAB07','Windows','192.168.1.117','Low'],['LINUX-LAB06','Linux','192.168.1.132','Medium']];
const detections=[['SSH brute-force attempt','RULE-LIN-001','Linux','High','SSH','198.51.100.25','admin','block_ip'],['Failed login correlation','RULE-WIN-003','Windows','High','Security','203.0.113.42','operator','block_ip'],['Suspicious PowerShell execution','RULE-WIN-011','Windows','Critical','PowerShell','—','student','kill_process'],['Suspicious process creation','RULE-WIN-010','Windows','Medium','Security','—','analyst','kill_process'],['SSH failed then successful login','RULE-LIN-002','Linux','High','SSH','192.0.2.17','root','lock_user'],['Repeated sudo authentication failures','RULE-LIN-003','Linux','Medium','sudo','—','devuser','lock_user'],['Repeated Windows failed logons','RULE-WIN-001','Windows','Medium','Security','203.0.113.42','operator','block_ip'],['Potential account compromise','RULE-WIN-003','Windows','Critical','Security','198.51.100.25','student','lock_user']];
const anchor=Date.now(), when=(min)=>new Date(anchor-min*60000).toISOString(), date=v=>new Date(v).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Karachi'}), day=v=>new Date(v).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
const devices=devicesSeed.map((d,i)=>({id:'DEV-'+String(i+1).padStart(3,'0'),name:d[0],platform:d[1],ip:d[2],criticality:d[3],status:i<14?'Online':'Offline',agent:'Not checked',last:when(i<14?i+1:1800+i),version:'—',protected:i===3}));
const alertRows=Array.from({length:108},(_,i)=>{const d=detections[i%detections.length],dev=devices.filter(x=>x.platform===d[2])[Math.floor(i/8)%devices.filter(x=>x.platform===d[2]).length];return {id:'ALR-'+String(1187-i).padStart(5,'0'),title:d[0],rule:d[1],platform:d[2],severity:d[3],source:d[4],ip:d[5],user:d[6],action:d[7],device:dev.name,deviceId:dev.id,risk:[88,82,94,54,85,48,59,92][i%8],ti:d[5]==='—'?'Unknown':i%5===0?'Malicious':i%3===0?'Suspicious':'Unknown',status:i%9===0?'Investigating':'Open',time:when(i*9+3),incident:'INC-'+String(1367-Math.floor(i/4)).padStart(4,'0'),notes:[]};});
const incidents=Array.from({length:34},(_,i)=>{const a=alertRows.slice(i*3,i*3+3),f=a[0];return {id:'INC-'+String(1367-i),title:f.title,device:f.device,severity:f.severity,risk:Math.max(...a.map(x=>x.risk)),status:i%4===0?'Investigating':'Open',time:f.time,alerts:a.map(x=>x.id),owner:i%3===0?'SOC Analyst':'Unassigned',notes:[]};});
alertRows.forEach((a,i)=>a.incident=incidents[Math.min(33,Math.floor(i/3))].id);incidents[33].alerts=alertRows.slice(99).map(x=>x.id);
let events=Array.from({length:360},(_,i)=>{const a=alertRows[i%108],win=i%3!==1,d=win?devices.filter(x=>x.platform==='Windows')[i%devices.filter(x=>x.platform==='Windows').length]:devices.filter(x=>x.platform==='Linux')[i%devices.filter(x=>x.platform==='Linux').length],e=win?[[4625,'Failed logon','Security'],[4624,'Successful logon','Security'],[4688,'Process created','Security'],[4104,'PowerShell script block','PowerShell'],[4740,'Account lockout','Security'],[4720,'Local account created','Security'],[7036,'Service state changed','System'],[1000,'Application event','Application']][i%8]:[['ssh_failed','SSH authentication failed','SSH'],['ssh_accepted','SSH authentication accepted','SSH'],['sudo_auth_failure','Sudo authentication failed','sudo'],['audit_execve','Process execution','auditd']][i%4];return {id:'EVT-'+String(35315-i),eventId:String(e[0]),title:e[1],source:e[2],device:d.name,deviceId:d.id,platform:d.platform,user:['operator','student','admin','devuser','system'][i%5],ip:i%4===0?'198.51.100.25':i%5===0?'203.0.113.42':'—',time:when(i*3+1),alert:i%9===0?a.id:'—',type:e[1].toLowerCase().replace(/ /g,'_'),message:e[1]+' on '+d.name};});
const indicators=[['198.51.100.25','IP','Malicious',92,12],['203.0.113.42','IP','Suspicious',58,4],['192.0.2.17','IP','Unknown',0,0],['c2.example.invalid','Domain','Malicious',null,14],['updates.example.com','Domain','Clean',null,0],['192.0.2.44','IP','Clean',0,0],['login-check.invalid','Domain','Suspicious',null,3]].map((v,i)=>({id:'IOC-'+String(i+1).padStart(3,'0'),value:v[0],type:v[1],verdict:v[2],abuse:v[3],vt:v[4],provider:v[1]==='IP'?'VirusTotal + AbuseIPDB':'VirusTotal',first:when(1200+i*100),last:when(i*30+12),cached:i%2===0,watch:false}));
let anomalies=Array.from({length:24},(_,i)=>({id:'ANO-'+String(i+1).padStart(3,'0'),event:events[i*3].id,device:events[i*3].device,platform:events[i*3].platform,score:([.91,.84,.76,.47,.28,.68,.95,.35][i%8]),time:events[i*3].time,latency:38+i%9*7,status:i%8===0?'Above threshold':'Reviewed'}));
const seedResponses=[{id:'RSP-0001',action:'block_ip',device:devices[1].name,target:'198.51.100.25',incident:'INC-1367',risk:88,mode:'Manual',status:'Pending',time:when(12),actor:'SOC Analyst',reason:'Response recommendation',duration:'60',notes:[]},{id:'RSP-0002',action:'kill_process',device:devices[0].name,target:'Process identity',incident:'INC-1366',risk:94,mode:'Manual',status:'Recommended',time:when(31),actor:'System',reason:'Investigation',duration:'60',notes:[]},{id:'RSP-0003',action:'block_ip',device:devices[2].name,target:'203.0.113.42',incident:'INC-1365',risk:82,mode:'Manual',status:'Succeeded',time:when(85),actor:'SOC Analyst',reason:'Prior containment record',duration:'60',notes:[]},{id:'RSP-0004',action:'lock_user',device:devices[4].name,target:'soc-user',incident:'INC-1364',risk:85,mode:'Manual',status:'Failed',time:when(160),actor:'SOC Analyst',reason:'Protected account rejection',duration:'60',notes:[]}];
const auditSeed=[{id:'AUD-0001',time:when(2),actor:'soc-admin',role:'Administrator',action:'Workspace session initialized',resource:'Workspace',result:'Succeeded',detail:'Local workspace session'}, {id:'AUD-0002',time:when(85),actor:'SOC Analyst',role:'Analyst',action:'Response execution',resource:'RSP-0003',result:'Succeeded',detail:'No endpoint contacted'}];

const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem('intelsoc-unified-workspaces-v2-'+key));return Array.isArray(v)?v:fallback}catch{return fallback}};
const keys=['events','alerts','incidents','devices','indicators','responses','anomalies'];
export async function loadDashboard(){
 if(DEMO_MODE)return {events,alerts:read('alerts',alertRows),incidents:read('incidents',incidents),devices:read('devices',devices),indicators:read('indicators',indicators),responses:read('responses',seedResponses),anomalies,preview:true};
 const data=await api.dashboard();
 if(!data||!keys.every(k=>Array.isArray(data[k])))throw new Error('Dashboard data service unavailable or incomplete.');
 return {...data,preview:false};
}
export function aggregateDashboard(data,range,now=Date.now()){
 const span=({'1h':1,'24h':24,'7d':168,'30d':720}[range]||24)*3600000;
 const start=now-span, stamp=r=>Date.parse(r.time||r.timestamp||r.created_at||r.detected_at);
 const within=rows=>rows.filter(r=>stamp(r)>=start&&stamp(r)<=now);
 const ev=within(data.events), al=within(data.alerts), inc=within(data.incidents), rsp=within(data.responses), ano=within(data.anomalies);
 const state=r=>String(r.status||'').toLowerCase().replace(/ /g,'_');
 const active=r=>!['resolved','false_positive','closed','contained'].includes(state(r));
 const success=r=>state(r)==='succeeded'&&(data.preview||r.verified===true||r.postcondition_verified===true);
 const hi=r=>['high','critical'].includes(String(r.severity).toLowerCase());
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 const prior=rows=>rows.filter(r=>stamp(r)>=start-span&&stamp(r)<start);
 // For active-state metrics we compare counts of currently active records created in each period,
 // not historical snapshots of their status. Endpoint historical snapshots are not yet available.
 const prevCount=(rows,predicate)=>{const p=prior(rows);return p.length?p.filter(predicate||(()=>true)).length:null};
 const previousStats={totalLogs:prevCount(data.events),alerts:prevCount(data.alerts,active),highRisk:prevCount(data.alerts,r=>active(r)&&hi(r)),blockedIPs:prevCount(data.responses,success),avgResponseTime:null,activeIncidents:prevCount(data.incidents,active)};
 const analyzedEvents=Array.isArray(data.aiEvaluations)?within(data.aiEvaluations).length:null;
 const labels=[], activity=[], remediation=[], traffic=[];
 const bins=12;
 for(let i=0;i<bins;i++){
  const from=start+i*span/bins,to=start+(i+1)*span/bins;
  const inBin=rows=>rows.filter(r=>stamp(r)>=from&&(i===bins-1?stamp(r)<=to:stamp(r)<to));
  const label=new Date(from).toLocaleString('en-GB',range==='1h'||range==='24h'?{hour:'2-digit',minute:'2-digit'}:{day:'2-digit',month:'short',hour:'2-digit'});
  const e=inBin(ev),a=inBin(al),r=inBin(rsp);
  labels.push(label); activity.push({time:label,value:e.length,alerts:a.length});
  remediation.push({date:label,opened:r.filter(success).length,closed:r.filter(x=>state(x)==='failed').length,unknown:r.filter(x=>state(x)==='unknown').length});
  const flagged=e.filter(x=>x.alert&&x.alert!=='—').length;
  traffic.push({day:label,malicious:flagged,benign:e.length-flagged});
 }
 const categories=new Map();for(const a of al){const t=a.title||a.rule_name||'Other';categories.set(t,(categories.get(t)||0)+1)}
 const sorted=[...categories].sort((a,b)=>b[1]-a[1]);const groups=sorted.slice(0,4);if(sorted.length>4)groups.push(['Other',sorted.slice(4).reduce((n,x)=>n+x[1],0)]);
 const threatTypes=groups.map(([type,count])=>({type,count,percentage:pct(count,al.length)}));
 const severityDonutData=[['Critical','#ff4444'],['High','#ff8800'],['Medium','#ffcc00'],['Low','#44aa44'],['Informational','#60a5fa']].map(([type,color])=>{const count=inc.filter(r=>String(r.severity).toLowerCase()===type.toLowerCase()).length;return {type,color,count,percentage:pct(count,inc.length)}});
 const ips=new Map();for(const a of al){const ip=a.ip||a.source_ip;if(!ip||ip==='—')continue;const x=ips.get(ip)||{ip,attempts:0,last:a.time||a.created_at};x.attempts++;if(stamp(a)>Date.parse(x.last))x.last=a.time||a.created_at;ips.set(ip,x)}
 const topAttackers=[...ips.values()].sort((a,b)=>b.attempts-a.attempts).slice(0,5).map(x=>({...x,country:data.indicators.find(i=>i.value===x.ip)?.verdict||'Unknown',blocked:false}));
 return {previousStats,analyzedEvents,stats:{totalLogs:ev.length,alerts:al.filter(active).length,highRisk:al.filter(r=>active(r)&&hi(r)).length,blockedIPs:rsp.filter(success).length,avgResponseTime:data.devices.filter(r=>state(r)==='online').length,activeIncidents:inc.filter(active).length},activity,labels,remediation,traffic,threatTypes,severityDonutData,totalIncidents:inc.length,recentAlerts:[...al].sort((a,b)=>stamp(b)-stamp(a)).slice(0,5).map(a=>({...a,alert_id:a.id||a.alert_id,source_ip:a.ip||a.source_ip,detected_at:a.time||a.detected_at||a.created_at,risk_score:a.risk??a.risk_score})),topAttackers,funnel:[al.length,al.filter(hi).length,inc.length,inc.filter(r=>state(r)==='resolved').length],anomalies:ano,devices:data.devices,preview:data.preview};
}
