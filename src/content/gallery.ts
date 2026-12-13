/**
 * Proje galerileri: her proje için birden fazla ekran görüntüsü.
 * Görseller `public/projects/<slug>/` altında durur; ilk eleman kartın kapak görselidir.
 * Projeyi lokalde çalıştırıp demo veriyle çekildi (Aralık 2026).
 */
export type GalleryImage = {
  src: string;
  /** Ekranda ne göründüğünü anlatan kısa Türkçe açıklama (alt metin ve altyazı) */
  alt: string;
};

export const galleries: Record<string, GalleryImage[]> = {
  "siberokul": [
    { src: "/projects/siberokul/01.png", alt: "Bugün ekranı: günün oturumu (TLS ve sertifikalar), haftalık seri ve sekiz bölgenin ilerlemesi" },
    { src: "/projects/siberokul/02.png", alt: "Yolculuk haritası: tamamlanan Linux bölgesi, devam eden Ağ bölgesi ve kilitli sonraki bölgeler" },
    { src: "/projects/siberokul/03.png", alt: "Ders sayfası: TLS ve sertifikalar dersi, solda bölüm içindekileri, sağda kavram anlatımı" },
    { src: "/projects/siberokul/04.png", alt: "Efsane mi? listesi: teknoloji ve güvenlik iddiaları, okunan kartlar işaretli" },
    { src: "/projects/siberokul/05.png", alt: "Sözlük: aranabilir 219 terim, her terimin geçtiği derse bağlantı" },
    { src: "/projects/siberokul/06.png", alt: "Atölye: siteyi yaparken alınan teknik kararların tarihli kaydı" },
  ],
  "undustit": [
    { src: "/projects/undustit/01.png", alt: "Ana sayfa: tek cümlelik fikir yazma kutusu ve ürünün rafa yolculuğu animasyonu" },
    { src: "/projects/undustit/02.png", alt: "Vaka 01 Boltun: depoda bekleyen bir milyon cıvata için fikir çağrısı" },
    { src: "/projects/undustit/03.png", alt: "Fikirler: \"alırdım\" taleplerine göre sıralanan ürün fikirleri" },
    { src: "/projects/undustit/04.png", alt: "Nasıl işler: fikirden rafa yedi adım" },
    { src: "/projects/undustit/05.png", alt: "Vakalar: depoda kalan stoklara yeni ürün arayan firmalar" },
  ],
  "fuse-and-fall": [
    { src: "/projects/fuse-and-fall/01.jpg", alt: "Roma, Mermer Sütunlar görevi: iki şarj patlarken sütunlar kırılıyor, yapı gündüz gökyüzü altında çöküyor" },
    { src: "/projects/fuse-and-fall/02.jpg", alt: "Londra, Kule Köprüsü görevi: iki kulenin dibine ve köprüdeki aracın yoluna konan üç şarj, üstte ateşleme gecikmesi çizelgesi" },
    { src: "/projects/fuse-and-fall/03.jpg", alt: "Operasyon sahaları: Ankara, Paris, Londra, Roma ve Tokyo şehir kartları, her birinde yıldız ilerlemesi" },
    { src: "/projects/fuse-and-fall/04.jpg", alt: "Tokyo, İki Durak görevi: tren köprüsünün altındaki iki ahşap yapı art arda patlıyor, arkada Fuji Dağı" },
    { src: "/projects/fuse-and-fall/05.jpg", alt: "Yıkım raporu: Paris Cam Teras görevinde üç yıldızlı mükemmel çöküş, kazanılan hurda ve görev ölçütleri" },
    { src: "/projects/fuse-and-fall/06.jpg", alt: "Serbest Şantiye, İstanbul: dört şarjla yıkılan betonarme apartman kendi üstüne çöküyor, arkada Boğaz Köprüsü ve Galata Kulesi" },
  ],
  "gms-toptan": [
    { src: "/projects/gms-toptan/01.png", alt: "Ürün kataloğu: kategori, stok ve fiyat filtreleri, toptan birim fiyatlar" },
    { src: "/projects/gms-toptan/02.png", alt: "Ürün detayı: Airfryer, minimum sipariş ve adet aralığına göre kademeli fiyat" },
    { src: "/projects/gms-toptan/03.png", alt: "Hızlı sipariş: tüm katalog tek tabloda, adet yazıp sepete ekleme" },
    { src: "/projects/gms-toptan/04.png", alt: "Mutfak Aletleri kategorisi" },
    { src: "/projects/gms-toptan/05.png", alt: "Biz kimiz: tedarik odaklı tanıtım sayfası" },
  ],
  "flow": [
    { src: "/projects/flow/01.png", alt: "Bugün ekranı: günlük ilerleme halkası, alışkanlıklar ve haftalık değerlendirme kartı" },
    { src: "/projects/flow/02.png", alt: "Hedefler: hızlı ekleme kutusu, kategori sekmeleri ve bugünün görevleri" },
    { src: "/projects/flow/03.png", alt: "İstatistik: son 7 günün tamamlanan görevleri ve 90 günlük ısı haritası" },
    { src: "/projects/flow/04.png", alt: "İstatistik: kategori dağılımı ve günlük skor tablosu" },
    { src: "/projects/flow/05.png", alt: "Odak modu: 25 dakikalık zamanlayıcı ile tam ekran çalışma" },
  ],
  "scrapemind": [
    { src: "/projects/scrapemind/01.png", alt: "Yönetim paneli: kullanıcı ve işlem metrikleri, son etkinlikler, sistem sağlığı ve kaynak kotaları" },
    { src: "/projects/scrapemind/02.png", alt: "Keşfet: makale akışı ve taranacak kaynaklar (arXiv, Semantic Scholar, OpenAlex, YouTube)" },
    { src: "/projects/scrapemind/03.png", alt: "Arka plan görevleri: Celery worker durumu ve zamanlanmış tarama işleri" },
    { src: "/projects/scrapemind/04.png", alt: "Kütüphanede ara: kaynak, tarih ve semantik arama filtreleri" },
  ],
  "sezai": [
    { src: "/projects/sezai/01.png", alt: "Ana sayfa: yaprak fotoğrafıyla 10 saniyede teşhis çağrısı ve canlı önizleme kartı" },
    { src: "/projects/sezai/02.png", alt: "Teşhis sonucu: Mildiyö, %91 güven skoru, aciliyet ve adım adım tedavi planı" },
    { src: "/projects/sezai/03.png", alt: "Analiz ekranı: fotoğraf yükleme alanı ve iyi fotoğraf için ipuçları" },
    { src: "/projects/sezai/04.jpg", alt: "Yakın bayiler: haritada ruhsatlı tarım bayileri ve yol tarifi" },
    { src: "/projects/sezai/05.png", alt: "Hastalık ansiklopedisi: bitki hastalıkları, risk düzeyi ve etkilenen ürünler" },
    { src: "/projects/sezai/06.png", alt: "Tarlalarım: kayıtlı tarlalar, toplam alan ve tarladan analiz başlatma" },
  ],
  "aetheria-ai": [
    { src: "/projects/aetheria-ai/01.png", alt: "Ana ekran: pazar kapsamı, üretim modu ve kategori seçimiyle proje üretme" },
    { src: "/projects/aetheria-ai/02.png", alt: "Örnek çıktı: üretilen proje kartı, fırsat skoru, zorluk, MVP süresi ve gelir modeli" },
    { src: "/projects/aetheria-ai/03.png", alt: "Aşama 2: sistem mimarisi düğüm diyagramı, katmanlar ve veritabanı şeması" },
    { src: "/projects/aetheria-ai/04.png", alt: "Fikrimi değerlendir: kendi fikrini yazma alanı ve kriter ağırlıkları" },
    { src: "/projects/aetheria-ai/05.png", alt: "Proje Havuzum: tarayıcıda saklanan projeler, inceleme ve .md indirme" },
  ],
  "gitshield": [
    { src: "/projects/gitshield/01.png", alt: "Web paneli genel bakış: GitHub aktivitesi, katkı takvimi ve seviye" },
    { src: "/projects/gitshield/02.png", alt: "PR incelemesi: Flow #274'te bulunan yüksek önemli sorun ve önerilen düzeltme" },
    { src: "/projects/gitshield/03.png", alt: "Terminal raporu: staged değişikliklerde 5 bulgu, sırlar maskeli" },
    { src: "/projects/gitshield/04.png", alt: "Repo sayfası: otomatik inceleme anahtarı, PR süreci ve repo özeti" },
    { src: "/projects/gitshield/05.png", alt: "Metrikler: merge bekleme süreleri ve repo bazında dağılım" },
    { src: "/projects/gitshield/06.png", alt: "SARIF 2.1.0 çıktısı: GitHub Code Scanning'e yüklenen rapor (kısaltılmış)" },
  ],
  "alperenesersu-net": [
    { src: "/projects/alperenesersu-net/01.jpg", alt: "Ana sayfa girişi: isim, kısa tanıtım, CV ve iletişim düğmeleri, özet sayılar" },
    { src: "/projects/alperenesersu-net/02.png", alt: "Projeler bölümü: SiberOkul kartı, canlı etiketi ve tarayıcıdaki ilerleme" },
    { src: "/projects/alperenesersu-net/03.png", alt: "Deneyim bölümü: staj ve serbest çalışma zaman çizelgesi" },
    { src: "/projects/alperenesersu-net/04.png", alt: "Oyunlar bölümü: tarayıcıda oynanan Fuse & Fall tanıtımı" },
    { src: "/projects/alperenesersu-net/05.png", alt: "Sertifikalar bölümü: BTK Akademi ve diğer sertifika kartları" },
  ],
  "sezai-mobile": [
    { src: "/projects/sezai-mobile/01.png", alt: "Ana ekran: bitki taraması kartı, hızlı erişim kısayolları ve bölge uyarısı" },
    { src: "/projects/sezai-mobile/02.png", alt: "Geçmiş: aciliyete göre filtrelenen analizler, tarla ve güven oranı" },
    { src: "/projects/sezai-mobile/03.png", alt: "Hastalık detayı: Mildiyö belirtileri ve adım adım tedavi" },
    { src: "/projects/sezai-mobile/04.png", alt: "Topluluk: çiftçilerin yardım, öneri ve deneyim paylaşımları" },
    { src: "/projects/sezai-mobile/05.png", alt: "Bayiler: onaylı tarım bayileri, harita ve arama kısayolları" },
    { src: "/projects/sezai-mobile/06.png", alt: "Tarlalarım: kayıtlı tarlalar, ürün, alan ve konum" },
  ],
  "nekibuki": [
    { src: "/projects/nekibuki/01.jpg", alt: "Ana pencere: takip listesi, fiyat grafiği ve marketlerde benzer ürün araması (en ucuz teklif vurgulu)" },
    { src: "/projects/nekibuki/02.png", alt: "Seçili ürün: Pınar Protein Yoğurt için hedef fiyat, kontrol aralığı ve fiyat trendi" },
    { src: "/projects/nekibuki/03.png", alt: "Stokta olmayan ürün: Sütaş Lor Peyniri takibi ve son kontrol zamanları" },
    { src: "/projects/nekibuki/04.png", alt: "SMTP ayarları: e-posta bildirimi için sunucu, port ve gönderen bilgileri" },
  ],
  "sweeply": [
    { src: "/projects/sweeply/01.png", alt: "Ana pencere: temizlenebilir alan, bellek, disk ve açılış özeti, temizlik görevleri ve RAM kullanan programlar" },
    { src: "/projects/sweeply/02.png", alt: "Neler silinecek? önizlemesi: hiçbir şey silmeden klasör klasör boyut listesi" },
    { src: "/projects/sweeply/03.png", alt: "Başlangıç programları: açılışta çalışan programları silmeden kapatma" },
    { src: "/projects/sweeply/04.png", alt: "Açılış geçmişi: son tam açılışlar ve Hızlı Başlangıç durumu" },
  ],
  "posinowa-redesign": [
    { src: "/projects/posinowa-redesign/01.jpg", alt: "Giriş bölümü: \"Teknolojiyi yeniden şekillendirin\" başlığı ve dönen dünya küresi" },
    { src: "/projects/posinowa-redesign/02.png", alt: "Hizmetler: yazılım geliştirme, DevOps, IoT ve güvenlik kartları" },
    { src: "/projects/posinowa-redesign/03.png", alt: "Projeler: Gastroyummy, Robbotik ve Woodriviera vitrin kartları" },
    { src: "/projects/posinowa-redesign/04.png", alt: "Proje detay sayfası: Gastroyummy mobil uygulaması" },
    { src: "/projects/posinowa-redesign/05.jpg", alt: "Hakkımızda: ekip fotoğrafı ve kısa şirket istatistikleri" },
    { src: "/projects/posinowa-redesign/06.png", alt: "İletişim: telefon, e-posta, adres ve proje başlatma formu" },
  ],
  "aisigner": [
    { src: "/projects/aisigner/01.png", alt: "Yönetici paneli: kullanıcılar, roller, mentor atama ve onay durumları" },
    { src: "/projects/aisigner/02.png", alt: "Stajyer paneli: üzerinde çalışılan faz ve atanmış proje" },
    { src: "/projects/aisigner/03.png", alt: "Mentor paneli: stajyer istatistikleri ve ofis saati ayarı" },
    { src: "/projects/aisigner/04.png", alt: "Öğrenci proje izleme ve GitHub çalışma alanı yönetimi" },
    { src: "/projects/aisigner/05.png", alt: "AI profil analizi: seviye tahmini ve önerilen teknoloji alanı" },
    { src: "/projects/aisigner/06.png", alt: "Proje şablonları: zorluk ve teknolojiye göre hazır staj projeleri" },
  ],
  "hospital-system": [
    { src: "/projects/hospital-system/01.png", alt: "Task 4 entegrasyonu: hasta kaydı, acil öncelikli kuyruk, taburcu yığını ve son sistem raporu" },
    { src: "/projects/hospital-system/02.png", alt: "Task 2: öncelikli tedavi kuyruğu, işlemden önce ve sonra" },
    { src: "/projects/hospital-system/03.png", alt: "Task 1 ve 3: bağlı listeyle hasta ekleme, silme, arama ve taburcu yığını (LIFO)" },
  ],
  "logsentry": [
    { src: "/projects/logsentry/01.png", alt: "Panel: 24 saatlik trafik grafiği, en çok istek atan IP'ler ve kural bazında uyarılar" },
    { src: "/projects/logsentry/02.png", alt: "Alarm detayı: brute_force uyarısı, nedeni ve kanıt log satırları" },
    { src: "/projects/logsentry/03.png", alt: "Uyarılar: önem derecesi, kural ve IP'ye göre filtrelenebilir liste" },
    { src: "/projects/logsentry/04.png", alt: "Log gezgini: ham erişim kayıtlarında arama ve CSV dışa aktarma" },
    { src: "/projects/logsentry/05.png", alt: "IP profili: bir saldırgan IP'nin istekleri ve tetiklediği uyarılar" },
    { src: "/projects/logsentry/06.png", alt: "Terminal: replay modu geçmiş logu oynatıp 103 alarm üretiyor" },
  ],
  "kitapyurdu-redesign": [
    { src: "/projects/kitapyurdu-redesign/01.png", alt: "Ana sayfa: kampanya bandı, AI ile kişisel kitap keşfi ve çok satanlar" },
    { src: "/projects/kitapyurdu-redesign/02.png", alt: "Keşfet: kategori ve fiyat filtreli kitap ızgarası" },
    { src: "/projects/kitapyurdu-redesign/03.png", alt: "Kitap detayı: Sapiens, fiyat, sepete ekleme ve AI uyum analizi kartı" },
    { src: "/projects/kitapyurdu-redesign/04.png", alt: "Benim için Keşfet: okuma geçmişi ve favorilere göre öneri ekranı" },
    { src: "/projects/kitapyurdu-redesign/05.png", alt: "Sepet: ürünler, adet seçimi ve sipariş özeti" },
    { src: "/projects/kitapyurdu-redesign/06.png", alt: "Hesabım: kullanıcı profili ve geçmiş siparişler" },
  ],
  "aloah": [
    { src: "/projects/aloah/01.png", alt: "Ana sayfa: şehir arama, şehir seçimi ve öne çıkan mekanlar" },
    { src: "/projects/aloah/02.png", alt: "İşletmeler: türe göre filtrelenen esnaf listesi ve puanları" },
    { src: "/projects/aloah/03.png", alt: "Güncel indirimler: esnaf kampanyaları, etiketleri ve puanları" },
    { src: "/projects/aloah/04.png", alt: "Ayarlar: tema rengi, açık/koyu görünüm modu ve rehber entegrasyonu" },
  ],
};
