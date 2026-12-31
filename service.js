'use strict';
const byId=id=>document.getElementById(id);
const commonFaults=['Nem kapcsol be','Leáll működés közben','Szokatlan hangot ad','Hibakódot jelez'];
const faults={
 'Mosógép':['Nem engedi le a vizet','Nem centrifugál','Nem vesz fel vizet','Szivárog','Nem melegíti a vizet','Nem nyílik az ajtó'],
 'Szárítógép':['Nem szárít','Nem forog a dob','Nem gyűlik a víz a tartályban'],
 'Mosogatógép':['Nem indul a program','Nem vesz fel vizet','Nem ürít','Nem tisztít megfelelően','Szivárog'],
 'Kávégép':['Nem főz kávét','Nem darál','Szivárog','Nem habosít','Tisztítást igényel'],
 'Villanytűzhely, sütő':['Nem melegít','Egyenetlenül süt','Nem működik a ventilátor'],
 'Főzőlap':['Nem érzékeli az edényt','Nem melegít','Nem reagál az érintésre'],
 'Mikrohullámú sütő':['Nem melegít','Nem forog a tányér'],
 'Porszívó, takarítógép':['Gyenge a szívóerő','Nem tölt','Nem forog a kefe'],
 'Konyhai kisgép':['Nem forog a motor','Nem melegít'],
 'Vasaló':['Nem gőzöl','Nem melegít','Szivárog'],
 'Hajápoló készülék':['Nem melegít','Nem fúj levegőt'],
 'Elektromos kerti gép':['Nem indul a motor','Gyenge a teljesítmény'],
 'Egyéb':[]
};
const makers=[...document.querySelectorAll('.maker')];
const known=makers.map(m=>m.dataset.brand);
const brandKey=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const baseBrands=[...Array.from(document.querySelectorAll('.brands li'),x=>x.textContent),'Bosch','Samsung','Electrolux','LG','AEG','Philips','De’Longhi','Krups','Hoover','Siemens','Miele'];
const brands=[...new Map([...baseBrands,...known].map(b=>[brandKey(b),b])).values()].sort((a,b)=>a.localeCompare(b,'hu'));
for(const img of document.querySelectorAll('.maker img')){
 const fallback=()=>img.replaceWith(document.createTextNode(img.alt));
 img.onerror=fallback;if(img.complete&&!img.naturalWidth)fallback();
}
function options(select,items){for(const item of items)select.add(new Option(item,item))}
const form=byId('ticket'), device=byId('device'),brand=byId('brand'),symptom=byId('symptom'), warranty=byId('wBrand');
options(device,Object.keys(faults));
for(const select of [brand,warranty])options(select,brands.concat('Egyéb'));
function showWarranty(){
 let key=warranty.value;
 makers.forEach((m,i)=>m.hidden=!!key&&known[i]!==key);
 byId('wResult').hidden=!key||known.includes(key);
}
warranty.onchange=showWarranty;
function custom(field){
 const input=byId('custom'+field.id[0].toUpperCase()+field.id.slice(1));
 input.required=field.value==='Egyéb';
 input.disabled=input.parentElement.hidden=!input.required;
}
const selection=f=>f.value==='Egyéb'?byId('custom'+f.id[0].toUpperCase()+f.id.slice(1)).value.trim():f.value;
device.onchange=()=>{
 custom(device);
 symptom.replaceChildren(new Option(device.value?'Válasszon hibajelenséget':'Először válasszon készüléket',''));
 symptom.disabled=!device.value;
 if(device.value)options(symptom,[...faults[device.value],...commonFaults,'Egyéb']);
 custom(symptom);
};
symptom.onchange=()=>custom(symptom);
brand.onchange=()=>{
 custom(brand);
 const hint=byId('warrantyHint');
 hint.hidden=!brand.value;
 const link=document.createElement('a');
 link.href='#garancia';link.className='textlink';
 link.textContent=known.includes(brand.value)?brand.value+' ügyfélszolgálat':'Szervizkereső';
 link.onclick=()=>{warranty.value=brand.value;showWarranty()};
 hint.replaceChildren('Garanciális hiba esetén itt talál segítséget. ',link);
};
const place=byId('place'),town=byId('town');
let settings={fees:[],owner:false,mail:false};
const money=value=>value.toLocaleString('hu-HU')+' Ft';
function updatePrice(){
 const row=settings.fees.find(a=>a[0]===place.value);
 byId('cost').textContent=row?money(row[1]):place.value?'Egyedi egyeztetés':'';
 byId('priceHelp').textContent=row?'A díj csak a kiszállást tartalmazza.':place.value||!settings.fees.length?'Kérjen díjat telefonon a szerviztől.':'Válassza ki, hová kéri a kiszállást.';
}
place.onchange=()=>{updatePrice();town.value=place.value==='Egyéb település'?'':place.value};
function init(){
 settings.fees=['Hódmezővásárhely','Mártély','Székkutas','Algyő','Szeged','Makó','Mindszent','Szentes'].map(town=>[town,10000]);
 byId('afterReport').textContent='Nem indul javítás vagy visszahívás.';
 const names=settings.fees.map(a=>a[0]);
 place.replaceChildren(new Option('Válasszon települést',''));
 options(place,names.concat('Egyéb település'));
 byId('towns').replaceChildren(...names.map(a=>new Option(a,a)));
 place.disabled=false;updatePrice();
 byId('mailHelp').textContent='A minta letölthető. E-mailt nem küldünk.';
}
init();
window.addEventListener('pageshow',e=>{if(e.persisted)init()});
const fields=[...form.querySelectorAll('fieldset')],next=byId('next'),prev=byId('previous'),error=byId('formError'),plate=byId('plate');
let step=0,photoFile=null,photoUrl='',ticketId=crypto.randomUUID(),busy=false;
function renderStep(i,scroll=true){
 step=i;
 fields.forEach((f,j)=>{f.disabled=f.hidden=j!==step});
 [...byId('steps').children].forEach((el,j)=>{el.classList.toggle('active',j<=step);if(j===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 prev.hidden=!i;next.textContent=i===2?'Minta elkészítése':'Tovább';
 error.textContent='';
 if(i===2)byId('review').textContent=[selection(device),selection(brand),selection(symptom),photoFile?'Fotó csatolva':''].filter(Boolean).join(' · ');
 if(scroll){form.scrollIntoView({block:'start'});fields[i].querySelector('select,textarea,input').focus({preventScroll:true})}
}
renderStep(0,false);
prev.onclick=()=>renderStep(step-1);
function clearPhoto(){
 byId('photoConsentBox').hidden=true;
 byId('photoConsent').checked=byId('photoConsent').required=false;
 if(photoUrl)URL.revokeObjectURL(photoUrl);
 photoUrl='';photoFile=null;plate.value='';byId('preview').removeAttribute('src');byId('photoLine').hidden=true;error.textContent='';
}
byId('clearPhoto').onclick=clearPhoto;
plate.onchange=async()=>{
 const file=plate.files[0];if(!file)return;
 clearPhoto();next.disabled=prev.disabled=plate.disabled=true;
 try{
  if(file.size>12*1024*1024||!['image/jpeg','image/webp','image/png'].includes(file.type))throw Error();
  const bitmap=await createImageBitmap(file);
  const ratio=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(bitmap.width*ratio);canvas.height=Math.round(bitmap.height*ratio);
  const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
  photoFile=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88));
  if(!photoFile||photoFile.size>4000000)throw Error();
  byId('preview').src=photoUrl=URL.createObjectURL(photoFile);byId('photoLine').hidden=false;
  byId('photoConsentBox').hidden=false;byId('photoConsent').required=true;
 }catch{clearPhoto();error.textContent='A kép nem olvasható vagy túl nagy. Válasszon legfeljebb 12 MB-os JPG, PNG vagy WebP képet.'}
 finally{next.disabled=prev.disabled=plate.disabled=false}
};
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 for(const el of fields[step].querySelectorAll('input:required:not(:disabled)')){
  if(!el.value.trim()){error.textContent='Töltse ki a kötelező mezőket.';el.focus();return}
 }
 if(step<2)return renderStep(step+1);
 const ref='DEMO-'+ticketId.slice(0,6).toUpperCase();
 const summary=['Global Szerviz – BEMUTATÓ',ref,byId('review').textContent,town.value,byId('notes').value,'A bejelentést nem küldtük el.'].join('\n');
 byId('reference').textContent=ref;
 byId('delivery').textContent='A szerviz nem kapott adatokat.';
 const link=byId('download');link.href=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));link.download=ref+'.txt';
 form.hidden=true;byId('success').hidden=false;byId('success').focus();clearPhoto();
};
byId('restart').onclick=()=>{
 URL.revokeObjectURL(byId('download').href);form.reset();ticketId=crypto.randomUUID();byId('success').hidden=true;form.hidden=false;renderStep(0);device.onchange();brand.onchange();place.onchange();
};
