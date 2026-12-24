"use client";
import {useEffect,useRef,useState} from "react";
import {Shell} from "@/components/shell";
import {Play,Pause,SkipBack,SkipForward,Headphones} from "lucide-react";

type Reciter={id:string;name:string};
type AudioAyah={numberInSurah:number;audio:string; text:string};
const reciters:Reciter[]=[
 {id:"ar.alafasy",name:"Mishary Rashid Alafasy"},
 {id:"ar.husary",name:"Mahmoud Khalil Al-Husary"},
 {id:"ar.minshawi",name:"Mohamed Siddiq Al-Minshawi"},
 {id:"ar.abdurrahmaansudais",name:"Abdurrahman As-Sudais"}
];

export default function AudioPage(){
 const [surah,setSurah]=useState(1);
 const [reciter,setReciter]=useState("ar.alafasy");
 const [repeat,setRepeat]=useState(1);
 const [speed,setSpeed]=useState(1);
 const [ayahs,setAyahs]=useState<AudioAyah[]>([]);
 const [index,setIndex]=useState(0);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 const [playing,setPlaying]=useState(false);
 const [remaining,setRemaining]=useState(1);
 const [rangeStart,setRangeStart]=useState(1);
 const [rangeEnd,setRangeEnd]=useState(1);
 const [repeatRange,setRepeatRange]=useState(false);
 const [shouldAutoplay,setShouldAutoplay]=useState(false);
 const [restored,setRestored]=useState(false);
 const audioRef=useRef<HTMLAudioElement>(null);
 const current=ayahs[index];

 useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("hifznexa-audio-preferences")??"{}");if(saved&&typeof saved==="object"){if(Number.isInteger(saved.surah)&&saved.surah>=1&&saved.surah<=114)setSurah(saved.surah);if(typeof saved.reciter==="string"&&reciters.some(r=>r.id===saved.reciter))setReciter(saved.reciter);if([1,3,5,10].includes(saved.repeat))setRepeat(saved.repeat);if([0.5,0.7,0.85,1].includes(saved.speed))setSpeed(saved.speed);setRestored(true)}}catch{setRestored(true)}},[]);
 useEffect(()=>{if(!restored)return;localStorage.setItem("hifznexa-audio-preferences",JSON.stringify({surah,reciter,repeat,speed}))},[surah,reciter,repeat,speed,restored]);
 useEffect(()=>{
  let active=true;
  async function load(){
   setLoading(true);setError("");setAyahs([]);setIndex(0);setPlaying(false);
   try{
    const response=await fetch(`https://api.alquran.cloud/v1/surah/${surah}/${reciter}`);
    if(!response.ok)throw new Error("Recitation service is temporarily unavailable.");
    const json=await response.json();
    if(json.code!==200||!Array.isArray(json.data?.ayahs))throw new Error("No audio was returned for this reciter.");
    if(active){setAyahs(json.data.ayahs);setRemaining(1);setRangeStart(1);setRangeEnd(json.data.ayahs.length);const saved=Number(localStorage.getItem("hifznexa-audio-ayah-"+surah)??1);setIndex(Number.isInteger(saved)&&saved>=1&&saved<=json.data.ayahs.length?saved-1:0)}
   }catch(e){if(active)setError(e instanceof Error?e.message:"Could not load recitation.");}
   finally{if(active)setLoading(false)}
  }
  void load();
  return ()=>{active=false};
 },[surah,reciter]);

 useEffect(()=>{if(audioRef.current)audioRef.current.playbackRate=speed},[speed,current]);
 useEffect(()=>{if(current)localStorage.setItem("hifznexa-audio-ayah-"+surah,String(current.numberInSurah))},[current,surah]);
 useEffect(()=>{if(!shouldAutoplay||!audioRef.current)return;const audio=audioRef.current;const start=()=>{audio.playbackRate=speed;void audio.play().then(()=>setPlaying(true)).catch(()=>{setPlaying(false);setError("Tap play to continue playback.")});setShouldAutoplay(false)};if(audio.readyState>=2)start();else audio.addEventListener("canplay",start,{once:true});return()=>audio.removeEventListener("canplay",start)},[shouldAutoplay,current,speed]);
 useEffect(()=>{if(ayahs.length&&(index<rangeStart-1||index>=rangeEnd)){setIndex(rangeStart-1);setPlaying(false);audioRef.current?.pause()}},[rangeStart,rangeEnd,ayahs.length]);
 function play(){if(!audioRef.current||!current)return;setRemaining(repeat);void audioRef.current.play().then(()=>setPlaying(true)).catch(()=>setError("Tap play again to start audio."))}
 function handleEnded(){
  if(remaining>1){setRemaining(v=>v-1);if(audioRef.current){audioRef.current.currentTime=0;void audioRef.current.play()}}
  else if(index+1<rangeEnd){setRemaining(repeat);setShouldAutoplay(true);setIndex(v=>v+1)}
  else if(repeatRange&&rangeStart>=1&&rangeStart<=rangeEnd){setRemaining(repeat);setShouldAutoplay(true);setIndex(rangeStart-1)}
  else{setPlaying(false);setRemaining(repeat)}
 }
 function jump(next:number){setShouldAutoplay(false);setIndex(Math.max(0,Math.min(ayahs.length-1,next)));setRemaining(repeat);setPlaying(false);if(audioRef.current)audioRef.current.pause()}
 return <Shell><div className="mx-auto max-w-4xl px-5 py-8 md:px-10">
  <p className="text-sm font-semibold tracking-wide text-emerald-700">QURAN RECITATION</p>
  <h1 className="mt-2 text-3xl font-black">Listen & repeat</h1>
  <p className="mt-2 text-slate-500">Choose a reciter, select a Surah, and repeat each ayah for memorization.</p>
  <div className="mt-6 grid gap-4 sm:grid-cols-2">
   <label className="text-sm font-semibold">Reciter<select value={reciter} onChange={e=>setReciter(e.target.value)} className="control mt-2 w-full rounded-xl p-3">{reciters.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
   <label className="text-sm font-semibold">Surah number (1–114)<input type="number" min="1" max="114" value={surah} onChange={e=>setSurah(Math.max(1,Math.min(114,Number(e.target.value)||1)))} className="control mt-2 w-full rounded-xl p-3"/></label>
  </div>
  <div className="mt-4 grid gap-4 sm:grid-cols-2">
   <label className="text-sm font-semibold">Repeat each ayah<select value={repeat} onChange={e=>{setRepeat(Number(e.target.value));setRemaining(Number(e.target.value))}} className="control mt-2 w-full rounded-xl p-3">{[1,3,5,10].map(n=><option key={n} value={n}>{n} {n===1?"time":"times"}</option>)}</select></label>
   <label className="text-sm font-semibold">Playback speed<select value={speed} onChange={e=>setSpeed(Number(e.target.value))} className="control mt-2 w-full rounded-xl p-3"><option value="1">Normal</option><option value="0.85">0.85×</option><option value="0.7">0.7×</option><option value="0.5">0.5×</option></select></label>
  </div>
  <div className="mt-4 grid gap-4 rounded-2xl border bg-white p-4 sm:grid-cols-2"><label className="text-sm font-semibold">Repeat range start ayah<input type="number" min="1" max={ayahs.length||1} value={rangeStart} onChange={e=>setRangeStart(Math.max(1,Math.min(rangeEnd,Number(e.target.value)||1)))} className="control mt-2 w-full rounded-xl p-3"/></label><label className="text-sm font-semibold">Repeat range end ayah<input type="number" min={rangeStart} max={ayahs.length||1} value={rangeEnd} onChange={e=>setRangeEnd(Math.max(rangeStart,Math.min(ayahs.length||1,Number(e.target.value)||rangeStart)))} className="control mt-2 w-full rounded-xl p-3"/></label><label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={repeatRange} onChange={e=>setRepeatRange(e.target.checked)}/> Loop this ayah range</label><p className="text-xs text-slate-500 sm:col-span-2">Choose a start and end ayah. Turn on loop to repeat the range; otherwise playback stops at the selected end.</p></div>
  <section className="mt-6 rounded-3xl border bg-white p-6 shadow-sm md:p-8">
   <div className="flex items-center gap-3"><span className="rounded-2xl bg-emerald-50 p-3 text-emerald-800"><Headphones/></span><div><p className="font-bold">Ayah player</p><p className="text-xs text-slate-500">{reciters.find(r=>r.id===reciter)?.name}</p></div></div>
   {loading?<p className="py-12 text-center text-sm text-slate-500">Loading recitation…</p>:error?<p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{error}</p>:current?<><div className="py-10 text-center"><p className="text-sm text-slate-500">Surah {surah} · Ayah {current.numberInSurah}</p><p className="mt-3 text-sm text-emerald-700">Repeat {repeat}× · {remaining} remaining</p><div className="mx-auto mt-5 h-1.5 max-w-md overflow-hidden rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-700" style={{width:`${((index+1)/ayahs.length)*100}%`}}/></div></div>
    <audio ref={audioRef} src={current.audio} onCanPlay={()=>{if(shouldAutoplay){void audioRef.current?.play().then(()=>setPlaying(true)).catch(()=>setError("Tap play to continue playback."));setShouldAutoplay(false)}}} onEnded={handleEnded} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setError("This audio track could not be played. Try another reciter.")}/>
    <div className="flex items-center justify-center gap-5"><button aria-label="Previous ayah" onClick={()=>jump(index-1)} disabled={index===0} className="control rounded-full p-3 disabled:opacity-30"><SkipBack/></button><button aria-label={playing?"Pause":"Play"} onClick={()=>{if(playing)audioRef.current?.pause();else play()}} className="rounded-full bg-emerald-900 p-4 text-white"><span className="sr-only">{playing?"Pause":"Play"}</span>{playing?<Pause/>:<Play/>}</button><button aria-label="Next ayah" onClick={()=>jump(index+1)} disabled={index===ayahs.length-1} className="control rounded-full p-3 disabled:opacity-30"><SkipForward/></button></div>
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500"><span>Ayah {index+1} of {ayahs.length}</span><button onClick={()=>jump(0)} className="rounded-lg border px-3 py-2 font-semibold text-emerald-800">Start Surah</button><span>Your listening position is saved on this device.</span></div>
   </>:<p className="py-12 text-center text-sm text-slate-500">Choose a Surah to load recitation.</p>}
  </section>
  <p className="mt-4 text-xs text-slate-400">Audio is streamed from AlQuran Cloud. Availability may vary by reciter and network.</p>
 </div></Shell>
}