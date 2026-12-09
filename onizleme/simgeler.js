/* Harita simgeleri: oyunlardaki harita isaretlerinin GORSEL DILINDE, ama
 * tamamen kendi cizimimiz. Rockstar'in simgeleri telifli; bunlar onlarin
 * kopyasi degil, 24x24'luk bir kareye elle yazilmis sade siluetler (SVG yolu).
 * Kategorinin renginde dolgu, koyu kontur: koyu ve acik harita zemininde okunur.
 *
 * Her kayit: [yol, (istege bagli) metin]. Yol yoksa metin (tek harf) cizilir.
 */
window.GTA6_SIMGE_YOLLARI = {
  // ev: catisi ve kapisiyla
  "Sığınaklar": ["M12 2.5 L22 11 H19 V21 H14 V15 H10 V21 H5 V11 H2 Z"],
  "Benim İşaretlerim": ["M12 2 C7.6 2 4.5 5.3 4.5 9.4 C4.5 14.8 12 22 12 22 C12 22 19.5 14.8 19.5 9.4 C19.5 5.3 16.4 2 12 2 Z M12 6.4 A3 3 0 1 0 12 12.4 A3 3 0 1 0 12 6.4 Z"],
  // para cantasi
  "Bankalar": ["M9 3 H15 L13.5 6 C18.5 7.5 21 11.5 21 15.5 C21 19.5 17.5 21.5 12 21.5 C6.5 21.5 3 19.5 3 15.5 C3 11.5 5.5 7.5 10.5 6 Z", "$"],
  "Mücevherciler": ["M6 4 H18 L22 9.5 L12 21 L2 9.5 Z"],
  // tabanca silueti
  "Silahçılar": ["M2 6.5 H21 V10.5 H19.5 V11.5 H11.5 L10.5 14 H8.5 L7.5 20 H3 L4.6 12.6 L2 11 Z"],
  "Çalıntı Mal Alıcıları": ["M4 9 H20 L18.5 21 H5.5 Z M8 9 C8 4.5 16 4.5 16 9 H14 C14 6.5 10 6.5 10 9 Z"],
  // arac silueti
  "Modifiye Atölyeleri": ["M2 15.5 L4 10.5 C4.5 9.2 5.5 8.5 7 8.5 H17 C18.5 8.5 19.5 9.2 20 10.5 L22 15.5 V19 H19.5 A2.2 2.2 0 0 1 15.1 19 H8.9 A2.2 2.2 0 0 1 4.5 19 H2 Z M6.5 10.5 L5.3 13.5 H18.7 L17.5 10.5 Z"],
  // sprey kutusu
  "Pay'n'Spray": ["M8 8 H16 V21 C16 21.6 15.6 22 15 22 H9 C8.4 22 8 21.6 8 21 Z M10 4.5 H14 V8 H10 Z M15 4.8 H19.5 V6.2 H15 Z M20.3 3.2 H21.7 V4.6 H20.3 Z M20.3 6.4 H21.7 V7.8 H20.3 Z"],
  "Garajlar": ["M2 10 L12 3.5 L22 10 V21 H19 V12.5 H5 V21 H2 Z M6.5 14 H17.5 V21 H6.5 Z"],
  "Oto Yıkama": ["M2 15.5 L4 10.5 H20 L22 15.5 V19 H2 Z M6 3 C6 5 4.5 5.5 4.5 7 A1.5 1.5 0 0 0 7.5 7 C7.5 5.5 6 5 6 3 Z M12 2 C12 4 10.5 4.5 10.5 6 A1.5 1.5 0 0 0 13.5 6 C13.5 4.5 12 4 12 2 Z M18 3 C18 5 16.5 5.5 16.5 7 A1.5 1.5 0 0 0 19.5 7 C19.5 5.5 18 5 18 3 Z"],
  // benzin pompasi
  "Benzinlikler": ["M4 3 H14 V21 H4 Z M6 5.5 V10 H12 V5.5 Z M14 8 H16.5 L19 10.5 V18 A1.5 1.5 0 0 1 16 18 V13 H14 V11 H17 V11.3 L16 10.2 H14 Z"],
  // rozet / kalkan
  "Polis Merkezleri": ["M12 2 L20.5 5 V11 C20.5 16 16.8 20.2 12 22 C7.2 20.2 3.5 16 3.5 11 V5 Z M12 6.5 L13.4 10 L17 10.2 L14.2 12.5 L15.2 16 L12 14 L8.8 16 L9.8 12.5 L7 10.2 L10.6 10 Z"],
  "Hapishane": ["M4 3 H20 V21 H4 Z M7 5 V19 H9 V5 Z M11 5 V19 H13 V5 Z M15 5 V19 H17 V5 Z"],
  // arti isareti
  "Hastaneler": ["M9 2.5 H15 V9 H21.5 V15 H15 V21.5 H9 V15 H2.5 V9 H9 Z"],
  "Eczaneler": ["M9 2.5 H15 V9 H21.5 V15 H15 V21.5 H9 V15 H2.5 V9 H9 Z"],
  // tisort
  "Giyim Mağazaları": ["M8.5 3 L3 6 L5.2 11 L8 9.8 V21 H16 V9.8 L18.8 11 L21 6 L15.5 3 C14.8 5 9.2 5 8.5 3 Z"],
  // berber diregi
  // berber diregi: capraz seritler bosluk olarak oyulur (evenodd)
  "Berberler": ["M8.5 2 H15.5 V4 H8.5 Z M9.5 4 H14.5 V20 H9.5 Z M8.5 20 H15.5 V22 H8.5 Z M9.5 8 L14.5 5.5 V7.5 L9.5 10 Z M9.5 13 L14.5 10.5 V12.5 L9.5 15 Z M9.5 18 L14.5 15.5 V17.5 L9.5 20 Z"],
  "Dövmeciler": ["M17.5 2.5 L21.5 6.5 L11 17 L7 13 Z M6 14 L10 18 L6.5 20.5 L3 21 L3.5 17.5 Z"],
  // dambil
  "Spor Salonları": ["M1.5 10 H4 V7 H7 V17 H4 V14 H1.5 Z M22.5 10 H20 V7 H17 V17 H20 V14 H22.5 Z M7 10.8 H17 V13.2 H7 Z"],
  // alisveris arabasi
  "Marketler": ["M1.5 3.5 H5.5 L6.5 6.5 H22 L19.5 14.5 H8.5 L9.2 16.5 H19 V18.5 H7.8 L4.2 5.5 H1.5 Z M9 19.5 A1.5 1.5 0 1 0 9 22.5 A1.5 1.5 0 1 0 9 19.5 Z M17.5 19.5 A1.5 1.5 0 1 0 17.5 22.5 A1.5 1.5 0 1 0 17.5 19.5 Z"],
  "Elektronik": ["M7.5 2 H16.5 C17.3 2 18 2.7 18 3.5 V20.5 C18 21.3 17.3 22 16.5 22 H7.5 C6.7 22 6 21.3 6 20.5 V3.5 C6 2.7 6.7 2 7.5 2 Z M8 4.5 V17.5 H16 V4.5 Z"],
  // bisiklet: iki halka teker (evenodd), govde ve sele
  "Bisikletçiler": ["M1 15.5 A4.5 4.5 0 1 0 10 15.5 A4.5 4.5 0 1 0 1 15.5 Z M2.9 15.5 A2.6 2.6 0 1 0 8.1 15.5 A2.6 2.6 0 1 0 2.9 15.5 Z M14 15.5 A4.5 4.5 0 1 0 23 15.5 A4.5 4.5 0 1 0 14 15.5 Z M15.9 15.5 A2.6 2.6 0 1 0 21.1 15.5 A2.6 2.6 0 1 0 15.9 15.5 Z M5 15 L9.2 7 H15.2 L19 15 L17.5 15.8 L14.3 9 H10.2 L6.5 15.8 Z M7.5 4.5 H11.5 V6.3 H7.5 Z"],
  "Seyyar Satıcılar": ["M3 9 H21 V11 H3 Z M4 4 L20 4 L21 9 H3 Z M5 11 H19 V20 H5 Z"],
  // kokteyl bardagi
  "Barlar ve Kulüpler": ["M3 3.5 H21 L13.2 12.5 V19 H17 V21.5 H7 V19 H10.8 V12.5 Z"],
  // ucak
  "Havalimanları": ["M12 1.5 C13 1.5 13.6 2.6 13.6 4 V9 L22 13.5 V16 L13.6 13.5 V18.5 L16.5 20.5 V22.5 L12 21.3 L7.5 22.5 V20.5 L10.4 18.5 V13.5 L2 16 V13.5 L10.4 9 V4 C10.4 2.6 11 1.5 12 1.5 Z"],
  // tekne
  "Marinalar": ["M2.5 14.5 H21.5 L18.5 20.5 H5.5 Z M11 2.5 H13 V13.5 H11 Z M13 4 L19.5 12.5 H13 Z"],
  "Tren ve Metro": ["M6 2.5 H18 C19.1 2.5 20 3.4 20 4.5 V16 C20 17.1 19.1 18 18 18 H6 C4.9 18 4 17.1 4 16 V4.5 C4 3.4 4.9 2.5 6 2.5 Z M6.5 5 V10 H17.5 V5 Z M5.5 19 H8.5 L7 21.5 H4 Z M15.5 19 H18.5 L20 21.5 H17 Z"],
  "Otobüs Durakları": ["M5 2.5 H19 C20.1 2.5 21 3.4 21 4.5 V18 H3 V4.5 C3 3.4 3.9 2.5 5 2.5 Z M5 5 V11 H19 V5 Z M4.5 18 H8.5 V21.5 H4.5 Z M15.5 18 H19.5 V21.5 H15.5 Z"],
  // bayrak
  "Yarış Pistleri": ["M4 2.5 H6 V22 H4 Z M6 3.5 H20 L17.5 8.5 L20 13.5 H6 Z"],
  "Spor Alanları": ["M5 2.5 H7 V22 H5 Z M7 3 L19 7.5 L7 12 Z"],
  "Heykeller ve Sanat": ["M9 2.5 H15 V9 L17.5 21.5 H6.5 L9 9 Z"],
  "İlginç Yerler": [null, "?"],
  // yildiz
  "Simge Yapılar": ["M12 1.8 L14.9 8.6 L22.2 9.2 L16.6 14 L18.3 21.2 L12 17.3 L5.7 21.2 L7.4 14 L1.8 9.2 L9.1 8.6 Z"],
  // yatak
  "Oteller": ["M2 7 H4.5 V13 H21.5 C22 13 22 13.5 22 14 V20 H19.5 V17.5 H4.5 V20 H2 Z M5.5 9 C5.5 8 6.3 7.5 7.5 7.5 C8.7 7.5 9.5 8 9.5 9 V12 H5.5 Z M10.5 9 H19 C20.2 9 21 9.8 21 11 V12 H10.5 Z"],
  // catal bicak
  "Yeme İçme": ["M5 2.5 H6.3 V8 H7.3 V2.5 H8.7 V8 H9.7 V2.5 H11 V9.5 C11 10.8 10 11.8 8.8 12 V21.5 H7.2 V12 C6 11.8 5 10.8 5 9.5 Z M15 2.5 C17.5 2.5 19 5 19 9 V13 H17.3 V21.5 H15.5 Z"],
  "Dükkanlar": ["M5 7 H19 L20.5 21.5 H3.5 Z M8.5 7 C8.5 2 15.5 2 15.5 7 H13.8 C13.8 4.2 10.2 4.2 10.2 7 Z"],
  "Eğlence ve Spor": ["M12 2.5 A8.5 8.5 0 1 0 12.1 2.5 Z M12 5 A6 6 0 1 1 11.9 5 Z M11 4 H13 V20 H11 Z M4 11 H20 V13 H4 Z M8 20 H16 V22 H8 Z"],
  "Etkinlik Mekanları": ["M2 9 C2 5 22 5 22 9 V17 C22 21 2 21 2 17 Z M5 9.5 C5 8 19 8 19 9.5 C19 11 5 11 5 9.5 Z"],
  "Resmi Binalar": ["M12 2 L22 7 V9 H2 V7 Z M4 10 H6.5 V18 H4 Z M8.5 10 H11 V18 H8.5 Z M13 10 H15.5 V18 H13 Z M17.5 10 H20 V18 H17.5 Z M2 19 H22 V21.5 H2 Z"],
  "Kamu Binaları": ["M12 2 L22 7 V9 H2 V7 Z M4 10 H6.5 V18 H4 Z M8.5 10 H11 V18 H8.5 Z M13 10 H15.5 V18 H13 Z M17.5 10 H20 V18 H17.5 Z M2 19 H22 V21.5 H2 Z"],
  "Ulaşım": ["M1.5 15 C5 9 19 9 22.5 15 V17 H19.5 V13.6 C16.5 11.6 7.5 11.6 4.5 13.6 V17 H1.5 Z M1.5 17.5 H22.5 V19.5 H1.5 Z"],
  "Konutlar": ["M3 10 L9 5 L15 10 V21 H3 Z M15 7 L21 3 V21 H15 Z M6 13 H8 V15 H6 Z M10 13 H12 V15 H10 Z"],
  "Ofisler": ["M5 2.5 H19 V21.5 H5 Z M7.5 5 V7 H10.5 V5 Z M13.5 5 V7 H16.5 V5 Z M7.5 9.5 V11.5 H10.5 V9.5 Z M13.5 9.5 V11.5 H16.5 V9.5 Z M7.5 14 V16 H10.5 V14 Z M13.5 14 V16 H16.5 V14 Z"],
  "Sanayi": ["M2 21.5 V10 L8 13.5 V10 L14 13.5 V3 H18 V13.5 H22 V21.5 Z"],
  "Altyapı": ["M13.5 1.5 L4.5 13.5 H11 L9.5 22.5 L19.5 9.5 H13 Z"],
  "İnşaatlar": ["M12 2.5 L22.5 20.5 H1.5 Z M11 9 H13 V15 H11 Z M11 16.5 H13 V18.5 H11 Z"],
  // palmiye
  "Doğa": ["M11 9 C9.5 5.5 5 4.5 2 6.5 C5 6 7.5 6.7 9.3 8.8 C6 8 3 9.5 2 12.5 C4.5 10.5 7.6 10 10.4 11 L9 22 H12.6 L12.6 11 C15.4 10 18.5 10.5 21 12.5 C20 9.5 17 8 13.7 8.8 C15.5 6.7 18 6 21 6.5 C18 4.5 13.5 5.5 12 9 Z"],
  "Diğer Yerler": ["M12 7.5 A4.5 4.5 0 1 0 12.1 7.5 Z"],

  // --- topluluk verisi: koleksiyon, aktivite, soygun (araclar/topluluk.py) ---
  // kutu
  "Gizli Paketler": ["M12 2 L21.5 6.5 V17.5 L12 22 L2.5 17.5 V6.5 Z M12 4.4 L5.6 7.4 L12 10.4 L18.4 7.4 Z M11 12.1 L4.5 9 V16.3 L11 19.4 Z"],
  // kuyruklu kaya
  "Meteorlar": ["M14.5 9.5 A6 6 0 1 1 14.4 9.5 Z M2 2 L11 8.2 L9.8 9.6 Z M5 1.5 L12.5 7.2 L11.6 8.1 Z M1.5 5 L9.6 10.4 L8.9 11.6 Z"],
  "Koleksiyon Kartları": ["M6 2 H16 C17.1 2 18 2.9 18 4 V18 C18 19.1 17.1 20 16 20 H6 C4.9 20 4 19.1 4 18 V4 C4 2.9 4.9 2 6 2 Z M20 6 V21 C20 21.6 19.6 22 19 22 H8 V20.5 H18.5 V6 Z M7 5 V12 H15 V5 Z"],
  // flamingo: govde, boyun, tek bacak
  "Kokain Flamingoları": ["M8 3 C10.5 1.5 13 3 12 5.5 L10.5 9 C14 8 19 9.5 20 12.5 C17.5 15 13 15.5 11.5 15 L11.8 22 H10.2 L10 15 C7.5 14 7 11.5 9 9.3 L10.4 5.2 C10.6 4.4 9.5 3.8 8.8 4.5 L7.5 5.8 L6.5 4.8 Z"],
  // sandik
  "Hazineler": ["M3 9 C3 5.5 5.5 3.5 12 3.5 C18.5 3.5 21 5.5 21 9 Z M3 10.5 H21 V20.5 H3 Z M10.5 12 H13.5 V16 H10.5 Z"],
  // acik kitap
  "Dergi ve Kitaplar": ["M2 5 C5 3.5 8.5 3.5 11.2 5.5 V20.5 C8.5 18.7 5 18.7 2 20 Z M22 5 C19 3.5 15.5 3.5 12.8 5.5 V20.5 C15.5 18.7 19 18.7 22 20 Z"],
  "Kitap Takası": ["M2 5 C5 3.5 8.5 3.5 11.2 5.5 V20.5 C8.5 18.7 5 18.7 2 20 Z M22 5 C19 3.5 15.5 3.5 12.8 5.5 V20.5 C15.5 18.7 19 18.7 22 20 Z"],
  // telefon kamerasi ile tarama
  "WAiNK Taramaları": ["M3 7 H7.5 L9 4.5 H15 L16.5 7 H21 V19.5 H3 Z M12 9 A4 4 0 1 0 12.1 9 Z M12 11 A2 2 0 1 1 11.9 11 Z"],
  // sprey kutusu (Pay'n'Spray ile ayni sekil, baska renk)
  "Ahol Sokak Sanatı": ["M8 8 H16 V21 C16 21.6 15.6 22 15 22 H9 C8.4 22 8 21.6 8 21 Z M10 4.5 H14 V8 H10 Z M15 4.8 H19.5 V6.2 H15 Z M20.3 3.2 H21.7 V4.6 H20.3 Z M20.3 6.4 H21.7 V7.8 H20.3 Z"],
  // firca
  "1010 Duvar Resimleri": ["M17 2 L22 7 L12.5 16.5 L7.5 11.5 Z M6.5 12.5 L11.5 17.5 C10 21 6 22.5 2 22 C3.5 20 3 16 6.5 12.5 Z"],
  // dalga ve deniz kabugu
  "Su Altı Keşifleri": ["M12 4 C16.5 4 20 7.5 20 12 C20 15.5 16.5 19 12 19 C7.5 19 4 15.5 4 12 C4 7.5 7.5 4 12 4 Z M11.2 6.5 V16.5 H12.8 V6.5 Z M7.7 8.2 L10.3 16.2 L11.7 15.8 L9.2 7.8 Z M16.3 8.2 L13.7 16.2 L12.3 15.8 L14.8 7.8 Z M3 20.5 H21 V22 H3 Z"],
  // sise
  "Şişedeki Mesajlar": ["M10 2 H14 V6.5 C17 7.5 18 9.5 18 12 V20 C18 21.1 17.1 22 16 22 H8 C6.9 22 6 21.1 6 20 V12 C6 9.5 7 7.5 10 6.5 Z M8.5 12.5 V18 H15.5 V12.5 Z"],
  // nota
  "Özel Çalma Listeleri": ["M9 3 L21 1 V16 A3 3 0 1 1 19 13.2 V6 L11 7.4 V18 A3 3 0 1 1 9 15.2 Z"],
  // araba (yildizli)
  "Özel Araçlar": ["M2 15.5 L4 10.5 C4.5 9.2 5.5 8.5 7 8.5 H17 C18.5 8.5 19.5 9.2 20 10.5 L22 15.5 V19 H19.5 A2.2 2.2 0 0 1 15.1 19 H8.9 A2.2 2.2 0 0 1 4.5 19 H2 Z M12 1.5 L13.2 4.3 L16.2 4.5 L13.9 6.4 L14.6 9.3 L12 7.7 L9.4 9.3 L10.1 6.4 L7.8 4.5 L10.8 4.3 Z"],
  // rampa ve motosiklet
  "Akrobasi Atlayışları": ["M1.5 21.5 L13 12 V21.5 Z M16 4.5 A2.5 2.5 0 1 0 16.1 4.5 Z M21 4.5 A2.5 2.5 0 1 0 21.1 4.5 Z M15 6 L17.5 3.5 H21 L22 5 H19 L17 7 Z"],
  // ucak ve kemer
  "Köprü Altı Uçuşları": ["M1.5 15 C5 9 19 9 22.5 15 V17 H19.5 V13.6 C16.5 11.6 7.5 11.6 4.5 13.6 V17 H1.5 Z M1.5 17.5 H22.5 V19.5 H1.5 Z M9 5 H15 L17 3 H18.5 L17.5 5.5 L21 6 V7 L17.5 7.5 L18.5 10 H17 L15 8 H9 Z"],
  // bicak
  "Bıçak Uçuşları": ["M3 21 L14.5 9.5 L16.5 11.5 L5 23 Z M15.5 8.5 L21.5 2.5 C22 5 20.5 9 17.5 10.5 Z"],
  // parasut
  "BASE Atlayışları": ["M2 11 C2 5.5 6.5 2 12 2 C17.5 2 22 5.5 22 11 C20.5 9.8 18.8 9.8 17.3 11 C15.8 9.8 14 9.8 12 11 C10 9.8 8.2 9.8 6.7 11 C5.2 9.8 3.5 9.8 2 11 Z M2.5 11.5 L10.8 18 L10 19 L1.7 12.3 Z M21.5 11.5 L13.2 18 L14 19 L22.3 12.3 Z M10 17.5 H14 V22 H10 Z"],
  // damali bayrak
  "Yarışlar": ["M4 2.5 H6 V22 H4 Z M6 3.5 H20 V13.5 H6 Z M8 3.5 V6 H10.5 V3.5 Z M13 3.5 V6 H15.5 V3.5 Z M10.5 6 V8.5 H13 V6 Z M15.5 6 V8.5 H18 V6 Z M8 8.5 V11 H10.5 V8.5 Z M13 8.5 V11 H15.5 V8.5 Z M10.5 11 V13.5 H13 V11 Z M15.5 11 V13.5 H18 V11 Z"],
  // drone: govde ve dort pervane
  "Drone Yarışları": ["M9 9 H15 V15 H9 Z M2 3.5 H9 V5 H2 Z M15 3.5 H22 V5 H15 Z M2 19 H9 V20.5 H2 Z M15 19 H22 V20.5 H15 Z M5 5 H6.5 L10 9 H9 Z M17.5 5 H19 L15 9 H14 Z M9 15 H10 L6.5 19 H5 Z M14 15 H15 L19 19 H17.5 Z"],
  // hedef tahtasi
  "Atış Poligonları": ["M12 2 A10 10 0 1 0 12.1 2 Z M12 5 A7 7 0 1 1 11.9 5 Z M12 8 A4 4 0 1 0 12.1 8 Z M12 10.5 A1.5 1.5 0 1 1 11.9 10.5 Z"],
  // oyun kolu
  "Atari, Bilardo, Mini Golf": ["M6 7 H18 C20.5 7 22 9.5 22 13 C22 16.5 20.5 19 18.5 19 C17 19 16.2 17.5 15 16.5 H9 C7.8 17.5 7 19 5.5 19 C3.5 19 2 16.5 2 13 C2 9.5 3.5 7 6 7 Z M6.2 10 V11.8 H4.5 V13.2 H6.2 V15 H7.8 V13.2 H9.5 V11.8 H7.8 V10 Z M16 10.5 A1.2 1.2 0 1 0 16.1 10.5 Z M18.5 13 A1.2 1.2 0 1 0 18.6 13 Z"],
  // basketbol topu
  "Basketbol Potaları": ["M12 2 A10 10 0 1 0 12.1 2 Z M11.2 3.6 C9 6.5 9 17.5 11.2 20.4 H12.8 C15 17.5 15 6.5 12.8 3.6 Z M3.6 11.2 H20.4 V12.8 H3.6 Z"],
  // balik
  "Balık Tutma Noktaları": ["M2 12 C5 6.5 13 5 17.5 10 L22 6.5 V17.5 L17.5 14 C13 19 5 17.5 2 12 Z M6.5 10.5 A1.2 1.2 0 1 0 6.6 10.5 Z"],
  // geyik boynuzu
  "Av Bölgeleri": ["M8.5 11 H15.5 L14.5 20 C13.5 21.5 10.5 21.5 9.5 20 Z M9 10.5 L4.5 6.5 L3 2.5 L5 2.5 L6 5 L6.5 2.5 L8 2.5 L7.8 5.5 L10 8.5 Z M15 10.5 L19.5 6.5 L21 2.5 L19 2.5 L18 5 L17.5 2.5 L16 2.5 L16.2 5.5 L14 8.5 Z"],
  // lotus
  "Meditasyon Noktaları": ["M12 3 C14.5 6 14.5 11 12 15 C9.5 11 9.5 6 12 3 Z M3 9 C7 9 10 12 11.2 16 C7 16 3.8 13.5 3 9 Z M21 9 C17 9 14 12 12.8 16 C17 16 20.2 13.5 21 9 Z M2 18 C7 16 17 16 22 18 V19.5 H2 Z"],
  // unlem
  "Rastgele Olaylar": [null, "!"],
  // kasa
  "Kasalar": ["M3 3 H21 V19 H19 V21.5 H16.5 V19 H7.5 V21.5 H5 V19 H3 Z M13 7 A4 4 0 1 0 13.1 7 Z M13 9.2 A1.8 1.8 0 1 1 12.9 9.2 Z M5 6 V8 H6.5 V6 Z M5 13 V15 H6.5 V13 Z"],
  // ATM
  "Çekilebilir ATM'ler": ["M4 2.5 H20 V21.5 H4 Z M6.5 5 V10 H17.5 V5 Z M7 14.5 H17 V16 H7 Z M9.5 17 H14.5 V22.5 H9.5 Z", "$"],
  // elmas ve kirik cam
  "Vitrin Soygunları": ["M6 4 H18 L22 9.5 L12 21 L2 9.5 Z M2.5 2 L5 1 L4 4 Z M21.5 2 L19 1 L20 4 Z"],
  "Soyulabilir Dükkanlar": ["M1.5 3.5 H5.5 L6.5 6.5 H22 L19.5 14.5 H8.5 L9.2 16.5 H19 V18.5 H7.8 L4.2 5.5 H1.5 Z M9 19.5 A1.5 1.5 0 1 0 9 22.5 A1.5 1.5 0 1 0 9 19.5 Z M17.5 19.5 A1.5 1.5 0 1 0 17.5 22.5 A1.5 1.5 0 1 0 17.5 19.5 Z"],
  "Soyulabilir Bankalar": ["M9 3 H15 L13.5 6 C18.5 7.5 21 11.5 21 15.5 C21 19.5 17.5 21.5 12 21.5 C6.5 21.5 3 19.5 3 15.5 C3 11.5 5.5 7.5 10.5 6 Z", "$"],
  // kafatasi
  "Çete Operasyonları": ["M12 2 C17 2 20.5 5.5 20.5 10.5 C20.5 13.5 19 15.5 17 16.5 V20 C17 21.1 16.1 22 15 22 H9 C7.9 22 7 21.1 7 20 V16.5 C5 15.5 3.5 13.5 3.5 10.5 C3.5 5.5 7 2 12 2 Z M8.5 9 A2.2 2.2 0 1 0 8.6 9 Z M15.5 9 A2.2 2.2 0 1 0 15.6 9 Z M11 14 L12 12 L13 14 Z"],
  // senet
  "Tefeciler": ["M5 2 H15 L19 6 V22 H5 Z M14 2.5 V7 H18.5 Z", "$"],
  // tabanca
  "Silah Noktaları": ["M2 6.5 H21 V10.5 H19.5 V11.5 H11.5 L10.5 14 H8.5 L7.5 20 H3 L4.6 12.6 L2 11 Z"]
};
