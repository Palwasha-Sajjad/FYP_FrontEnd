import {createContext,useContext,useEffect,useState} from "react";
const ThemeContext=createContext(null);
const key="intelsoc-theme";
function readMode(){try{const v=localStorage.getItem(key);return ["dark","light","system"].includes(v)?v:"dark"}catch{return "dark"}}
export function SocThemeProvider({children}){
 const [mode,setMode]=useState(readMode);
 const [systemLight,setSystemLight]=useState(()=>typeof window!=="undefined"&&window.matchMedia("(prefers-color-scheme: light)").matches);
 useEffect(()=>{const media=window.matchMedia("(prefers-color-scheme: light)");const update=()=>setSystemLight(media.matches);update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update)},[]);
 useEffect(()=>{try{localStorage.setItem(key,mode)}catch{}},[mode]);
 const theme=mode==="system"?(systemLight?"light":"dark"):mode;
 return <ThemeContext.Provider value={{mode,theme,setMode,toggleTheme:()=>setMode(theme==="dark"?"light":"dark")}}>{children}</ThemeContext.Provider>
}
export function useSocTheme(){const value=useContext(ThemeContext);if(!value)throw new Error("Missing SocThemeProvider");return value}
