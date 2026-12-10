export const DECADES = [1980, 1990, 2000, 2010];
export function parseCatalogue(input) {
  if (input?.schema_version !== 1 || !Array.isArray(input.titles)) throw new Error('Invalid catalogue envelope');
  const seen = new Set();
  return input.titles.map((item,index)=>{
    if (!item || typeof item.id !== 'string' || !item.id.trim() || seen.has(item.id) ||
        typeof item.title !== 'string' || !item.title.trim() || !Number.isInteger(item.year) ||
        item.year < 1880 || item.year > 2100 || !['movie','tv'].includes(item.kind) ||
        !Array.isArray(item.suppliers) || !item.suppliers.length ||
        !item.suppliers.every(s=>typeof s==='string'&&s.trim()) ||
        (item.genres !== undefined && (!Array.isArray(item.genres)||!item.genres.every(s=>typeof s==='string'))))
      throw new Error('Invalid or duplicate catalogue row '+(index+1));
    seen.add(item.id);
    let poster;
    if (typeof item.poster==='string') {
      try { const url=new URL(item.poster); if(url.protocol==='https:'&&!url.username&&!url.password) poster=url.href; } catch {}
    }
    return {id:item.id,title:item.title,year:item.year,kind:item.kind,suppliers:[...new Set(item.suppliers)],genres:item.genres||[],poster};
  });
}
export function filterCatalogue(titles, {query='',kind='all',decade='all',supplier='',genre=''}={}) {
  const q=query.trim().toLowerCase();
  return titles.filter(t=>(!q||t.title.toLowerCase().includes(q))&&(kind==='all'||t.kind===kind)&&
    (decade==='all'||(decade==='other'?!DECADES.includes(Math.floor(t.year/10)*10):Math.floor(t.year/10)*10===Number(decade)))&&
    (!supplier||t.suppliers.includes(supplier))&&(!genre||t.genres.includes(genre)));
}
export function options(titles,key) { return [...new Set(titles.flatMap(t=>t[key]))].sort((a,b)=>a.localeCompare(b)); }

export const DEFAULT_FILTERS = {query:'',kind:'all',decade:'all',supplier:'',genre:''};
export function sortCatalogue(titles, order='title') {
  return [...titles].sort((a,b)=>{
    const year = order==='oldest' ? a.year-b.year : order==='newest' ? b.year-a.year : 0;
    return year || a.title.localeCompare(b.title) || a.year-b.year || a.id.localeCompare(b.id);
  });
}
export function catalogueStats(titles) {
  return {titles:titles.length,movies:titles.filter(t=>t.kind==='movie').length,tv:titles.filter(t=>t.kind==='tv').length,posters:titles.filter(t=>t.poster).length,libraries:options(titles,'suppliers').length};
}
export function collectionRows(titles) {
  const groups = [
    ['The 90s','1990'],['The 2000s','2000'],['Back to the 80s','1980'],['The 2010s','2010'],['Other years','other']
  ];
  return groups.map(([label,decade])=>({label,decade,items:sortCatalogue(filterCatalogue(titles,{decade}))})).filter(r=>r.items.length);
}
