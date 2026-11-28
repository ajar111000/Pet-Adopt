import { useState } from "react";
import { PawPrint, LockKeyhole, Eye, EyeOff, ShieldCheck, ArrowLeft } from "lucide-react";
import "./AdminLogin.css";
export default function AdminLogin({ onLogin, onBack }) {
  const [password,setPassword]=useState(""); const [show,setShow]=useState(false); const [error,setError]=useState("");
  const submit=async e=>{e.preventDefault();setError("");if(!await onLogin(password))setError("Incorrect administrator password.");};
  return <main className="admin-login-page"><button className="admin-back" onClick={onBack}><ArrowLeft size={16}/> Back to website</button><form className="admin-login-card" onSubmit={submit}><div className="admin-shield"><ShieldCheck size={29}/></div><span className="admin-kicker">RESTRICTED ACCESS</span><h1>Admin Portal</h1><p>Authorized PetAdopt administrators only.</p><label>Administrator password<div className="admin-password"><LockKeyhole size={17}/><input type={show?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter admin password"/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{error&&<small className="admin-error">{error}</small>}<button className="admin-submit">Secure Admin Sign In <span>→</span></button><small className="admin-note">Admin access is separate from normal adopter accounts.</small></form></main>;
}
