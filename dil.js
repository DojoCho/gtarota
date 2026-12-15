/* Dil: Turkce (varsayilan), English, Espanol.
 *
 * Secim sirasi: adresteki ?lang=en|es|tr, sonra bu cihazda secilen dil, yoksa Turkce.
 * Kategori adlari verideki Turkce adlarla anahtarlanir (ilerleme ve filtreler bu adlarla
 * kayitli); ekranda gosterilen ad buradan cevrilir. Yer adlari oyundaki Ingilizce adlardir,
 * cevrilmez.
 */
(function () {
  "use strict";
  var DILLER = ["tr", "en", "es"];
  var ANAHTAR = "gtarota.dil";
  var dil = "tr";
  var m = location.search.match(/[?&]lang=(tr|en|es)\b/) || location.pathname.match(/^\/(en|es)\//);
  if (m) { dil = m[1]; try { localStorage.setItem(ANAHTAR, dil); } catch (e) { } }
  else {
    var secilen = null;
    try { secilen = localStorage.getItem(ANAHTAR); } catch (e) { }
    if (DILLER.indexOf(secilen) >= 0) { dil = secilen; }
    else if (!/bot|crawl|spider|slurp|lighthouse/i.test(navigator.userAgent)) {
      // Daha once dil secmemis ziyaretci: cihazin diline gore (Ali, 9 Aralik). Turkce cihaz
      // Turkce, Ispanyolca cihaz Ispanyolca, digerleri Ingilizce. Arama motoru botlarina
      // dokunulmaz: kok sayfa onlar icin Turkce kalsin (hreflang /en/ ve /es/'i gosteriyor).
      // Secim kaydedilmez; kullanici dili kendisi degistirirse o kaydedilir.
      var cihaz = (navigator.languages && navigator.languages[0]) || navigator.language || "tr";
      cihaz = String(cihaz).toLowerCase();
      dil = cihaz.indexOf("tr") === 0 ? "tr" : cihaz.indexOf("es") === 0 ? "es" : "en";
    }
  }

  var S = {
    en: {
      "yukle": "Add to your phone as an app", "yukle_baslik": "Add GTA Rota to your home screen",
      "yukle_ios": ["Tap the Share button {s} in Safari's toolbar.", "Scroll down and choose <b>Add to Home Screen</b>.", "Tap <b>Add</b>. GTA Rota now opens like an app."],
      "yukle_diger": ["Open your browser's menu (⋮ or ☰).", "Choose <b>Install app</b> or <b>Add to Home screen</b>.", "Confirm. GTA Rota now opens like an app."],
      "tamam": "Got it", "yuklendi_app": "GTA Rota was added to your home screen",
      "baslik": "GTA Rota: GTA 6 Interactive Map, 5,600+ Places in Leonida",
      "alt": "GTA 6 MAP", "yukleniyor": "LOADING LEONIDA",
      "ara": "Search: gun shop, safehouse, bank, Vice Beach...", "menu": "Menu and filters",
      "isaret_ekle": "Add your own marker", "kapat": "Close", "filtreler": "Filters", "sayfalar": "Pages",
      "harita_aria": "GTA 6 Leonida map",
      "tuyolar": "Tips", "hizmetler": "Services", "gercek_yerler": "Real places", "hakkinda": "About",
      "konumlar": "Locations", "gercek_kisa": "Real life", "uygulama": "App",
      "insta": "Follow on Instagram", "yt": "Subscribe on YouTube",
      "bulundu": "found", "bulunanlari_gizle": "Hide found", "dogrulanmis": "Verified places only",
      "hepsini_ac": "Show all", "hepsini_kapat": "Hide all", "yedekle": "Back up progress", "yedekten": "Restore backup",
      "kunye": 'Map: the game map (Rockstar Games) and Yanis GTA VI Community Map v18 · Places and photos: <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> and contributors · Collectibles, activities, city boundaries and land mask: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (fbritoferreira) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Not affiliated with Rockstar Games.',
      "telif": '© 2026 GTA Rota · An <a href="https://alitechit.com" target="_blank" rel="noopener">AliTechIT</a> project. Site design and code: all rights reserved. Map and data are used under the licenses stated by their sources.',
      "cizim_harita": "Drawn map", "oyun_haritasi": "Game map", "altlik_degistir": "Switch base map",
      "kunye_kisa": 'Places and photos: <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> · Collectibles: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0) · Not affiliated with Rockstar',
      "harita_oyun": "Map: the game map (Rockstar Games) · ", "harita_cizim": "Map: Yanis GTA VI Community Map v18 · ",
      "veri_yok": "Could not load data. Check your connection and refresh the page.",
      "girilebilir": "Enterable", "topluluk": "Community data", "topluluk_t": "Open GTA 6 Map community data",
      "dogrulanmadi": "Unverified", "yikilmis": "Demolished in game", "oyunda": "In game", "gercekte": "In real life",
      "gercek_hayatta": "In real life:", "haritada_gor": "View on map", "buldum": "Found it", "paylas": "Share", "sil": "Delete",
      "kopyalandi": "Link copied", "kopyala": "Copy the link:",
      "b_kendi": "Your markers", "b_koleksiyon": "Collectibles", "b_aktivite": "Activities", "b_suc": "Crime and heists",
      "b_hizmet": "In-game services", "b_yer": "Places and buildings", "yalniz": "only", "yalniz_t": "Show only this",
      "ray": "Category groups", "g_goz": "Show or hide this group on the map", "g_katla": "Collapse or expand this group",
      "tamam_ac": "Completion list", "tamam_baslik": "100% completion", "tamam_genel": "Overall", "tamam_not": "Your found / total per category.", "tamam_esc": "Esc closes.",
      "yazilar": "Labels", "yazilar_t": "Show or hide region names on the map", "yer_sayi": "{n} places",
      "sonuc_yok": "No results", "isaret_dokun": "Tap where you want to place your marker",
      "isaret_ad": "Name this marker (e.g. hidden package, on the roof)", "isaret_eklendi": "Marker added",
      "yuklendi": "Progress restored", "okunamadi": "This file could not be read",
      "h_yuklendi": "Progress from your account loaded", "h_aktarilamadi": "Could not sync progress to your account, will retry shortly",
      "h_giris_hata": "Sign-in failed: ", "h_gonderildi": "We sent a sign-in link to {a}. Tap the link in the email; if it's not in your inbox, check spam.",
      "h_gonderilemedi": "Could not send the link: ", "h_eposta_sor": "Enter your email address to finish signing in",
      "h_giris_yapildi": "Signed in", "h_gecersiz": "The link is invalid or expired, request a new one",
      "h_sil_sor": "Permanently delete your account and the progress saved in it? Progress on this device stays.",
      "h_silindi": "Your account was deleted", "h_yeniden": "For security, sign out and sign in again, then delete",
      "h_silinemedi": "Could not delete: ", "h_hesabin": "Your account", "h_kayitli": "Your progress is saved to your account",
      "h_cikis": "Sign out", "h_sil": "Delete account", "h_eposta_adres": "Your email address", "h_baglanti": "Send link",
      "h_vazgec": "Cancel", "h_not": "Your progress is only on this device right now. Sign in to keep it on your phone and computer.",
      "h_google": "Sign in with Google", "h_eposta": "With email", "h_yukleniyor": "Loading account…",
      "h_ulasilamadi": "Could not reach the account service. Your progress is safe on this device."
    },
    es: {
      "yukle": "Agrégala a tu celular como app", "yukle_baslik": "Agrega GTA Rota a tu pantalla de inicio",
      "yukle_ios": ["Toca el botón Compartir {s} en la barra de Safari.", "Desliza hacia abajo y elige <b>Agregar a inicio</b>.", "Toca <b>Agregar</b>. GTA Rota se abrirá como una app."],
      "yukle_diger": ["Abre el menú del navegador (⋮ o ☰).", "Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.", "Confirma. GTA Rota se abrirá como una app."],
      "tamam": "Entendido", "yuklendi_app": "GTA Rota se agregó a tu pantalla de inicio",
      "baslik": "GTA Rota: mapa interactivo de GTA 6, más de 5.600 lugares en Leonida",
      "alt": "MAPA DE GTA 6", "yukleniyor": "CARGANDO LEONIDA",
      "ara": "Buscar: gun shop, safehouse, banco, Vice Beach...", "menu": "Menú y filtros",
      "isaret_ekle": "Añadir tu propio marcador", "kapat": "Cerrar", "filtreler": "Filtros", "sayfalar": "Páginas",
      "harita_aria": "Mapa de Leonida de GTA 6",
      "tuyolar": "Consejos", "hizmetler": "Servicios", "gercek_yerler": "Lugares reales", "hakkinda": "Acerca de",
      "konumlar": "Lugares", "gercek_kisa": "Reales", "uygulama": "App",
      "insta": "Síguenos en Instagram", "yt": "Suscríbete en YouTube",
      "bulundu": "encontrados", "bulunanlari_gizle": "Ocultar encontrados", "dogrulanmis": "Solo lugares verificados",
      "hepsini_ac": "Mostrar todo", "hepsini_kapat": "Ocultar todo", "yedekle": "Guardar copia", "yedekten": "Restaurar copia",
      "kunye": 'Mapa: el mapa del juego (Rockstar Games) y Yanis GTA VI Community Map v18 · Lugares y fotos: <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> y colaboradores · Coleccionables, actividades, límites de ciudades y máscara de tierra: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (fbritoferreira) · <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>. Sin relación con Rockstar Games.',
      "telif": '© 2026 GTA Rota · Un proyecto de <a href="https://alitechit.com" target="_blank" rel="noopener">AliTechIT</a>. Diseño y código del sitio: todos los derechos reservados. El mapa y los datos se usan según las licencias de sus fuentes.',
      "cizim_harita": "Mapa dibujado", "oyun_haritasi": "Mapa del juego", "altlik_degistir": "Cambiar mapa base",
      "kunye_kisa": 'Lugares y fotos: <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> · Coleccionables: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0) · Sin relación con Rockstar',
      "harita_oyun": "Mapa: el mapa del juego (Rockstar Games) · ", "harita_cizim": "Mapa: Yanis GTA VI Community Map v18 · ",
      "veri_yok": "No se pudieron cargar los datos. Revisa tu conexión y recarga la página.",
      "girilebilir": "Se puede entrar", "topluluk": "Datos de la comunidad", "topluluk_t": "Datos de la comunidad de Open GTA 6 Map",
      "dogrulanmadi": "Sin verificar", "yikilmis": "Demolido en el juego", "oyunda": "En el juego", "gercekte": "En la vida real",
      "gercek_hayatta": "En la vida real:", "haritada_gor": "Ver en el mapa", "buldum": "Encontrado", "paylas": "Compartir", "sil": "Borrar",
      "kopyalandi": "Enlace copiado", "kopyala": "Copia el enlace:",
      "b_kendi": "Tus marcadores", "b_koleksiyon": "Coleccionables", "b_aktivite": "Actividades", "b_suc": "Crimen y atracos",
      "b_hizmet": "Servicios del juego", "b_yer": "Lugares y edificios", "yalniz": "solo", "yalniz_t": "Mostrar solo esto",
      "ray": "Grupos de categorías", "g_goz": "Mostrar u ocultar este grupo en el mapa", "g_katla": "Contraer o expandir este grupo",
      "tamam_ac": "Lista de progreso", "tamam_baslik": "Progreso al 100%", "tamam_genel": "Total", "tamam_not": "Encontrados / total por categoría.", "tamam_esc": "Esc cierra.",
      "yazilar": "Nombres", "yazilar_t": "Mostrar u ocultar los nombres de las zonas en el mapa", "yer_sayi": "{n} lugares",
      "sonuc_yok": "Sin resultados", "isaret_dokun": "Toca donde quieras poner tu marcador",
      "isaret_ad": "Ponle un nombre (ej.: paquete oculto, en el tejado)", "isaret_eklendi": "Marcador añadido",
      "yuklendi": "Progreso restaurado", "okunamadi": "No se pudo leer este archivo",
      "h_yuklendi": "Se cargó el progreso de tu cuenta", "h_aktarilamadi": "No se pudo sincronizar el progreso, se reintentará en breve",
      "h_giris_hata": "No se pudo iniciar sesión: ", "h_gonderildi": "Enviamos un enlace de acceso a {a}. Toca el enlace del correo; si no está en la bandeja de entrada, revisa el spam.",
      "h_gonderilemedi": "No se pudo enviar el enlace: ", "h_eposta_sor": "Escribe tu correo para terminar de iniciar sesión",
      "h_giris_yapildi": "Sesión iniciada", "h_gecersiz": "El enlace no es válido o caducó, pide uno nuevo",
      "h_sil_sor": "¿Borrar para siempre tu cuenta y el progreso guardado en ella? El progreso de este dispositivo se mantiene.",
      "h_silindi": "Tu cuenta fue borrada", "h_yeniden": "Por seguridad, cierra sesión y vuelve a entrar, luego bórrala",
      "h_silinemedi": "No se pudo borrar: ", "h_hesabin": "Tu cuenta", "h_kayitli": "Tu progreso se guarda en tu cuenta",
      "h_cikis": "Cerrar sesión", "h_sil": "Borrar cuenta", "h_eposta_adres": "Tu correo electrónico", "h_baglanti": "Enviar enlace",
      "h_vazgec": "Cancelar", "h_not": "Tu progreso solo está en este dispositivo. Inicia sesión para tenerlo en tu celular y tu computadora.",
      "h_google": "Entrar con Google", "h_eposta": "Con correo", "h_yukleniyor": "Cargando cuenta…",
      "h_ulasilamadi": "No se pudo conectar con el servicio de cuentas. Tu progreso está a salvo en este dispositivo."
    }
  };
  // Turkce metinler: uygulamadaki ozgun metinler (ceviri yoksa bunlar gosterilir).
  S.tr = {
    "yukle": "Telefona uygulama olarak ekle", "yukle_baslik": "GTA Rota'yı ana ekrana ekle",
    "yukle_ios": ["Safari'nin alt çubuğundaki Paylaş düğmesine {s} dokun.", "Listeyi aşağı kaydır, <b>Ana Ekrana Ekle</b>'yi seç.", "<b>Ekle</b>'ye dokun. GTA Rota artık uygulama gibi açılır."],
    "yukle_diger": ["Tarayıcının menüsünü aç (⋮ ya da ☰).", "<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>'yi seç.", "Onayla. GTA Rota artık uygulama gibi açılır."],
    "tamam": "Tamam", "yuklendi_app": "GTA Rota ana ekrana eklendi",
    "baslik": "GTA Rota: GTA 6 Türkçe Harita, Leonida'daki 5.600+ Yer",
    "alt": "GTA 6 TÜRKÇE HARİTA", "yukleniyor": "LEONIDA YÜKLENİYOR",
    "ara": "Ara: gun shop, safehouse, banka, Vice Beach...", "menu": "Menü ve filtreler",
    "isaret_ekle": "Kendi işaretini ekle", "kapat": "Kapat", "filtreler": "Filtreler", "sayfalar": "Sayfalar",
    "harita_aria": "GTA 6 Leonida haritası",
    "tuyolar": "Tüyolar", "hizmetler": "Hizmetler", "gercek_yerler": "Gerçek yerler", "hakkinda": "Hakkında",
    "konumlar": "Konumlar", "gercek_kisa": "Gerçek", "uygulama": "App",
    "insta": "Instagram'da takip et", "yt": "YouTube'da abone ol",
    "bulundu": "bulundu", "bulunanlari_gizle": "Bulduklarımı gizle", "dogrulanmis": "Yalnız doğrulanmış yerler",
    "hepsini_ac": "Hepsini aç", "hepsini_kapat": "Hepsini kapat", "yedekle": "İlerlemeyi yedekle", "yedekten": "Yedekten yükle",
    "kunye": null, "telif": null,
    "cizim_harita": "Çizim harita", "oyun_haritasi": "Oyun haritası", "altlik_degistir": "Altlık haritayı değiştir",
    "kunye_kisa": 'Yerler ve fotoğraflar: <a href="https://map.gtadb.org" target="_blank" rel="noopener">gtadb.org</a> · Koleksiyonlar: <a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener">Open GTA 6 Map</a> (CC BY 4.0) · Rockstar ile bağlantısı yoktur',
    "harita_oyun": "Harita: oyunun haritası (Rockstar Games) · ", "harita_cizim": "Harita: Yanis GTA VI Community Map v18 · ",
    "veri_yok": "Veri yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.",
    "girilebilir": "Girilebilir", "topluluk": "Topluluk verisi", "topluluk_t": "Open GTA 6 Map topluluk verisi",
    "dogrulanmadi": "Doğrulanmadı", "yikilmis": "Oyunda yıkılmış", "oyunda": "Oyunda", "gercekte": "Gerçekte",
    "gercek_hayatta": "Gerçek hayatta:", "haritada_gor": "Haritada gör", "buldum": "Buldum", "paylas": "Paylaş", "sil": "Sil",
    "kopyalandi": "Bağlantı kopyalandı", "kopyala": "Bağlantıyı kopyala:",
    "b_kendi": "Kendi işaretlerin", "b_koleksiyon": "Koleksiyon", "b_aktivite": "Aktiviteler", "b_suc": "Suç ve soygun",
    "b_hizmet": "Oyun içi hizmetler", "b_yer": "Yerler ve yapılar", "yalniz": "yalnız", "yalniz_t": "Yalnız bunu göster",
    "ray": "Kategori grupları", "g_goz": "Bu grubu haritada göster ya da gizle", "g_katla": "Grubu daralt ya da aç",
    "tamam_ac": "Tamamlama listesi", "tamam_baslik": "%100 tamamlama", "tamam_genel": "Genel", "tamam_not": "Her kategoride bulduğun / toplam.", "tamam_esc": "Esc ile kapanır.",
    "yazilar": "Yazılar", "yazilar_t": "Bölge adlarını haritada göster ya da gizle", "yer_sayi": "{n} yer",
    "sonuc_yok": "Sonuç yok", "isaret_dokun": "Haritada işaret koymak istediğin yere dokun",
    "isaret_ad": "Bu işarete bir ad ver (örnek: Gizli paket, çatının üstü)", "isaret_eklendi": "İşaret eklendi",
    "yuklendi": "İlerleme yüklendi", "okunamadi": "Bu dosya okunamadı",
    "h_yuklendi": "Hesabındaki ilerleme yüklendi", "h_aktarilamadi": "İlerleme hesaba aktarılamadı, birazdan tekrar denenecek",
    "h_giris_hata": "Giriş yapılamadı: ", "h_gonderildi": "Giriş bağlantısını {a} adresine gönderdik. E-postandaki bağlantıya dokun; gelen kutunda yoksa gereksiz klasörüne bak.",
    "h_gonderilemedi": "Bağlantı gönderilemedi: ", "h_eposta_sor": "Girişi tamamlamak için e-posta adresini yaz",
    "h_giris_yapildi": "Giriş yapıldı", "h_gecersiz": "Bağlantı geçersiz ya da süresi dolmuş, yeniden iste",
    "h_sil_sor": "Hesabın ve hesaptaki ilerlemen kalıcı olarak silinsin mi? Bu cihazdaki ilerleme kalır.",
    "h_silindi": "Hesabın silindi", "h_yeniden": "Güvenlik için çıkış yapıp yeniden giriş yap, sonra tekrar sil",
    "h_silinemedi": "Silinemedi: ", "h_hesabin": "Hesabın", "h_kayitli": "İlerlemen hesabında kayıtlı",
    "h_cikis": "Çıkış yap", "h_sil": "Hesabı sil", "h_eposta_adres": "E-posta adresin", "h_baglanti": "Bağlantı gönder",
    "h_vazgec": "Vazgeç", "h_not": "İlerlemen şu an sadece bu cihazda. Giriş yap, telefonda ve bilgisayarda aynı kalsın.",
    "h_google": "Google ile giriş", "h_eposta": "E-posta ile", "h_yukleniyor": "Hesap yükleniyor…",
    "h_ulasilamadi": "Hesap servisine ulaşılamadı. İlerlemen bu cihazda güvende."
  };

  // Kategori adlari: [English, Espanol]. Oyundaki Ingilizce karsiliklar tercih edildi.
  var K = {
    "Gizli Paketler": ["Hidden Packages", "Paquetes ocultos"], "Meteorlar": ["Meteorites", "Meteoritos"],
    "Koleksiyon Kartları": ["Collectible Cards", "Cartas coleccionables"], "Kokain Flamingoları": ["Cocaine Flamingos", "Flamencos de cocaína"],
    "Hazineler": ["Treasures", "Tesoros"], "Dergi ve Kitaplar": ["Magazines and Books", "Revistas y libros"],
    "WAiNK Taramaları": ["WAiNK Scans", "Escaneos WAiNK"], "Ahol Sokak Sanatı": ["Ahol Street Art", "Arte urbano Ahol"],
    "1010 Duvar Resimleri": ["1010 Murals", "Murales 1010"], "Su Altı Keşifleri": ["Underwater Discoveries", "Hallazgos submarinos"],
    "Şişedeki Mesajlar": ["Messages in a Bottle", "Mensajes en una botella"], "Kitap Takası": ["Book Swaps", "Intercambio de libros"],
    "Özel Çalma Listeleri": ["Custom Playlists", "Listas de reproducción"], "Özel Araçlar": ["Special Vehicles", "Vehículos especiales"],
    "Akrobasi Atlayışları": ["Stunt Jumps", "Saltos acrobáticos"], "Köprü Altı Uçuşları": ["Under the Bridge Flights", "Vuelos bajo puentes"],
    "Bıçak Uçuşları": ["Knife Flights", "Vuelos de cuchilla"], "BASE Atlayışları": ["BASE Jumps", "Saltos BASE"],
    "Yarışlar": ["Races", "Carreras"], "Drone Yarışları": ["Drone Races", "Carreras de drones"],
    "Atış Poligonları": ["Shooting Ranges", "Campos de tiro"], "Atari, Bilardo, Mini Golf": ["Arcade, Pool, Mini Golf", "Recreativas, billar, minigolf"],
    "Basketbol Potaları": ["Basketball Hoops", "Canastas de baloncesto"], "Balık Tutma Noktaları": ["Fishing Spots", "Puntos de pesca"],
    "Av Bölgeleri": ["Hunting Areas", "Zonas de caza"], "Meditasyon Noktaları": ["Meditation Spots", "Puntos de meditación"],
    "Rastgele Olaylar": ["Random Events", "Eventos aleatorios"], "Kasalar": ["Safes", "Cajas fuertes"],
    "Çekilebilir ATM'ler": ["Robbable ATMs", "Cajeros robables"], "Vitrin Soygunları": ["Smash and Grabs", "Robos de escaparate"],
    "Soyulabilir Dükkanlar": ["Robbable Stores", "Tiendas robables"], "Soyulabilir Bankalar": ["Robbable Banks", "Bancos robables"],
    "Çete Operasyonları": ["Gang Operations", "Operaciones de bandas"], "Tefeciler": ["Loan Sharks", "Prestamistas"],
    "Silah Noktaları": ["Weapon Locations", "Ubicaciones de armas"], "Diğer Yerler": ["Other Places", "Otros lugares"],
    "Konutlar": ["Residential", "Viviendas"], "Ulaşım": ["Transportation", "Transporte"], "Dükkanlar": ["Shops", "Tiendas"],
    "Doğa": ["Nature", "Naturaleza"], "Yeme İçme": ["Food and Drink", "Comida y bebida"], "Sanayi": ["Industrial", "Industria"],
    "Oteller": ["Hotels", "Hoteles"], "Eğlence ve Spor": ["Entertainment and Sports", "Ocio y deporte"],
    "Resmi Binalar": ["Government Buildings", "Edificios oficiales"], "Ofisler": ["Offices", "Oficinas"],
    "Altyapı": ["Infrastructure", "Infraestructura"], "Kamu Binaları": ["Public Buildings", "Edificios públicos"],
    "Etkinlik Mekanları": ["Event Venues", "Recintos de eventos"], "Simge Yapılar": ["Landmarks", "Lugares emblemáticos"],
    "Tren ve Metro": ["Train and Metro", "Tren y metro"], "Otobüs Durakları": ["Bus Stops", "Paradas de autobús"],
    "Barlar ve Kulüpler": ["Bars and Clubs", "Bares y discotecas"], "Garajlar": ["Garages", "Garajes"],
    "Benzinlikler": ["Gas Stations", "Gasolineras"], "Giyim Mağazaları": ["Clothing Stores", "Tiendas de ropa"],
    "Marinalar": ["Marinas", "Puertos deportivos"], "Marketler": ["Convenience Stores", "Supermercados"],
    "Berberler": ["Barbers", "Barberías"], "İnşaatlar": ["Construction Sites", "Obras"], "Havalimanları": ["Airports", "Aeropuertos"],
    "Dövmeciler": ["Tattoo Parlors", "Tatuadores"], "Polis Merkezleri": ["Police Stations", "Comisarías"],
    "Bankalar": ["Banks", "Bancos"], "Hastaneler": ["Hospitals", "Hospitales"], "Silahçılar": ["Gun Shops", "Armerías"],
    "Heykeller ve Sanat": ["Statues and Art", "Estatuas y arte"], "Spor Alanları": ["Sports Fields", "Campos deportivos"],
    "Çalıntı Mal Alıcıları": ["Fences", "Peristas"], "Seyyar Satıcılar": ["Street Vendors", "Vendedores ambulantes"],
    "Modifiye Atölyeleri": ["Mod Shops", "Talleres de tuning"], "Elektronik": ["Electronics", "Electrónica"],
    "İlginç Yerler": ["Points of Interest", "Lugares curiosos"], "Eczaneler": ["Pharmacies", "Farmacias"],
    "Sığınaklar": ["Safehouses", "Refugios"], "Yarış Pistleri": ["Race Tracks", "Circuitos"],
    "Mücevherciler": ["Jewelry Stores", "Joyerías"], "Spor Salonları": ["Gyms", "Gimnasios"], "Pay'n'Spray": ["Pay'n'Spray", "Pay'n'Spray"],
    "Hapishane": ["Prison", "Prisión"], "Oto Yıkama": ["Car Washes", "Autolavados"], "Bisikletçiler": ["Bike Shops", "Tiendas de bicis"],
    "Benim İşaretlerim": ["My Markers", "Mis marcadores"]
  };

  function t(k, v) {
    var s = (S[dil] && S[dil][k] != null) ? S[dil][k] : S.tr[k];
    if (v) { Object.keys(v).forEach(function (a) { s = s.replace("{" + a + "}", v[a]); }); }
    return s;
  }
  function katAd(ad) { return dil === "tr" || !K[ad] ? ad : K[ad][dil === "en" ? 0 : 1]; }
  // Aramada her dil gecerli olsun: secili dil ne olursa olsun Turkce, Ingilizce ve Ispanyolca ad aranir.
  function katTum(ad) { return K[ad] ? ad + " " + K[ad].join(" ") : ad; }

  // Statik HTML'deki metinler: data-t (metin), data-t-html, data-t-ph (placeholder), data-t-aria, data-t-title.
  function uygula() {
    document.documentElement.lang = dil;
    if (dil === "tr") { return; }
    document.title = t("baslik");
    [["data-t", "textContent"], ["data-t-html", "innerHTML"], ["data-t-ph", "placeholder"]].forEach(function (a) {
      document.querySelectorAll("[" + a[0] + "]").forEach(function (e) {
        var s = t(e.getAttribute(a[0])); if (s != null) { e[a[1]] = s; }
      });
    });
    [["data-t-aria", "aria-label"], ["data-t-title", "title"]].forEach(function (a) {
      document.querySelectorAll("[" + a[0] + "]").forEach(function (e) { e.setAttribute(a[1], t(e.getAttribute(a[0]))); });
    });
    // Sayfa baglantilari ceviri sayfalarina: /en/tuyolar.html gibi
    document.querySelectorAll("a[data-sayfa]").forEach(function (a) {
      a.href = dil + "/" + (a.getAttribute("data-sayfa-" + dil) || a.getAttribute("data-sayfa"));
    });
    // Sosyal medya: Turkce disindaki herkes (Ingilizce, Ispanyolca) Ingilizce hesaplara gider (Ali, 15 Aralik)
    document.querySelectorAll("a[data-href-en]").forEach(function (a) {
      a.href = a.getAttribute("data-href-en");
      var b = a.querySelector("b");
      if (b && a.getAttribute("data-ad-en")) { b.textContent = a.getAttribute("data-ad-en"); }
    });
  }

  function seciciKur() {
    var k = document.getElementById("dilSecici");
    if (!k) { return; }
    k.innerHTML = DILLER.map(function (d) {
      return '<button type="button" data-dil="' + d + '"' + (d === dil ? ' class="secili" aria-pressed="true"' : "") + ">" +
        d.toUpperCase() + "</button>";
    }).join("");
    k.onclick = function (e) {
      var d = e.target.getAttribute && e.target.getAttribute("data-dil");
      if (!d || d === dil) { return; }
      try { localStorage.setItem(ANAHTAR, d); } catch (x) { }
      location.href = "/" + (d === "tr" ? "" : d + "/") + location.hash;
    };
  }

  // Ziyaret istatistigi dile gore ayrilsin: Turkce disindaki harita ziyaretleri /en/ ya da /es/ olarak sayilir.
  window.goatcounter = window.goatcounter || {};
  window.goatcounter.path = function (p) {
    return dil !== "tr" && !/^\/(en|es)\//.test(location.pathname) ? "/" + dil + p : p;
  };

  window.gtaDil = { dil: dil, t: t, katAd: katAd, katTum: katTum };
  uygula();
  seciciKur();
})();
