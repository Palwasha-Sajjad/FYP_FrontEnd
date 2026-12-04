import { DEMO_MODE } from "../auth";
import api from "./api";
const timestamp = new Date().toISOString();
const seed = {
 incidents: [{id:"INC-001",title:"Repeated authentication failures",endpoint:"LINUX-SRV01",severity:"High",status:"Open",alert:"ALT-001",updatedAt:timestamp,notes:""}],
 anomalies:[{id:"ANO-001",endpoint:"LINUX-SRV01",model:"LAnoBERT",score:0.91,threshold:0.8,status:"Review required",alert:"ALT-001",updatedAt:timestamp}],
 risk:[{id:"RSK-001",endpoint:"LINUX-SRV01",score:88,severity:"High",status:"Review required",alert:"ALT-001",evidence:"Authentication failures; anomaly score above threshold",updatedAt:timestamp}],
 endpoints:[{id:"DEV-001",hostname:"LINUX-SRV01",os:"Linux",telemetry:"Unknown",ssh:"Not checked",status:"Not verified",updatedAt:timestamp},{id:"DEV-002",hostname:"WIN-WS01",os:"Windows",telemetry:"Unknown",ssh:"Not checked",status:"Not verified",updatedAt:timestamp}],
 audit:[],
 "system-health":["FastAPI","PostgreSQL","Redis Streams","Event Worker","Analysis Worker","Threat Intelligence Worker","Risk Worker","Response Engine","Caddy Gateway"].map((name,i)=>({id:"SVC-"+(i+1),name,status:"Not checked",updatedAt:"—"}))
};
const key="intelsoc-workspaces-v1";
function load(){try{return {...seed,...JSON.parse(localStorage.getItem(key)||"{}")}}catch{return {...seed}}}
function save(state){localStorage.setItem(key,JSON.stringify(state))}
export const workspaceService={
 async list(module){ if(!DEMO_MODE) { if(module==="system-health"){let h=await api.health();return seed[module].map(r=>r.name==="FastAPI"?{...r,status:h?.status||"Unknown",updatedAt:new Date().toISOString()}:r)} throw new Error("This workspace is awaiting backend API integration."); } return load()[module]||[]; },
 async updateIncident(id,patch,actor){if(!DEMO_MODE)throw new Error("Incident updates require backend integration.");const state=load();const record=state.incidents.find(r=>r.id===id);if(!record)throw new Error("Incident not found");if(!["Open","Investigating","Resolved"].includes(patch.status))throw new Error("Invalid incident status");const updated={...record,status:patch.status,notes:String(patch.notes||"").slice(0,2000),assignee:String(patch.assignee||"").slice(0,100),updatedAt:new Date().toISOString()};state.incidents=state.incidents.map(r=>r.id===id?updated:r);state.audit=[{id:crypto.randomUUID(),actor:actor||"Analyst",operation:"Incident updated",target:id,status:"Recorded locally",updatedAt:updated.updatedAt},...state.audit];save(state);return updated;}
};
