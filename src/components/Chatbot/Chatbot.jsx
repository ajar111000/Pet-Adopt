import { useState } from "react";
import { PawPrint, X, Send, Sparkles, MessageCircle, ArrowRight } from "lucide-react";
import "./Chatbot.css";

const answers = [
 {keys:["adopt","adoption"],answer:"To get started, choose a pet and open their profile. Select the adoption inquiry option and the shelter can guide you through the next steps."},
 {keys:["dog","puppy"],answer:"Dogs need daily exercise, training, fresh water, suitable food and regular veterinary care. Check each dog's profile for their personality and needs."},
 {keys:["cat","kitten"],answer:"Cats need a safe home, fresh water, suitable food, a clean litter tray, playtime and routine veterinary care."},
 {keys:["rabbit"],answer:"Rabbits need spacious safe housing, unlimited hay, fresh water, gentle handling and a rabbit-experienced vet."},
 {keys:["health","vaccine","medical"],answer:"Open a pet profile and check its Health & Medical section. Always ask the shelter to confirm vaccination and medical records."},
 {keys:["shelter","contact","reach","message"],answer:"You can reach a shelter through the pet's profile and the adoption inquiry option. PawPal can guide you, but it does not send messages directly."},
 {keys:["meet","visit"],answer:"Send an adoption inquiry first. The shelter can then discuss whether a meet-and-greet or visit can be arranged."},
 {keys:["hello","hi","hey"],answer:"Hello! 🐾 Looking for a new friend? I can help you explore pets, understand adoption, and learn basic pet care."}
];
const quick=["How do I adopt?","Dog care tips","How can I contact a shelter?"];
export default function Chatbot({onNavigate}){
 const [open,setOpen]=useState(false),[message,setMessage]=useState(""),[chat,setChat]=useState([{from:"bot",text:"Hi! I'm PawPal 🐾 Your PetAdopt guide. Ask me about pets, adoption steps, shelters or basic pet care!"}]);
 const send=(value=message)=>{if(!value.trim())return;const q=value.trim();const hit=answers.find(a=>a.keys.some(k=>q.toLowerCase().includes(k)));const reply=hit?.answer||"I can help with pet profiles, adoption steps, shelters and basic pet care. Try asking how to adopt, about dog or cat care, or how to contact a shelter.";setChat(c=>[...c,{from:"user",text:q},{from:"bot",text:reply}]);setMessage("")};
 return <><div className="chat-hint" onClick={()=>setOpen(true)}><span className="hint-dot"/> Need help adopting?</div><button className="chat-launch" onClick={()=>setOpen(!open)} aria-label="Open PetAdopt assistant">{open?<X/>:<><PawPrint/><Sparkles className="chat-spark"/></>}</button>{open&&<section className="chat-panel"><header><div className="chat-avatar"><PawPrint/></div><div className="chat-heading"><b>PawPal Assistant</b><small><span/> Online guide · PetAdopt</small></div><button className="chat-close" onClick={()=>setOpen(false)} aria-label="Close chat"><X size={18}/></button></header><div className="chat-welcome"><Sparkles size={14}/> Here to help you find a furry friend!</div><div className="chat-messages">{chat.map((m,i)=><div key={i} className={"chat-bubble "+m.from}>{m.text}</div>)}</div>{chat.length===1&&<div className="chat-quick">{quick.map(q=><button key={q} onClick={()=>send(q)}>{q}<ArrowRight size={12}/></button>)}</div>}<div className="chat-contact"><MessageCircle size={14}/> Need a real shelter response? <button onClick={()=>{setOpen(false);onNavigate?.("login")}}>Sign in to contact <ArrowRight size={12}/></button></div><div className="chat-input"><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type your question..."/><button onClick={()=>send()} aria-label="Send message"><Send size={16}/></button></div></section>}</>
}
