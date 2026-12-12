import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';

type Settings = Record<string,string>;
const Display=createContext<Settings>({});
export const useDisplay=()=>useContext(Display);
const aliases:Settings={'neo-240':'neo','neo-pir':'neo',baron:'bar-on',scl90:'scl-90','scl-90-r':'scl-90'};

export function SiteDisplay({children}:{children:ReactNode}){
  const [settings,setSettings]=useState<Settings>({});
  const {pathname}=useLocation();
  useEffect(()=>{
    let mounted=true;
    async function load(){
      const {data,error}=await supabase.rpc('panah_display');
      if(mounted&&!error&&data)setSettings(data);
    }
    void load();
    window.addEventListener('focus',load);
    return ()=>{mounted=false;window.removeEventListener('focus',load)};
  },[]);
  const [page,test]=pathname.toLowerCase().split('/').filter(Boolean);
  const unavailable=(['collaboration','articles-soon','assessments'].includes(page)&&settings[page]==='off')||
    (page==='assessments'&&test&&settings[aliases[test]||test]==='off');
  return <Display.Provider value={settings}>
    {settings.banner&&<aside style={{marginTop:'106px',padding:'14px 5%',textAlign:'center',background:'#284337',color:'white',overflowWrap:'anywhere'}}>{settings.banner}</aside>}
    {unavailable?<main className="soon-container"><section className="soon-card glass">
      <h1>این بخش موقتاً در دسترس نیست</h1><Link to="/">بازگشت به پناه</Link>
    </section></main>:children}
  </Display.Provider>;
}
