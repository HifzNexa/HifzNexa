"use client";
import {useEffect,useState} from "react";
import {Download, X, Smartphone} from "lucide-react";
import {appPath} from "@/lib/site";

type InstallPromptEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};

export function PwaInstallPrompt(){
 const [prompt,setPrompt]=useState<InstallPromptEvent|null>(null);
 const [visible,setVisible]=useState(false);
 const [help,setHelp]=useState(false);
 const [ios,setIos]=useState(false);
 const [standalone,setStandalone]=useState(false);
 useEffect(()=>{
  if("serviceWorker" in navigator){void navigator.serviceWorker.register(appPath("/sw.js"),{scope:appPath("/")}).catch(()=>undefined)}
  const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const isInstalled=window.matchMedia("(display-mode: standalone)").matches||(navigator as Navigator&{standalone?:boolean}).standalone===true;
  setIos(isIos);setStandalone(isInstalled);
  let dismissed=false;try{dismissed=localStorage.getItem("hifznexa-install-dismissed")==="yes"}catch{}
  if(isInstalled||dismissed)return;
  const timer=window.setTimeout(()=>setVisible(true),1200);
  const onPrompt=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPromptEvent);setVisible(true)};
  const onInstalled=()=>{setStandalone(true);setVisible(false);setPrompt(null)};
  window.addEventListener("beforeinstallprompt",onPrompt);
  window.addEventListener("appinstalled",onInstalled);
  return()=>{window.clearTimeout(timer);window.removeEventListener("beforeinstallprompt",onPrompt);window.removeEventListener("appinstalled",onInstalled)};
 },[]);
 async function install(){
  if(prompt){
   await prompt.prompt();
   const choice=await prompt.userChoice;
   if(choice.outcome==="accepted")setVisible(false);
   setPrompt(null);
  }else setHelp(value=>!value);
 }
 function dismiss(){setVisible(false);try{localStorage.setItem("hifznexa-install-dismissed","yes")}catch{}}
 if(!visible||standalone)return null;
 return <aside className="mx-3 mt-3 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-950 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-50 md:mx-8" aria-label="Install HifzNexa app">
  <span className="rounded-xl bg-emerald-800 p-2 text-white"><Smartphone size={20}/></span>
  <div className="min-w-0 flex-1">
   <p className="text-sm font-bold">HifzNexa ko mobile app ki tarah install karein</p>
   <p className="mt-0.5 text-xs opacity-80">Home screen par icon banayein aur app ko browser ke baghair kholein.</p>
   {help&&<p className="mt-2 text-xs leading-5"> {ios?"Share button tap karein, phir Add to Home Screen select karein.":"Chrome menu (⋮) kholein aur Install app ya Add to Home screen select karein."}</p>}
  </div>
  <button onClick={()=>void install()} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white"><Download size={14}/>{prompt?"Install":"How?"}</button>
  <button onClick={dismiss} aria-label="Dismiss install suggestion" className="rounded-lg p-1 opacity-60"><X size={16}/></button>
 </aside>;
}
