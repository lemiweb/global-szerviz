(()=>{
 const key='gs-demo-map-v1', ttl=180*86400000;
 function read(){
  try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&saved.at<=Date.now()&&Date.now()-saved.at<ttl)return saved;
   if(saved)localStorage.removeItem(key);
  }catch{}
  return null;
 }
 const pane=document.createElement('aside');
 pane.id='choices';pane.setAttribute('aria-labelledby','choiceTitle');pane.hidden=true;
 pane.innerHTML=`<strong id="choiceTitle">Adatvédelmi beállítások</strong>
 <p>A Google Térkép betöltésekor a Google megkapja az IP-címét. Engedélyezi a térkép betöltését? <a href="tajekoztato.html#sutik">Részletek</a></p>
 <div id="choiceFields" hidden><input hidden type="checkbox" id="optStats"><label><input type="checkbox" id="optMap"> Google Térkép</label></div>
 <div class="choiceRow"><button id="decline">Csak a szükségesek</button><button id="accept">Térkép engedélyezése</button><button id="customize">Beállítások</button></div>`;
 document.body.append(pane);
 const get=id=>document.getElementById(id);
 const slot=get('mapSlot'),placeholder=slot?.firstElementChild,fields=get('choiceFields'),toggle=get('customize');
 let active=read(),opener;
 function apply(){
  const old=window.gsStats;
  window.gsStats=active?.stats===true;
  if(window.gsStats&&!old)window.dispatchEvent(new Event('gs:stats'));
  if(!window.gsStats)try{sessionStorage.removeItem('gs-visit')}catch{}
  if(!slot)return;
  if(active?.map!==true){slot.replaceChildren(placeholder);return}
  if(slot.querySelector('iframe'))return;
  const frame=document.createElement('iframe');
  frame.title='A szerviz térképe';frame.loading='lazy';frame.referrerPolicy='no-referrer';
  frame.src='https://maps.google.com/maps?q=Zr%C3%ADnyi%20utca%207%2C%20H%C3%B3dmez%C5%91v%C3%A1s%C3%A1rhely&z=15&output=embed';
  slot.replaceChildren(frame);
 }
 function show(custom){
  pane.hidden=false;fields.hidden=!custom;
  get('optStats').checked=active?.stats===true;get('optMap').checked=active?.map===true;
  toggle.textContent=custom?'Választás mentése':'Beállítások';
  if(custom)get('optStats').focus({preventScroll:true});
 }
 function save(stats,map){
  active={stats,map,at:Date.now()};
  try{localStorage.setItem(key,JSON.stringify(active))}catch{}
  pane.hidden=true;apply();opener?.focus({preventScroll:true});
 }
 get('decline').onclick=()=>save(false,false);get('accept').onclick=()=>save(false,true);
 toggle.onclick=()=>fields.hidden?show(true):save(get('optStats').checked,get('optMap').checked);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-preferences]');if(b){opener=b;show(true)}});
 pane.onkeydown=e=>{if(e.key==='Escape'){pane.hidden=true;opener?.focus()}};
 function sync(){active=read();apply();pane.hidden=true;if(!active&&slot)show(false)}
 window.addEventListener('storage',e=>{if(!e.key||e.key===key)sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 apply();;
})();
