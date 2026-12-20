import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Activity, Trophy, Ticket, Settings, Search, Plus, Trash2, ShieldCheck, ChartNoAxesCombined, Clock3, AlertTriangle, RefreshCw, Copy, CalendarDays, CircleHelp, Share2, MessageCircle} from 'lucide-react';
import './style.css';

const SPORTS = [{id:'nba',label:'NBA'},{id:'football',label:'Fútbol'}];
const FALLBACK_MARKETS = {
  football:['Remates','Remates a puerta','Faltas cometidas','Faltas recibidas','Tarjetas','Córners','Goles'],
  nba:['Puntos','Rebotes','Asistencias','PRA','Triples','Robos','Tapones']
};

function App(){
 const [sport,setSport]=useState('nba');
 const [tab,setTab]=useState('Partidos');
 const [markets,setMarkets]=useState(FALLBACK_MARKETS);
 const [events,setEvents]=useState([]);
 const [apiStatus,setApiStatus]=useState({mode:'demo',providers:{football:'demo',nba:'demo'}});
 const [loading,setLoading]=useState(false);
 const [query,setQuery]=useState('');
 const [market,setMarket]=useState('Puntos');
 const [player,setPlayer]=useState('');
 const [line,setLine]=useState('');
 const [odds,setOdds]=useState('1.80');
 const [stake,setStake]=useState('10');
 const [risk,setRisk]=useState('Media');
 const [legs,setLegs]=useState([]);
 const [history,setHistory]=useState(()=>JSON.parse(localStorage.getItem('betpro-history-v2')||'[]'));
 const [notice,setNotice]=useState('');
 useEffect(()=>{
   try {
     const match = window.location.hash.match(/(?:^#|&)cup=([^&]+)/);
     if (match) {
       const parsed = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(match[1])))));
       if (Array.isArray(parsed) && parsed.length && parsed.length <= 20) {
         setLegs(parsed.map((item,i)=>({...item,id:Date.now()+i})));
         setTab('Constructor');
         setNotice('Has abierto una combinada compartida. Comprueba sus datos antes de utilizarla.');
       }
     }
   } catch {}
 },[]);

 const load = async () => {
   setLoading(true);
   try {
     const [health,ev,mk]=await Promise.all([
       fetch('/api/health').then(r=>r.json()),
       fetch(`/api/events/${sport}`).then(r=>r.json()),
       fetch(`/api/markets/${sport}`).then(r=>r.json())
     ]);
     setApiStatus(health); setEvents(ev.events||[]); setMarkets(old=>({...old,[sport]:mk.markets||FALLBACK_MARKETS[sport]}));
   } catch(e) {
     setNotice('No se pudo contactar con el servidor. Ejecuta npm run dev para iniciar la aplicación completa.');
     setEvents([]);
   } finally {setLoading(false);}
 };
 useEffect(()=>{load();},[sport]);
 const currentMarkets=markets[sport]||FALLBACK_MARKETS[sport];
 useEffect(()=>{if(!currentMarkets.includes(market))setMarket(currentMarkets[0]);},[sport,markets]);
 const filtered=events.filter(e=>(e.home+' '+e.away+' '+e.league).toLowerCase().includes(query.toLowerCase()));
 const combined=useMemo(()=>legs.reduce((acc,l)=>acc*Number(l.odds),1),[legs]);
 const potential=Number(stake)>0?Number(stake)*combined:0;
 const addLeg=()=>{
   if(!player.trim()||!line.trim()||!(Number(odds)>1)){setNotice('Completa jugador/equipo, línea y cuota decimal superior a 1.');return;}
   setLegs(prev=>[...prev,{id:Date.now(),sport,market,player:player.trim(),line:line.trim(),odds:Number(odds).toFixed(2)}]);
   setPlayer('');setLine('');setNotice('Selección añadida. Recuerda verificar los datos de origen.');
 };
 const save=()=>{
   if(!legs.length){setNotice('Añade alguna selección antes de guardar.');return;}
   const item={date:new Date().toLocaleString('es-ES'),legs,stake:Number(stake),odds:combined.toFixed(2),potential:potential.toFixed(2)};
   const next=[item,...history];setHistory(next);localStorage.setItem('betpro-history-v2',JSON.stringify(next));setNotice('Cupón guardado en el historial de este dispositivo.');
 };
 const copy=()=>{
   const value=legs.map(l=>`${l.player} · ${l.sport==='nba'?'NBA':'Fútbol'} · ${l.market} ${l.line} @${l.odds}`).join('\n');
   if(navigator.clipboard?.writeText) navigator.clipboard.writeText(value).then(()=>setNotice('Cupón copiado.')).catch(()=>setNotice(value));
   else setNotice(value);
 };
 const couponText = () => `BET PRO AI · Combinada compartida\\n` + legs.map((l,i)=>`${i+1}. ${l.player} · ${l.sport==='nba'?'NBA':'Fútbol'} · ${l.market} ${l.line} @${l.odds}`).join('\\n') + `\\nCuota combinada orientativa: ${combined.toFixed(2)}\\nComprueba titulares, bajas y cuotas: este cupón no está verificado.`;
 const shareCoupon = async () => {
   if (!legs.length) { setNotice('Añade selecciones antes de compartir.'); return; }
   const payload = btoa(unescape(encodeURIComponent(JSON.stringify(legs.map(({id,...rest})=>rest)))));
   const url = `${window.location.origin}${window.location.pathname}#cup=${encodeURIComponent(payload)}`;
   try {
     if (navigator.share) await navigator.share({title:'BET PRO AI · Combinada',text:couponText(),url});
     else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(`${couponText()}\\n${url}`); setNotice('Enlace de la combinada copiado.'); }
     else setNotice(`${couponText()}\\n${url}`);
   } catch (e) { if (e?.name !== 'AbortError') setNotice('No se pudo abrir el menú para compartir.'); }
 };
 const shareWhatsApp = () => {
   if (!legs.length) { setNotice('Añade selecciones antes de compartir.'); return; }
   const payload = btoa(unescape(encodeURIComponent(JSON.stringify(legs.map(({id,...rest})=>rest)))));
   const url = `${window.location.origin}${window.location.pathname}#cup=${encodeURIComponent(payload)}`;
   window.open(`https://wa.me/?text=${encodeURIComponent(couponText()+'\\n'+url)}`,'_blank','noopener,noreferrer');
 };
 const sportLabel=sport==='nba'?'NBA':'Fútbol';
 return <div className="shell">
  <aside className="sidebar">
   <div className="brand"><div className="brandmark"><ChartNoAxesCombined/></div><div><b>BET PRO AI</b><small>SPORTS INTELLIGENCE</small></div></div>
   <div className="navtitle">APLICACIÓN</div>
   {[['Partidos',Trophy],['Constructor',Ticket],['Historial',Clock3],['Análisis',Activity],['Conexiones',Settings]].map(([name,Icon])=><button key={name} className={'navitem '+(tab===name?'selected':'')} onClick={()=>setTab(name)}><Icon size={18}/>{name}</button>)}
   <div className="sidebottom"><ShieldCheck size={17}/><div><b>Juego responsable</b><small>Solo análisis. +18.</small></div></div>
  </aside>
  <main className="main">
   <header className="top"><div><div className="eyebrow">TU CENTRO DE ANÁLISIS DEPORTIVO</div><h1>{tab}</h1></div><div className={'status '+(apiStatus.mode==='demo'?'demo':'ready')}><i/>{apiStatus.mode==='demo'?'MODO DEMO':'API CONFIGURADA'}</div></header>
   {notice&&<div className="notice" onClick={()=>setNotice('')}>{notice}<span>×</span></div>}
   {tab==='Partidos'&&<>
    <section className="hero"><div><div className="eyebrow">BET PRO AI · NBA + FÚTBOL</div><h2>Datos claros.<br/><em>Decisiones mejor pensadas.</em></h2><p>Organiza mercados y prepara tus análisis de jugadores. Los eventos de demostración están identificados para no confundirlos con datos en directo.</p><button className="btn primary" onClick={()=>setTab('Constructor')}>Crear combinada <Ticket size={16}/></button></div><div className="heroart"><ChartNoAxesCombined size={92}/></div></section>
    <div className="sportbar"><div className="sporttabs">{SPORTS.map(s=><button key={s.id} className={sport===s.id?'active':''} onClick={()=>setSport(s.id)}>{s.label}</button>)}</div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar equipo o liga"/></div></div>
    <section className="section"><div className="sectionhead"><div><h3>Eventos</h3><p>Calendario y partidos del deporte seleccionado.</p></div><button className="refresh" onClick={load} disabled={loading}><RefreshCw size={15}/>{loading?'Cargando':'Actualizar'}</button></div>
     <div className="data-warning"><AlertTriangle size={16}/><span>{apiStatus.mode==='demo'?'Modo demostración: estos enfrentamientos son ejemplos, no partidos reales ni programación de hoy. Para activar datos reales hay que configurar las claves de los proveedores.':'Conexión configurada. La disponibilidad de cada dato depende del proveedor contratado.'}</span></div>
     <div className="eventgrid">{filtered.length?filtered.map(e=><article className="event" key={e.id}><div className="league">{e.league} <span>· {e.status}</span></div><div className="versus"><b>{e.home}</b><span>VS</span><b>{e.away}</b></div><div className="eventfoot"><span className="demo-tag">EJEMPLO</span><button className="tiny" onClick={()=>{setTab('Constructor');setNotice('Añade manualmente el jugador, mercado y línea que quieras analizar.')}}>Analizar <Plus size={13}/></button></div></article>):<div className="empty">No se encontraron eventos.</div>}</div>
    </section>
   </>}
   {tab==='Constructor'&&<div className="builder">
    <section className="panel"><div className="panelhead"><div><h3>Nueva selección</h3><p>Introduce los datos que quieres incluir.</p></div><Ticket/></div>
     <label>Deporte</label><div className="sporttabs compact">{SPORTS.map(s=><button key={s.id} className={sport===s.id?'active':''} onClick={()=>setSport(s.id)}>{s.label}</button>)}</div>
     <label>Mercado</label><select value={market} onChange={e=>setMarket(e.target.value)}>{currentMarkets.map(m=><option key={m}>{m}</option>)}</select>
     <label>Jugador o equipo</label><input value={player} onChange={e=>setPlayer(e.target.value)} placeholder="Ej. Stephen Curry / Real Madrid"/>
     <div className="twocol"><div><label>Línea / selección</label><input value={line} onChange={e=>setLine(e.target.value)} placeholder="Ej. 20+"/></div><div><label>Cuota decimal</label><input type="number" min="1.01" step=".01" value={odds} onChange={e=>setOdds(e.target.value)}/></div></div>
     <button className="btn primary full" onClick={addLeg}><Plus size={16}/> Añadir al cupón</button>
     <div className="hint"><CircleHelp size={15}/> Este prototipo no verifica automáticamente titulares, lesiones ni cuotas. No introduzcas una selección como confirmada sin comprobarla.</div>
    </section>
    <section className="panel"><div className="panelhead"><div><h3>Mi combinada</h3><p>{legs.length} selecciones</p></div><Ticket/></div>
     {!legs.length?<div className="empty large">Tu cupón está vacío.<small>Añade selecciones desde el formulario.</small></div>:legs.map(l=><div className="leg" key={l.id}><div><b>{l.player}</b><small>{l.sport.toUpperCase()} · {l.market} · {l.line}</small></div><strong>@{l.odds}</strong><button className="delete" onClick={()=>setLegs(v=>v.filter(x=>x.id!==l.id))}><Trash2 size={15}/></button></div>)}
     <label>Perfil de riesgo orientativo</label><div className="riskbar">{['Bajo','Media','Alto'].map(r=><button key={r} className={risk===r?'active':''} onClick={()=>setRisk(r)}>{r}</button>)}</div>
     <label>Importe hipotético (€)</label><input type="number" min="0" value={stake} onChange={e=>setStake(e.target.value)}/>
     <div className="totals"><div><span>Cuota combinada</span><b>{legs.length?combined.toFixed(2):'—'}</b></div><div><span>Retorno bruto potencial</span><b className="green">{legs.length&&Number(stake)>0?potential.toFixed(2)+' €':'—'}</b></div></div>
     <button className="btn primary full" onClick={save}>Guardar cupón</button>
     <button className="btn secondary full" onClick={shareCoupon}><Share2 size={15}/> Compartir combinada / enlace</button>
     <button className="btn secondary full" onClick={shareWhatsApp}><MessageCircle size={15}/> Compartir por WhatsApp</button>
     <button className="btn secondary full" onClick={copy}><Copy size={15}/> Copiar selecciones</button><button className="clear" onClick={()=>setLegs([])}>Vaciar cupón</button>
    </section>
   </div>}
   {tab==='Historial'&&<section className="panel"><div className="panelhead"><div><h3>Historial de cupones</h3><p>Guardado localmente en este navegador.</p></div><Clock3/></div>{history.length?history.map((h,i)=><div className="history" key={i}><b>{h.date}</b><span>{h.legs.length} selecciones · Cuota {h.odds} · Importe {h.stake} €</span><small>Retorno bruto hipotético: {h.potential} €</small></div>):<div className="empty">Todavía no has guardado cupones.</div>}</section>}
   {tab==='Análisis'&&<section className="panel"><h3>Herramientas de cálculo</h3><p className="muted">Cálculos orientativos; no representan una predicción validada.</p><div className="stats"><div><span>Probabilidad implícita</span><b>100 ÷ cuota</b></div><div><span>Cuota combinada</span><b>Producto de cuotas</b></div><div><span>Retorno bruto</span><b>Importe × cuota</b></div><div><span>Probabilidad conjunta</span><b>Requiere supuestos</b></div></div><div className="hint"><AlertTriangle size={15}/> La probabilidad implícita no es la probabilidad real. Las selecciones correlacionadas no deben tratarse como eventos independientes.</div></section>}
   {tab==='Conexiones'&&<section className="panel"><div className="panelhead"><div><h3>Conexiones de datos</h3><p>Estado de los proveedores del servidor.</p></div><Settings/></div>
    <div className="connection"><div><b>Fútbol · API-Football</b><small>Calendario, equipos, alineaciones y estadísticas según plan.</small></div><span className={apiStatus.providers?.football==='configured'?'connected':'notconnected'}>{apiStatus.providers?.football==='configured'?'Configurada':'Sin API Key'}</span></div>
    <div className="connection"><div><b>NBA · API-Basketball</b><small>Partidos, equipos y estadísticas según plan.</small></div><span className={apiStatus.providers?.nba==='configured'?'connected':'notconnected'}>{apiStatus.providers?.nba==='configured'?'Configurada':'Sin API Key'}</span></div>
    <div className="hint"><AlertTriangle size={15}/> No necesitas una clave ahora para probar la aplicación. Para datos reales habrá que crear cuentas en los proveedores, revisar sus planes y añadir las claves al archivo .env del servidor. Nunca pegues una clave secreta en este chat ni en el código del navegador.</div>
    <h3 className="subheading">Cómo activar datos reales</h3><ol className="steps"><li>Crear una cuenta en API-Football y revisar el plan disponible.</li><li>Crear una cuenta en API-Basketball y revisar cobertura y límites.</li><li>Copiar las claves en el archivo .env del servidor.</li><li>Completar los adaptadores del servidor y comprobar los datos devueltos.</li></ol>
   </section>}
   <footer><span>BET PRO AI · Versión 2.0</span><span>Prototipo compartible · Sin apuestas ni dinero · +18</span></footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
