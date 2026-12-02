/* ===== IMAGE PLACEHOLDER: put your photos in assets/images/ and change these paths ===== */
const IMAGE_ASSETS = {
  hero: './hero-collection.jpg',
  shoesRunner: './shoe-runner.jpg',
  shoesBoots: './shoe-boots.jpg',
  shoesCourt: './shoe-court.jpg',
  clothesJacket: './clothes-jacket.jpg',
  clothesHoodie: './clothes-hoodie.jpg',
  clothesShirtSet: './clothes-shirt-set.jpg',
  defaultShoes: './shoe-runner.jpg',
  defaultClothes: './clothes-jacket.jpg'
};


/* ===== Helpers ===== */
const $ = s => document.querySelector(s);
const fmt = n => 'UGX ' + Math.round(n).toLocaleString('en-US');
const today = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = { p: 'truly_products_v2', o: 'truly_orders_v2', c: 'truly_cart_v2' };
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const REPS = ['Sarah K.', 'David O.', 'Amina M.'];
const FREE_AT = 250000;

/* ===== Seed data (first visit only) ===== */
const SHOE = ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'], CLO = ['S', 'M', 'L', 'XL'];
const P = (id, sku, name, cat, price, stock, rating, variants, img, desc) => ({ id, sku, name, cat, price, stock, rating, variants, img, desc });
const seedProducts = [
  P('prod_shoes_runner', 'MT-SH-101', 'AeroStride Knit Runner', 'Shoes', 120000, 28, 4.8, SHOE, 'shoesRunner', 'Breathable engineered mesh upper with dual-density rebound sole built for daily Kampala commutes and active wear.'),
  P('prod_shoes_boots', 'MT-SH-104', 'Savanna Leather Chelsea Boot', 'Shoes', 185000, 14, 4.9, SHOE, 'shoesBoots', 'Full-grain burnished tan leather upper with stitched rubber lug sole and tailored elastic ankle gussets.'),
  P('prod_shoes_court', 'MT-SH-109', 'Classic Gum-Sole Court Sneaker', 'Shoes', 135000, 20, 4.8, ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43'], 'shoesCourt', 'Minimalist cream leather low-top court sneaker accented with forest-green suede and vulcanized gum outsole.'),
  P('prod_clothes_jacket', 'MT-CL-201', 'Meridian Cotton Field Jacket', 'Clothes', 140000, 22, 4.7, CLO, 'clothesJacket', 'Structured heavyweight brushed cotton twill jacket with four utility flap pockets and matte snap closures.'),
  P('prod_clothes_hoodie', 'MT-CL-208', 'Core Heavyweight Fleece Hoodie', 'Clothes', 85000, 36, 4.7, CLO, 'clothesHoodie', '420gsm organic brushed cotton fleece hoodie with double-lined hood and reinforced ribbed cuffs.'),
  P('prod_clothes_shirt_set', 'MT-CL-214', 'Kampala Linen Shirt & Trouser Set', 'Clothes', 110000, 18, 4.9, CLO, 'clothesShirtSet', 'Breathable sand-beige linen-cotton button shirt paired with tailored navy trousers for crisp smart-casual wear.')
];
const it = (pid, variant, qty) => { const p = seedProducts.find(x => x.id === pid); return { pid, name: p.name, variant, qty, price: p.price }; };
const O = (n, d, channel, status, payment, rep, customer, phone, address, discount, items) => ({ id: 'MT-' + n, date: today(d), channel, status, payment, rep, customer, phone, address, discount, delivery: 0, items });
const seedOrders = [
  O(1038, 5, 'Online', 'Delivered', 'Mobile Money', 'Sarah K.', 'Grace Nakato', '+256 772 555 019', 'Ntinda, Kampala', 0, [it('prod_shoes_runner', 'EU 41', 1)]),
  O(1039, 4, 'POS', 'Delivered', 'Cash', 'David O.', 'Walk-in Customer', 'In-Store Counter', 'Counter pickup', 0, [it('prod_clothes_hoodie', 'M', 2)]),
  O(1040, 3, 'Online', 'Delivered', 'Cash on Delivery', 'Amina M.', 'Brian Ssemwogerere', '+256 701 330 884', 'Entebbe Road', 0, [it('prod_clothes_jacket', 'L', 1), it('prod_shoes_court', 'EU 42', 1)]),
  O(1041, 2, 'Online', 'Shipped', 'Mobile Money', 'Sarah K.', 'Ruth Achieng', '+256 783 120 447', 'Kololo, Kampala', 0, [it('prod_shoes_boots', 'EU 40', 1)]),
  O(1042, 1, 'POS', 'Delivered', 'Card', 'David O.', 'Walk-in Customer', 'In-Store Counter', 'Counter pickup', 15000, [it('prod_clothes_shirt_set', 'M', 1)]),
  O(1043, 0, 'Online', 'Processing', 'Mobile Money', 'Amina M.', 'Peter Kato', '+256 772 901 233', 'Bugolobi, Kampala', 0, [it('prod_shoes_runner', 'EU 43', 1), it('prod_clothes_hoodie', 'L', 1)])
];

/* ===== State (saved in localStorage so it survives refresh) ===== */
let products = get(KEY.p, null) || seedProducts, orders = get(KEY.o, null) || [], cart = get(KEY.c, []);
let user = get('truly_user_v1', null);
let S = { more: false, t: 0, view: 'home', cat: 'All', q: '', ost: 'All', oq: '', step: 'cart', form: {}, errs: {}, last: null, sel: null, pid: null };
const save = () => { localStorage.setItem(KEY.p, JSON.stringify(products)); localStorage.setItem(KEY.o, JSON.stringify(orders)); localStorage.setItem(KEY.c, JSON.stringify(cart)); };
save();
const prod = id => products.find(p => p.id === id);
const sub = () => cart.reduce((s, l) => s + prod(l.pid).price * l.qty, 0);
const ship = s => (s > 0 && s < FREE_AT ? 10000 : 0);
const ototal = o => o.items.reduce((s, l) => s + l.price * l.qty, 0) - (o.discount || 0) + (o.delivery || 0);

/* ===== Image slot with placeholder fallback (never a broken image icon) ===== */
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>';
const img = (key, label, ratio) => `<div class="slot"><img class="product-img" src="${IMAGE_ASSETS[key]}" alt="${esc(label)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="ph">${CAM}<b>Insert Photo: ${esc(label)}</b><small>${ratio}</small></div></div>`;
const seg = (items, cur, act) => `<div class="segmented-control" role="tablist">${items.map(i => `<button role="tab" aria-selected="${i === cur}" data-act="${act}" data-v="${i}">${i}</button>`).join('')}</div>`;

/* ===== Views ===== */
const T = [
  { q: 'I had an amazing online shopping experience! The shoes fit perfectly and arrived the same day in Kampala. Highly recommended!', n: 'Grace N.', r: 'Customer, Kampala' },
  { q: 'The jacket quality is better than I expected for the price. Paying with Mobile Money was quick and easy.', n: 'Brian S.', r: 'Customer, Entebbe Road' },
  { q: 'Great fit exchange service. I swapped my size without any stress and the team was very friendly.', n: 'Ruth A.', r: 'Customer, Kololo' }
];
const card = p => `<article class="pc"><div class="pimg"><button class="slot-btn" data-act="detail" data-id="${p.id}" aria-label="View ${esc(p.name)}">${img(p.img, p.sku, '4:5 · ' + p.cat)}</button><span class="heart">♥</span></div><h3><button class="link" data-act="detail" data-id="${p.id}">${esc(p.name)}</button></h3><div class="sub">${p.cat} · ${p.stock} left</div><div class="row2"><span class="pr">${fmt(p.price)}</span><button class="pill sm" data-act="add" data-id="${p.id}"${p.stock < 1 ? ' disabled' : ''}>Add to Bag</button></div></article>`;
const views = {
  home: () => `<section class="hero3"><div class="h-top"><div class="h-left"><div class="h-thumb">${img('shoesRunner', 'Hero Thumbnail', '1:1 · Shoes')}</div><p class="small">"Elevate your style with quality shoes and clothes, made for Kampala."</p><button class="pill" data-act="nav" data-v="shop">Shop now →</button></div><div class="h-right"><div class="h-label"><b>QUALITY<br>SHOES &amp; CLOTHES</b><button class="circ" data-act="nav" data-v="shop" aria-label="Shop now">→</button></div><div class="h-photo">${img('hero', 'Hero Portrait', '3:4 · Model')}</div></div></div><h1 class="mega">SHOES &amp;<br>CLOTHINGS</h1><div class="h-cats"><button data-act="shopcat" data-v="Shoes">SHOES</button><button data-act="shopcat" data-v="Clothes">CLOTHES</button><button data-act="shopcat" data-v="All">ALL ITEMS</button><button data-act="nav" data-v="shop">OFFERS</button></div></section>
    <section class="duo"><button class="big" data-act="shopcat" data-v="Shoes">${img('defaultShoes', 'Shoes Collection', '4:5 · Shoes')}<span class="pill light">SHOP SHOES</span></button><button class="big" data-act="shopcat" data-v="Clothes">${img('defaultClothes', 'Clothes Collection', '4:5 · Clothes')}<span class="pill light">SHOP CLOTHES</span></button></section>
    <section class="full grey" id="shop"><div class="in"><h2 class="bs-title">BEST SELLER</h2><p class="bs-sub small" style="margin:0 auto 22px;text-align:center">Quality shoes and clothes at fair prices, all in Ugandan Shillings.</p><div class="tools"><div class="pills">${seg(['All', 'Shoes', 'Clothes'], S.cat, 'cat')}</div><input class="search" id="q" type="search" placeholder="Search shoes, jackets, hoodies..." aria-label="Search products" value="${esc(S.q)}"></div><div class="grid4" id="list"></div><p class="center"><button class="pill" data-act="more">${S.more ? 'Show less' : 'View all collection'}</button></p></div></section>
    <section class="words" aria-hidden="true">${products.slice(0, 5).map(p => `<span>${esc(p.name.toUpperCase())}</span>`).join('')}<div class="tilt">${img('defaultClothes', 'Feature Photo', '1:1 · Model')}</div></section>
    <section class="full dark"><div class="in"><div class="dh"><h2 class="mega2">NEW<br>ARRIVALS</h2><div class="h-label"><b>QUALITY<br>SHOES &amp; CLOTHES</b><button class="circ w" data-act="nav" data-v="shop" aria-label="Shop now">→</button></div></div><div class="tri">${products.slice(3, 6).map((p, i) => `<button class="t" data-act="detail" data-id="${p.id}">${i === 1 ? '<span class="off">NEW<br>SEASON</span>' : ''}${img(p.img, p.sku, '3:4 · ' + p.cat)}<b>${esc(p.name)}</b><small>${fmt(p.price)}</small></button>`).join('')}</div></div></section>
    <section class="fb"><h2>HAPPY CLIENTS<br>FEEDBACK</h2><div class="avs"><i></i><i></i><i></i> Kampala shoppers</div><blockquote>"${esc(T[S.t].q)}"</blockquote><div class="who"><b>${T[S.t].n}</b><small>${T[S.t].r}</small></div><div class="ctl"><button class="circ" data-act="tm" data-d="-1" aria-label="Previous review">←</button><button class="circ" data-act="tm" data-d="1" aria-label="Next review">→</button></div></section>
    <section class="contact" id="contact"><h2>TALK TO<br>MR. TRULY</h2><p>Questions about sizes, prices or delivery? Send a message and we will reply as soon as we can.</p><div class="row"><a class="pill" href="https://wa.me/256709803019?text=Hello%20Mr.%20Truly%20Collection%2C%20I%20would%20like%20to%20ask%20about%20your%20shoes%20and%20clothes." target="_blank" rel="noopener">Chat on WhatsApp</a><a class="pill light" href="mailto:mulondonicholas001@gmail.com">Email us</a><a class="pill light" href="tel:+256709803019">Call +256 709 803 019</a></div></section>`,
  orders: () => `<div class="head">${seg(['All', 'Pending', 'Processing', 'Shipped', 'Delivered'], S.ost, 'ost')}<input class="search" id="oq" type="search" placeholder="Order #, customer, or item..." aria-label="Search orders" value="${esc(S.oq)}"></div><div id="list"></div>`,
  about: () => `<section class="card prose"><h2>About Mr. Truly Collection</h2><p>Mr. Truly Collection is a Kampala store selling carefully chosen Shoes and Clothes. Every price is in Ugandan Shillings, and orders are delivered across the city or collected at the counter.</p><p>Delivery is free on orders over UGX 250,000. Smaller orders pay UGX 10,000. You can pay with Mobile Money, Cash on Delivery or Card.</p><p>Each order moves through Pending, Processing, Shipped and Delivered, and you can follow it on the Orders page.</p></section>
    <section class="card prose"><h2>About this website</h2><p>Developed by <b>Wamala Andrew</b></p><p>Registration number: <span class="mono">BAIT/23D/U/F0152</span></p><p>Built with HTML, CSS and vanilla JavaScript.</p></section>`
};
function fillList() {
  const l = $('#list'); if (!l) return;
  if (S.view === 'home') {
    const q = S.q.toLowerCase(), r = products.filter(p => (S.cat === 'All' || p.cat === S.cat) && (p.name + p.cat + p.desc).toLowerCase().includes(q));
    l.innerHTML = r.slice(0, S.more ? 99 : 4).map(card).join('') || '<div class="empty">No products match your search. Try another word.</div>';
  } else if (S.view === 'orders') {
    const q = S.oq.toLowerCase(), r = orders.filter(o => (S.ost === 'All' || o.status === S.ost) && (o.id + o.customer + o.items.map(i => i.name).join(' ')).toLowerCase().includes(q)).slice().reverse();
    l.innerHTML = r.map(o => `<article class="card ocard"><div class="ohead"><span><span class="mono">${o.id}</span> · ${o.channel} · ${o.date} · ${o.payment} · Rep: ${o.rep}</span><span class="st st-${o.status}"><i></i>${o.status}</span></div>${o.items.map(i => `<div class="oline"><span>${i.qty} x ${esc(i.name)} (${esc(i.variant)})</span><span class="mono">${fmt(i.qty * i.price)}</span></div>`).join('')}<div class="osum"><span>${esc(o.customer)} · ${esc(o.phone)} · ${esc(o.address)}${o.discount > 0 ? ' · Discount ' + fmt(o.discount) : ''}</span><b class="mono">Total: ${fmt(ototal(o))}</b></div></article>`).join('') || '<div class="empty">No orders yet. Find something you love in the Shop and your orders will show up here.</div>';
  }
}
function render() {
  $('#view').innerHTML = views[S.view]();
  document.querySelectorAll('[data-act=nav]').forEach(b => b.dataset.v === S.view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  fillList(); count();
}
const count = () => { $('#count').textContent = cart.reduce((s, l) => s + l.qty, 0); $('#acct').textContent = user ? 'Hi, ' + user.name.split(' ')[0] + ' · Sign out' : 'Sign in'; };

/* ===== Cart ===== */
function add(pid, variant, btn) {
  const p = prod(pid), v = variant || p.variants[0], l = cart.find(x => x.pid === pid && x.variant === v), have = cart.filter(x => x.pid === pid).reduce((s, x) => s + x.qty, 0);
  if (have >= p.stock) return;
  l ? l.qty++ : cart.push({ pid, variant: v, qty: 1 });
  save(); count();
  if (btn) { const t = btn.textContent; btn.classList.add('btn-added'); btn.textContent = '✓ Added'; setTimeout(() => { btn.classList.remove('btn-added'); btn.textContent = t; }, 1200); }
}

/* ===== Drawer: Cart -> Checkout -> Confirmed ===== */
function drawer() {
  const d = $('#drawer'), s = sub(), f = ship(s), left = FREE_AT - s;
  const head = t => `<div class="dhead"><h2>${t}</h2><button class="btn-outline" data-act="close" aria-label="Close">✕</button></div>`;
  if (S.step === 'cart') {
    d.innerHTML = head('Your Bag') + `<div class="dbody">${cart.length ? `<div class="notice">${s >= FREE_AT ? '<span class="free">Free city delivery unlocked on this order.</span>' : 'Add ' + fmt(left) + ' more for free city delivery.'}</div>` + cart.map((l, i) => { const p = prod(l.pid); return `<div class="line"><div class="thumb">${img(p.img, p.sku, '')}</div><div><b>${esc(p.name)}</b><div class="meta">${p.cat} · ${esc(l.variant)}</div><div class="step"><button data-act="dec" data-i="${i}" aria-label="Less">−</button><span class="mono">${l.qty}</span><button data-act="inc" data-i="${i}" aria-label="More">+</button></div> <button class="link" data-act="rm" data-i="${i}" aria-label="Remove">Remove</button></div><b class="mono">${fmt(p.price * l.qty)}</b></div>`; }).join('') : '<div class="empty">Your bag is empty. Add a pair of shoes or a jacket to start.</div>'}</div>
      <div class="dfoot"><div class="sum"><span>Subtotal</span><span class="mono">${fmt(s)}</span></div><div class="sum"><span>Delivery</span><span class="mono ${f ? '' : 'free'}">${s ? (f ? fmt(f) : 'Free') : fmt(0)}</span></div><div class="sum total"><span>Total</span><span class="mono">${fmt(s + f)}</span></div><button class="btn-accent btn-block" data-act="checkout"${cart.length ? '' : ' disabled'}>Proceed to Checkout</button></div>`;
  } else if (S.step === 'checkout') {
    const v = S.form, e = S.errs, fe = k => e[k] ? `<div class="err">${e[k]}</div>` : '';
    d.innerHTML = head('Checkout') + `<form id="co" class="dbody" novalidate><label for="fn">Full Name</label><input id="fn" type="text" value="${esc(v.name || (user ? user.name : ''))}">${fe('name')}<label for="ph">Phone Number</label><input id="ph" type="tel" placeholder="+256 772 555 019" value="${esc(v.phone || '')}">${fe('phone')}<label for="ad">Delivery Address</label><input id="ad" type="text" value="${esc(v.addr || '')}">${fe('addr')}<label for="pm">Payment Method</label><select id="pm">${['Mobile Money', 'Cash on Delivery', 'Card'].map(x => `<option${v.pay === x ? ' selected' : ''}>${x}</option>`).join('')}</select><label for="rp">Assigned Sales Representative</label><select id="rp">${REPS.map(x => `<option${v.rep === x ? ' selected' : ''}>${x}</option>`).join('')}</select>
      <div class="dfoot" style="padding:16px 0 0;border:0"><button type="button" class="btn-outline" data-act="back">Back</button><button type="submit" class="btn-accent">Place Order · ${fmt(s + f)}</button></div></form>`;
  } else {
    const o = S.last;
    d.innerHTML = head('Confirmed') + `<div class="dbody"><div class="check">✓</div><h2 style="text-align:center">Order ${o.id} Confirmed</h2><div class="notice" style="margin-top:14px"><div class="sum"><span>Order Total</span><b class="mono">${fmt(ototal(o))}</b></div><div class="sum"><span>Delivery Address</span><span>${esc(o.address)}</span></div><div class="sum"><span>Assigned Rep</span><span>${o.rep}</span></div></div></div><div class="dfoot"><button class="btn-dark" data-act="vieworders">View Order Status</button><button class="btn-secondary" data-act="close">Continue Shopping</button></div>`;
  }
}
function openDrawer(step) { if (step) S.step = step; drawer(); $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#bd').hidden = false; }
function closeAll() { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#bd').hidden = true; $('#modal').hidden = true; }
function place() {
  const g = id => $('#' + id).value.trim(), v = S.form = { name: g('fn'), phone: g('ph'), addr: g('ad'), pay: g('pm'), rep: g('rp') }, e = S.errs = {};
  if (v.name.length < 2 || v.name.length > 100) e.name = 'Enter your full name (2 to 100 characters).';
  if ((v.phone.match(/\d/g) || []).length < 5 || !/^[+\d\s()-]+$/.test(v.phone)) e.phone = 'Enter a valid phone number with at least 5 digits.';
  if (v.addr.length < 5 || v.addr.length > 240) e.addr = 'Enter a delivery address (5 to 240 characters).';
  if (Object.keys(e).length) return drawer();
  const s = sub(), o = { id: 'MT-' + (1040 + orders.length + 1), date: today(), channel: 'Online', status: 'Pending', payment: v.pay, rep: v.rep, customer: v.name, phone: v.phone, address: v.addr, discount: 0, delivery: ship(s), items: cart.map(l => ({ pid: l.pid, name: prod(l.pid).name, variant: l.variant, qty: l.qty, price: prod(l.pid).price })) };
  cart.forEach(l => { prod(l.pid).stock = Math.max(0, prod(l.pid).stock - l.qty); });
  orders.push(o); cart = []; S.last = o; S.form = {}; S.errs = {}; S.step = 'done'; save(); count(); drawer(); fillList();
}

/* ===== Product detail modal ===== */
function detail() {
  const p = prod(S.pid), m = $('#modal');
  m.innerHTML = `<div class="mbox">${img(p.img, p.sku, '4:3 · ' + p.cat)}<div class="pad"><div class="meta"><span class="mono">${p.sku}</span><span>${p.stock} units available</span></div><h2>${esc(p.name)}</h2><b class="price">${fmt(p.price)}</b><p>${esc(p.desc)}</p><div class="variants">${p.variants.map(v => `<button class="variant-btn" aria-pressed="${v === S.sel}" data-act="var" data-v="${v}">${v}</button>`).join('')}</div><button class="btn-accent btn-block" data-act="addsel"${p.stock < 1 ? ' disabled' : ''}>Add ${S.sel} to Bag — ${fmt(p.price)}</button><button class="btn-secondary" data-act="close">Close</button></div></div>`;
  m.hidden = false;
}

/* ===== Demo login (saved in this browser only, password is never stored) ===== */
function login() {
  const m = $('#modal');
  m.innerHTML = `<div class="mbox"><form id="lg" class="pad" novalidate><h2>Join the Truly Club</h2><p>Sign in to save your name for faster checkout. This is a demo login: your password is not stored.</p><label for="ln">Name</label><input id="ln" type="text"><label for="le">Email</label><input id="le" type="text"><label for="lp">Password</label><input id="lp" type="password"><div class="err" id="lerr"></div><button class="btn-accent btn-block" type="submit">Sign in</button><button type="button" class="btn-secondary" data-act="close">Close</button></form></div>`;
  m.hidden = false;
}
function signin() {
  const n = $('#ln').value.trim(), e = $('#le').value.trim(), p = $('#lp').value;
  const msg = n.length < 2 ? 'Enter your name (at least 2 letters).' : !/^\S+@\S+\.\S+$/.test(e) ? 'Enter a valid email address.' : p.length < 6 ? 'Password needs at least 6 characters.' : '';
  if (msg) { $('#lerr').textContent = msg; return; }
  user = { name: n, email: e }; localStorage.setItem('truly_user_v1', JSON.stringify(user)); closeAll(); count();
}

/* ===== Events ===== */
const A = {
  nav: d => { const sec = { shop: 'shop', contact: 'contact' }[d.v]; S.view = sec ? 'home' : d.v; closeAll(); render(); sec ? $('#' + sec).scrollIntoView({ behavior: 'smooth' }) : scrollTo(0, 0); },
  login, acct: () => { if (user) { user = null; localStorage.removeItem('truly_user_v1'); count(); } else login(); },
  shopcat: d => { S.cat = d.v; S.view = 'home'; closeAll(); render(); $('#shop').scrollIntoView({ behavior: 'smooth' }); },
  more: () => { S.more = !S.more; render(); },
  tm: d => { S.t = (S.t + +d.d + T.length) % T.length; render(); },
  cat: d => { S.cat = d.v; render(); }, ost: d => { S.ost = d.v; render(); },
  bag: () => openDrawer('cart'), close: closeAll, checkout: () => openDrawer('checkout'), back: () => openDrawer('cart'),
  vieworders: () => { closeAll(); A.nav({ v: 'orders' }); },
  add: (d, b) => add(d.id, null, b),
  inc: d => { const l = cart[d.i]; if (l.qty < prod(l.pid).stock) l.qty++; save(); count(); drawer(); },
  dec: d => { const l = cart[d.i]; l.qty--; if (l.qty < 1) cart.splice(d.i, 1); save(); count(); drawer(); },
  rm: d => { cart.splice(d.i, 1); save(); count(); drawer(); },
  detail: d => { S.pid = d.id; S.sel = prod(d.id).variants[0]; detail(); },
  var: d => { S.sel = d.v; detail(); },
  addsel: (d, b) => { add(S.pid, S.sel, b); }
};
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (t) A[t.dataset.act](t.dataset, t); else if (e.target.id === 'modal' || e.target.id === 'bd') closeAll(); });
document.addEventListener('input', e => { if (e.target.id === 'q') { S.q = e.target.value; fillList(); } if (e.target.id === 'oq') { S.oq = e.target.value; fillList(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'co') place(); if (e.target.id === 'lg') signin(); if (e.target.id === 'nl') { $('#nlmsg').textContent = 'Thanks for subscribing!'; e.target.reset(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
render();
