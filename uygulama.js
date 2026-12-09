/* GTA 6 Turkce Harita
 *
 * Veri: gtadb.org (CC BY 4.0), harita karolari: Yanis GTA VI Community Map v18
 * (gtadb uzerinden, CC BY 4.0). Ayrinti: araclar/veri.py, araclar/karolar.py.
 *
 * Koordinat: gtadb'nin oyun koordinati 32768 birimlik bir kare, merkezi 16384.
 * z0'da dunya 1024 piksel, yani 1 piksel = 32 birim. Leaflet'in CRS.Simple'inda
 * lng = piksel x, lat = -piksel y; karo adlari "{z},{y},{x}.jpg".
 *
 * Ilerleme (bulunanlar, kapali kategoriler, kendi isaretlerin) yalniz bu
 * cihazda, localStorage'da durur; hesap yok. Yedekle / yukle ile tasinir.
 */
(function () {
  "use strict";

  // Dil (dil.js): T ekrandaki metin, KAT kategori adinin secili dildeki karsiligi.
  var DIL = window.gtaDil || { t: function (k) { return k; }, katAd: function (a) { return a; } };
  var T = DIL.t, KAT = DIL.katAd, KAT_TUM = DIL.katTum || KAT;

  var OYUN_ICI = ["Sığınaklar", "Bankalar", "Mücevherciler", "Silahçılar", "Çalıntı Mal Alıcıları",
    "Modifiye Atölyeleri", "Pay'n'Spray", "Garajlar", "Oto Yıkama", "Benzinlikler", "Polis Merkezleri",
    "Hapishane", "Hastaneler", "Eczaneler", "Giyim Mağazaları", "Berberler", "Dövmeciler",
    "Spor Salonları", "Marketler", "Elektronik", "Bisikletçiler", "Seyyar Satıcılar",
    "Barlar ve Kulüpler", "Havalimanları", "Marinalar", "Tren ve Metro", "Otobüs Durakları",
    "Yarış Pistleri", "Spor Alanları", "Heykeller ve Sanat", "İlginç Yerler"];
  // Varsayilan: hepsi acik. Once "Diger" ve konutlar kapali geliyordu ve Ali
  // haritada yer eksik sandi; artik acik, ama "Diger" kucuk ve sonuk cizilir.
  var VARSAYILAN_KAPALI = [];
  var DURUM_SURUMU = 2;
  var KENDI = "Benim İşaretlerim";
  var ANAHTAR = "gta6tr.v1";

  // --- kalici durum -----------------------------------------------------------
  var durum = { bulunan: {}, kapali: null, gizle: false, dogrulanmis: false, isaretler: [] };
  try {
    var ham = localStorage.getItem(ANAHTAR);
    if (ham) { Object.assign(durum, JSON.parse(ham)); }
  } catch (e) { /* gizli sekme ya da engelli depolama: oturum boyunca bellekte */ }
  if (!durum.kapali || (durum.surum || 1) < DURUM_SURUMU) {
    // Eski surumun varsayilan kapali listesi telefonda kayitli kalmasin;
    // bulunanlar ve kendi isaretlerin korunur, yalniz gorunurluk sifirlanir.
    durum.surum = DURUM_SURUMU;
    durum.kapali = {};
    VARSAYILAN_KAPALI.forEach(function (k) { durum.kapali[k] = true; });
  }
  function kaydet() {
    try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)); } catch (e) { }
    // Giris yapilmissa hesap.js ilerlemeyi hesaba da yazar.
    if (window.gtaRota && window.gtaRota.kaydedildi) { window.gtaRota.kaydedildi(); }
  }

  // --- harita -----------------------------------------------------------------
  function konum(x, y) { return [(y - 16384) / 32, (x + 16384) / 32]; }
  function oyunKonumu(ll) { return { x: ll.lng * 32 - 16384, y: ll.lat * 32 + 16384 }; }

  // Adanin kendisi (verinin kapsadigi alan, biraz payla). Telefonda bu alan
  // z0'da ekrandan genis kaliyordu, bu yuzden z0'in altina inmeye izin var.
  var sinir = L.latLngBounds([[-800, 200], [-225, 615]]);
  var harita = L.map("harita", {
    crs: L.CRS.Simple, minZoom: -1, maxZoom: 7, zoomSnap: 0.25,
    maxBounds: sinir.pad(0.15), maxBoundsViscosity: 0.8,
    zoomControl: false, attributionControl: true, preferCanvas: true,
    // Pencere solarak acilirken yogun tuval cizimi animasyonu yarida birakiyor,
    // pencere yari saydam kalip simgeler ustunden gorunuyordu. Aninda acilsin.
    fadeAnimation: false
  });
  L.control.zoom({ position: "bottomright" }).addTo(harita);
  harita.attributionControl.setPrefix(false);
  // Iki altlik: oyunun kendi haritasi (gtadb "day" katmani, z6'ya kadar, yazisiz)
  // ve Yanis topluluk cizimi (bizim karolarimiz). Oyun haritasi ve fotograflar
  // 600 MB'i astigi icin gtadb deposundan jsDelivr ile, sabit bir surumden gelir.
  var GTADB = "https://cdn.jsdelivr.net/gh/rolux/gtadb.org@c47b7afd83b5578cfd4a8ecda4cb38684eeab658/";
  var KUNYE = T("kunye_kisa");
  // jsDelivr, depo 50 MB'i astigi icin onbellegine almadigi dosyalari reddediyor;
  // gelmeyen dosya ayni surumden GitHub'in kendi sunucusundan istenir.
  var GTADB_YEDEK = "https://raw.githubusercontent.com/rolux/gtadb.org/c47b7afd83b5578cfd4a8ecda4cb38684eeab658/";
  var YedekliKaro = L.TileLayer.extend({
    _tileOnError: function (done, tile, e) {
      if (!tile._yedek && tile.src.indexOf(GTADB) === 0) {
        tile._yedek = true;
        tile.src = GTADB_YEDEK + tile.src.slice(GTADB.length);
        return;
      }
      L.TileLayer.prototype._tileOnError.call(this, done, tile, e);
    }
  });
  var altliklar = {
    oyun: new YedekliKaro(GTADB + "maps/tiles/6/day/{z}/{z},{y},{x}.jpg", {
      minZoom: -1, maxZoom: 7, minNativeZoom: 0, maxNativeZoom: 6, noWrap: true,
      bounds: L.latLngBounds([[-1024, 0], [0, 1024]]),
      attribution: T("harita_oyun") + KUNYE
    }),
    cizim: L.tileLayer("karolar/{z}/{z},{y},{x}.jpg", {
      minZoom: -1, maxZoom: 7, minNativeZoom: 0, maxNativeZoom: 5, noWrap: true,
      bounds: L.latLngBounds([[-1024, 0], [0, 632]]),
      attribution: T("harita_cizim") + KUNYE
    })
  };
  var DENIZ = { oyun: "rgb(47,144,176)", cizim: "#2b6da9" };
  var ALTLIK = "gta6tr-altlik";
  var altlik = "oyun";
  try { if (localStorage.getItem(ALTLIK) === "cizim") { altlik = "cizim"; } } catch (e) { }
  function altlikSec(ad) {
    harita.removeLayer(altliklar[altlik]);
    altlik = ad;
    altliklar[ad].addTo(harita);
    harita.getContainer().style.background = DENIZ[ad];
    try { localStorage.setItem(ALTLIK, ad); } catch (e) { }
    var d = document.getElementById("altlikDugme");
    if (d) { d.textContent = ad === "oyun" ? T("cizim_harita") : T("oyun_haritasi"); }
  }
  altliklar[altlik].addTo(harita);
  harita.getContainer().style.background = DENIZ[altlik];
  var AltlikKontrol = L.Control.extend({
    options: { position: "bottomright" },
    onAdd: function () {
      var b = L.DomUtil.create("button", "altlik cerceve");
      b.id = "altlikDugme";
      b.type = "button";
      b.textContent = altlik === "oyun" ? T("cizim_harita") : T("oyun_haritasi");
      b.title = T("altlik_degistir");
      L.DomEvent.disableClickPropagation(b);
      b.onclick = function () { altlikSec(altlik === "oyun" ? "cizim" : "oyun"); };
      return b;
    }
  });
  new AltlikKontrol().addTo(harita);
  harita.fitBounds(sinir);

  var cizici = L.canvas({ padding: 0.5 });
  // Isarete tiklama haritaya da ulasir (Leaflet tuvali); bolge vurgusu bu olayi tanir ve karismaz.
  var isaretOlayi = null;
  var katman = L.layerGroup().addTo(harita);

  // --- veri -------------------------------------------------------------------
  // ingilizce: kategori -> oyundaki Ingilizce karsiliklari ("gun shop", "safehouse").
  // Oyuncu oyunda Ingilizce gordugunu arar; sonuc Turkce gosterilir.
  var yerler = [], kategoriler = [], renk = {}, ingilizce = {}, isaretci = {}, kimlikle = {};

  function json(yol) { return fetch(yol).then(function (r) { return r.json(); }); }
  Promise.all([
    json("veri/yerler.json"), json("veri/kategoriler.json"),
    // Topluluk verisi (Open GTA 6 Map, CC BY 4.0): koleksiyon, aktivite, soygun.
    // Yuklenemezse harita yine acilsin: bos liste.
    json("veri/topluluk.json").catch(function () { return []; }),
    json("veri/topluluk-kategoriler.json").catch(function () { return []; })
  ]).then(function (sonuc) {
    // Once cizilen altta kalir: sonuk "Diger" noktalari asil simgelerin altina.
    yerler = sonuc[0].concat(sonuc[2]).sort(function (a, b) {
      return (a.k === "Diğer Yerler" ? 0 : 1) - (b.k === "Diğer Yerler" ? 0 : 1);
    });
    kategoriler = sonuc[3].concat(sonuc[1]);
    kategoriler.forEach(function (k) { renk[k.ad] = k.renk; ingilizce[k.ad] = k.en || ""; });
    renk[KENDI] = "#ff4fb2";
    yerler.forEach(function (y) { kimlikle[y.i] = y; });
    durum.isaretler.forEach(function (m) { kimlikle[m.i] = m; });
    panelKur();
    ciz();
    hashAc();
    acilisBitti();
    bolgeYukle();
  }).catch(function () {
    acilisBitti();
    bildir(T("veri_yok"));
  });
  function acilisBitti() {
    var a = document.getElementById("acilis");
    a.classList.add("bitti");
    setTimeout(function () { a.remove(); }, 500);
  }

  // --- simgeler --------------------------------------------------------------
  // Oyun haritalarinin gorsel dilinde ama tamamen kendi cizimimiz olan
  // siluetler (simgeler.js; Rockstar'in simgeleri telifli, kopyalanmadi):
  // kategorinin renginde dolgu, koyu kontur, zemin yok. Her kategorinin simgesi
  // BIR KEZ bir tuvale cizilir; haritadaki 5.000 isaretin her biri o hazir
  // resmi basar, nokta kadar hizli kalir.
  var YOLLAR = window.GTA6_SIMGE_YOLLARI || {};
  var rozetler = {};
  function rozet(kat) {
    if (rozetler[kat]) { return rozetler[kat]; }
    var n = 64, c = document.createElement("canvas");
    c.width = c.height = n;
    var x = c.getContext("2d"), k = YOLLAR[kat] || YOLLAR["Diğer Yerler"], r = renk[kat] || "#ddd";
    var olcek = 0.86 * n / 24;
    x.save();
    x.translate(n / 2 - 12 * olcek, n / 2 - 12 * olcek);
    x.scale(olcek, olcek);
    if (k[0]) {
      var p = new Path2D(k[0]);
      x.lineJoin = "round";
      x.lineWidth = 3.2; x.strokeStyle = "#14081f"; x.stroke(p);
      x.fillStyle = r; x.fill(p, "evenodd");
    }
    x.restore();
    if (k[1]) {
      x.font = "bold " + Math.round(n * (k[0] ? 0.3 : 0.6)) + "px system-ui, sans-serif";
      x.textAlign = "center"; x.textBaseline = "middle";
      var ty = n / 2 + (k[0] ? n * 0.08 : 1);
      if (!k[0]) { x.lineWidth = 4; x.strokeStyle = "#14081f"; x.strokeText(k[1], n / 2, ty); }
      x.fillStyle = k[0] ? "#14081f" : r;
      x.fillText(k[1], n / 2, ty);
    }
    rozetler[kat] = c;
    return c;
  }
  function simgeResmi(kat, boyut) {
    return '<img class="simge" alt="" width="' + boyut + '" height="' + boyut + '" src="' +
      rozet(kat).toDataURL() + '">';
  }
  // Leaflet'in daire isaretcisi, cizimi rozetle degistirilmis hali. Tiklama
  // algilama (daire icinde mi) oldugu gibi miras kalir.
  var Rozet = L.CircleMarker.extend({
    _updatePath: function () {
      var r = this._renderer;
      if (!r._drawing || this._empty()) { return; }
      // "Diger" yerler kucuk ve sonuk: 3.000+ adsiz nokta asil yerleri bogmasin.
      var diger = this.options.kat === "Diğer Yerler";
      var p = this._point, s = this._radius * (diger ? 1.1 : 2), ctx = r._ctx;
      ctx.globalAlpha = (this.options.soluk ? 0.35 : 1) * (diger ? 0.75 : 1);
      ctx.drawImage(rozet(this.options.kat), p.x - s / 2, p.y - s / 2, s, s);
      ctx.globalAlpha = 1;
    }
  });

  // Uzakta kucuk, yaklastikca buyuk; uzaktayken 5.000 rozet ust uste binmesin.
  function yaricap() { var z = harita.getZoom(); return z < 0.5 ? 6 : z < 2 ? 8 : z < 3.5 ? 11 : 14; }

  function gorunur(y) {
    if (durum.kapali[y.k]) { return false; }
    if (durum.gizle && durum.bulunan[y.i]) { return false; }
    if (durum.dogrulanmis && y.dog === false) { return false; }
    return true;
  }

  function ciz() {
    katman.clearLayers();
    isaretci = {};
    var r = yaricap();
    yerler.forEach(function (y) {
      if (!gorunur(y)) { return; }
      var m = new Rozet(konum(y.x, y.y), {
        renderer: cizici, radius: r, kat: y.k, soluk: !!durum.bulunan[y.i]
      });
      m.on("click", function (e) { isaretOlayi = e.originalEvent; ac(y); });
      m.addTo(katman);
      isaretci[y.i] = m;
    });
    if (!durum.kapali[KENDI]) {
      durum.isaretler.forEach(function (k) {
        if (durum.gizle && durum.bulunan[k.i]) { return; }
        var m = new Rozet(konum(k.x, k.y), {
          renderer: cizici, radius: r + 2, kat: KENDI, soluk: !!durum.bulunan[k.i]
        });
        m.on("click", function (e) { isaretOlayi = e.originalEvent; ac(k); });
        m.addTo(katman);
        isaretci[k.i] = m;
      });
    }
    ilerleme();
  }
  harita.on("zoomend", function () {
    var r = yaricap();
    Object.keys(isaretci).forEach(function (i) {
      isaretci[i].setRadius(kimlikle[i] && kimlikle[i].kendi ? r + 2 : r);
    });
  });

  // --- acilir pencere ---------------------------------------------------------
  function kacir(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function ac(y) {
    var bulundu = !!durum.bulunan[y.i];
    // Bilgi karti: kategorinin renginde ust serit, HUD tarzi tur basligi.
    var h = '<div class="yer cerceve" style="--renk:' + (renk[y.k] || "#ddd") + '"><div class="serit"></div>' +
      '<div class="icerik"><div class="tur">' + simgeResmi(y.k, 20) + kacir(KAT(y.k)) + "</div>" +
      "<h3>" + kacir(y.a) + "</h3>";
    if (y.s) { h += '<div class="semt">' + kacir(y.s) + "</div>"; }
    if (y.gir) { h += '<span class="etiket">' + T("girilebilir") + "</span>"; }
    if (y.top) { h += '<span class="etiket" title="' + T("topluluk_t") + '">' + T("topluluk") + "</span>"; }
    else if (y.dog === false) { h += '<span class="etiket">' + T("dogrulanmadi") + "</span>"; }
    if (y.yik) { h += '<span class="etiket">' + T("yikilmis") + "</span>"; }
    if (y.not) { h += '<div class="gercek">' + kacir(y.not) + "</div>"; }
    // Fotograf: f bit 1 oyunda, bit 2 gercekte (gtadb). Ikisi varsa sekmeli.
    var fotolar = [];
    if (y.f & 1) { fotolar.push(["ig", T("oyunda")]); }
    if (y.f & 2) { fotolar.push(["rl", T("gercekte")]); }
    if (fotolar.length) {
      h += '<div class="foto">';
      if (fotolar.length > 1) {
        h += '<div class="foto-sekme">' + fotolar.map(function (f, n) {
          return '<button data-foto="' + f[0] + '"' + (n ? "" : ' class="secili"') + ">" + f[1] + "</button>";
        }).join("") + "</div>";
      } else {
        h += '<div class="foto-sekme"><span>' + fotolar[0][1] + "</span></div>";
      }
      h += '<img alt="' + kacir(y.a) + '" src="' + GTADB + "map/photos/6/" + y.i + "," + fotolar[0][0] + '.jpg"></div>';
    }
    if (y.g) {
      h += '<div class="gercek"><b>' + T("gercek_hayatta") + "</b> " + kacir(y.g);
      if (y.gk && y.gk.length === 2) {
        h += ' · <a href="https://www.google.com/maps?q=' + y.gk[0] + "," + y.gk[1] +
          '" target="_blank" rel="noopener">' + T("haritada_gor") + "</a>";
      }
      h += "</div>";
    }
    h += '<div class="islem"><button data-is="bul" class="' + (bulundu ? "bulundu" : "") + '">' +
      (bulundu ? "✓ " + T("buldum") : T("buldum")) + '</button><button data-is="paylas">' + T("paylas") + "</button>";
    if (y.kendi) { h += '<button data-is="sil">' + T("sil") + "</button>"; }
    h += "</div></div></div>";

    var p = L.popup({ maxWidth: 300, autoPanPadding: [20, 80] })
      .setLatLng(konum(y.x, y.y)).setContent(kartOgesi(h)).openOn(harita);
    var el = p.getElement();
    el.querySelector('[data-is="bul"]').onclick = function () {
      if (durum.bulunan[y.i]) { delete durum.bulunan[y.i]; } else { durum.bulunan[y.i] = 1; }
      kaydet();
      harita.closePopup();
      ciz();
      panelSayilari();
    };
    el.querySelector('[data-is="paylas"]').onclick = function () { paylas(y); };
    var resim = el.querySelector(".foto img");
    if (resim) {
      // Resim gelince pencere boyu degisir; yeniden konumla ki ekrandan tasmasin.
      resim.onload = function () { p.update(); };
      resim.onerror = function () {
        if (resim.src.indexOf(GTADB) === 0) { resim.src = GTADB_YEDEK + resim.src.slice(GTADB.length); return; }
        resim.parentNode.remove(); p.update();
      };
      Array.prototype.forEach.call(el.querySelectorAll("[data-foto]"), function (b) {
        b.onclick = function () {
          el.querySelectorAll("[data-foto]").forEach(function (x) { x.classList.toggle("secili", x === b); });
          resim.src = GTADB + "map/photos/6/" + y.i + "," + b.getAttribute("data-foto") + ".jpg";
        };
      });
    }
    var sil = el.querySelector('[data-is="sil"]');
    if (sil) {
      sil.onclick = function () {
        durum.isaretler = durum.isaretler.filter(function (k) { return k.i !== y.i; });
        delete durum.bulunan[y.i];
        delete kimlikle[y.i];
        kaydet(); harita.closePopup(); ciz(); panelSayilari();
      };
    }
    if (!y.kendi) { history.replaceState(null, "", location.pathname + location.search + "#yer=" + y.i); }
  }

  // Icerik metin degil oge olarak verilir: Leaflet update() metni yeniden
  // yazip dugmelerin baglantisini koparirdi (fotograf yuklenince oluyordu).
  function kartOgesi(h) {
    var d = document.createElement("div");
    d.innerHTML = h;
    return d;
  }

  function paylas(y) {
    var url = location.origin + location.pathname + "#yer=" + y.i;
    var metin = y.a + (y.s ? ", " + y.s : "") + " | GTA Rota";
    if (navigator.share) {
      navigator.share({ title: metin, url: url }).catch(function () { });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { bildir(T("kopyalandi")); });
    } else {
      prompt(T("kopyala"), url);
    }
  }

  function hashAc() {
    var y1 = location.hash.match(/yalniz=([^&]+)/);
    if (y1) {
      var kat = decodeURIComponent(y1[1]);
      if (renk[kat]) {
        tumKategoriler().forEach(function (k) { durum.kapali[k] = true; });
        delete durum.kapali[kat];
        kaydet(); ciz(); panelSayilari();
        history.replaceState(null, "", location.pathname + location.search);
      }
      return;
    }
    var m = location.hash.match(/yer=([A-Za-z0-9_-]+)/);
    if (m && kimlikle[m[1]]) {
      var y = kimlikle[m[1]];
      if (durum.kapali[y.k]) { delete durum.kapali[y.k]; kaydet(); ciz(); panelSayilari(); }
      harita.setView(konum(y.x, y.y), 4);
      ac(y);
    }
  }
  window.addEventListener("hashchange", hashAc);

  // --- panel ------------------------------------------------------------------
  var panel = document.getElementById("panel");
  document.getElementById("panelAc").onclick = function () { panel.classList.toggle("acik"); };
  document.getElementById("panelKapat").onclick = function () { panel.classList.remove("acik"); };
  if (window.innerWidth >= 900) { panel.classList.add("acik"); }
  requestAnimationFrame(function () { document.body.classList.add("hazir"); });

  var gizle = document.getElementById("bulunanGizle");
  var dogru = document.getElementById("dogrulanmisSadece");
  gizle.checked = !!durum.gizle;
  dogru.checked = !!durum.dogrulanmis;
  gizle.onchange = function () { durum.gizle = gizle.checked; kaydet(); ciz(); };
  dogru.onchange = function () { durum.dogrulanmis = dogru.checked; kaydet(); ciz(); };

  function tumKategoriler() {
    return kategoriler.map(function (k) { return k.ad; }).concat([KENDI]);
  }
  document.getElementById("hepsiAc").onclick = function () {
    durum.kapali = {}; kaydet(); ciz(); panelSayilari();
  };
  document.getElementById("hepsiKapat").onclick = function () {
    tumKategoriler().forEach(function (k) { durum.kapali[k] = true; });
    kaydet(); ciz(); panelSayilari();
  };

  // --- gruplar ---------------------------------------------------------------
  // Panel alti grup: her grubun basliginda goz (grubu haritada ac/kapat), katlama
  // oku (bu cihazda hatirlanir) ve grup sayaci; masaustunde soldaki ray gruba atlar.
  // Ray simgeleri kendi cizimimiz (24x24, cizgi).
  var GRUP_SIMGE = {
    kendi: '<path d="M12 2.5C8 2.5 5.2 5.5 5.2 9.3c0 4.9 6.8 12.2 6.8 12.2s6.8-7.3 6.8-12.2c0-3.8-2.8-6.8-6.8-6.8z"/><circle cx="12" cy="9.3" r="2.6"/>',
    koleksiyon: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
    aktivite: '<path d="M5.5 21.5v-18"/><path d="M5.5 4h12.5l-2.6 4.3 2.6 4.3H5.5"/>',
    suc: '<path d="M2.5 9.5c0-2.2 2.3-3.4 5.3-3.4 2 0 3 1 4.2 1s2.2-1 4.2-1c3 0 5.3 1.2 5.3 3.4 0 4.3-2.4 7-5.3 7-1.9 0-2.9-1.9-4.2-1.9s-2.3 1.9-4.2 1.9c-2.9 0-5.3-2.7-5.3-7z"/><path d="M6.3 10.6h2.9M14.8 10.6h2.9"/>',
    hizmet: '<path d="M3.5 9.5L5.5 4h13l2 5.5"/><path d="M3.5 9.5c0 1.5 1.2 2.5 2.8 2.5s2.8-1 2.8-2.5c0 1.5 1.2 2.5 2.9 2.5s2.9-1 2.9-2.5c0 1.5 1.2 2.5 2.8 2.5s2.8-1 2.8-2.5"/><path d="M5 12v8.5h14V12M10 20.5v-5h4v5"/>',
    yer: '<path d="M3.5 21V8.5l6.5-4v16.5M10 21V9.5h10.5V21M2 21h20"/><path d="M13.5 12.5h1.5M17 12.5h1M13.5 16h1.5M17 16h1M6 11h1.5M6 14.5h1.5"/>',
    tamam: '<circle cx="12" cy="12" r="9"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8"/>'
  };
  function grupSimge(ad) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + GRUP_SIMGE[ad] + "</svg>";
  }
  var GOZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="cizik" d="M4 20L20 4"/></svg>';
  var KATLA_ANAHTAR = "gtarota.katli";
  var katli = {};
  try { katli = JSON.parse(localStorage.getItem(KATLA_ANAHTAR) || "{}") || {}; } catch (e) { katli = {}; }
  var AZ_HAREKET = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var satirlar = {}, bolumler = [], grupOge = {};
  function gruplar() {
    function grubu(g) {
      return kategoriler.filter(function (k) { return k.grup === g; }).map(function (k) { return k.ad; });
    }
    return [
      ["kendi", T("b_kendi"), [KENDI]],
      ["koleksiyon", T("b_koleksiyon"), grubu("Koleksiyon")],
      ["aktivite", T("b_aktivite"), grubu("Aktiviteler")],
      ["suc", T("b_suc"), grubu("Suç ve Soygun")],
      ["hizmet", T("b_hizmet"), kategoriler.filter(function (k) { return !k.grup && OYUN_ICI.indexOf(k.ad) >= 0; })
        .map(function (k) { return k.ad; })],
      ["yer", T("b_yer"), kategoriler.filter(function (k) { return !k.grup && OYUN_ICI.indexOf(k.ad) < 0; })
        .map(function (k) { return k.ad; })]
    ].filter(function (b) { return b[2].length; });
  }

  function panelKur() {
    var kutu = document.getElementById("kategoriler");
    var ray = document.getElementById("ray");
    kutu.innerHTML = "";
    ray.innerHTML = "";
    bolumler = gruplar();
    bolumler.forEach(function (b) {
      var id = b[0], ad = b[1], katlar = b[2];
      var bolum = document.createElement("section");
      bolum.className = "grup" + (katli[id] ? " katli" : "");
      bolum.id = "grup-" + id;
      bolum.innerHTML = '<div class="bolum"><button type="button" class="katla" aria-expanded="' + !katli[id] +
        '" title="' + kacir(T("g_katla")) + '"><i aria-hidden="true"></i><span>' + kacir(ad) + "</span></button>" +
        '<span class="grup-sayi"></span><button type="button" class="goz" title="' + kacir(T("g_goz")) +
        '" aria-label="' + kacir(T("g_goz")) + '">' + GOZ + "</button></div>";
      var govde = document.createElement("div");
      govde.className = "bolum-govde";
      bolum.appendChild(govde);
      bolum.querySelector(".katla").onclick = function () {
        katli[id] = !katli[id];
        if (!katli[id]) { delete katli[id]; }
        bolum.classList.toggle("katli", !!katli[id]);
        this.setAttribute("aria-expanded", String(!katli[id]));
        try { localStorage.setItem(KATLA_ANAHTAR, JSON.stringify(katli)); } catch (e) { }
      };
      bolum.querySelector(".goz").onclick = function () {
        // Grupta acik kategori varsa hepsi kapanir; hepsi kapaliysa hepsi acilir.
        var acikVar = katlar.some(function (k) { return !durum.kapali[k]; });
        katlar.forEach(function (k) { if (acikVar) { durum.kapali[k] = true; } else { delete durum.kapali[k]; } });
        kaydet(); ciz(); panelSayilari();
      };
      katlar.forEach(function (ad) {
        var s = document.createElement("div");
        s.className = "kat";
        s.innerHTML = '<span class="nokta">' + simgeResmi(ad, 26) + '</span><span class="ad" title="' + kacir(KAT(ad)) + '">' +
          kacir(KAT(ad)) + '</span><span class="sayi"></span><span class="mini"><i></i></span>' +
          '<button class="yalniz" title="' + T("yalniz_t") + '">' + T("yalniz") + "</button>";
        s.onclick = function (e) {
          if (e.target.classList.contains("yalniz")) {
            tumKategoriler().forEach(function (k) { durum.kapali[k] = true; });
            delete durum.kapali[ad];
          } else if (durum.kapali[ad]) { delete durum.kapali[ad]; } else { durum.kapali[ad] = true; }
          kaydet(); ciz(); panelSayilari();
        };
        govde.appendChild(s);
        satirlar[ad] = s;
      });
      kutu.appendChild(bolum);
      grupOge[id] = bolum;

      var r = document.createElement("button");
      r.type = "button";
      r.className = "ray-dugme";
      r.setAttribute("data-grup", id);
      r.title = ad;
      r.setAttribute("aria-label", ad);
      r.innerHTML = grupSimge(id);
      r.onclick = function () { gruba(id); };
      ray.appendChild(r);
    });
    var t = document.createElement("button");
    t.type = "button";
    t.className = "ray-dugme ray-tamam";
    t.title = T("tamam_ac");
    t.setAttribute("aria-label", T("tamam_ac"));
    t.innerHTML = grupSimge("tamam");
    t.onclick = tamamAc;
    ray.appendChild(t);
    rayIzle();
    panelSayilari();
  }

  // Ray: tiklanan grubun basligi panelin tepesine kayar.
  var panelIc = document.querySelector(".panel-ic");
  function gruba(id) {
    var b = grupOge[id];
    if (!b) { return; }
    if (b.classList.contains("katli")) { b.querySelector(".katla").click(); }
    var ust = panelIc.scrollTop + b.getBoundingClientRect().top - panelIc.getBoundingClientRect().top;
    panelIc.scrollTo({ top: ust, behavior: AZ_HAREKET ? "auto" : "smooth" });
    rayIsaretle(id);
  }
  function rayIsaretle(id) {
    Array.prototype.forEach.call(document.querySelectorAll("#ray .ray-dugme[data-grup]"), function (d) {
      d.classList.toggle("secili", d.getAttribute("data-grup") === id);
    });
  }
  // Panelin ust kismina giren ilk grup secili sayilir.
  var gorunenGrup = {};
  function rayIzle() {
    if (!("IntersectionObserver" in window)) { return; }
    var g = new IntersectionObserver(function (olaylar) {
      olaylar.forEach(function (o) { gorunenGrup[o.target.id] = o.isIntersecting; });
      for (var i = 0; i < bolumler.length; i++) {
        if (gorunenGrup["grup-" + bolumler[i][0]]) { rayIsaretle(bolumler[i][0]); return; }
      }
    }, { root: panelIc, rootMargin: "0px 0px -62% 0px", threshold: 0 });
    Object.keys(grupOge).forEach(function (id) { g.observe(grupOge[id]); });
  }

  function sayilar() {
    var toplam = {}, bulunan = {};
    yerler.concat(durum.isaretler).forEach(function (y) {
      toplam[y.k] = (toplam[y.k] || 0) + 1;
      if (durum.bulunan[y.i]) { bulunan[y.k] = (bulunan[y.k] || 0) + 1; }
    });
    return { toplam: toplam, bulunan: bulunan };
  }
  var YEREL = DIL.dil === "en" ? "en-US" : DIL.dil === "es" ? "es-ES" : "tr-TR";
  function sayiYaz(n) { return Number(n).toLocaleString(YEREL); }

  function panelSayilari() {
    var s = sayilar(), toplam = s.toplam, bulunan = s.bulunan;
    Object.keys(satirlar).forEach(function (ad) {
      satirlar[ad].classList.toggle("kapali", !!durum.kapali[ad]);
      satirlar[ad].querySelector(".sayi").textContent = (bulunan[ad] || 0) + "/" + (toplam[ad] || 0);
      satirlar[ad].querySelector(".mini i").style.width =
        (toplam[ad] ? Math.round(100 * (bulunan[ad] || 0) / toplam[ad]) : 0) + "%";
    });
    bolumler.forEach(function (b) {
      var o = grupOge[b[0]], t = 0, n = 0;
      b[2].forEach(function (k) { t += toplam[k] || 0; n += bulunan[k] || 0; });
      o.querySelector(".grup-sayi").textContent = sayiYaz(n) + "/" + sayiYaz(t);
      var hepsiKapali = b[2].every(function (k) { return durum.kapali[k]; });
      o.classList.toggle("gizli", hepsiKapali);
      o.querySelector(".goz").setAttribute("aria-pressed", String(!hepsiKapali));
    });
    ilerleme();
    if (!tamamKutu.hidden) { tamamDoldur(); }
  }

  // --- %100 gorunumu ------------------------------------------------------------
  var tamamKutu = document.getElementById("tamamKutu");
  var tamamIc = tamamKutu.querySelector(".tamam");
  var tamamOnceki = null;
  function yuzdeYaz(n, t) { return t ? Math.floor(1000 * n / t) / 10 : 0; }
  // Turkcede yuzde isareti basta (%12), Ingilizce ve Ispanyolcada sonda (12%).
  function yuzdeMetin(y) { return DIL.dil === "tr" || !DIL.dil ? "%" + y : y + "%"; }
  function tamamDoldur() {
    var s = sayilar(), tn = 0, tt = 0;
    var h = "";
    bolumler.forEach(function (b) {
      var gn = 0, gt = 0, satir = "";
      b[2].forEach(function (k) {
        var t = s.toplam[k] || 0, n = s.bulunan[k] || 0, y = yuzdeYaz(n, t);
        gn += n; gt += t;
        satir += '<li class="' + (t && n === t ? "tam" : "") + '"><span class="nokta">' + simgeResmi(k, 20) + "</span>" +
          '<span class="ad" title="' + kacir(KAT(k)) + '">' + kacir(KAT(k)) + "</span>" +
          '<span class="sayi">' + sayiYaz(n) + "/" + sayiYaz(t) + "</span>" +
          '<span class="cubuk"><i style="width:' + y + '%"></i></span><span class="yuzde">' + yuzdeMetin(y) + "</span></li>";
      });
      tn += gn; tt += gt;
      h += '<h4><span class="g-simge">' + grupSimge(b[0]) + "</span><span>" + kacir(b[1]) + "</span><small>" +
        sayiYaz(gn) + "/" + sayiYaz(gt) + " · " + yuzdeMetin(yuzdeYaz(gn, gt)) + "</small></h4><ul>" + satir + "</ul>";
    });
    var genel = yuzdeYaz(tn, tt);
    tamamIc.innerHTML = '<div class="tamam-bas"><h3 id="tamamBaslik">' + kacir(T("tamam_baslik")) + "</h3>" +
      '<button type="button" class="yuvarlak kucuk tamam-kapat" aria-label="' + kacir(T("kapat")) + '">✕</button></div>' +
      '<div class="tamam-genel"><div class="tamam-genel-ust"><span>' + kacir(T("tamam_genel")) + "</span><small>" +
      sayiYaz(tn) + " / " + sayiYaz(tt) + "</small><b>" + yuzdeMetin(genel) + "</b></div>" +
      '<div class="bar"><i style="width:' + genel + '%"></i></div></div>' +
      '<p class="tamam-not">' + kacir(T("tamam_not")) + ' <span class="esc-ipucu">' + kacir(T("tamam_esc")) + "</span></p>" + '<div class="tamam-liste">' + h + "</div>";
    tamamIc.querySelector(".tamam-kapat").onclick = tamamKapat;
  }
  function tamamAc() {
    tamamOnceki = document.activeElement;
    tamamDoldur();
    tamamKutu.hidden = false;
    tamamIc.querySelector(".tamam-kapat").focus();
  }
  function tamamKapat() {
    tamamKutu.hidden = true;
    if (tamamOnceki && tamamOnceki.focus) { tamamOnceki.focus(); }
  }
  document.getElementById("tamamAc").onclick = tamamAc;
  tamamKutu.addEventListener("click", function (e) { if (e.target === tamamKutu) { tamamKapat(); } });

  // Esc: en ustteki pencere kapanir (tamamlama, uygulama yardimi, arama sonuclari, yer karti).
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") { return; }
    if (!tamamKutu.hidden) { tamamKapat(); return; }
    if (!yukleKutu.hidden) { yukleKutu.hidden = true; return; }
    if (!sonuclar.hidden) { sonuclar.hidden = true; ara.blur(); return; }
    harita.closePopup();
  });

  function ilerleme() {
    var n = Object.keys(durum.bulunan).length;
    var t = yerler.length + durum.isaretler.length;
    document.getElementById("ilerleme").textContent = sayiYaz(n) + " / " + sayiYaz(t) + " " + T("bulundu");
    var yuzde = yuzdeYaz(n, t);
    document.getElementById("yuzde").textContent = yuzdeMetin(yuzde);
    document.getElementById("ilerlemeBar").style.width = yuzde + "%";
  }

  // --- uygulama olarak ekle (PWA) ----------------------------------------------
  // Android/Chrome yukleme penceresini kendisi sunar (beforeinstallprompt); iPhone'da
  // Apple buna izin vermez, adimlari gosteririz. Uygulama olarak acildiysa dugme gizli.
  var yukleDugme = document.getElementById("yukleDugme");
  var yukleKutu = document.getElementById("yukleKutu");
  var yukleOlayi = null;
  var uygulamada = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var dokunmatik = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  if (!uygulamada && (ios || dokunmatik)) { yukleDugme.hidden = false; }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    yukleOlayi = e;
    if (!uygulamada) { yukleDugme.hidden = false; }
  });
  window.addEventListener("appinstalled", function () { yukleDugme.hidden = true; bildir(T("yuklendi_app")); });
  var PAYLAS_SIMGE = '<svg class="paylas-simge" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4" fill="none" stroke="#3ee6ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" fill="none" stroke="#3ee6ff" stroke-width="2"/></svg>';
  yukleDugme.onclick = function () {
    if (yukleOlayi) {
      yukleOlayi.prompt();
      yukleOlayi.userChoice.then(function () { yukleOlayi = null; });
      return;
    }
    var adimlar = T(ios ? "yukle_ios" : "yukle_diger");
    yukleKutu.innerHTML = "<h3>" + kacir(T("yukle_baslik")) + "</h3><ol>" + adimlar.map(function (a) {
      return "<li>" + a.replace("{s}", PAYLAS_SIMGE) + "</li>";
    }).join("") + '</ol><button type="button">' + kacir(T("tamam")) + "</button>";
    yukleKutu.hidden = false;
    yukleKutu.querySelector("button").onclick = function () { yukleKutu.hidden = true; };
  };

  // --- arama ------------------------------------------------------------------
  var ara = document.getElementById("ara");
  var sonuclar = document.getElementById("sonuclar");
  function sade(s) {
    // Noktalama ve bosluk da atilir: "pay n spray" Pay'n'Spray'i bulsun.
    return String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/ı/g, "i").replace(/[^a-z0-9]/g, "");
  }
  ara.addEventListener("input", function () {
    var q = sade(ara.value.trim());
    sonuclar.innerHTML = "";
    if (q.length < 2) { sonuclar.hidden = true; return; }
    // Onem sirasi: adi boyle baslayan, adinda gecen, semtinde gecen, turunde
    // (Turkce ya da Ingilizce) gecen, gercek adresinde gecen. "store" gibi genel
    // bir kelimede rastgele 40 sonuc yerine once adi uyanlar gelsin.
    var puanli = [];
    yerler.concat(durum.isaretler).forEach(function (y) {
      var ad = sade(y.a), p = -1;
      if (ad.indexOf(q) === 0) { p = 0; }
      else if (ad.indexOf(q) > 0) { p = 1; }
      else if (sade(y.s || "").indexOf(q) >= 0) { p = 2; }
      else if (sade(KAT_TUM(y.k) + " " + (ingilizce[y.k] || "")).indexOf(q) >= 0) { p = 3; }
      else if (sade(y.g || "").indexOf(q) >= 0) { p = 4; }
      if (p >= 0) { puanli.push([p, y]); }
    });
    puanli.sort(function (a, b) { return a[0] - b[0] || a[1].a.localeCompare(b[1].a); });
    var bulunanlar = puanli.slice(0, 40).map(function (x) { return x[1]; });
    bulunanlar.forEach(function (y) {
      var li = document.createElement("li");
      li.tabIndex = 0;
      li.innerHTML = simgeResmi(y.k, 26) + "<div>" + kacir(y.a) + "<small>" + kacir(KAT(y.k)) +
        (y.s ? " · " + kacir(y.s) : "") + "</small></div>";
      li.onclick = function () {
        sonuclar.hidden = true;
        ara.blur();
        if (durum.kapali[y.k]) { delete durum.kapali[y.k]; kaydet(); ciz(); panelSayilari(); }
        panel.classList.remove("acik");
        harita.setView(konum(y.x, y.y), Math.max(harita.getZoom(), 4));
        ac(y);
      };
      sonuclar.appendChild(li);
    });
    if (!bulunanlar.length) {
      sonuclar.innerHTML = "<li>" + T("sonuc_yok") + "</li>";
    }
    sonuclar.hidden = false;
  });
  harita.on("click", function () { sonuclar.hidden = true; });

  // --- kendi isaretin ---------------------------------------------------------
  var isaretModu = false;
  var isaretDugme = document.getElementById("isaretModu");
  isaretDugme.onclick = function () {
    isaretModu = !isaretModu;
    isaretDugme.classList.toggle("aktif", isaretModu);
    document.body.classList.toggle("isaret-modu", isaretModu);
    if (isaretModu) { bildir(T("isaret_dokun")); }
  };
  harita.on("click", function (e) {
    if (!isaretModu) { return; }
    isaretModu = false;
    isaretDugme.classList.remove("aktif");
    document.body.classList.remove("isaret-modu");
    var ad = prompt(T("isaret_ad"));
    if (!ad) { return; }
    var o = oyunKonumu(e.latlng);
    var k = { i: "K" + Date.now().toString(36), a: ad.slice(0, 80), s: "", x: o.x, y: o.y, k: KENDI, kendi: true };
    durum.isaretler.push(k);
    kimlikle[k.i] = k;
    delete durum.kapali[KENDI];
    kaydet(); ciz(); panelSayilari();
    bildir(T("isaret_eklendi"));
  });

  // --- bolgeler: yazilar ve uzerine gelince vurgu -------------------------------
  // veri/bolgeler.json (araclar/bolgeler.py): sehir sinirlari Open GTA 6 Map'ten
  // (CC BY 4.0), ilce sinirlari Yanis GTA VI Community Map'ten izlendi (gtadb.org,
  // CC BY 4.0), yazi noktalari
  // kendi yer verimizden. Yazilar ve karartma ayri bolmelerde; ikisi de tiklamayi
  // engellemez, isaretler her zaman once gelir.
  var YAZI_ANAHTAR = "gtarota.yazilar";
  var yazilarAcik = true;
  try { if (localStorage.getItem(YAZI_ANAHTAR) === "0") { yazilarAcik = false; } } catch (e) { }
  var DOKUNMA = window.matchMedia && matchMedia("(hover: none)").matches;
  harita.createPane("bolgeMaske").style.zIndex = 405;
  harita.createPane("bolgeYazi").style.zIndex = 420;
  var maskeBolme = harita.getPane("bolgeMaske");
  maskeBolme.style.pointerEvents = "none";
  harita.getPane("bolgeYazi").style.pointerEvents = "none";
  var yaziKatmani = L.layerGroup();
  var bolgeler = { ilce: [], sehir: [] };

  function yaziKademesi() {
    var z = harita.getZoom(), k = [];
    if (z < 1.5) { k.push("t1"); }
    if (z >= 1.5 && z < 5.5) { k.push("t2"); }
    if (z >= 2.25) { k.push("t3"); }
    if (z >= 3.5) { k.push("t4"); }
    harita.getContainer().setAttribute("data-yazi", k.join(" "));
  }
  harita.on("zoomend", yaziKademesi);
  yaziKademesi();

  function yazilariKur(veri) {
    veri.yazilar.forEach(function (y) {
      L.marker(y.m, {
        pane: "bolgeYazi", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "bolge-yazi t" + y.t, html: '<span lang="en">' + kacir(y.ad) + "</span>", iconSize: null })
      }).addTo(yaziKatmani);
    });
    if (yazilarAcik) { yaziKatmani.addTo(harita); }
  }
  var YaziKontrol = L.Control.extend({
    options: { position: "bottomright" },
    onAdd: function () {
      var b = L.DomUtil.create("button", "altlik cerceve yazi-dugme");
      b.type = "button";
      b.title = T("yazilar_t");
      b.setAttribute("aria-pressed", String(yazilarAcik));
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6V4h16v2M12 4v16M9 20h6"/></svg><span>' +
        kacir(T("yazilar")) + "</span>";
      L.DomEvent.disableClickPropagation(b);
      b.onclick = function () {
        yazilarAcik = !yazilarAcik;
        b.setAttribute("aria-pressed", String(yazilarAcik));
        if (yazilarAcik) { yaziKatmani.addTo(harita); } else { harita.removeLayer(yaziKatmani); }
        try { localStorage.setItem(YAZI_ANAHTAR, yazilarAcik ? "1" : "0"); } catch (e) { }
      };
      return b;
    }
  });
  new YaziKontrol().addTo(harita);

  // Bolge nesnesi: ad, yer sayisi, halkalar (Leaflet [lat, lng]), sinir kutusu.
  function bolgeHazirla(b) {
    var kutu = L.latLngBounds([]);
    b.p.forEach(function (p) { kutu.extend(p[0]); });
    return { ad: b.ad, sayi: b.sayi, p: b.p, kutu: kutu };
  }
  // Nokta poligonda mi (cift-tek kurali, butun halkalar).
  function icinde(b, lat, lng) {
    if (!b.kutu.contains([lat, lng])) { return false; }
    var ic = false;
    for (var i = 0; i < b.p.length; i++) {
      for (var j = 0; j < b.p[i].length; j++) {
        var h = b.p[i][j];
        for (var a = 0, c = h.length - 1; a < h.length; c = a++) {
          if ((h[a][0] > lat) !== (h[c][0] > lat) &&
              lng < (h[c][1] - h[a][1]) * (lat - h[a][0]) / (h[c][0] - h[a][0]) + h[a][1]) { ic = !ic; }
        }
      }
    }
    return ic;
  }
  // Vurgu yalniz ilcelerde (Ali, 9 Aralik): sehir sinirlari ilce sinirlariyla ust uste
  // binip iki ayri cizgi gibi gorunuyordu. Sehirler yalniz yazi olarak kaliyor.
  function bolgeBul(ll) {
    var liste = bolgeler.ilce;
    for (var i = 0; i < liste.length; i++) { if (icinde(liste[i], ll.lat, ll.lng)) { return liste[i]; } }
    return null;
  }

  var DUNYA = [[-2000, -1000], [-2000, 2000], [1000, 2000], [1000, -1000]];
  var maskeCizici = L.svg({ pane: "bolgeMaske", padding: 0.6 });
  var maske = L.polygon([DUNYA], {
    renderer: maskeCizici, interactive: false, stroke: false, fill: true,
    fillColor: "#07020d", fillOpacity: 0.58, fillRule: "evenodd", className: "bolge-karanlik"
  });
  var parilti = L.polygon([], {
    renderer: maskeCizici, interactive: false, fill: false, color: "#ff4fb2", weight: 6, opacity: 0.28,
    className: "bolge-parilti"
  });
  var cizgi = L.polygon([], {
    renderer: maskeCizici, interactive: false, fill: false, color: "#3ee6ff", weight: 2, opacity: 0.95,
    dashArray: "7 6", lineCap: "butt", className: "bolge-cizgi"
  });
  var etiket = L.DomUtil.create("div", "bolge-etiket", harita.getContainer());
  etiket.hidden = true;
  var secili = null, gizleSure = null;

  function vurgula(b, nokta) {
    if (b !== secili) {
      secili = b;
      if (!b) {
        maskeBolme.classList.remove("acik");
        etiket.hidden = true;
        return;
      }
      var halkalar = [];
      b.p.forEach(function (p) { p.forEach(function (h) { halkalar.push(h); }); });
      maske.setLatLngs([DUNYA].concat(halkalar));
      parilti.setLatLngs(b.p);
      cizgi.setLatLngs(b.p);
      if (!harita.hasLayer(maske)) { maske.addTo(harita); parilti.addTo(harita); cizgi.addTo(harita); }
      etiket.innerHTML = '<b lang="en">' + kacir(b.ad) + "</b><span>" + kacir(T("yer_sayi", { n: sayiYaz(b.sayi) })) + "</span>";
      maskeBolme.classList.add("acik");
      etiket.hidden = false;
    }
    if (b && nokta) {
      var g = harita.getSize();
      // Etiket imlecin sag altinda; kenara yaklasinca iceri doner.
      var x = nokta.x + 18, y = nokta.y + 18;
      if (x + etiket.offsetWidth > g.x - 8) { x = nokta.x - 18 - etiket.offsetWidth; }
      if (y + etiket.offsetHeight > g.y - 8) { y = nokta.y - 18 - etiket.offsetHeight; }
      x = Math.max(8, Math.min(x, g.x - 8 - etiket.offsetWidth));
      y = Math.max(64, y);
      etiket.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    }
  }

  var bekleyen = null, kare = 0;
  function fareHareketi(e) {
    bekleyen = e;
    if (kare) { return; }
    kare = requestAnimationFrame(function () {
      kare = 0;
      var o = bekleyen;
      if (!o || isaretModu || (harita.dragging && harita.dragging.moving && harita.dragging.moving())) { return; }
      vurgula(bolgeBul(o.latlng), o.containerPoint);
    });
  }

  var pencereAcik = false, tiklamaOncesi = false;
  harita.on("popupopen", function () { pencereAcik = true; });
  harita.on("popupclose", function () { pencereAcik = false; });
  harita.on("mousedown", function () { tiklamaOncesi = pencereAcik || !sonuclar.hidden; });

  function bolgeKur(veri) {
    bolgeler.ilce = veri.ilceler.map(bolgeHazirla);
    bolgeler.sehir = veri.sehirler.map(bolgeHazirla);
    if (!DOKUNMA) {
      harita.on("mousemove", fareHareketi);
      harita.getContainer().addEventListener("mouseleave", function () { vurgula(null); });
      harita.on("zoomstart movestart", function () { if (secili) { etiket.hidden = true; } });
      harita.on("zoomend moveend", function () { if (secili) { etiket.hidden = false; } });
      // Tiklayinca bolgeye yaklas (acik pencereyi kapatan tiklama sayilmaz).
      harita.on("click", function (e) {
        if (isaretModu || tiklamaOncesi || e.originalEvent === isaretOlayi) { return; }
        var b = bolgeBul(e.latlng);
        if (!b) { return; }
        var genis = window.innerWidth >= 900 && panel.classList.contains("acik");
        var secenek = { paddingTopLeft: [genis ? 410 : 20, 70], paddingBottomRight: [20, 20] };
        var z = harita.getBoundsZoom(b.kutu, false, L.point(secenek.paddingTopLeft).add(secenek.paddingBottomRight));
        if (z <= harita.getZoom() + 0.2) { return; }
        if (AZ_HAREKET) { harita.fitBounds(b.kutu, secenek); }
        else { harita.flyToBounds(b.kutu, L.extend({ duration: 0.6 }, secenek)); }
      });
    } else {
      // Dokunmatik: bos bir yere dokununca bolge kisa bir sure gosterilir.
      // Isarete dokunmak haritaya ulasmaz (Leaflet tuvali olayi durdurur), isaret onceliklidir.
      harita.on("click", function (e) {
        if (isaretModu || tiklamaOncesi || e.originalEvent === isaretOlayi) { return; }
        clearTimeout(gizleSure);
        vurgula(null);
        var b = bolgeBul(e.latlng);
        if (!b) { return; }
        vurgula(b, e.containerPoint);
        gizleSure = setTimeout(function () { vurgula(null); }, 1800);
      });
      harita.on("movestart zoomstart", function () { clearTimeout(gizleSure); vurgula(null); });
    }
  }

  function bolgeYukle() {
    json("veri/bolgeler.json").then(function (veri) {
      yazilariKur(veri);
      bolgeKur(veri);
    }).catch(function () { /* bolgeler olmadan da harita calisir */ });
  }

  // --- yedekle / yukle --------------------------------------------------------
  document.getElementById("disaAktar").onclick = function () {
    var blob = new Blob([JSON.stringify(durum, null, 1)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "gta6-turkce-ilerleme.json";
    a.click();
  };
  document.getElementById("iceAktar").onchange = function (e) {
    var f = e.target.files[0];
    if (!f) { return; }
    f.text().then(function (t) {
      var d = JSON.parse(t);
      if (!d || typeof d.bulunan !== "object") { throw new Error("bicim"); }
      durum = Object.assign({ bulunan: {}, kapali: {}, gizle: false, dogrulanmis: false, isaretler: [] }, d);
      durum.isaretler.forEach(function (m) { kimlikle[m.i] = m; });
      kaydet(); gizle.checked = !!durum.gizle; dogru.checked = !!durum.dogrulanmis;
      ciz(); panelSayilari();
      bildir(T("yuklendi"));
    }).catch(function () { bildir(T("okunamadi")); });
  };

  // --- bildirim ---------------------------------------------------------------
  var bildirimSure;
  function bildir(m) {
    var b = document.getElementById("bildirim");
    b.textContent = m;
    b.hidden = false;
    clearTimeout(bildirimSure);
    bildirimSure = setTimeout(function () { b.hidden = true; }, 2600);
  }

  // --- hesap.js icin arayuz ---------------------------------------------------
  // Hesaptan gelen ilerleme yereldekiyle birlestirilir (bulunanlar ve kendi
  // isaretler birlesim kumesi); hicbir cihazdaki ilerleme kaybolmaz.
  window.gtaRota = {
    durum: function () { return durum; },
    birlestir: function (uzak) {
      var degisti = false;
      (uzak.bulunan || []).forEach(function (i) {
        if (i && !durum.bulunan[i]) { durum.bulunan[i] = 1; degisti = true; }
      });
      (uzak.isaretler || []).forEach(function (m) {
        if (!durum.isaretler.some(function (x) { return x.i === m.i; })) {
          m.kendi = true; m.k = KENDI;
          durum.isaretler.push(m); kimlikle[m.i] = m; degisti = true;
        }
      });
      if (degisti) { kaydet(); ciz(); panelSayilari(); }
      return degisti;
    },
    bildir: function (m) { bildir(m); },
    kaydedildi: null
  };

  // --- cevrimdisi -------------------------------------------------------------
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () { });
  }
})();
