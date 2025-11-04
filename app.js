// -------- Utilities --------
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
const money = (n) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR', maximumFractionDigits:0}).format(n);

// LocalStorage keys
const LS_KEYS = {
  PROPS: 're_props_v1',
  USER : 're_user_v1',
  FAVS : 're_favs_v1',
  COMP : 're_comp_v1'
};

// Basic router
function goto(hash){ location.hash = hash; }
function route(){
  const hash = location.hash || '#/buyer';
  const params = new URLSearchParams(hash.split('?')[1] || '');
  // views
  ['login','seller','buyer','compare'].forEach(v => $(`#view-${v}`).classList.add('hidden'));
  if(hash.startsWith('#/login')) $('#view-login').classList.remove('hidden');
  else if(hash.startsWith('#/seller')) $('#view-seller').classList.remove('hidden');
  else if(hash.startsWith('#/compare')) $('#view-compare').classList.remove('hidden');
  else $('#view-buyer').classList.remove('hidden');

  // special cases
  if(hash.startsWith('#/buyer')) renderBuyer(params);
  if(hash.startsWith('#/seller')) renderSeller();
  if(hash.startsWith('#/compare')) renderCompare();
  updateNav();
}

// Seed data (only once)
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
  const raw = localStorage.getItem(LS_KEYS.PROPS);
  if(!raw){
    localStorage.setItem(LS_KEYS.PROPS, JSON.stringify(SEED));
    return SEED.slice();
  }
  try{ return JSON.parse(raw); }catch{ return SEED.slice(); }
}
function saveProps(list){ localStorage.setItem(LS_KEYS.PROPS, JSON.stringify(list)); }

function currentUser(){
  try{ return JSON.parse(localStorage.getItem(LS_KEYS.USER)) || null; }catch{ return null; }
}
function setUser(u){ if(u) localStorage.setItem(LS_KEYS.USER, JSON.stringify(u)); else localStorage.removeItem(LS_KEYS.USER); updateNav(); }

function showToast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 1600);
}

function updateNav(){
  const u = currentUser();
  const cur = $('#currentUser');
  const loginBtn = $('#loginBtn');
  const logoutBtn = $('#logoutBtn');

  if(u){
    cur.textContent = `${u.role.toUpperCase()} · ${u.email}`;
    loginBtn.classList.add('hidden');
    logoutBtn.classList.remove('hidden');
  }else{
    cur.textContent = '';
    loginBtn.classList.remove('hidden');
    logoutBtn.classList.add('hidden');
  }
}

// -------- Login --------
$('#loginForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = $('#loginEmail').value.trim();
  const role = $('#loginRole').value;
  if(!email || !role) return;

  setUser({ email, role });
  showToast(`Logged in as ${role}`);
  goto(role === 'seller' ? '#/seller' : '#/buyer');
});
$('#logoutBtn')?.addEventListener('click', ()=>{
  setUser(null);
  showToast('Logged out');
  goto('#/login');
});

// route buttons
$$('[data-route]').forEach(btn => btn.addEventListener('click', ()=>goto(btn.dataset.route)));

// -------- Seller --------
function renderSeller(){
  const u = currentUser();
  if(!u || u.role!=='seller'){ showToast('Login as Seller'); goto('#/login'); return; }

  // list your own listings (by owner = email) + allow edit/delete
  const list = loadProps().filter(p => p.owner === u.email);
  $('#sellerCount').textContent = `${list.length} listing(s)`;

  const wrap = $('#sellerListings'); wrap.innerHTML = '';
  list.forEach(p=>{
    wrap.appendChild(propCard(p, {showOwner:false, compact:true, seller:true}));
  });
}

// add / edit listing
let editId = null;
$('#sellerForm')?.addEventListener('submit', (e)=>{
  e.preventDefault();
  const u = currentUser();
  if(!u || u.role!=='seller'){ showToast('Login as Seller'); return; }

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

  // basic validation
  if(!prop.title || !prop.city || !prop.image || !prop.price){ showToast('Please fill required fields'); return; }

  const all = loadProps();
  const idx = all.findIndex(x=>x.id===prop.id);
  if(idx>-1){ all[idx] = prop; showToast('Listing updated'); }
  else{ all.unshift(prop); showToast('Listing added'); }
  saveProps(all);

  // reset
  e.target.reset();
  editId = null;
  $('#saveListingBtn').textContent = 'Add Listing';
  renderSeller();
});

// -------- Buyer --------
let compareSel = JSON.parse(localStorage.getItem(LS_KEYS.COMP) || '[]'); // array of ids
function setCompare(arr){ compareSel = arr.slice(0,3); localStorage.setItem(LS_KEYS.COMP, JSON.stringify(compareSel)); renderCompareBar(); }

function renderBuyer(params = new URLSearchParams()){
  // If "Favorites" tab requested
  const favTab = params.get('tab') === 'favs';
  $('#resultTitle').textContent = favTab ? 'Favorites' : 'Results';

  const all = loadProps();
  const favs = JSON.parse(localStorage.getItem(LS_KEYS.FAVS) || '{}');
  const u = currentUser();
  const myFavs = u ? (favs[u.email] || []) : [];

  // Filters
  const q     = $('#f-text').value.trim().toLowerCase();
  const type  = $('#f-type').value;
  const bhk   = $('#f-bhk').value;
  const stat  = $('#f-status').value;
  const furn  = $('#f-furnishing').value;
  const minp  = Number($('#f-minp').value || 0);
  const maxp  = Number($('#f-maxp').value || 1e15);
  const mina  = Number($('#f-mina').value || 0);
  const maxa  = Number($('#f-maxa').value || 1e15);
  const miny  = Number($('#f-miny').value || 0);
  const maxy  = Number($('#f-maxy').value || 9999);
  const sort  = $('#f-sort').value;

  let list = all.filter(p=>{
    const text = `${p.city} ${p.neighborhood} ${p.title}`.toLowerCase();
    return text.includes(q)
      && (!type || p.type===type)
      && (!bhk  || p.bhk===bhk)
      && (!stat || p.status===stat)
      && (!furn || p.furnishing===furn)
      && (p.price >= minp && p.price <= maxp)
      && (p.area  >= mina && p.area  <= maxa)
      && (p.year  >= miny && p.year  <= maxy);
  });

  if(favTab && u){ list = list.filter(p=>myFavs.includes(p.id)); }

  // Sorting
  list.sort((a,b)=>{
    if(sort==='priceAsc') return a.price-b.price;
    if(sort==='priceDesc') return b.price-a.price;
    if(sort==='areaDesc') return b.area-a.area;
    // newest: use createdAt or fallback id
    return (b.createdAt||0)-(a.createdAt||0);
  });

  // Render
  const grid = $('#buyerGrid'); grid.innerHTML = '';
  list.forEach(p => grid.appendChild(propCard(p, {favs:myFavs, showOwner:true})));
  $('#resultCount').textContent = `${list.length} home(s)`;

  // Clear button
  $('#f-clear').onclick = ()=>{
    $$('#view-buyer .input').forEach(i => { if(i.tagName==='SELECT') i.selectedIndex = 0; else i.value=''; });
    renderBuyer();
  };

  // live filter on change
  $$('#view-buyer .input').forEach(el => el.oninput = ()=>renderBuyer(params));

  renderCompareBar();
}

function propCard(p, {favs=[], showOwner=false, compact=false, seller=false}={}){
  const card = document.createElement('div');
  card.className = 'property';

  const favStore = JSON.parse(localStorage.getItem(LS_KEYS.FAVS) || '{}');
  const u = currentUser(); const email = u?.email || '_guest_';
  favStore[email] = favStore[email] || [];
  const isFav = favStore[email].includes(p.id);

  card.innerHTML = `
    <img class="cover" src="${p.image}" alt="${p.title}">
    <div class="body">
      <div class="title-row">
        <div>
          <div class="title">${p.title}</div>
          <div class="meta">${p.city} • ${p.neighborhood}</div>
        </div>
        <div class="price">${money(p.price)}</div>
      </div>

      <div class="badges">
        <span class="badge">${p.type}</span>
        ${p.bhk && p.bhk!=='-' ? `<span class="badge">${p.bhk} BHK</span>`:''}
        <span class="badge">${p.area} sqft</span>
        <span class="badge">${p.status}</span>
        <span class="badge">${p.furnishing}</span>
      </div>

      ${compact? '' : `<div class="meta">Built: ${p.year} • Amenities: ${p.amenities?.filter(Boolean).join(', ') || '—'}</div>`}

      <div class="actions-row">
        <button class="action" data-act="details"><span class="icon">🔎</span> Details</button>
        <button class="action ${isFav?'is-fav':''}" data-act="fav"><span class="icon">❤️</span> ${isFav?'Saved':'Save'}</button>
        <button class="action" data-act="compare"><span class="icon">📊</span> Compare</button>
        ${seller ? `<button class="action" data-act="edit"><span class="icon">✏️</span> Edit</button>
                    <button class="action" data-act="delete"><span class="icon">🗑️</span> Delete</button>`:''}
      </div>

      ${showOwner && p.owner ? `<div class="meta" style="margin-top:8px">Listed by: ${p.owner}</div>`:''}
    </div>
  `;

  // actions
  card.querySelector('[data-act="details"]').onclick = ()=>openDetails(p);
  card.querySelector('[data-act="fav"]').onclick = ()=>{
    const store = JSON.parse(localStorage.getItem(LS_KEYS.FAVS) || '{}');
    const user = currentUser(); const key = user?.email || '_guest_';
    store[key] = store[key] || [];
    const i = store[key].indexOf(p.id);
    if(i>-1){ store[key].splice(i,1); showToast('Removed from favorites'); }
    else { store[key].push(p.id); showToast('Saved to favorites'); }
    localStorage.setItem(LS_KEYS.FAVS, JSON.stringify(store));
    // re-render buyer grid for updated state
    if($('#buyerGrid')) renderBuyer(new URLSearchParams(location.hash.split('?')[1]||''));
  };
  card.querySelector('[data-act="compare"]').onclick = ()=>{
    let sel = compareSel.slice();
    const has = sel.includes(p.id);
    if(has) sel = sel.filter(id=>id!==p.id);
    else if(sel.length>=3){ showToast('You can compare up to 3'); return; }
    else sel.push(p.id);
    setCompare(sel);
  };

  if(seller){
    card.querySelector('[data-act="edit"]').onclick = ()=>startEdit(p);
    card.querySelector('[data-act="delete"]').onclick = ()=>{
      if(!confirm('Delete this listing?')) return;
      const all = loadProps().filter(x=>x.id!==p.id);
      saveProps(all); showToast('Listing deleted'); renderSeller();
    };
  }

  return card;
}

// Details modal
function openDetails(p){
  const dlg = $('#detailsDialog');
  $('#detailsContent').innerHTML = `
    <img style="width:100%; max-height:360px; object-fit:cover; border-radius:16px 16px 0 0" src="${p.image}" alt="${p.title}">
    <div style="padding:16px">
      <h2 style="margin:.2rem 0">${p.title}</h2>
      <div style="color:#6b7280">${p.city} • ${p.neighborhood}</div>
      <div style="margin:8px 0; font-weight:700; color:var(--primary)">${money(p.price)}</div>
      <div class="badges">
        <span class="badge">${p.type}</span>
        ${p.bhk && p.bhk!=='-' ? `<span class="badge">${p.bhk} BHK</span>`:''}
        <span class="badge">${p.area} sqft</span>
        <span class="badge">Built ${p.year}</span>
        <span class="badge">${p.status}</span>
        <span class="badge">${p.furnishing}</span>
      </div>
      <p style="margin:10px 0">${p.desc || ''}</p>
      <div class="meta">Amenities: ${p.amenities?.filter(Boolean).join(', ') || '—'}</div>
    </div>
  `;
  dlg.showModal();
}

// Compare bar & page
function renderCompareBar(){
  const bar = $('#compareBar');
  const sel = compareSel.map(id => loadProps().find(p=>p.id===id)).filter(Boolean);
  if(sel.length===0){ bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  const wrap = $('#compareSel'); wrap.innerHTML = '';
  sel.forEach(p=>{
    const pill = document.createElement('div');
    pill.className='comp-pill';
    pill.innerHTML = `<img src="${p.image}" alt="${p.title}"><span>${p.city} • ${p.bhk || ''} ${p.type}</span>
                      <button class="comp-remove" title="Remove">✕</button>`;
    pill.querySelector('.comp-remove').onclick = ()=> setCompare(compareSel.filter(id=>id!==p.id));
    wrap.appendChild(pill);
  });

  $('#compareClear').onclick = ()=> setCompare([]);
}
function renderCompare(){
  const list = compareSel.map(id => loadProps().find(p=>p.id===id)).filter(Boolean);
  const w = $('#compareTableWrap');
  if(list.length===0){ w.innerHTML = `<p style="padding:12px">Nothing to compare yet. Go add a few homes.</p>`; return; }

  const cols = list.map(p=>`
    <td style="vertical-align:top; min-width:260px">
      <img src="${p.image}" alt="${p.title}" style="width:100%; height:160px; object-fit:cover; border-radius:12px">
      <h3>${p.title}</h3>
      <div class="meta">${p.city} • ${p.neighborhood}</div>
      <div class="price" style="margin:.4rem 0">${money(p.price)}</div>
      <div class="badges">
        <span class="badge">${p.type}</span>
        ${p.bhk && p.bhk!=='-' ? `<span class="badge">${p.bhk} BHK</span>`:''}
        <span class="badge">${p.area} sqft</span>
      </div>
    </td>`).join('');

  const row = (label, getter) => `<tr><th>${label}</th>${list.map(getter).map(v=>`<td>${v}</td>`).join('')}</tr>`;

  w.innerHTML = `
    <div style="overflow:auto">
      <table style="width:100%; border-collapse:collapse">
        <thead><tr><th style="width:180px"></th>${list.map(()=>'<th></th>').join('')}</tr></thead>
        <tbody>
          <tr><th></th>${cols}</tr>
          ${row('City',   p=>p.city)}
          ${row('Neighborhood', p=>p.neighborhood)}
          ${row('Price',  p=>money(p.price))}
          ${row('Area',   p=>`${p.area} sqft`)}
          ${row('BHK',    p=>p.bhk)}
          ${row('Status', p=>p.status)}
          ${row('Furnishing', p=>p.furnishing)}
          ${row('Year Built', p=>p.year)}
          ${row('Amenities', p=>p.amenities?.filter(Boolean).join(', ') || '—')}
        </tbody>
      </table>
    </div>
  `;
}

// seller edit
function startEdit(p){
  editId = p.id;
  $('#s-title').value = p.title; $('#s-city').value = p.city; $('#s-neighborhood').value = p.neighborhood;
  $('#s-price').value = p.price; $('#s-area').value = p.area; $('#s-year').value = p.year;
  $('#s-type').value = p.type; $('#s-bhk').value = p.bhk; $('#s-status').value = p.status;
  $('#s-furnishing').value = p.furnishing;
  $('#s-amenities').value = (p.amenities||[]).join(', ');
  $('#s-image').value = p.image; $('#s-desc').value = p.desc || '';
  $('#saveListingBtn').textContent = 'Update Listing';
  window.scrollTo({top:0, behavior:'smooth'});
}

// -------- Init --------
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', ()=>{
  // if no data, seed once
  loadProps();
  route();
});