import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

type Settings = Record<string,string>;
const Display=createContext<Settings>({});
export const useDisplay=()=>useContext(Display);
const aliases:Settings={'neo-240':'neo','neo-pir':'neo',baron:'bar-on',scl90:'scl-90','scl-90-r':'scl-90'};

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function SiteDisplay({children}:{children:ReactNode}){
  const [settings,setSettings]=useState<Settings>({});
  const {pathname}=useLocation();
  useEffect(()=>{
    if(!SUPABASE_URL||!SUPABASE_KEY)return;
    let mounted=true;
    async function load(){
      try{
        const res=await fetch(`${SUPABASE_URL}/rest/v1/rpc/panah_display`,{
          method:'POST',
          headers:{apikey:SUPABASE_KEY!,Authorization:`Bearer ${SUPABASE_KEY!}`,'Content-Type':'application/json'},
          body:'{}',
        });
        if(!res.ok)return;
        const data=await res.json();
        if(mounted&&data&&typeof data==='object')setSettings(data as Settings);
      }catch{
        // ignore transient network errors
      }
    }
    void load();
    window.addEventListener('focus',load);
    return ()=>{mounted=false;window.removeEventListener('focus',load)};
  },[]);
  const [page,test]=pathname.toLowerCase().split('/').filter(Boolean);
  const pageKey=page==='articles'?'articles-soon':page;
  const unavailable=(['collaboration','articles-soon','assessments'].includes(pageKey)&&settings[pageKey]==='off')||
    (page==='assessments'&&test&&settings[aliases[test]||test]==='off');
  return <Display.Provider value={settings}>
    {settings.banner&&<aside style={{marginTop:'106px',padding:'14px 5%',textAlign:'center',background:'#284337',color:'white',overflowWrap:'anywhere'}}>{settings.banner}</aside>}
    {unavailable?<main className="soon-container"><section className="soon-card glass">
      <h1>این بخش موقتاً در دسترس نیست</h1><Link to="/">بازگشت به پناه</Link>
    </section></main>:children}
  </Display.Provider>;
}
