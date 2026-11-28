import { useMemo, useState, useEffect } from "react";
import {
  PawPrint, HeartHandshake, ClipboardList, Stethoscope, ArrowUpRight,
  ArrowDownRight, CalendarDays, Download, Activity, ShieldCheck,
  Clock3, CheckCircle2, AlertCircle, Users, ChevronDown
} from "lucide-react";
import {api} from '../../api';
import Sidebar from "../../components/Sidebar/Sidebar";
import "./AdminOverview.css";

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const money = n => new Intl.NumberFormat("en-US").format(n);

export default function AdminOverview({ pets, setPage, adoptionHistory = [], page = "dashboard" }) {
  const [inquiries,setInquiries]=useState([]);useEffect(()=>{api('inquiries').then(setInquiries).catch(console.error)},[]);
  const now = new Date();
  const adopted = pets.filter(p => p.status === "Adopted");
  const available = pets.filter(p => p.status === "Available");
  const pending = pets.filter(p => p.status === "Pending");
  const care = pets.filter(p => p.condition && p.condition !== "Healthy");
  const monthly = useMemo(() => {
    const year = now.getFullYear();
    return months.map((month,i) => ({
      month,
      count: adoptionHistory.filter(a => {
        const d = new Date(a.adoptedAt);
        return !Number.isNaN(d.getTime()) && d.getFullYear() === year && d.getMonth() === i;
      }).length
    }));
  }, [adoptionHistory]);
  const max = Math.max(4,...monthly.map(m=>m.count));
  const totalRecorded = monthly.reduce((sum,m)=>sum+m.count,0);
  const recent = [...adoptionHistory].sort((a,b)=>new Date(b.adoptedAt)-new Date(a.adoptedAt)).slice(0,5);
  const hasRecordedDates = adoptionHistory.length > 0;
  const shelters = Object.entries(pets.reduce((acc,p)=>{const k=p.shelter||"Independent listing";acc[k]=(acc[k]||0)+(p.status==="Adopted"?1:0);return acc;},{})).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const statCards = [
    {label:"Total listed pets",value:pets.length,meta:"Across all listings",icon:PawPrint,tone:"mint",change:"Live total"},
    {label:"Successfully adopted",value:adopted.length,meta:"Marked as adopted",icon:HeartHandshake,tone:"green",change:"All time"},
    {label:"Available now",value:available.length,meta:"Ready for a new home",icon:ShieldCheck,tone:"blue",change:"Live total"},
    {label:"Pending applications",value:inquiries.filter(i=>["New","In Review","Contacted"].includes(i.status)).length,meta:"Awaiting next step",icon:ClipboardList,tone:"amber",change:"Live total"}
  ];
  const exportCSV = () => {
    const rows = [["Pet","Shelter","Status","Condition","Adopted At"],...pets.map(p=>[p.name,p.shelter||"",p.status||"",p.condition||"",p.adoptedAt||""])];
    const csv = rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    const a=document.createElement("a");a.href=url;a.download="petadopt-admin-report.csv";a.click();URL.revokeObjectURL(url);
  };
  return <div className="admin-console-layout"><Sidebar page={page} setPage={setPage}/><main className="admin-overview">
    <div className="admin-overview-head">
      <div><div className="admin-breadcrumb"><span>PetAdopt</span><b>/</b><span>Admin Console</span><b>/</b><strong>{page==="analytics"?"Analytics":page==="adoptions"?"Adoptions":"Overview"}</strong></div>
        <h1>{page==="analytics"?"Adoption Analytics":page==="adoptions"?"Adoption Overview":"Platform Overview"}</h1>
        <p>Monitor pet listings, adoption progress and shelter activity in one place.</p>
      </div>
      <div className="admin-head-actions"><span className="admin-live"><i/> System operational</span><button className="admin-export" onClick={exportCSV}><Download size={15}/> Export report</button><button className="admin-add" onClick={()=>setPage("addPet")}>＋ Add new pet</button></div>
    </div>
    <div className="admin-welcome-strip"><div className="welcome-icon"><Activity size={19}/></div><div><b>Your platform at a glance</b><span>Numbers update automatically when an administrator changes a pet's status.</span></div><span className="welcome-date"><CalendarDays size={14}/>{now.toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"})}</span></div>
    <section className="admin-kpis">{statCards.map((s,i)=><article className={`admin-kpi ${s.tone}`} key={s.label} style={{animationDelay:`${i*70}ms`}}><div className="kpi-top"><span>{s.label}</span><span className="kpi-icon"><s.icon size={18}/></span></div><strong>{money(s.value)}</strong><div className="kpi-foot"><span>{s.meta}</span><em>{s.change}</em></div><div className="kpi-spark"><span style={{width:`${Math.max(18,Math.min(100,(s.value/Math.max(1,pets.length))*100))}%`}}/></div></article>)}</section>
    <section className="admin-main-grid">
      <article className="admin-panel adoption-chart-panel">
        <div className="admin-panel-head"><div><span className="panel-eyebrow">PERFORMANCE</span><h2>Monthly adoptions</h2><p>Completed adoptions recorded during {now.getFullYear()}</p></div><div className="chart-total"><strong>{totalRecorded}</strong><span>Recorded this year</span></div></div>
        {hasRecordedDates ? <div className="bar-chart" role="img" aria-label="Monthly adoption counts">{monthly.map((m,i)=><div className="bar-column" key={m.month}><div className="bar-value">{m.count||""}</div><div className="bar-track"><div className={`bar-fill ${i===now.getMonth()?"current":""}`} style={{height:`${Math.max(m.count?7:2,(m.count/max)*100)}%`}}/></div><span>{m.month}</span></div>)}</div> : <div className="chart-empty"><div className="empty-chart-icon"><CalendarDays size={23}/></div><b>No dated adoption records yet</b><span>When an admin marks a pet as Adopted, its month will appear here automatically.</span><div className="sample-bars" aria-hidden="true">{[28,42,35,58,47,70,54,80,62,74,48,65].map((h,i)=><i key={i} style={{height:`${h}%`}}/>)}</div><small>Chart preview · real monthly counts start when adoption dates are recorded</small></div>}
        <div className="chart-legend"><span><i/> Completed adoptions</span><span className="chart-note">Based on recorded adoption dates</span></div>
      </article>
      <article className="admin-panel status-panel"><div className="admin-panel-head"><div><span className="panel-eyebrow">INVENTORY</span><h2>Pet status breakdown</h2><p>Current listing status across the platform</p></div></div>
        <div className="status-ring-wrap"><div className="status-ring" style={{"--adopted":`${pets.length?adopted.length/pets.length*100:0}%`,"--pending":`${pets.length?pending.length/pets.length*100:0}%`}}><div><strong>{pets.length}</strong><span>Total pets</span></div></div><div className="status-legend"><div><i className="dot available"/> <span>Available</span><b>{available.length}</b></div><div><i className="dot adopted"/> <span>Adopted</span><b>{adopted.length}</b></div><div><i className="dot pending"/> <span>Pending</span><b>{pending.length}</b></div><div><i className="dot care"/> <span>Needs care</span><b>{care.length}</b></div></div></div>
        <button className="panel-link" onClick={()=>setPage("roster")}>Manage pet roster <ArrowUpRight size={14}/></button>
      </article>
    </section>
    <section className="admin-lower-grid">
      <article className="admin-panel activity-panel"><div className="admin-panel-head"><div><span className="panel-eyebrow">LATEST UPDATES</span><h2>Recent adoptions</h2><p>Latest pets marked as successfully adopted</p></div><button className="text-action" onClick={()=>setPage("adoptions")}>View all <ArrowUpRight size={14}/></button></div>
        {recent.length ? <div className="activity-list">{recent.map((a,i)=><div className="activity-row" key={`${a.petId}-${a.adoptedAt}-${i}`}><div className="activity-avatar"><HeartHandshake size={16}/></div><div className="activity-copy"><b>{a.petName}</b><span>{a.shelter||"Shelter not specified"}</span></div><div className="activity-date"><strong>{new Date(a.adoptedAt).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</strong><span>{new Date(a.adoptedAt).toLocaleDateString(undefined,{year:"numeric"})}</span></div><span className="adopted-pill"><CheckCircle2 size={12}/> Adopted</span></div>)}</div> : <div className="admin-empty-state"><div><HeartHandshake size={22}/></div><b>No completed adoptions recorded yet</b><span>Mark a pet as Adopted in Pet Roster to create the first activity record.</span></div>}
      </article>
      <article className="admin-panel shelter-panel"><div className="admin-panel-head"><div><span className="panel-eyebrow">NETWORK</span><h2>Shelter performance</h2><p>Adopted pets grouped by shelter</p></div><Users size={18}/></div>
        {shelters.length ? <div className="shelter-performance">{shelters.map(([name,count],i)=><div className="shelter-performance-row" key={name}><span className="shelter-rank">{String(i+1).padStart(2,"0")}</span><div className="shelter-name"><b>{name}</b><div><i style={{width:`${Math.max(4,adopted.length?count/adopted.length*100:0)}%`}}/></div></div><strong>{count}</strong></div>)}</div> : <div className="admin-empty-state compact"><div><HouseIcon/></div><b>No shelter records yet</b><span>Add shelter details to pet listings to see performance.</span></div>}
        <button className="panel-link" onClick={()=>setPage("shelter")}>Shelter management <ArrowUpRight size={14}/></button>
      </article>
    </section>
    <div className="admin-bottom-note"><span><AlertCircle size={15}/> Reporting note</span>Monthly charts use real adoption dates recorded from this update onward. Older listings without an adoption date are included in the all-time adopted total, but not assigned to a month.</div>
  </main></div>;
}
function HouseIcon(){return <PawPrint size={22}/>}
