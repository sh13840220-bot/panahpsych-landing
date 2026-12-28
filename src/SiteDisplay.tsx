import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchPublicCached, getCachedSync } from './lib/publicCache';

type Settings = Record<string,string>;
const Display=createContext<Settings>({});
export const useDisplay=()=>useContext(Display);
const aliases:Settings={'neo-240':'neo','neo-pir':'neo',baron:'bar-on',scl90:'scl-90','scl-90-r':'scl-90'};

const DISPLAY_CACHE_KEY = 'display';
const DISPLAY_TTL_MS = 5 * 60 * 1000;

export function SiteDisplay({children}:{children:ReactNode}){
  const [settings,setSettings]=useState<Settings>(() => getCachedSync<Settings>(DISPLAY_CACHE_KEY, undefined, true) ?? {});
  const lastFetchedRef = useRef(0);
  const {pathname}=useLocation();
  useEffect(()=>{
    let mounted=true;
    async function load(force = false){
      const now = Date.now();
      if (!force && lastFetchedRef.current && now - lastFetchedRef.current < DISPLAY_TTL_MS) return;
      lastFetchedRef.current = now;
      try{
        const data = await fetchPublicCached<Settings>({
          key: DISPLAY_CACHE_KEY,
          apiPath: '/api/public/display',
          rpcName: 'panah_display',
          rpcArgs: {},
          ttlMs: DISPLAY_TTL_MS,
          persistSession: true,
          forceRefresh: force,
        });
        if(mounted&&data&&typeof data==='object')setSettings(data);
      }catch{
        // ignore transient network errors
      }
    }
    void load(false);
    const onFocus = () => {
      if (Date.now() - lastFetchedRef.current >= DISPLAY_TTL_MS) {
        void load(true);
      }
    };
    window.addEventListener('focus',onFocus);
    return ()=>{mounted=false;window.removeEventListener('focus',onFocus)};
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
