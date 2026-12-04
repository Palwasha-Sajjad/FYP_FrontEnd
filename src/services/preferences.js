import {useEffect,useState} from "react";
const key="intelsoc-workspace-preferences-v1";
export const defaults={timezone:"Asia/Karachi",autoRefresh:true,interval:30,notifications:{alerts:true,approvals:true,results:true,endpoints:true}};
export function readPreferences(){try{const p=JSON.parse(localStorage.getItem(key))||{};return {...defaults,...p,timezone:["Asia/Karachi","UTC","Europe/London","America/New_York"].includes(p.timezone)?p.timezone:defaults.timezone,interval:[15,30,60,300].includes(p.interval)?p.interval:30,autoRefresh:p.autoRefresh!==false,notifications:{...defaults.notifications,...p.notifications}}}catch{return defaults}}
export function savePreferences(p){localStorage.setItem(key,JSON.stringify(p));window.dispatchEvent(new Event("intelsoc-preferences"))}
export function usePreferences(){const [p,setP]=useState(readPreferences);useEffect(()=>{const update=()=>setP(readPreferences());window.addEventListener("intelsoc-preferences",update);window.addEventListener("storage",update);return()=>{window.removeEventListener("intelsoc-preferences",update);window.removeEventListener("storage",update)}},[]);return p}
export function useRefreshPreference(refresh){const p=usePreferences();useEffect(()=>{if(!p.autoRefresh)return;const timer=setInterval(refresh,p.interval*1000);return()=>clearInterval(timer)},[p.autoRefresh,p.interval])}
export function formatWorkspaceDate(v){const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString(undefined,{timeZone:readPreferences().timezone}):"—"}
