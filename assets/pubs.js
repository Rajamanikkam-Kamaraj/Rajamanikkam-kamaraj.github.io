// publications: search, filter, and new papers from ORCID
const list=$('#pubs'), q=$('#q'), more=$('#more'); let f='all', all=false, year='';
// one bar per year, counted from the list itself so new ORCID papers are included
function showYears(){const n={};$$('.pub .year').forEach(y=>n[y.textContent]=(n[y.textContent]||0)+1);
  const ys=Object.keys(n).map(Number).filter(Boolean),max=Math.max(...Object.values(n)),box=$('#years');box.textContent='';
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){const c=n[y]||0,b=document.createElement('button');b.disabled=!c;b.setAttribute('aria-pressed',year===String(y));b.setAttribute('aria-label',`${y}: ${c} publication${c===1?'':'s'}`);
    b.innerHTML=`<b>${c}</b><i style="height:${c/max*90}px"></i><span>${y}</span>`;b.onclick=()=>{year=year===String(y)?'':String(y);showPubs();$$('#years button').forEach(x=>x.setAttribute('aria-pressed',x.lastChild.textContent===year));if(year)$('#q').scrollIntoView()};box.append(b)}}
function showPubs(){const s=q.value.trim().toLowerCase();let n=0;
  $$('.pub').forEach(p=>{const hit=(f==='all'||p.dataset.kind===f)&&(!year||p.querySelector('.year').textContent===year)&&p.textContent.toLowerCase().includes(s);if(hit)n++;p.hidden=!hit||(!all&&!s&&!year&&n>8)});
  more.hidden=all||!!s||!!year||n<=8;$('#none').hidden=n>0}
q.oninput=showPubs; more.onclick=()=>{all=true;showPubs()};
$$('[data-f]').forEach(b=>b.onclick=()=>{f=b.dataset.f;$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));showPubs()}); showYears(); showPubs();
// bars grow when they scroll into view
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){e.target.classList.add('seen');o.disconnect()}},{threshold:.25}).observe($('#charts'));
// ORCID entries that are not separate papers in this list: German edition of the Angewandte paper, and two 2019 proceedings
const skip=['10.1002/ange.8640903','10.35940/ijeat.a1146.1291s419','10.35940/ijitee.b1164.1292s219'];
fetch('https://pub.orcid.org/v3.0/0000-0001-7115-0178/works',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{
  const known=new Set([...skip,...$$('.pub').map(p=>p.dataset.doi.toLowerCase())]);
  d.group.map(x=>x['work-summary'][0]).forEach(w=>{
    const doi=w['external-ids']?.['external-id']?.find(e=>e['external-id-type']==='doi')?.['external-id-value']?.toLowerCase();
    if(w.type!=='journal-article'||!/^10\.\d{4,9}\/\S+$/.test(doi||'')||known.has(doi))return; known.add(doi);
    const li=document.createElement('li');li.className='pub';li.dataset.doi=doi;
    li.innerHTML='<span class="year"></span><div><h2><a target="_blank" rel="noopener"></a></h2><p><cite></cite></p></div><span class="role">New</span>';
    li.querySelector('.year').textContent=w['publication-date']?.year?.value||'';
    const a=li.querySelector('a');a.href='https://doi.org/'+doi;a.textContent=w.title.title.value.replace(/<[^>]+>/g,'');
    li.querySelector('cite').textContent=w['journal-title']?.value||'';list.prepend(li)});
  $('#pubcount').textContent=$$('.pub').length;showYears();showPubs()}).catch(()=>{}); // offline: the built-in list stands
// cover loops play only on screen, and never for reduced motion (the poster stays)
const playing=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&!calm?e.target.play().catch(()=>{}):e.target.pause()),{threshold:.2});
$$('video.cover').forEach(v=>playing.observe(v));
