"use client";
import Link from "next/link";
import {useState,type FormEvent} from "react";
import {createClient} from "@/lib/supabase/client";
import {Auth,Field} from "@/components/auth";
import {appPath} from "@/lib/site";

export default function Login(){
 const [email,S]=useState("");const [password,P]=useState("");const [error,E]=useState("");const [message,M]=useState("");const [busy,B]=useState(false);const [reset,R]=useState(false);
 async function submit(e:FormEvent){
  e.preventDefault();B(true);E("");M("");
  try{
   const db=createClient();
   if(reset){const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+appPath("/reset-password/")});if(error)throw error;M("If an account exists for this email, a password reset link has been sent.");}
   else{const {error}=await db.auth.signInWithPassword({email,password});if(error)throw error;window.location.href=appPath("/dashboard/");}
  }catch(x){E(x instanceof Error?x.message:"Request failed");}
  finally{B(false)}
 }
 return <Auth title={reset?"Reset your password":"Welcome back"} sub={reset?"We will email you a secure password reset link.":"Continue your Hifz journey"}>
  <form onSubmit={submit} className="space-y-4"><Field label="Email" type="email" value={email} set={S}/>{!reset&&<Field label="Password" type="password" value={password} set={P}/>}
   {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
   {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
   <button disabled={busy} className="w-full rounded-xl bg-emerald-900 p-3 font-bold text-white">{busy?(reset?"Sending…":"Signing in…"):(reset?"Send reset link":"Sign in")}</button>
  </form>
  <button type="button" onClick={()=>{R(v=>!v);E("");M("");}} className="mt-4 block w-full text-center text-sm font-semibold text-emerald-800">{reset?"Back to sign in":"Forgot password?"}</button>
  <p className="mt-5 text-center text-sm text-slate-500">New here? <Link className="font-bold text-emerald-800" href="/register">Create account</Link></p>
 </Auth>;
}
