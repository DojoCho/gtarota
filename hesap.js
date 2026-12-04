/* Hesap: Google ya da e-posta baglantisiyla giris; ilerleme Firestore'da saklanir.
 *
 * Firebase (700 KB) yalniz giris yapan ya da yapmak isteyen icin yuklenir; digerleri
 * icin site hizi degismez. Belge: kullanicilar/{uid} = { b: "id|id|...", i: [isaretler],
 * guncel }. Bulunanlar tek bir metin alaninda: 10.000 ayri alan Firestore'un dizin
 * sinirlarini zorlardi. Kurallar: herkes yalniz kendi belgesini okur ve yazar.
 */
const SURUM = "13.3.0";
const AYAR = {
  apiKey: "AIzaSyCNhTsNGG1pDBL86sP_JMJwdaIcjt2NnkQ",
  // Giris kendi alan adimizdan: Google ekraninda "gtarota.com" yazsin. Yardimci dosyalar
  // /__/auth/ altinda (Firebase'in "self-host helper code" yontemi).
  authDomain: "gtarota.com",
  projectId: "gtarota-ccd36",
  storageBucket: "gtarota-ccd36.firebasestorage.app",
  messagingSenderId: "1004300194987",
  appId: "1:1004300194987:web:a2a2e039edb0240d2553ee"
};
const ISARET = "gtarota-giris";   // bu cihazda daha once giris yapildi mi
const EPOSTA = "gtarota-eposta";  // e-posta baglantisi icin adres (ayni cihazda acilinca sorulmasin)
const kutu = document.getElementById("hesap");
const R = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const Y = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
const bildir = (m) => window.gtaRota && window.gtaRota.bildir(m);
let fb = null, kullanici = null, yazmaSure = null, epostaAcik = false;

async function yukle() {
  if (fb) { return fb; }
  const k = `https://www.gstatic.com/firebasejs/${SURUM}/firebase-`;
  const [app, auth, fs] = await Promise.all([import(k + "app.js"), import(k + "auth.js"), import(k + "firestore.js")]);
  const uyg = app.initializeApp(AYAR);
  const a = auth.getAuth(uyg);
  a.languageCode = "tr";
  fb = { auth, fs, a, db: fs.getFirestore(uyg) };
  auth.onAuthStateChanged(a, degisti);
  return fb;
}

async function degisti(k) {
  kullanici = k;
  if (k) {
    Y(ISARET, "1");
    try {
      const snap = await fb.fs.getDoc(belge());
      if (snap.exists()) {
        const d = snap.data();
        const eklendi = window.gtaRota.birlestir({ bulunan: (d.b || "").split("|"), isaretler: d.i || [] });
        if (eklendi) { bildir("Hesabındaki ilerleme yüklendi"); }
      }
      await yaz();
    } catch (e) {
      bildir("İlerleme hesaba aktarılamadı, birazdan tekrar denenecek");
    }
  } else {
    Y(ISARET, null);
  }
  ciz();
}

function belge() { return fb.fs.doc(fb.db, "kullanicilar", kullanici.uid); }

async function yaz() {
  if (!kullanici) { return; }
  const d = window.gtaRota.durum();
  await fb.fs.setDoc(belge(), {
    b: Object.keys(d.bulunan).join("|"),
    i: d.isaretler.slice(0, 500).map((m) => ({ i: m.i, a: String(m.a).slice(0, 80), s: m.s || "", x: m.x, y: m.y })),
    guncel: fb.fs.serverTimestamp()
  });
}

// Yerel her degisiklikten 1,5 sn sonra hesaba yaz (ard arda "Buldum"larda tek yazma).
window.gtaRota.kaydedildi = function () {
  if (!kullanici) { return; }
  clearTimeout(yazmaSure);
  yazmaSure = setTimeout(() => yaz().catch(() => { }), 1500);
};

async function googleIle() {
  const { auth, a } = await yukle();
  const saglayici = new auth.GoogleAuthProvider();
  try {
    await auth.signInWithPopup(a, saglayici);
  } catch (e) {
    if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-environment") {
      Y(ISARET, "1");  // geri donuste Firebase yuklensin ki giris tamamlansin
      await auth.signInWithRedirect(a, saglayici);
    } else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
      bildir("Giriş yapılamadı: " + (e.code || e.message));
    }
  }
}

async function epostaGonder(adres) {
  const { auth, a } = await yukle();
  try {
    await auth.sendSignInLinkToEmail(a, adres, { url: location.origin + location.pathname, handleCodeInApp: true });
    Y(EPOSTA, adres);
    epostaAcik = false;
    ciz("Giriş bağlantısını " + adres + " adresine gönderdik. E-postandaki bağlantıya dokun; gelen kutunda yoksa gereksiz klasörüne bak.");
  } catch (e) {
    bildir("Bağlantı gönderilemedi: " + (e.code || e.message));
  }
}

async function epostaBaglantisi() {
  const { auth, a } = await yukle();
  if (!auth.isSignInWithEmailLink(a, location.href)) { return; }
  let adres = R(EPOSTA);
  if (!adres) { adres = prompt("Girişi tamamlamak için e-posta adresini yaz"); }
  if (!adres) { return; }
  try {
    await auth.signInWithEmailLink(a, adres, location.href);
    Y(EPOSTA, null);
    bildir("Giriş yapıldı");
  } catch (e) {
    bildir("Bağlantı geçersiz ya da süresi dolmuş, yeniden iste");
  }
  history.replaceState(null, "", location.pathname + location.hash);
}

async function hesabiSil() {
  if (!confirm("Hesabın ve hesaptaki ilerlemen kalıcı olarak silinsin mi? Bu cihazdaki ilerleme kalır.")) { return; }
  try {
    await fb.fs.deleteDoc(belge());
    await fb.auth.deleteUser(kullanici);
    bildir("Hesabın silindi");
  } catch (e) {
    bildir(e.code === "auth/requires-recent-login"
      ? "Güvenlik için çıkış yapıp yeniden giriş yap, sonra tekrar sil"
      : "Silinemedi: " + (e.code || e.message));
  }
}

function kacir(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function ciz(mesaj) {
  if (!kutu) { return; }
  if (kullanici) {
    const ad = kullanici.displayName || kullanici.email || "Hesabın";
    kutu.innerHTML = `<div class="hesap-acik"><span class="tik">✓</span><div>İlerlemen hesabında kayıtlı<small>${kacir(ad)}</small></div></div>
      <div class="hesap-dugmeler"><button data-h="cikis">Çıkış yap</button><button data-h="sil">Hesabı sil</button></div>`;
  } else if (epostaAcik) {
    kutu.innerHTML = `<form class="hesap-form"><input type="email" required placeholder="E-posta adresin" autocomplete="email">
      <button type="submit">Bağlantı gönder</button></form><button class="hesap-geri" data-h="geri">Vazgeç</button>`;
    const f = kutu.querySelector("form");
    f.onsubmit = (e) => { e.preventDefault(); epostaGonder(f.querySelector("input").value.trim()); };
    f.querySelector("input").focus();
    return;
  } else {
    kutu.innerHTML = `<p class="hesap-not">${kacir(mesaj || "İlerlemen şu an sadece bu cihazda. Giriş yap, telefonda ve bilgisayarda aynı kalsın.")}</p>
      <div class="hesap-dugmeler"><button data-h="google" class="google">Google ile giriş</button><button data-h="eposta">E-posta ile</button></div>`;
  }
  kutu.querySelectorAll("[data-h]").forEach((b) => {
    b.onclick = () => ({
      google: googleIle,
      eposta: () => { epostaAcik = true; ciz(); },
      geri: () => { epostaAcik = false; ciz(); },
      cikis: () => fb.auth.signOut(fb.a),
      sil: hesabiSil
    }[b.dataset.h])();
  });
}

ciz();
if (R(ISARET) === "1" || /[?&]oobCode=/.test(location.search)) {
  kutu && (kutu.innerHTML = '<p class="hesap-not">Hesap yükleniyor…</p>');
  yukle().then(epostaBaglantisi).catch(() => ciz("Hesap servisine ulaşılamadı. İlerlemen bu cihazda güvende."));
}
