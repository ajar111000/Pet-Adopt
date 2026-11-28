import {api} from '../../api';
import { useState } from "react";
import { PawPrint, Mail, LockKeyhole, Eye, EyeOff, ArrowLeft, UserRound } from "lucide-react";
import "./Login.css";

export default function Login({ onLogin, onBack }) {
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const submit = async e => {
    e.preventDefault(); setError("");
    if (!form.email.trim() || !form.password.trim() || (mode === "signup" && !form.name.trim())) {
      setError("Please fill in all required fields."); return;
    }
    try { await onLogin(await api(mode === 'signup' ? 'signup' : 'login','POST',form)); } catch(e) { setError(e.message); }
  };
  return <main className="login-page">
    <section className="login-art">
      <button className="login-back" onClick={onBack}><ArrowLeft size={16}/> Back to PetAdopt</button>
      <div className="login-art-copy"><span className="login-paw"><PawPrint size={28}/></span><p className="eyebrow">A LITTLE LOVE CHANGES EVERYTHING</p><h1>Every paw deserves<br/><em>a place to call home.</em></h1><p>Sign in to save pets, explore their stories, and send an adoption inquiry to a shelter.</p></div>
      <div className="login-photo"><img src="https://images.unsplash.com/photo-1552053831-71594a27632d?w=1000" alt="Happy golden retriever"/><div><b>Meet Barnaby</b><span>Waiting for his forever family</span></div></div>
      <small className="login-art-foot">PetAdopt · Connecting hearts and paws</small>
    </section>
    <section className="login-form-side"><form className="login-card" onSubmit={submit}>
      <div className="login-logo"><span><PawPrint size={19}/></span><b>PetAdopt</b></div>
      <p className="eyebrow">ADOPTER ACCOUNT</p><h2>{mode === "signin" ? "Welcome back" : "Create your account"}</h2><p className="login-sub">Personal accounts can browse pets and send adoption inquiries.</p>
      <div className="auth-tabs"><button type="button" className={mode==="signin"?"active":""} onClick={()=>{setMode("signin");setError("");}}>Sign In</button><button type="button" className={mode==="signup"?"active":""} onClick={()=>{setMode("signup");setError("");}}>Sign Up</button></div>
      {mode === "signup" && <label>Full name<div className="login-input-icon"><UserRound size={17}/><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name" autoComplete="name"/></div></label>}
      <label>Email address<div className="login-input-icon"><Mail size={17}/><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" autoComplete="email"/></div></label>
      <label>Password<div className="login-input-icon"><LockKeyhole size={17}/><input type={show?"text":"password"} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password" autoComplete={mode==="signin"?"current-password":"new-password"}/><button type="button" onClick={()=>setShow(!show)} aria-label="Toggle password visibility">{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
      {error && <p className="login-error">{error}</p>}
      <button className="login-submit" type="submit">{mode==="signin"?"Sign In":"Create Account"} <span>→</span></button>
      <p className="login-demo">Adopter accounts can browse, save favourites and submit adoption inquiries. Only administrators can manage pet listings.</p>
    </form></section>
  </main>;
}
