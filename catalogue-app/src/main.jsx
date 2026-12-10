import React,{useEffect,useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {DECADES,parseCatalogue,filterCatalogue,options} from './catalogue.mjs';
import './style.css';
const defaults={query:'',kind:'all',decade:'all',supplier:'',genre:''};
const PAGE=100, ROW=40;
function Poster({item}){
  const [failed,setFailed]=useState(false);
  return <article className="poster"><div className="cover">{item.poster&&!failed?<img alt={item.title} src={item.poster} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<span>{item.title}</span>}</div><strong>{item.title}</strong><small>{item.year} · {item.kind==='tv'?'TV':'Film'}</small></article>;
}
function App(){
  const [titles,setTitles]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[filters,setFilters]=useState(defaults),[page,setPage]=useState(1);
  useEffect(()=>{const controller=new AbortController();fetch('/catalogue.json',{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error('No catalogue imported');return r.json()}).then(data=>{setTitles(parseCatalogue(data));setLoading(false)}).catch(e=>{if(e.name!=='AbortError'){setError(e.message);setLoading(false)}});return()=>controller.abort()},[]);
  const change=(key,value)=>{setFilters(f=>({...f,[key]:value}));setPage(1)};
  const clear=()=>{setFilters(defaults);setPage(1)};
  const suppliers=useMemo(()=>options(titles,'suppliers'),[titles]),genres=useMemo(()=>options(titles,'genres'),[titles]);
  const filtered=useMemo(()=>filterCatalogue(titles,filters),[titles,filters]);
  const isFiltered=Object.keys(defaults).some(k=>defaults[k]!==filters[k]);
  const rows=[...DECADES.map(d=>[String(d),d+'s']),['other','Other years']];
  const row=(decade,label)=>{const items=filterCatalogue(titles,{decade});return items.length>0&&<section key={decade}><div className="section-title"><h2>{label}</h2><button onClick={()=>change('decade',decade)}>View all {items.length.toLocaleString()}</button></div><div className="rail" tabIndex={0} aria-label={label}>{items.slice(0,ROW).map(item=><Poster key={item.id} item={item}/>)}</div></section>};
  return <main><nav><a className="logo" href="/" aria-label="Rewind home">REWIND.</a><div className="tabs">{[['all','Home'],['movie','Movies'],['tv','TV']].map(([k,label])=><button key={k} aria-pressed={filters.kind===k} onClick={()=>change('kind',k)}>{label}</button>)}</div><input type="search" placeholder="Search titles" aria-label="Search titles" value={filters.query} onChange={e=>change('query',e.target.value)}/></nav>
  <header><small>THE CATALOGUE EDITION</small><h1>New model.<br/>Old content.</h1><p>Rediscover the films and television you remember.</p><p>{titles.length.toLocaleString()} indexed titles · {suppliers.length} libraries</p></header>
  <div className="filters"><button aria-pressed={filters.decade==='all'} onClick={()=>change('decade','all')}>All decades</button>{DECADES.map(d=><button key={d} aria-pressed={filters.decade===String(d)} onClick={()=>change('decade',String(d))}>{d}s</button>)}<select aria-label="Library" value={filters.supplier} onChange={e=>change('supplier',e.target.value)}><option value="">All libraries</option>{suppliers.map(s=><option key={s}>{s}</option>)}</select><select aria-label="Genre" value={filters.genre} onChange={e=>change('genre',e.target.value)}><option value="">All genres</option>{genres.map(g=><option key={g}>{g}</option>)}</select><button onClick={clear}>Reset</button></div>
  {loading?<p role="status">Loading catalogue…</p>:error?<p role="status">Catalogue unavailable: {error}. Import an authorised catalogue first.</p>:!titles.length?<p role="status">No catalogue imported yet.</p>:!filtered.length?<p role="status">No matching titles.</p>:isFiltered?<section><h2>{filtered.length.toLocaleString()} matching titles</h2><div className="grid">{filtered.slice((page-1)*PAGE,page*PAGE).map(item=><Poster key={item.id} item={item}/>)}</div><div className="pagination"><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {Math.ceil(filtered.length/PAGE)}</span><button disabled={page*PAGE>=filtered.length} onClick={()=>setPage(p=>p+1)}>Next</button></div></section>:rows.map(([d,label])=>row(d,label))}
  <footer>Catalogue preview only · No streaming rights implied · No playback</footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
