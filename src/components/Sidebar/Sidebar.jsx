
import { LayoutDashboard, PawPrint, Inbox, HeartHandshake, Home, BarChart3, Settings, ShieldCheck } from "lucide-react";
import "./Sidebar.css";
const items=[["Overview","dashboard",LayoutDashboard],["Pet Roster","roster",PawPrint],["Inquiry Pipeline","inquiries",Inbox],["Adoptions","adoptions",HeartHandshake],["Shelter Profile","shelter",Home],["Analytics","analytics",BarChart3],["Settings","settings",Settings]];
export default function Sidebar({page,setPage}) {
 return <aside className="dash-sidebar"><div className="shelter-logo"><ShieldCheck/><span><b>PetAdopt Admin</b><small>Platform Administrator</small></span></div><button className="add-pet" onClick={()=>setPage("addPet")}>＋ Add New Pet</button><nav>{items.map(([label,key,Icon])=><button key={key} className={page===key?"selected":""} onClick={()=>setPage(key)}><Icon size={17}/>{label}{key==="inquiries"&&<i>5</i>}</button>)}</nav><div className="sidebar-bottom"><span>◉ Admin Console</span><small>Restricted management access</small></div></aside>;
}
