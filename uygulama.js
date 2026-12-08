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
      m.on("click", function () { ac(y); });
      m.addTo(katman);
      isaretci[y.i] = m;
    });
    if (!durum.kapali[KENDI]) {
      durum.isaretler.forEach(function (k) {
        if (durum.gizle && durum.bulunan[k.i]) { return; }
        var m = new Rozet(konum(k.x, k.y), {
          renderer: cizici, radius: r + 2, kat: KENDI, soluk: !!durum.bulunan[k.i]
        });
        m.on("click", function () { ac(k); });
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
    if (!y.kendi) { history.replaceState(null, "", "#yer=" + y.i); }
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

  var satirlar = {};
  function panelKur() {
    var kutu = document.getElementById("kategoriler");
    kutu.innerHTML = "";
    function grubu(g) {
      return kategoriler.filter(function (k) { return k.grup === g; }).map(function (k) { return k.ad; });
    }
    var bolumler = [
      [T("b_kendi"), [KENDI]],
      [T("b_koleksiyon"), grubu("Koleksiyon")],
      [T("b_aktivite"), grubu("Aktiviteler")],
      [T("b_suc"), grubu("Suç ve Soygun")],
      [T("b_hizmet"), kategoriler.filter(function (k) { return !k.grup && OYUN_ICI.indexOf(k.ad) >= 0; })
        .map(function (k) { return k.ad; })],
      [T("b_yer"), kategoriler.filter(function (k) { return !k.grup && OYUN_ICI.indexOf(k.ad) < 0; })
        .map(function (k) { return k.ad; })]
    ].filter(function (b) { return b[1].length; });
    bolumler.forEach(function (b) {
      var bas = document.createElement("div");
      bas.className = "bolum";
      bas.textContent = b[0];
      kutu.appendChild(bas);
      b[1].forEach(function (ad) {
        var s = document.createElement("div");
        s.className = "kat";
        s.innerHTML = '<span class="nokta">' + simgeResmi(ad, 26) + '</span><span class="ad">' +
          kacir(KAT(ad)) + '</span><span class="sayi"></span><span class="mini"><i></i></span>' +
          '<button class="yalniz" title="' + T("yalniz_t") + '">' + T("yalniz") + "</button>";
        s.onclick = function (e) {
          if (e.target.classList.contains("yalniz")) {
            tumKategoriler().forEach(function (k) { durum.kapali[k] = true; });
            delete durum.kapali[ad];
          } else if (durum.kapali[ad]) { delete durum.kapali[ad]; } else { durum.kapali[ad] = true; }
          kaydet(); ciz(); panelSayilari();
        };
        kutu.appendChild(s);
        satirlar[ad] = s;
      });
    });
    panelSayilari();
  }

  function panelSayilari() {
    var toplam = {}, bulunan = {};
    yerler.concat(durum.isaretler).forEach(function (y) {
      toplam[y.k] = (toplam[y.k] || 0) + 1;
      if (durum.bulunan[y.i]) { bulunan[y.k] = (bulunan[y.k] || 0) + 1; }
    });
    Object.keys(satirlar).forEach(function (ad) {
      satirlar[ad].classList.toggle("kapali", !!durum.kapali[ad]);
      satirlar[ad].querySelector(".sayi").textContent = (bulunan[ad] || 0) + "/" + (toplam[ad] || 0);
      satirlar[ad].querySelector(".mini i").style.width =
        (toplam[ad] ? Math.round(100 * (bulunan[ad] || 0) / toplam[ad]) : 0) + "%";
    });
    ilerleme();
  }

  function ilerleme() {
    var n = Object.keys(durum.bulunan).length;
    var t = yerler.length + durum.isaretler.length;
    document.getElementById("ilerleme").textContent = n + " / " + t + " " + T("bulundu");
    var yuzde = t ? Math.floor(1000 * n / t) / 10 : 0;
    document.getElementById("yuzde").textContent = "%" + yuzde;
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
