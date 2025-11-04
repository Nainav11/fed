/* =========================
   RealEstatePro – Frontend
   ========================= */
const $  = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);

const LS = {
  PROPS: 'rep_props_v2',
  USER : 'rep_user_v2',
  FAVS : 'rep_favs_v2',
  COMP : 'rep_comp_v2'
};

/* ---------- Data ---------- */
const SEED = [
  {id:'p1', title:'Luxury Apartment near MG Road', city:'Bengaluru', neighborhood:'MG Road', price:12500000, area:1420, year:2019, type:'Apartment', bhk:'3', status:'Ready to Move', furnishing:'Semi-Furnished', amenities:['Parking','Gym','Lift'], image:'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?q=80&w=1600&auto=format&fit=crop', desc:'East-facing 3BHK with city view.'},
  {id:'p2', title:'Villa with Private Garden', city:'Hyderabad', neighborhood:'Gachibowli', price:22000000, area:2600, year:2018, type:'Villa', bhk:'4', status:'Resale', furnishing:'Fully Furnished', amenities:['Garden','Parking','Security'], image:'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop', desc:'Corner plot, landscaped garden, modular kitchen.'},
  {id:'p3', title:'Independent House – Quiet Street', city:'Jaipur', neighborhood:'Vaishali Nagar', price:5500000, area:1350, year:2015, type:'Independent House', bhk:'2', status:'Resale', furnishing:'Unfurnished', amenities:['Parking'], image:'https://images.unsplash.com/photo-1599423300746-b62533397364?q=80&w=1600&auto=format&fit=crop', desc:'Cozy home close to market & hospital.'},
  {id:'p4', title:'Penthouse with Terrace', city:'Mumbai', neighborhood:'Andheri West', price:38000000, area:2100, year:2021, type:'Penthouse', bhk:'3', status:'Ready to Move', furnishing:'Fully Furnished', amenities:['Pool','Gym','Parking'], image:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=1600&auto=format&fit=crop', desc:'Sea breeze terrace & premium club access.'},
  {id:'p5', title:'Studio for Young Professionals', city:'Pune', neighborhood:'Kharadi', price:3800000, area:520, year:2022, type:'Studio', bhk:'1', status:'New Launch', furnishing:'Semi-Furnished', amenities:['Lift','Security'], image:'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=1600&auto=format&fit=crop', desc:'Compact studio with balcony & workspace.'},
  {id:'p6', title:'Grade-A Office Space', city:'Gurugram', neighborhood:'Cyber City', price:45000000, area:3500, year:2017, type:'Office Space', bhk:'-', status:'Ready to Move', furnishing:'Unfurnished', amenities:['Power Backup','Parking','Security'], image:'https://images.unsplash.com/photo-1507208773393-40d9fc670acf?q=80&w=1600&auto=format&fit=crop', desc:'Open floor plan with 2 meeting rooms.'},
  {id:'p7', title:'Plot near IT Park', city:'Chandigarh', neighborhood:'Rajiv Gandhi Tech Park', price:7500000, area:1800, year:2014, type:'Plot/Land', bhk:'-', status:'Resale', furnishing:'Unfurnished', amenities:[''], image:'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop', desc:'North-facing plot with 30ft road.'},
  {id:'p8', title:'Skyline View Apartment', city:'Delhi', neighborhood:'Dwarka', price:9800000, area:1280, year:2020, type:'Apartment', bhk:'2', status:'Ready to Move', furnishing:'Fully Furnished', amenities:['Gym','Parking','Lift'], image:'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=1600&auto=format&fit=crop', desc:'High-floor unit with sunlight all day.'}
];

function loadProps(){
  const raw = localStorage.getItem(LS.PROPS);
  if(!raw){ localStorage.setItem(LS.PROPS, JSON.stringify(SEED)); return SEED.slice(); }
  try{ return JSON.parse(raw); }catch{ return SEED.slice(); }
}
function saveProps(list){ localStorage.setItem(LS.PROPS, JSON.stringify(list)); }

function getUser(){ try{return JSON.parse(localStorage.getItem(LS.USER))||null;}catch{return null;} }
function setUser(u){ if(u) localStorage.setItem(LS.USER, JSON.stringify(u)); else localStorage.removeItem(LS.USER); }

function showToast(msg){
  const t = $('#toast'); if(!t) return;
  t.textContent = msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'), 1500);
}

/* ---------- Login Page ---------- */
if($('#loginForm')){
  $('#loginForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const role  = $('#loginRole').value;
    if(!email || !role) return;
    setUser({email, role});
    if(role==='seller') location.href = 'seller.html';
    else location.href = 'buyer.html';
  });
}

/* ---------- Shared: logout + user label ---------- */
if($('#logoutBtn')){
  $('#logoutBtn').addEventListener('click', ()=>{
    setUser(null); location.href = 'index.html';
  });
}
if($('#navUser')){
  const u = getUser(); if(u) $('#navUser').textContent = `${u.role.toUpperCase()} • ${u.email}`;
}

/* ---------- Seller Page ---------- */
let editId = null;

function renderSeller(){
  const u = getUser();
  if(!u || u.role!=='seller'){ location.href='index.html'; return; }

  const all = loadProps();
  const mine = all.filter(p=>p.owner===u.email);
  const wrap = $('#sellerListings'); if(!wrap) return;
  $('#sellerCount').textContent = `${mine.length} listing(s)`;

  wrap.innerHTML = '';
  mine.forEach(p => wrap.appendChild(propertyCard(p, {seller:true})));
}

if($('#sellerForm')){
  $('#sellerForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const u = getUser(); if(!u){ location.href='index.html'; return; }

    const prop = {
      id: editId || 'id_'+Math.random().toString(36).slice(2,9),
      title: $('#s-title').value.trim(),
      city: $('#s-city').value.trim(),
      neighborhood: $('#s-neighborhood').value.trim(),
      price: Number($('#s-price').value),
      area: Number($('#s-area').value),
      year: Number($('#s-year').value),
      type: $('#s-type').value,
      bhk: $('#s-bhk').value,
      status: $('#s-status').value,
      furnishing: $('#s-furnishing').value,
      amenities: $('#s-amenities').value.split(',').map(a=>a.trim()).filter(Boolean),
      image: $('#s-image').value.trim(),
      desc: $('#s-desc').value.trim(),
      owner: u.email,
      createdAt: Date.now()
    };

    const list = loadProps();
    const i = list.findIndex(x=>x.id===prop.id);
    if(i>-1){ list[i]=prop; showToast('Listing updated'); }
    else { list.unshift(prop); showToast('Listing added'); }
    saveProps(list);

    e.target.reset();
    editId = null;
    $('#saveListingBtn').textContent = 'Add Listing';
    renderSeller();
  });

  renderSeller();
}

/* ---------- Buyer Page ---------- */
let compareSel = JSON.parse(localStorage.getItem(LS.COMP) || '[]'); // array of ids
function setCompare(arr){ compareSel = arr.slice(0,3); localStorage.setItem(LS.COMP, JSON.stringify(compareSel)); renderCompareBar(); }

function renderBuyer(){
  const grid = $('#buyerGrid'); if(!grid) return;

  // read filters
  const q = $('#f-text').value.trim().toLowerCase();
  const type = $('#f-type').value, bhk = $('#f-bhk').value, status = $('#f-status').value, furn = $('#f-furnishing').value;
  const minp = Number($('#f-minp').value || 0), maxp = Number($('#f-maxp').value || 1e15);
  const sort = $('#f-sort').value;

  let list = loadProps().filter(p=>{
    const text = `${p.city} ${p.neighborhood} ${p.title}`.toLowerCase();
    return text.includes(q)
      && (!type || p.type===type)
      && (!bhk  || p.bhk===bhk)
      && (!status || p.status===status)
      && (!furn || p.furnishing===furn)
      && p.price>=minp && p.price<=maxp;
  });

  list.sort((a,b)=>{
    if(sort==='priceAsc') return a.price-b.price;
    if(sort==='priceDesc') return b.price-a.price;
    if(sort==='areaDesc') return b.area-a.area;
    return (b.createdAt||0)-(a.createdAt||0);
  });

  grid.innerHTML='';
  list.forEach(p=>grid.appendChild(propertyCard(p, {buyer:true})));
  $('#resultCount').textContent = `${list.length} home(s)`;

  // live filters
  ['f-text','f-type','f-bhk','f-status','f-furnishing','f-minp','f-maxp','f-sort'].forEach(id=>{
    $('#'+id).oninput = ()=>renderBuyer();
  });
  $('#f-clear').onclick = ()=>{
    ['f-text','f-type','f-bhk','f-status','f-furnishing','f-minp','f-maxp','f-sort'].forEach(id=>{
      const el = $('#'+id);
      if(el.tagName==='SELECT') el.selectedIndex=0; else el.value='';
    });
    renderBuyer();
  };

  renderCompareBar();
}
renderBuyer();

/* ---------- Card Component ---------- */
function propertyCard(p, {seller=false, buyer=false}={}){
  const card = document.createElement('div');
  card.className = 'card overflow-hidden';

  const favStore = JSON.parse(localStorage.getItem(LS.FAVS) || '{}');
  const u = getUser(); const key = u?.email || '_guest_';
  favStore[key] = favStore[key] || [];
  const isFav = favStore[key].includes(p.id);

  card.innerHTML = `
    <img class="w-full h-48 object-cover" src="${p.image}" alt="${p.title}">
    <div class="p-4">
      <div class="flex items-start justify-between gap-2">
        <div>
          <h3 class="font-semibold text-lg">${p.title}</h3>
          <p class="text-slate-500 text-sm">${p.city} • ${p.neighborhood}</p>
        </div>
        <div class="font-bold text-blue-700">${money(p.price)}</div>
      </div>

      <div class="flex flex-wrap gap-2 my-3">
        <span class="tag">${p.type}</span>
        ${p.bhk && p.bhk!=='-' ? `<span class="tag">${p.bhk} BHK</span>` : ''}
        <span class="tag">${p.area} sqft</span>
        <span class="tag">${p.status}</span>
        <span class="tag">${p.furnishing}</span>
      </div>

      <div class="flex gap-2">
        <button class="btn-ghost" data-act="details">🔎 Details</button>
        ${buyer ? `<button class="btn-ghost ${isFav?'!bg-rose-50 !border-rose-200 text-rose-600':''}" data-act="fav">❤️ ${isFav?'Saved':'Save'}</button>
        <button class="btn-primary" data-act="compare">📊 Compare</button>`:''}
        ${seller ? `<button class="btn-ghost" data-act="edit">✏️ Edit</button>
        <button class="btn-ghost" data-act="delete">🗑️ Delete</button>`:''}
      </div>

      ${p.owner && seller===false ? `<p class="text-xs text-slate-500 mt-2">Listed by: ${p.owner}</p>`:''}
    </div>
  `;

  // actions
  card.querySelector('[data-act="details"]').onclick = ()=>openDetails(p);

  if(buyer){
    card.querySelector('[data-act="fav"]').onclick = ()=>{
      const store = JSON.parse(localStorage.getItem(LS.FAVS) || '{}');
      const key = getUser()?.email || '_guest_';
      store[key] = store[key] || [];
      const i = store[key].indexOf(p.id);
      if(i>-1) store[key].splice(i,1); else store[key].push(p.id);
      localStorage.setItem(LS.FAVS, JSON.stringify(store));
      renderBuyer();
      showToast(i>-1?'Removed from favorites':'Saved to favorites');
    };
    card.querySelector('[data-act="compare"]').onclick = ()=>{
      const sel = compareSel.slice();
      const i = sel.indexOf(p.id);
      if(i>-1) sel.splice(i,1);
      else if(sel.length>=3) { showToast('You can compare up to 3'); return; }
      else sel.push(p.id);
      setCompare(sel);
      showToast('Updated compare list');
    };
  }

  if(seller){
    card.querySelector('[data-act="edit"]').onclick = ()=>startEdit(p);
    card.querySelector('[data-act="delete"]').onclick = ()=>{
      if(!confirm('Delete this listing?')) return;
      const after = loadProps().filter(x=>x.id!==p.id);
      saveProps(after); renderSeller(); showToast('Listing deleted');
    };
  }

  return card;
}

/* ---------- Details Modal ---------- */
function openDetails(p){
  const dlg = $('#detailsDialog'); if(!dlg) return;
  dlg.innerHTML = `
    <img src="${p.image}" class="w-full h-64 object-cover">
    <div class="p-5 space-y-2">
      <h2 class="text-xl font-bold">${p.title}</h2>
      <p class="text-slate-600">${p.city} • ${p.neighborhood}</p>
      <div class="font-extrabold text-blue-700">${money(p.price)}</div>
      <div class="flex flex-wrap gap-2">
        <span class="tag">${p.type}</span>
        ${p.bhk && p.bhk!=='-' ? `<span class="tag">${p.bhk} BHK</span>` : ''}
        <span class="tag">${p.area} sqft</span>
        <span class="tag">Built ${p.year}</span>
        <span class="tag">${p.status}</span>
        <span class="tag">${p.furnishing}</span>
      </div>
      <p class="pt-2">${p.desc||''}</p>
      <p class="text-sm text-slate-600">Amenities: ${p.amenities?.filter(Boolean).join(', ') || '—'}</p>
      <div class="text-right pt-2">
        <form method="dialog"><button class="btn-ghost">Close</button></form>
      </div>
    </div>
  `;
  dlg.showModal();
}

/* ---------- Compare Bar & Modal ---------- */
function renderCompareBar(){
  const bar = $('#compareBar'); if(!bar) return;
  const list = compareSel.map(id => loadProps().find(p=>p.id===id)).filter(Boolean);
  if(list.length===0){ bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');

  const selWrap = $('#compareSel'); selWrap.innerHTML='';
  list.forEach(p=>{
    const pill = document.createElement('div');
    pill.className = 'flex items-center gap-2 border border-slate-200 rounded-full pl-1 pr-2 py-1 bg-white';
    pill.innerHTML = `<img src="${p.image}" class="w-8 h-8 object-cover rounded-lg">
                      <span class="text-sm">${p.city} • ${p.bhk||''} ${p.type}</span>
                      <button class="text-rose-600 text-lg leading-none">×</button>`;
    pill.querySelector('button').onclick = ()=>{ setCompare(compareSel.filter(id=>id!==p.id)); };
    selWrap.appendChild(pill);
  });

  $('#compareClear').onclick = ()=> setCompare([]);
  $('#compareGo').onclick = ()=> openCompareDialog(list);
}

function openCompareDialog(list){
  const dlg = $('#compareDialog');
  const row = (label, getter) => `<tr class="border-t"><th class="text-left px-3 py-2 bg-slate-50">${label}</th>${list.map(getter).map(v=>`<td class="px-3 py-2">${v}</td>`).join('')}</tr>`;
  dlg.innerHTML = `
    <div class="p-4 overflow-auto">
      <table class="min-w-full text-sm">
        <thead><tr><th class="w-40"></th>${list.map(()=>'<th></th>').join('')}</tr></thead>
        <tbody>
          <tr>
            <th></th>
            ${list.map(p=>`<td class="align-top">
              <img class="w-64 h-40 object-cover rounded-xl" src="${p.image}">
              <div class="font-semibold mt-1">${p.title}</div>
              <div class="text-slate-600">${p.city} • ${p.neighborhood}</div>
              <div class="font-bold text-blue-700 mt-1">${money(p.price)}</div>
            </td>`).join('')}
          </tr>
          ${row('Type', p=>p.type)}
          ${row('BHK', p=>p.bhk)}
          ${row('Area', p=>`${p.area} sqft`)}
          ${row('Year', p=>p.year)}
          ${row('Status', p=>p.status)}
          ${row('Furnishing', p=>p.furnishing)}
          ${row('Amenities', p=>p.amenities?.filter(Boolean).join(', ') || '—')}
        </tbody>
      </table>
      <div class="text-right pt-3">
        <form method="dialog"><button class="btn-ghost">Close</button></form>
      </div>
    </div>
  `;
  dlg.showModal();
}

/* ---------- Seller edit helper ---------- */
function startEdit(p){
  editId = p.id;
  $('#s-title').value = p.title; $('#s-city').value = p.city; $('#s-neighborhood').value = p.neighborhood;
  $('#s-price').value = p.price; $('#s-area').value = p.area; $('#s-year').value = p.year;
  $('#s-type').value = p.type; $('#s-bhk').value = p.bhk; $('#s-status').value = p.status;
  $('#s-furnishing').value = p.furnishing; $('#s-amenities').value = (p.amenities||[]).join(', ');
  $('#s-image').value = p.image; $('#s-desc').value = p.desc || '';
  $('#saveListingBtn').textContent = 'Update Listing';
  window.scrollTo({top:0, behavior:'smooth'});
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', ()=>{
  // Ensure seed exists
  loadProps();

  // Render per page
  if($('#sellerListings')) renderSeller();
  if($('#buyerGrid')) renderBuyer();
});
