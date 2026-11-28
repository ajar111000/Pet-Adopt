
import { PawPrint, ShieldCheck } from "lucide-react";
import "./Footer.css";
export default function Footer({setPage}) {
 return <footer className="footer"><div className="footer-brand"><PawPrint size={19}/><b>PetAdopt</b><span>© 2025 PetAdopt Platform. Connecting shelter companions with caring families.</span></div><div className="footer-links"><button onClick={()=>setPage?.("find")}>Browse Pets</button><button onClick={()=>setPage?.("shelters")}>Shelters</button><button onClick={()=>setPage?.("foster")}>Foster Network</button><button onClick={()=>setPage?.("about")}>About Us</button><button onClick={()=>setPage?.("stories")}>Stories</button><button className="footer-admin" onClick={()=>setPage?.("adminLogin")}><ShieldCheck size={13}/> Admin Portal</button></div></footer>;
}
