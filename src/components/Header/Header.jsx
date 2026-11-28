
import { useState } from "react";
import { Search, Heart, Bell, Menu, PawPrint, LogOut, UserRound, ShieldCheck, X } from "lucide-react";
import "./Header.css";
export default function Header({page,setPage,savedCount,user,admin,onLogout,onSearch}) {
 const [term,setTerm]=useState(""); const [menuOpen,setMenuOpen]=useState(false);
 const submitSearch=()=>{onSearch?.(term);setPage("find");setMenuOpen(false)};
 const links=[["Find Pets","find"],["Shelters","shelters"],["Foster Programs","foster"],["About Us","about"],["Stories","stories"]];
 return <header className="site-header">
  <button className="brand" onClick={()=>setPage("find")}><span className="brand-mark"><PawPrint size={20}/></span><b>PetAdopt</b></button>
  <div className="header-search"><Search size={16}/><input value={term} placeholder="Search pets, breeds, or location..." onChange={e=>setTerm(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitSearch()}/><button aria-label="Search" onClick={submitSearch}><Search size={15}/></button></div>
  <nav className={"main-nav "+(menuOpen?"menu-open":"")}>{links.map(([label,key])=><button key={key} className={page===key?"active":""} onClick={()=>{setPage(key);setMenuOpen(false)}}>{label}</button>)}</nav>
  <div className="header-actions">
   {!admin&&<><button className="icon-button" title="Saved pets" onClick={()=>setPage("saved")}><Heart size={19}/>{savedCount>0&&<i>{savedCount}</i>}</button><button className="icon-button" title="Notifications" onClick={()=>setPage(user?"inquiries":"login")}><Bell size={18}/></button></>}
   {admin?<><button className="primary small" onClick={()=>setPage("dashboard")}><ShieldCheck size={14}/> Admin Panel</button><button className="icon-button" title="Admin sign out" onClick={onLogout}><LogOut size={17}/></button></>:user?<><button className="primary small" onClick={()=>setPage("find")}><UserRound size={14}/>{user.name.split(" ")[0]}</button><button className="icon-button" title="Sign out" onClick={onLogout}><LogOut size={17}/></button></>:<><button className="primary small" onClick={()=>setPage("login")}>Sign In</button><button className="admin-entry" onClick={()=>setPage("adminLogin")}>Admin</button></>}
   <button className="mobile-menu" aria-label="Toggle navigation" onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?<X/>:<Menu/>}</button>
  </div>
 </header>;
}
