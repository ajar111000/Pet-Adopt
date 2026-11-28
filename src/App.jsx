import { useState, useEffect } from "react";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import Chatbot from "./components/Chatbot/Chatbot";
import FindPets from "./pages/FindPets/FindPets";
import PetProfile from "./pages/PetProfile/PetProfile";
import ShelterDashboard from "./pages/ShelterDashboard/ShelterDashboard";
import InquiryInbox from "./pages/InquiryInbox/InquiryInbox";
import StaticPage from "./pages/StaticPage/StaticPage";
import AddPet from "./pages/AddPet/AddPet";
import Login from "./pages/Login/Login";
import AdminLogin from "./pages/AdminLogin/AdminLogin";

import "./App.css";

import {api} from './api';
export default function App() {
 const [page,setPage]=useState('find'),[searchTerm,setSearchTerm]=useState(''),[pets,setPets]=useState([]),[selected,setSelected]=useState(null),[saved,setSaved]=useState([]),[user,setUser]=useState(null),[admin,setAdmin]=useState(null),[adoptionHistory,setAdoptionHistory]=useState([]);
 const report=e=>alert(e.message);
 const refresh=async()=>setPets(await api('pets'));
 const session=async profile=>{setUser(profile?.role==='user'?profile:null);setAdmin(profile?.role==='admin'?profile:null);setSaved(profile?await api('saved'):[]);setAdoptionHistory(profile?.role==='admin'?await api('adoptions'):[])};
 useEffect(()=>{refresh().catch(report);api('me').then(session).catch(report)},[]);
 const openPet=p=>{setSelected(p);setPage('profile');window.scrollTo(0,0)};
 const toggleSave=async id=>{if(!user&&!admin){setPage('login');return}try{setSaved(await api('saved','POST',{id}))}catch(e){report(e)}};
 const userLogin=async profile=>{await session(profile);setPage(selected?.status==='Available'?'profile':'find')};
 const adminLogin=async password=>{try{await session(await api('admin/login','POST',{password}));setPage('dashboard');return true}catch{return false}};
 const logout=async()=>{try{await api('logout','POST');await session(null);setPage('find')}catch(e){report(e)}};
 const addPet=async p=>{await api('pets','POST',p);await refresh()};
 const updatePet=async(id,updates)=>{try{await api('pets/'+id,'PATCH',updates);await refresh();setAdoptionHistory(await api('adoptions'))}catch(e){report(e)}};
 const deletePet=async id=>{if(window.confirm('Delete this pet listing permanently?'))try{await api('pets/'+id,'DELETE');await refresh()}catch(e){report(e)}};
  const adminPages = ["dashboard", "roster", "adoptions", "shelter", "analytics", "settings", "addPet", "inquiries"];
  const publicPages = ["find", "profile", "inquiries", "shelters", "foster", "about", "stories", "saved", "login", "adminLogin"];

  // Guard admin-only routes. A normal user cannot open management screens.
  const safePage = adminPages.includes(page) && !admin && !(page === "inquiries" && user) ? "find" : page;

  return <div className="app-shell">
    <Header page={safePage} setPage={p=>{if(p==='inquiries')setSelected(null);setPage(p)}} onSearch={setSearchTerm} savedCount={saved.length} user={user} admin={admin} onLogout={logout}/>
    {safePage === "login" && <Login onLogin={userLogin} onBack={() => setPage("find")}/>}
    {safePage === "adminLogin" && <AdminLogin onLogin={adminLogin} onBack={() => setPage("find")}/>}
    {safePage === "find" && <FindPets pets={pets} initialQuery={searchTerm} onOpen={openPet} saved={saved} onSave={toggleSave}/>}
    {safePage === "profile" && <PetProfile pet={selected} onBack={() => setPage("find")} onAdopt={() => setPage(user ? "inquiries" : "login")} saved={saved.includes(selected?.id)} onSave={toggleSave}/>}
    {admin && adminPages.includes(safePage) && safePage !== "addPet" && safePage !== "inquiries" && <ShelterDashboard pets={pets} setPage={setPage} page={safePage} adoptionHistory={adoptionHistory} onOpen={openPet} onUpdatePet={updatePet} onDeletePet={deletePet} user={admin} admin/>}
    {safePage === "inquiries" && (admin || user) && <InquiryInbox setPage={setPage} admin={admin} pet={selected}/>}
    {safePage === "addPet" && admin && <AddPet onBack={() => setPage("dashboard")} onAdd={addPet}/>}
    {["shelters", "foster", "about", "stories", "saved"].includes(safePage) && <StaticPage page={safePage} pets={pets} saved={saved} onOpen={openPet} setPage={setPage}/>}
    <Footer setPage={setPage}/>
    {safePage !== "login" && safePage !== "adminLogin" && <Chatbot onNavigate={() => setPage(user ? "inquiries" : "login")}/>}
  </div>;
}
