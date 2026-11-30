/* =====================================================================
   CONFIGURAZIONE
   ===================================================================== */
// Progetto scolastico: true = acquisto simulato (nessun pagamento reale).
// Per vendere davvero: metti false e compila le righe qui sotto.
const DEMO_MODE = true;
const DEMO_FULL_IMAGE = 'img/frutiger-premium.jpg';
/* =====================================================================
   ===================================================================== */
// 1) Il tuo Stripe Payment Link (deve iniziare con https://buy.stripe.com/)
const STRIPE_PAYMENT_LINK = 'INCOLLA_QUI_IL_TUO_STRIPE_PAYMENT_LINK';
// 2) Dove si trova lo sfondo Premium SENZA filigrana (es. link Google Drive / Dropbox / file sul tuo hosting)
//    In Stripe: Payment Link → "Dopo il pagamento" → "Reindirizza al tuo sito" → https://TUOSITO/#grazie
const PREMIUM_DOWNLOAD_URL = '';
/* ===================================================================== */

const CLOUDS = ['cirri','strati','cumuli','altocumuli','cumulonembi','nembostrati'];
const CLOUD_NAMES = {cirri:'Cirri',strati:'Strati',cumuli:'Cumuli',altocumuli:'Altocumuli',cumulonembi:'Cumulonembi',nembostrati:'Nembostrati'};

// localStorage sicuro (in navigazione privata può dare errore)
const store = {
  get(k, def){ try{ const v = JSON.parse(localStorage.getItem(k)); return v ?? def; }catch(e){ return def; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

// Immagini che non si caricano: niente icona rotta, resta lo sfondo sfumato
document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', () => img.classList.add('img-failed'));
  img.addEventListener('load', () => img.classList.remove('img-failed'));
});

/* ---------- Menu mobile ---------- */
const nav = document.getElementById('site-nav');
const menuBtn = document.getElementById('menu-toggle');
function setMenu(open){
  nav.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  menuBtn.textContent = open ? '✕' : '☰';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
document.getElementById('nav-links').addEventListener('click', e => { if(e.target.closest('a,button')) setMenu(false); });
document.addEventListener('click', e => { if(!nav.contains(e.target)) setMenu(false); });

/* ---------- Modali: apertura, focus, chiusura ---------- */
let lastOpener = null;
function openDialog(id, opener){
  lastOpener = opener || document.activeElement;
  const el = document.getElementById(id);
  el.classList.add('active');
  document.body.style.overflow = 'hidden';
  const first = el.querySelector('button, [href], input, label[tabindex], [tabindex]:not([tabindex="-1"])');
  setTimeout(() => first && first.focus(), 30);
}
function closeDialog(id){
  document.getElementById(id).classList.remove('active');
  if(!document.querySelector('.modal.active, .modal-payment.active, .premium-success.active') && !document.body.classList.contains('detail-open'))
    document.body.style.overflow = '';
  if(lastOpener && document.contains(lastOpener)) lastOpener.focus();
}

/* ---------- Atlante + progresso ---------- */
let seenClouds = store.get('seenClouds', []);
if(!Array.isArray(seenClouds)) seenClouds = [];
seenClouds = seenClouds.filter(id => CLOUDS.includes(id));

function updateTracker(){
  document.getElementById('seen-count').textContent = seenClouds.length;
  document.getElementById('progress-fill').style.width = (seenClouds.length / CLOUDS.length * 100) + '%';
  CLOUDS.forEach(id => document.getElementById('card-' + id)?.classList.toggle('seen', seenClouds.includes(id)));
}
function sync(){
  const hash = location.hash.slice(1);
  const isCloud = CLOUDS.includes(hash);
  CLOUDS.forEach(id => document.getElementById(id)?.classList.toggle('active', id === hash));
  document.body.classList.toggle('detail-open', isCloud);
  if(isCloud){
    const active = document.getElementById(hash);
    active.scrollTop = 0; active.setAttribute('tabindex','-1'); active.focus({preventScroll:true});
    if(!seenClouds.includes(hash)){ seenClouds.push(hash); store.set('seenClouds', seenClouds); updateTracker(); }
  }
  if(hash === 'grazie') showPremiumSuccess();
}
window.addEventListener('hashchange', sync);

/* ---------- Meteo (solo su richiesta) ---------- */
const WX = c => c===0 ? ['☀️','Sereno'] : c<=2 ? ['🌤️','Poco nuvoloso'] : c===3 ? ['☁️','Coperto'] :
  c<=48 ? ['🌫️','Nebbia'] : c<=57 ? ['🌦️','Pioviggine'] : c<=67 ? ['🌧️','Pioggia'] : c<=77 ? ['❄️','Neve'] :
  c<=82 ? ['🌦️','Rovesci'] : c<=86 ? ['🌨️','Rovesci di neve'] : ['⛈️','Temporale'];
const WX_HINT = {Sereno:'Cielo libero: ottimo per osservare i cirri all\'alba', 'Poco nuvoloso':'Guarda in alto: probabili cumuli o altocumuli', Coperto:'Probabilmente strati o altostrati', Pioggia:'Possibili nembostrati sopra di te', Temporale:'Attenzione: cumulonembi in zona'};

function loadWeather(){
  const status = document.getElementById('weather-status');
  const loc = document.getElementById('weather-location');
  const btn = document.getElementById('weather-btn');
  const temp = document.getElementById('weather-temp');
  const fail = (a, b) => { status.textContent = a; loc.textContent = b; btn.hidden = false; btn.textContent = '↻ Riprova'; };
  if(!('geolocation' in navigator)) return fail('Meteo non disponibile', 'Il browser non supporta la posizione');
  btn.hidden = true; status.textContent = 'Cerco la tua posizione…'; loc.textContent = '';
  navigator.geolocation.getCurrentPosition(pos => {
    const {latitude:lat, longitude:lon} = pos.coords;
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current_weather=true`)
      .then(r => { if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => {
        const w = data.current_weather; if(!w) throw new Error('no data');
        const [icon, label] = WX(w.weathercode);
        document.getElementById('weather-icon').textContent = icon;
        temp.textContent = Math.round(w.temperature) + '°C'; temp.hidden = false;
        status.textContent = label;
        loc.textContent = (WX_HINT[label] ? WX_HINT[label] + ' · ' : '') + `vento ${Math.round(w.windspeed)} km/h`;
        store.set('weatherOk', true);
      })
      .catch(() => fail('Meteo non disponibile', 'Riprova tra qualche minuto'));
  }, () => fail('Posizione non consentita', 'Puoi attivarla dalle impostazioni del browser'),
  {timeout:10000, maximumAge:600000});
}
document.getElementById('weather-btn').addEventListener('click', loadWeather);

/* ---------- Galleria: filtri, ricerca, preferiti, download ---------- */
let activeCategory = 'all';
let favoritesOnly = false;
const favKey = 'nuvole-wallpaper-favorites-v2';
const cards = [...document.querySelectorAll('.wp-card')];
const cardKey = card => card.querySelector('.wp-btn')?.getAttribute('href') || card.querySelector('.wp-title')?.textContent;
const getFavorites = () => { const v = store.get(favKey, []); return Array.isArray(v) ? v : []; };

function updateGallery(){
  const q = document.getElementById('wallpaper-search').value.trim().toLowerCase();
  const favs = getFavorites();
  let shown = 0;
  cards.forEach(card => {
    const text = (card.querySelector('.wp-title')?.textContent + ' ' + card.querySelector('img')?.alt + ' ' + card.dataset.category).toLowerCase();
    const ok = (activeCategory === 'all' || card.dataset.category === activeCategory)
            && (!q || text.includes(q))
            && (!favoritesOnly || favs.includes(cardKey(card)));
    card.style.display = ok ? '' : 'none';
    if(ok) shown++;
  });
  document.getElementById('gallery-count').textContent = shown === cards.length ? `${shown} sfondi gratuiti` : `${shown} di ${cards.length} sfondi`;
  const empty = document.getElementById('gallery-empty');
  empty.classList.toggle('show', shown === 0);
  document.getElementById('gallery-empty-text').textContent = favoritesOnly && !favs.length
    ? 'Non hai ancora preferiti: tocca il ♡ su uno sfondo per salvarlo qui.'
    : 'Nessuno sfondo trovato con questi filtri.';
}
function setCategory(cat){
  activeCategory = cat;
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => {
    const on = b.dataset.filter === cat;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
  });
  updateGallery();
}
document.querySelector('.filter-bar').addEventListener('click', e => {
  const btn = e.target.closest('.filter-btn'); if(btn) setCategory(btn.dataset.filter);
});
document.getElementById('wallpaper-search').addEventListener('input', updateGallery);
const favToggle = document.getElementById('show-favorites');
function setFavOnly(on){
  favoritesOnly = on;
  favToggle.classList.toggle('active', on); favToggle.setAttribute('aria-pressed', on);
  favToggle.textContent = on ? '♥ Preferiti' : '♡ Preferiti';
  updateGallery();
}
favToggle.addEventListener('click', () => setFavOnly(!favoritesOnly));
document.getElementById('gallery-reset').addEventListener('click', () => {
  document.getElementById('wallpaper-search').value = ''; setFavOnly(false); setCategory('all');
});

cards.forEach(card => {
  const btn = card.querySelector('.favorite-btn');
  const key = cardKey(card);
  const title = card.querySelector('.wp-title')?.textContent || 'sfondo';
  const paint = on => {
    btn.classList.toggle('active', on); btn.textContent = on ? '♥' : '♡';
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', (on ? 'Togli dai preferiti: ' : 'Aggiungi ai preferiti: ') + title);
  };
  paint(getFavorites().includes(key));
  btn.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const list = getFavorites(); const i = list.indexOf(key);
    if(i >= 0) list.splice(i, 1); else list.push(key);
    store.set(favKey, list); paint(i < 0);
    if(favoritesOnly) updateGallery();
  });

  // Download vero (l'attributo download non funziona con immagini di altri siti)
  const dl = card.querySelector('.wp-btn');
  dl.setAttribute('aria-label', 'Scarica in HD: ' + title);
  dl.addEventListener('click', async e => {
    e.preventDefault();
    const label = dl.textContent;
    dl.textContent = '⏳ Download…';
    try{
      const res = await fetch(dl.href, {mode:'cors'});
      if(!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nuvole-' + title.toLowerCase().normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'') + '.jpg';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      dl.textContent = '✓ Scaricato';
    }catch(err){
      window.open(dl.href, '_blank', 'noopener'); // ripiego: apre l'immagine, l'utente la salva
      dl.textContent = label;
    }
    setTimeout(() => { dl.textContent = label; }, 2500);
  });
});

/* ---------- Pagamento Premium ---------- */
function openPayModal(title, price, opener){
  document.getElementById('modal-item-title').textContent = title;
  document.getElementById('modal-item-price').textContent = price;
  document.getElementById('checkout-btn').textContent = DEMO_MODE ? '🔒 Simula pagamento ' + price : '🔒 Paga ' + price + ' con Stripe';
  document.getElementById('checkout-status').textContent = '';
  openDialog('payment-modal', opener);
}
function closePayModal(){ closeDialog('payment-modal'); }

function startCheckout(){
  const msg = document.getElementById('checkout-status');
  if(DEMO_MODE){
    const btn = document.getElementById('checkout-btn');
    btn.disabled = true; btn.textContent = '⏳ Elaborazione pagamento…';
    setTimeout(() => { btn.disabled = false; showPremiumSuccess(); }, 1500);
    return;
  }
  const ok = /^https:\/\/buy\.stripe\.com\//i.test(STRIPE_PAYMENT_LINK);
  if(!ok){
    console.warn('[Nuvole] Configura STRIPE_PAYMENT_LINK in fondo al file (deve iniziare con https://buy.stripe.com/).');
    msg.textContent = 'Il pagamento online non è ancora attivo. Riprova più tardi.';
    return;
  }
  msg.textContent = 'Ti stiamo portando al checkout sicuro di Stripe…';
  document.getElementById('checkout-btn').disabled = true;
  location.href = STRIPE_PAYMENT_LINK; // stessa scheda: dopo il pagamento Stripe ti riporta su #grazie
}

function showPremiumSuccess(){
  if(document.getElementById('payment-modal').classList.contains('active')) closePayModal();
  const link = document.getElementById('premium-download-link');
  if(DEMO_MODE){
    link.href = DEMO_FULL_IMAGE; link.removeAttribute('aria-disabled'); link.removeAttribute('target');
    document.getElementById('premium-success-text').textContent = 'Acquisto simulato completato (modalità demo, nessun pagamento reale). Ecco lo sfondo senza filigrana.';
  }else if(PREMIUM_DOWNLOAD_URL){
    link.href = PREMIUM_DOWNLOAD_URL; link.removeAttribute('aria-disabled');
  }else{
    link.setAttribute('aria-disabled', 'true');
    document.getElementById('premium-success-text').textContent = 'Pagamento ricevuto! Il link per scaricare lo sfondo non è ancora configurato.';
  }
  openDialog('premium-success');
}
function closePremiumSuccess(){
  closeDialog('premium-success');
  history.replaceState(null, '', location.pathname + location.search);
}

/* ---------- Scanner nuvole (analisi reale della foto, nel browser) ---------- */
function openScanner(opener){ resetScanner(); openDialog('scan-modal', opener instanceof Element ? opener : null); }
function closeScanner(){ closeDialog('scan-modal'); }
function resetScanner(){
  document.getElementById('scan-status').style.display = 'none';
  document.getElementById('scan-result').classList.remove('show');
  document.getElementById('scan-preview').style.display = 'none';
  document.getElementById('drop-zone').style.display = '';
  document.getElementById('file-input').value = '';
}
document.getElementById('btn-open-scan').addEventListener('click', e => openScanner(e.currentTarget));
document.getElementById('drop-zone').addEventListener('keydown', e => {
  if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); document.getElementById('file-input').click(); }
});
document.getElementById('file-input').addEventListener('change', e => processImage(e.target));

// Misura colori, luminosità e texture del cielo e confronta con il profilo tipico di ogni nuvola
function analyzeSky(img){
  const S = 160, c = document.createElement('canvas');
  const r = Math.min(S / img.naturalWidth, S / img.naturalHeight, 1);
  c.width = Math.max(1, Math.round(img.naturalWidth * r)); c.height = Math.max(1, Math.round(img.naturalHeight * r));
  const ctx = c.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const H = Math.max(1, Math.round(c.height * 0.75)); // la parte alta: di solito è il cielo
  const d = ctx.getImageData(0, 0, c.width, H).data;
  const W = c.width, L = new Float32Array(W * H);
  let n = 0, sumL = 0, sumL2 = 0, blue = 0, white = 0, gray = 0, dark = 0;
  for(let i = 0, p = 0; i < d.length; i += 4, p++){
    const R = d[i], G = d[i+1], B = d[i+2];
    const max = Math.max(R,G,B), min = Math.min(R,G,B);
    const lum = 0.299*R + 0.587*G + 0.114*B, sat = max ? (max - min) / max : 0;
    L[p] = lum; n++; sumL += lum; sumL2 += lum*lum;
    if(B > R + 18 && B >= G && sat > 0.18) blue++;
    else if(sat < 0.16 && lum > 185) white++;
    else if(sat < 0.2) gray++;
    if(lum < 85) dark++;
  }
  let grad = 0;
  for(let y = 1; y < H; y++) for(let x = 1; x < W; x++){
    const p = y*W + x; grad += Math.abs(L[p] - L[p-1]) + Math.abs(L[p] - L[p-W]);
  }
  const mean = sumL / n;
  return {
    mean, std: Math.sqrt(Math.max(0, sumL2/n - mean*mean)),
    blue: blue/n, white: white/n, gray: gray/n, dark: dark/n,
    texture: grad / (n * 2)
  };
}
function classifySky(f){
  const near = (v, target, width) => Math.exp(-(((v - target) / width) ** 2));
  const s = {
    cirri:       near(f.blue,.8,.3) * near(f.white,.04,.1) * near(f.std,12,14) * near(f.texture,3,5),
    cumuli:      near(f.blue,.55,.35) * near(f.white,.3,.2) * near(f.std,55,25) * near(f.dark,0,.15) * near(f.texture,3,5),
    altocumuli:  near(f.texture,12,5) * near(f.white+f.gray,.5,.35) * near(f.mean,170,50),
    strati:      near(f.gray+f.white,.95,.2) * near(f.texture,1,3) * near(f.mean,160,40) * near(f.std,8,15),
    nembostrati: near(f.gray,.8,.35) * near(f.mean,90,35) * near(f.std,12,20) * near(f.blue,0,.3),
    cumulonembi: near(f.std,75,25) * near(f.dark,.4,.25) * near(f.blue,.05,.3) * near(f.white,.3,.25)
  };
  const tot = Object.values(s).reduce((a,b) => a+b, 0) || 1;
  return Object.entries(s).map(([id,v]) => [id, v/tot]).sort((a,b) => b[1]-a[1]);
}

function processImage(input){
  const file = input.files && input.files[0];
  if(!file) return;
  const status = document.getElementById('scan-status');
  const result = document.getElementById('scan-result');
  const preview = document.getElementById('scan-preview');
  const url = URL.createObjectURL(file);
  status.style.display = 'block'; result.classList.remove('show');
  preview.onload = () => {
    preview.style.display = 'block';
    document.getElementById('drop-zone').style.display = 'none';
    let ranking;
    try{ ranking = classifySky(analyzeSky(preview)); }catch(e){ ranking = null; }
    status.style.display = 'none';
    if(!ranking){ result.innerHTML = '<p>Non riesco ad analizzare questa foto. Prova con un\'altra immagine.</p>'; result.classList.add('show'); return; }
    const [[id, p], [id2, p2]] = ranking;
    const pct = Math.round(p * 100), pct2 = Math.round(p2 * 100);
    const sure = pct >= 45 ? 'abbastanza sicura' : 'incerta';
    result.innerHTML = `
      <span class="kicker">Stima ${sure}</span>
      <h4>${CLOUD_NAMES[id]}</h4>
      <div class="scan-bar" role="img" aria-label="Somiglianza ${pct}%"><i style="width:${pct}%"></i></div>
      <div style="font-size:.85rem;color:var(--ink-soft)">Somiglianza ${pct}%</div>
      <div class="scan-alt">Seconda ipotesi: <strong>${CLOUD_NAMES[id2]}</strong> (${pct2}%)</div>
      <div class="scan-actions">
        <a class="button" href="#${id}" onclick="closeScanner()">Scopri i ${CLOUD_NAMES[id]} →</a>
        <button class="button button-outline" type="button" onclick="resetScanner()">Nuova foto</button>
      </div>
      <p class="scan-note">La stima si basa su colori e texture della foto e può sbagliare: confrontala con le schede dell'atlante.</p>`;
    result.classList.add('show');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  preview.onerror = () => { status.style.display = 'none'; result.innerHTML = '<p>Formato non supportato. Usa una foto JPG o PNG.</p>'; result.classList.add('show'); };
  preview.src = url;
}

/* ---------- Tasto Esc e click fuori ---------- */
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  if(document.getElementById('premium-success').classList.contains('active')) closePremiumSuccess();
  else if(document.getElementById('payment-modal').classList.contains('active')) closePayModal();
  else if(document.getElementById('scan-modal').classList.contains('active')) closeScanner();
  else if(nav.classList.contains('menu-open')) setMenu(false);
  else if(document.body.classList.contains('detail-open')) location.hash = '#tipi';
});
['payment-modal','scan-modal','premium-success'].forEach(id =>
  document.getElementById(id).addEventListener('click', e => {
    if(e.target !== e.currentTarget) return;
    id === 'premium-success' ? closePremiumSuccess() : closeDialog(id);
  }));

/* ---------- Avvio ---------- */
if(DEMO_MODE){
  document.getElementById('demo-banner').hidden = false;
  document.getElementById('checkout-btn').dataset.demo = '1';
}
updateTracker();
updateGallery();
sync();
if(store.get('weatherOk', false) && navigator.permissions){
  navigator.permissions.query({name:'geolocation'}).then(p => { if(p.state === 'granted') loadWeather(); }).catch(() => {});
}
