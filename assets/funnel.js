"use strict";
const form=document.querySelector('#funnel'),steps=[...document.querySelectorAll('.step')];
const back=document.querySelector('#back'),next=document.querySelector('#next'),submit=document.querySelector('#submit');
const err=document.querySelector('#error'),bar=document.querySelector('#bar'),label=document.querySelector('#stepLabel');
const fileInput=document.querySelector('#photo_files'),preview=document.querySelector('#photoPreview');
let cur=0, files=[];
const requestId=(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)}));
const val=n=>(form.elements[n]?.value||'').trim();
const project=()=>form.querySelector('input[name=project]:checked')?.value||'';
const projectName=()=>form.querySelector('input[name=project]:checked')?.nextElementSibling?.textContent||'';
const q=new URLSearchParams(location.search).get('leistung');
if(q){const r=form.querySelector(`input[name=project][value="${CSS.escape(q)}"]`);if(r)r.checked=true}

function payload(){
  return {
    // Exakte Felder der vorhandenen App (customer_inquiries.data_json)
    request_id:requestId, project:project(), scope:val('scope'), measure:val('measure'),
    street:val('street'), postal_code:val('postal_code'), city:val('city'), access:val('access'),
    photos:files.length>0, visit_date:val('visit_date')||null,
    first_name:val('first_name'), last_name:val('last_name'), company:val('company'),
    email:val('email'), phone:val('phone'),
    // Sauber getrennte Zusatzfelder für die spätere Brücke
    extensions:{
      photo_attachments:files.map(f=>({file_name:f.name,content_type:f.type,size_bytes:f.size})),
      source:window.NATURBURSCHE_CONFIG.source,
      consent:{given:document.querySelector('#consent').checked,at:new Date().toISOString(),text_version:window.NATURBURSCHE_CONFIG.consentTextVersion},
      preferred_contact:val('preferred_contact'),
      desired_period:val('desired_period')
    }
  };
}
function validate(i){
  if(i===0){if(!project())return 'Bitte eine Leistung auswählen.';if(val('scope').length<10)return 'Bitte das Vorhaben kurz beschreiben (mindestens 10 Zeichen).'}
  if(i===2){if(!/^\d{5}$/.test(val('postal_code')))return 'Bitte eine fünfstellige PLZ eingeben.';if(!val('city'))return 'Bitte den Ort eingeben.'}
  if(i===4){
    if(!val('first_name')||!val('last_name'))return 'Bitte Vor- und Nachnamen eingeben.';
    if(!val('phone')&&!val('email'))return 'Bitte Telefon oder E-Mail angeben.';
    if(val('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email')))return 'Die E-Mail-Adresse sieht nicht vollständig aus.';
    if(val('phone')&&val('phone').replace(/\D/g,'').length<6)return 'Die Telefonnummer sieht zu kurz aus.';
  }
  if(i===5&&!document.querySelector('#consent').checked)return 'Bitte der Verwendung der Angaben zustimmen.';
  return '';
}
function show(i){
  cur=Math.max(0,Math.min(i,steps.length-1));
  steps.forEach((s,j)=>s.classList.toggle('active',j===cur));
  bar.style.width=((cur+1)/steps.length*100)+'%';
  label.textContent=`Schritt ${cur+1} von ${steps.length}`;
  back.hidden=cur===0; next.hidden=cur===steps.length-1; submit.hidden=cur!==steps.length-1;
  err.textContent='';
  if(cur===5){
    const p=payload();
    document.querySelector('#review').textContent=
`${projectName()}
${p.scope}
Ort: ${p.postal_code} ${p.city}${p.street?', '+p.street:''}
Maße: ${p.measure||'nicht angegeben'} · Zufahrt: ${p.access||'nicht angegeben'}
Fotos: ${files.length} · Wunschzeitraum: ${p.extensions.desired_period||'offen'}${p.visit_date?' · Besichtigungswunsch: '+p.visit_date:''}
Kontakt: ${p.first_name} ${p.last_name}${p.company?', '+p.company:''} · ${[p.phone,p.email].filter(Boolean).join(' · ')}`;
  }
  steps[cur].querySelector('legend').setAttribute('tabindex','-1');
  steps[cur].querySelector('legend').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'smooth'});
}
next.addEventListener('click',()=>{const e=validate(cur);if(e){err.textContent=e;return}show(cur+1)});
back.addEventListener('click',()=>show(cur-1));
fileInput.addEventListener('change',()=>{
  err.textContent=''; const picked=[...fileInput.files];
  const ok=['image/jpeg','image/png','image/webp','image/heic','image/heif'];
  if(picked.length>8){err.textContent='Bitte höchstens 8 Fotos auswählen.';fileInput.value='';files=[];preview.innerHTML='';return}
  const bad=picked.find(f=>!ok.includes(f.type)||f.size>10*1024*1024);
  if(bad){err.textContent=`„${bad.name}“ geht nicht: nur JPG, PNG, WebP oder HEIC bis 10 MB.`;fileInput.value='';files=[];preview.innerHTML='';return}
  files=picked; preview.innerHTML='';
  files.forEach(f=>{
    const fig=document.createElement('figure'),img=document.createElement('img'),cap=document.createElement('figcaption');
    img.alt='Ausgewähltes Foto: '+f.name;
    if(['image/jpeg','image/png','image/webp'].includes(f.type))img.src=URL.createObjectURL(f);
    cap.textContent=f.name; fig.append(img,cap); preview.append(fig);
  });
});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(val('website_hp'))return; // Honeypot
  for(let i=0;i<steps.length;i++){const m=validate(i);if(m){show(i);err.textContent=m;return}}
  const p=payload(), endpoint=(window.NATURBURSCHE_CONFIG.intakeEndpoint||'').trim();
  const result=document.querySelector('#result');
  if(!endpoint){
    result.innerHTML='';
    const box=document.createElement('div');box.className='testbox';
    const h=document.createElement('h2');h.textContent='Vorschau: Nichts wurde gesendet.';
    const t=document.createElement('p');t.textContent='Diese Testanfrage ist nicht bei Pascal angekommen. Sie bleibt nur in diesem Browser. Die strukturierte Anfrage im App-Format kann hier heruntergeladen werden.';
    const pre=document.createElement('pre');pre.className='review';pre.textContent=JSON.stringify(p,null,2);
    const a=document.createElement('a');a.className='btn';a.textContent='Testanfrage als JSON herunterladen';
    a.download='naturbursche-testanfrage-'+p.request_id+'.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));
    box.append(h,t,pre,a);result.append(box);box.scrollIntoView({behavior:'smooth'});return;
  }
  submit.disabled=true;submit.textContent='Wird gesendet …';
  try{
    const fd=new FormData();fd.append('payload',JSON.stringify(p));
    files.forEach(f=>fd.append('photos',f,f.name));
    const r=await fetch(endpoint,{method:'POST',body:fd});
    if(!r.ok)throw new Error('Server '+r.status);
    const data=await r.json().catch(()=>({}));
    result.innerHTML='<div class="testbox"><h2>Anfrage eingegangen.</h2><p>Ihre Vorgangsnummer: <strong></strong></p></div>';
    result.querySelector('strong').textContent=data.request_id||p.request_id;
  }catch(_){
    err.textContent='Das Senden hat nicht funktioniert. Bitte erneut versuchen oder direkt anrufen: +49 176 20673822.';
    submit.disabled=false;submit.textContent='Anfrage abschließen';
  }
});
show(0);
