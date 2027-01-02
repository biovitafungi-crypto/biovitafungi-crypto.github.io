/* BioVita Fungi · carrito propio de www.biovitafungi.com (2027-01) */
(function () {
  "use strict";
  var KEY = "bv_carrito_v1";
  var CATALOGO = (window.BV_BASE || "") + "/checkout/productos.json";
  var CHECKOUT = (window.BV_BASE || "") + "/checkout/";
  var API = window.BV_API || "https://biovita-pedidos.biovitafungi.workers.dev";
  var cfg = { descuento_pct: 10, envio_gratis_desde: 55000 };
  var cat = null;

  function money(n) { return "$" + Math.round(n).toLocaleString("es-AR"); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} render(); }
  function count() { return read().reduce(function (s, i) { return s + i.qty; }, 0); }
  function subtotal() { return read().reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
  function ga(n, p) { try { if (window.gtag) gtag("event", n, p); } catch (e) {} }

  function loadCat() {
    if (cat) return Promise.resolve(cat);
    return fetch(CATALOGO, { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) {
      cat = {}; (j.productos || []).forEach(function (p) { cat[p.id] = p; }); return cat;
    }).catch(function () { cat = {}; return cat; });
  }
  fetch(API + "/api/config").then(function (r) { return r.json(); }).then(function (j) { if (j && j.descuento_pct != null) { cfg = j; render(); } }).catch(function () {});

  function priceFromCard(a) {
    var c = a.closest(".pick,.extract-card,.band-card,.hero-product,section") || a.parentNode;
    var pn = c && c.querySelector(".price-now"); var t = pn ? pn.textContent : (a.textContent || "");
    var m = t.match(/\$\s?([\d.]+)/); return m ? parseInt(m[1].replace(/\./g, ""), 10) : 0;
  }

  function add(a) {
    var id = a.dataset.itemId;
    loadCat().then(function (c) {
      var p = c[id] || { id: id, nombre: a.dataset.itemName, precio: priceFromCard(a), imagen: "" };
      if (!p.precio) { location.href = a.dataset.cart; return; } // sin precio conocido: al carrito de TiendaNube
      var cart = read(); var it = cart.find(function (i) { return i.id === id; });
      if (it) it.qty = Math.min(50, it.qty + 1); else cart.push({ id: id, name: p.nombre, price: p.precio, img: p.imagen, tn: a.dataset.cart, qty: 1 });
      write(cart); open();
      var item = { item_id: id, item_name: p.nombre, item_brand: "BioVita Fungi", price: p.precio, quantity: 1 };
      ga("add_to_cart", { currency: "ARS", value: p.precio, items: [item] });
      try { if (window.fbq) fbq("track", "AddToCart", { content_ids: [id], content_name: p.nombre, content_type: "product", value: p.precio, currency: "ARS" }); } catch (e) {}
    });
  }

  // Los botones Comprar ahora suman al carrito de la web (antes iban directo a TiendaNube)
  window.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-cart]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault(); e.stopPropagation(); add(a);
  }, true);

  // ---------- interfaz ----------
  var css = ".bvc-btn{position:fixed;left:16px;bottom:20px;z-index:70;background:#1F3A27;color:#FEFAF5;border:0;border-radius:999px;padding:12px 16px;font:600 14px Montserrat,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer;display:flex;gap:8px;align-items:center}.bvc-btn[hidden]{display:none}.bvc-btn b{background:#C98A20;color:#26241C;border-radius:999px;min-width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;padding:0 6px}" +
    ".bvc-ov{position:fixed;inset:0;background:rgba(20,20,15,.45);z-index:2147482000;opacity:0;pointer-events:none;transition:opacity .2s}.bvc-ov.on{opacity:1;pointer-events:auto}" +
    ".bvc-dr{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#FEFAF5;color:#26241C;z-index:2147482001;transform:translateX(100%);transition:transform .25s;display:flex;flex-direction:column;font-family:Montserrat,system-ui,sans-serif}.bvc-dr.on{transform:none}" +
    ".bvc-hd{display:flex;justify-content:space-between;align-items:center;padding:18px 20px;border-bottom:1px solid #e7dfd2}.bvc-hd h2{margin:0;font:600 20px 'Playfair Display',Georgia,serif}.bvc-x{background:none;border:0;font-size:26px;cursor:pointer;color:#26241C;line-height:1}" +
    ".bvc-ls{flex:1;overflow:auto;padding:8px 20px}.bvc-it{display:grid;grid-template-columns:64px 1fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #eee5d8}.bvc-it img{width:64px;height:64px;object-fit:cover;border-radius:10px;background:#f1ebe1}" +
    ".bvc-it h3{margin:0 0 4px;font-size:14px;font-weight:600;line-height:1.3}.bvc-q{display:inline-flex;align-items:center;border:1px solid #e0d6c6;border-radius:999px}.bvc-q button{background:none;border:0;width:30px;height:30px;font-size:16px;cursor:pointer;color:#26241C}.bvc-q span{min-width:22px;text-align:center;font-size:14px}" +
    ".bvc-rm{background:none;border:0;color:#8a8270;font-size:12px;text-decoration:underline;cursor:pointer;margin-left:8px}.bvc-pr{font-weight:600;font-size:14px;text-align:right}" +
    ".bvc-ft{padding:16px 20px;border-top:1px solid #e7dfd2;background:#fff}.bvc-row{display:flex;justify-content:space-between;margin:4px 0;font-size:14px}.bvc-tr{color:#2f6b3d;font-weight:600}.bvc-ship{font-size:13px;color:#6b6759;margin:8px 0}.bvc-bar{height:6px;background:#eee5d8;border-radius:9px;overflow:hidden;margin-top:6px}.bvc-bar i{display:block;height:100%;background:#C98A20}" +
    ".bvc-go{display:block;text-align:center;background:#C98A20;color:#26241C;font-weight:700;text-decoration:none;border-radius:999px;padding:14px;margin-top:12px;font-size:15px}.bvc-kp{display:block;width:100%;background:none;border:0;margin-top:8px;color:#1F3A27;text-decoration:underline;cursor:pointer;font:inherit;font-size:14px}.bvc-empty{padding:40px 0;text-align:center;color:#6b6759}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var btn = document.createElement("button"); btn.className = "bvc-btn"; btn.type = "button"; btn.hidden = true; btn.setAttribute("aria-label", "Abrir el carrito");
  var ov = document.createElement("div"); ov.className = "bvc-ov";
  var dr = document.createElement("aside"); dr.className = "bvc-dr"; dr.setAttribute("aria-label", "Tu carrito"); dr.setAttribute("aria-hidden", "true");
  document.addEventListener("DOMContentLoaded", mount); if (document.readyState !== "loading") mount();
  var mounted = false;
  function mount() { if (mounted) return; mounted = true; document.body.appendChild(btn); document.body.appendChild(ov); document.body.appendChild(dr); render(); }
  function open() { render(); dr.classList.add("on"); ov.classList.add("on"); dr.setAttribute("aria-hidden", "false"); ga("view_cart", { currency: "ARS", value: subtotal() }); }
  function close() { dr.classList.remove("on"); ov.classList.remove("on"); dr.setAttribute("aria-hidden", "true"); }
  btn.onclick = open; ov.onclick = close;

  function render() {
    if (!mounted) return;
    var cart = read(), n = count(), sub = subtotal(), pct = Number(cfg.descuento_pct || 0);
    btn.hidden = n === 0; btn.innerHTML = "Tu carrito <b>" + n + "</b>";
    var free = Number(cfg.envio_gratis_desde || 0), falta = Math.max(0, free - sub);
    var items = cart.length ? cart.map(function (i) {
      return '<div class="bvc-it" data-id="' + esc(i.id) + '">' + (i.img ? '<img src="' + esc(i.img) + '" alt="" loading="lazy">' : '<span></span>') +
        '<div><h3>' + esc(i.name) + '</h3><span class="bvc-q"><button data-d="-1" aria-label="Uno menos">−</button><span>' + i.qty + '</span><button data-d="1" aria-label="Uno más">+</button></span><button class="bvc-rm">Sacar</button></div>' +
        '<div class="bvc-pr">' + money(i.price * i.qty) + '</div></div>';
    }).join("") : '<p class="bvc-empty">Tu carrito está vacío.</p>';
    dr.innerHTML = '<div class="bvc-hd"><h2>Tu carrito</h2><button class="bvc-x" aria-label="Cerrar">×</button></div><div class="bvc-ls">' + items + "</div>" +
      (cart.length ? '<div class="bvc-ft"><div class="bvc-row"><span>Subtotal</span><b>' + money(sub) + "</b></div>" +
        (pct ? '<div class="bvc-row bvc-tr"><span>Pagando por transferencia (' + pct + "% OFF)</span><span>" + money(sub - Math.round(sub * pct / 100)) + "</span></div>" : "") +
        (free ? '<div class="bvc-ship">' + (falta > 0 ? "Te faltan " + money(falta) + " para el envío gratis por Andreani." : "¡Tenés envío gratis por Andreani!") + '<div class="bvc-bar"><i style="width:' + Math.min(100, Math.round(sub / free * 100)) + '%"></i></div></div>' : "") +
        '<a class="bvc-go" href="' + CHECKOUT + '">Finalizar compra</a><button class="bvc-kp" type="button">Seguir comprando</button></div>' : "");
    dr.querySelector(".bvc-x").onclick = close;
    var kp = dr.querySelector(".bvc-kp"); if (kp) kp.onclick = close;
    var go = dr.querySelector(".bvc-go"); if (go) go.onclick = function () { ga("begin_checkout", { currency: "ARS", value: sub }); };
    dr.querySelectorAll(".bvc-it").forEach(function (row) {
      var id = row.dataset.id;
      row.querySelectorAll("[data-d]").forEach(function (b) { b.onclick = function () { var c = read(); var it = c.find(function (x) { return x.id === id; }); if (!it) return; it.qty += Number(b.dataset.d); if (it.qty < 1) c = c.filter(function (x) { return x.id !== id; }); if (it.qty > 50) it.qty = 50; write(c); }; });
      row.querySelector(".bvc-rm").onclick = function () { write(read().filter(function (x) { return x.id !== id; })); };
    });
  }
  window.addEventListener("storage", function (e) { if (e.key === KEY) render(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  window.BVCarrito = { abrir: open, leer: read, guardar: write, vaciar: function () { write([]); } };
})();
