"use client";
import {useEffect,useState,type FormEvent} from "react";
import {createClient} from "@/lib/supabase/client";
import {appPath} from "@/lib/site";

export default function ResetPassword(){
 const [ready,setReady]=useState(false);const [password,setPassword]=useState("");const [confirm,setConfirm]=useState("");const [message,setMessage]=useState("Verifying your secure reset link…");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>{
  let live=true;
  (async()=>{
   try{
    const url=new URL(window.location.href);const code=url.searchParams.get("code");
    if(code){const {error}=await createClient().auth.exchangeCodeForSession(code);if(error)throw error;}
    const {data:{session},error}=await createClient().auth.getSession();if(error)throw error;if(!session)throw new Error("This reset link is invalid or expired. Request a new one.");
    if(live){setReady(true);setMessage("Choose a new password for your account.");}
   }catch(e){if(live)setError(e instanceof Error?e.message:"Could not verify reset link.");}
  })();
  return()=>{live=false};
 },[]);
 async function submit(e:FormEvent){e.preventDefault();if(password.length<8){setError("Use at least 8 characters.");return}if(password!==confirm){setError("The passwords do not match.");return}setBusy(true);setError("");try{const {error}=await createClient().auth.updateUser({password});if(error)throw error;setMessage("Password updated. You can now sign in with your new password.");setReady(false);}catch(e){setError(e instanceof Error?e.message:"Password update failed.");}finally{setBusy(false)}}
 return <main className="flex min-h-screen items-center justify-center bg-[#f7f8f4] p-5"><section className="w-full max-w-md rounded-3xl border bg-white p-7 shadow-xl"><a href={appPath("/")} className="text-xl font-black text-emerald-950">HifzNexa.</a><h1 className="mt-8 text-3xl font-black text-emerald-950">Set a new password</h1><p className="mt-2 text-sm text-slate-500">{message}</p>{ready&&<form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-semibold">New password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="control mt-2 w-full rounded-xl p-3"/></label><label className="block text-sm font-semibold">Confirm new password<input required minLength={8} type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} className="control mt-2 w-full rounded-xl p-3"/></label><button disabled={busy} className="w-full rounded-xl bg-emerald-900 p-3 font-bold text-white">{busy?"Updating…":"Update password"}</button></form>}{error&&<p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}<a href={appPath("/login/")} className="mt-5 inline-block text-sm font-bold text-emerald-800">Back to sign in</a></section></main>;
}
