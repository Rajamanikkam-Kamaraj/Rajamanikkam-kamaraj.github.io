// publications: search, filter, and new papers from ORCID
const list=$('#pubs'), q=$('#q'), more=$('#more'); let f='all', all=false;
function showPubs(){const s=q.value.trim().toLowerCase();let n=0;
  $$('.pub').forEach(p=>{const hit=(f==='all'||p.dataset.kind===f)&&p.textContent.toLowerCase().includes(s);if(hit)n++;p.hidden=!hit||(!all&&!s&&n>8)});
  more.hidden=all||!!s||n<=8;$('#none').hidden=n>0}
q.oninput=showPubs; more.onclick=()=>{all=true;showPubs()};
$$('[data-f]').forEach(b=>b.onclick=()=>{f=b.dataset.f;$$('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));showPubs()}); showPubs();
// ORCID entries that are not separate papers in this list: German edition of the Angewandte paper, and two 2019 proceedings
const skip=['10.1002/ange.8640903','10.35940/ijeat.a1146.1291s419','10.35940/ijitee.b1164.1292s219'];
fetch('https://pub.orcid.org/v3.0/0000-0001-7115-0178/works',{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{
  const known=new Set([...skip,...$$('.pub').map(p=>p.dataset.doi.toLowerCase())]);
  d.group.map(x=>x['work-summary'][0]).forEach(w=>{
    const doi=w['external-ids']?.['external-id']?.find(e=>e['external-id-type']==='doi')?.['external-id-value']?.toLowerCase();
    if(w.type!=='journal-article'||!/^10\.\d{4,9}\/\S+$/.test(doi||'')||known.has(doi))return; known.add(doi);
    const li=document.createElement('li');li.className='pub';li.dataset.doi=doi;
    li.innerHTML='<span class="year"></span><div><h3><a target="_blank" rel="noopener"></a></h3><p><cite></cite></p></div><span class="role">New</span>';
    li.querySelector('.year').textContent=w['publication-date']?.year?.value||'';
    const a=li.querySelector('a');a.href='https://doi.org/'+doi;a.textContent=w.title.title.value.replace(/<[^>]+>/g,'');
    li.querySelector('cite').textContent=w['journal-title']?.value||'';list.prepend(li)});
  $('#pubcount').textContent=$$('.pub').length;showPubs()}).catch(()=>{}); // offline: the built-in list stands
