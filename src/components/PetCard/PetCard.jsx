import { Heart, MapPin, ArrowUpRight } from "lucide-react";
import "./PetCard.css";
export default function PetCard({pet,onOpen,saved,onSave}) {
 return <article className="pet-card">
  <div className="pet-card-image" onClick={()=>onOpen(pet)}><img src={pet.image} alt={pet.name}/><span className="availability">{pet.status}</span><button className={"save-pet "+(saved?"saved":"")} onClick={e=>{e.stopPropagation();onSave(pet.id)}}><Heart size={17} fill={saved?"currentColor":"none"}/></button></div>
  <div className="pet-card-body"><div className="pet-card-title"><h3>{pet.name}</h3><span>{pet.age}</span></div><p>{pet.breed} · {pet.gender}</p><small><MapPin size={12}/>{pet.location}</small><div className="trait-row">{pet.traits.slice(0,2).map(t=><span key={t}>{t}</span>)}</div><button className="view-pet" onClick={()=>onOpen(pet)}>View Details <ArrowUpRight size={13}/></button></div>
 </article>
}
