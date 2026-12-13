/**
 * Projeler bölümündeki "Mimari" penceresinin içeriği: canlı/oynanabilir olmayan projeler için
 * mimarinin kısa anlatımı. Her madde projenin kaynak kodundan ve belgelerinden (README,
 * ARCHITECTURE.md, ADR'ler, yapılandırma) çıkarıldı. Kaynakta açıkça yazmayan, koddan
 * çıkarsanan iddialar "(çıkarım)" etiketini taşır.
 */
export type ProjectArchitecture = {
  /** Mimariyi tek cümlede adlandırır */
  ozet: string;
  /** Katman/bileşen — ne yaptığı */
  katmanlar: string[];
  /** Verilen kararlar: ne seçildi, neden, bedeli ne */
  kararlar: { secim: string; neden: string; bedel: string }[];
};

export const architectures: Record<string, ProjectArchitecture> = {
  flow: {
    ozet: "Offline-first React SPA: veri cihazda Dexie/IndexedDB'de, Supabase'e delta senkron; Capacitor ile iOS/Android kabuğu.",
    katmanlar: [
      "Arayüz — Vite + React 18 + TypeScript",
      "Yerel veri — Dexie (IndexedDB); değişen satır hook ile _dirty işaretlenir",
      "Senkron — 60 sn'de bir yalnız _dirty satırları push, koleksiyon başına imleçli pull",
      "Supabase — Auth + RLS'li Postgres (genel user_data JSONB tablosu, sosyal tablolar)",
      "gemini-proxy Edge Function — anahtar sunucuda, kullanıcı ve global günlük kota",
    ],
    kararlar: [
      {
        secim: "Önce cihaz, bulut ikincil",
        neden: "İnternetsiz çalışma; oturum yoksa senkron devre dışı kalır, uygulama çalışır",
        bedel: "Çift yönlü senkron ve çakışma çözümü elle yazıldı",
      },
      {
        secim: "Last-write-wins, updated_at sunucu trigger'ıyla",
        neden: "İstemci zaman damgasını değiştiremesin; push edilmemiş yerel düzenleme ezilmesin",
        bedel: "Yerel _modifiedAt istemci saati; saat kayması karşılaştırmayı bulandırabilir",
      },
      {
        secim: "Gemini yalnız Edge Function proxy'sinden, açık rıza sonrası",
        neden: "Anahtar pakete girmesin; Apple 5.1.2(i) ve KVKK rıza şartı",
        bedel: "AI yalnız giriş yapmış kullanıcıya; kota yönetimi ve her kullanımda rıza adımı",
      },
    ],
  },
  scrapemind: {
    ozet: "Sunucu render'lı modüler monolit: yeniden kullanılabilir Flask 3 çekirdeği + iş modülleri, PostgreSQL/pgvector ve Celery/Redis.",
    katmanlar: [
      "app/core — Auth (yerel + OAuth), RBAC, dinamik menü, audit, i18n",
      "app/modules — projeye özel modüller, Blueprint + plugin discovery",
      "Arayüz — Jinja2 + Bootstrap 5 + HTMX, SPA yok",
      "Celery — worker (scrape/llm), worker-io (16 thread besleme), tek beat",
      "PostgreSQL 17 + pgvector — HNSW semantik arama ve RAG",
    ],
    kararlar: [
      {
        secim: "Base + Proje ayrımı: app/core'a projeye özel kod girmez",
        neden: "Çekirdek sonraki projelerde template repo olsun",
        bedel: "Çekirdeği her özellikte genel tutma disiplini (çıkarım)",
      },
      {
        secim: "Headless tarayıcı yok; resmî API, RSS, requests (ADR-0001)",
        neden: "Chromium tek Dockerfile'daki 4 servise iner; tarayıcı yönlendirmeyi kendi izler, hop başına SSRF kontrolü bozulur",
        bedel: "JS render gerektiren siteler kapsam dışı",
      },
      {
        secim: "Ağ işleri ayrı threaded kuyrukta",
        neden: "Besleme çekme saf ağ beklemesi; requests/psycopg2 GIL'i bırakır",
        bedel: "beat tek replika olmalı, ikincisi her işi çift tetikler",
      },
    ],
  },
  sezai: {
    ozet: "Vite + React PWA + Supabase; teşhis, Plant.id'ye giden bir Edge Function proxy'siyle.",
    katmanlar: [
      "İstemci — React + TS + Tailwind v4 + React Query, Vercel'de statik",
      "Görüntü hattı — istemcide tür/10 MB doğrulaması ve sıkıştırma",
      "analyze Edge Function — JWT doğrular, kota düşer, Plant.id v3'ü çağırır, yanıtı uygulama şemasına çevirir",
      "Supabase — Auth, RLS'li Postgres (tarla, analiz, sosyal, sohbet), Storage",
      "Çevrimdışı kuyruk — IndexedDB, bağlantı gelince sırayla gönderir",
    ],
    kararlar: [
      {
        secim: "Plant.id anahtarı Edge Function'da",
        neden: "VITE_ değişkeni pakete girer, ücretsiz kota çalınır",
        bedel: "Analiz için oturum şart",
      },
      {
        secim: "Rate-limit DB'de atomik RPC (migration 0014)",
        neden: "In-memory token bucket cold start'ta sıfırlanıyordu",
        bedel: "Her analizde ek DB çağrısı (çıkarım)",
      },
      {
        secim: "Çevrimdışı kuyruk IndexedDB'de",
        neden: "localStorage'ın 5 MB sınırı birkaç görselde dolar",
        bedel: "Sonuç ancak bağlantı gelince",
      },
    ],
  },
  "sezai-mobile": {
    ozet: "Expo (React Native) istemci; web SezAI ile aynı Supabase backend'ini ve analyze fonksiyonunu paylaşır.",
    katmanlar: [
      "expo-router — dosya tabanlı rota; (auth)/(app) grupları oturuma göre yönlendirir",
      "Oturum — supabase-js + expo-secure-store (parçalı adapter)",
      "Sunucu durumu — TanStack React Query",
      "Arayüz — NativeWind (Tailwind RN)",
      "Paylaşılan Supabase — Auth, Postgres, Storage, Realtime sohbet",
    ],
    kararlar: [
      {
        secim: "Web ile tek backend kontratı",
        neden: "Tek hesap; geçmiş, tarla, profil senkron",
        bedel: "Kontrat değişince web ve mobil tipleri birlikte güncellenmeli",
      },
      {
        secim: "Token'lar SecureStore'da, parçalara bölünerek",
        neden: "Şifreli kalıcılık; SecureStore'un 2 KB sınırı",
        bedel: "Özel adapter bakımı",
      },
      {
        secim: "Teşhis anahtarı istemcide yok",
        neden: "Analiz yalnız analyze Edge Function'dan",
        bedel: "Teşhis için ağ ve oturum şart",
      },
    ],
  },
  "aetheria-ai": {
    ozet: "Sunucusuz, derlemesiz vanilla JS SPA; tarayıcı kullanıcının kendi anahtarıyla doğrudan LLM'e ve kanıt API'lerine gider.",
    katmanlar: [
      "core.js — DOM'suz, ağsız saf mantık; Node'da test edilir",
      "app.js — mantığı DOM'a bağlar",
      "Sağlayıcılar — Gemini (varsayılan) veya Claude; anahtar başlıkta, ayrı localStorage slotlarında",
      "Kanıt katmanı — OpenAlex, Wikidata, GitHub; anahtarsız, credentials: 'omit'",
      "Testler — node:test + jsdom harness, anahtar güvenliği testleri",
    ],
    kararlar: [
      {
        secim: "Sunucu yok, kullanıcı kendi anahtarını getirir",
        neden: "Ticari amaç yok; sıfır sır, statik sunucu yeter",
        bedel: "Anahtar tarayıcıda; Claude özel başlık ister, OpenAI CORS yüzünden kullanılamıyor",
      },
      {
        secim: "Google Search grounding yok",
        neden: "Ölçüldü: ücretsiz katmanda grounding kotası sıfır (429)",
        bedel: "Fikirler model bilgisinden; canlı web araştırması yok",
      },
      {
        secim: "İki aşamalı üretim + döndürülen kısıt eksenleri",
        neden: "Tek aşama hep aynı fikirlere dönüyordu",
        bedel: "Daha fazla LLM çağrısı (çıkarım)",
      },
    ],
  },
  gitshield: {
    ozet: "Diff-first katmanlı Python aracı: tek tarama çekirdeği CLI, GitHub Action ve yerel FastAPI + React paneline hizmet eder.",
    katmanlar: [
      "Diff ayrıştırıcı — git diff -U3, yalnız eklenen satırlar; git hatasında çıkış kodu 2",
      "Scanner — YAML kurallar (20 sır, 28 OWASP) + Shannon entropisi, bastırma, dedupe",
      "Çıktı — Rich konsol, JSON, SARIF 2.1.0 (sırlar maskeli); --fix ile LLM önerisi",
      "Web hattı — LLM incelemesi, ikinci LLM doğrulayıcı, kullanıcı onayı; SQLite",
    ],
    kararlar: [
      {
        secim: "Yalnız değişen satırlar taranır",
        neden: "Tüm kod taraması yanlış pozitifle boğar",
        bedel: "Mevcut koddaki açıklar görülmez (çıkarım)",
      },
      {
        secim: "Satır bazlı regex, AST yok",
        neden: "Kapsam bilinçli sınırlı",
        bedel: "Çok satırlı ifade ve veri akışı yakalanmaz",
      },
      {
        secim: "Sırlar LLM'den önce redakte; ignore/baseline PR'ın base commit'inden",
        neden: "Sızıntı olmasın; PR kendi bulgusunu susturamasın",
        bedel: "Yalnız tarayıcının bulduğu sırlar redakte edilir",
      },
      {
        secim: "Panel 127.0.0.1'de; Host/Origin/başlık kontrolü",
        neden: "Sunucu kullanıcının GitHub token'ıyla çalışır",
        bedel: "Uzaktan kullanım için ek ayar gerekir",
      },
    ],
  },
  "alperenesersu-net": {
    ozet: "Next.js 16 App Router; içerik TypeScript dosyalarında, sunucu bileşenleri GitHub verisini ISR ile çeker, Netlify'da çalışır.",
    katmanlar: [
      "İçerik — src/content/*.ts, CMS yok",
      "Sunucu bileşeni — Projects, GitHub API'den yıldız/son push (revalidate 3600)",
      "İstemci bileşenleri — ProjectsClient, simülatör, Motion animasyonları",
      "Durağan uygulamalar — public/oyunlar, public/siberokul, iframe'de",
      "Barındırma — Netlify (OpenNext), Netlify Forms",
    ],
    kararlar: [
      {
        secim: "GitHub istatistikleri sunucuda, saatlik ISR",
        neden: "Tarayıcı dışarı bağlanmaz, CSP connect-src 'self' kalır",
        bedel: "Veri bir saate kadar bayat; hatada istatistiksiz",
      },
      {
        secim: "Sıkı CSP, HSTS preload, frame-ancestors 'none'",
        neden: "Güvenlik başlıkları varsayılan",
        bedel: "'unsafe-inline' hydration/Motion için şart; oyunlar için ayrı politika iki yerde tekrar",
      },
      {
        secim: "İçerik kodda",
        neden: "Tip güvenliği, sürüm kontrolü (çıkarım)",
        bedel: "Her içerik değişikliği bir deploy",
      },
    ],
  },
  nekibuki: {
    ozet: "Tek süreçli Python masaüstü uygulaması: Tkinter arayüzü, arka plan zamanlayıcı thread'i ve JSON dosya deposu.",
    katmanlar: [
      "gui.py — Tkinter; schedule ayrı thread'de, olaylar queue.Queue ile UI'a",
      "scraper.py — requests + BeautifulSoup, fiyat ve stok ibareleri",
      "presenters.py — Tk'siz saf sunum ve doğrulama fonksiyonları",
      "storage.py — data/products.json, threading.Lock",
      "notifier.py — plyer bildirimi (yoksa konsol), isteğe bağlı SMTP",
    ],
    kararlar: [
      {
        secim: "Hibrit kaynak: erişilebilen siteden veri, engellenende yalnız arama linki",
        neden: "Bot koruması 403 döndürüyor",
        bedel: "Bazı sitelerde otomatik fiyat yok",
      },
      {
        secim: "Zamanlayıcı ayrı thread, UI'a kuyrukla",
        neden: "Tarama arayüzü dondurmasın (çıkarım)",
        bedel: "400 ms'lik yoklama döngüsü",
      },
      {
        secim: "Veritabanı yerine JSON dosyası",
        neden: "Tek kullanıcı, kurulum yok (çıkarım)",
        bedel: "Kilitle korunur; büyük geçmişte ölçeklenmez",
      },
    ],
  },
  sweeply: {
    ozet: ".NET 8 WPF masaüstü uygulaması; her temizlik bir ICleanupTask, dağıtım self-contained tek .exe.",
    katmanlar: [
      "Tasks — ICleanupTask: Analyze, Preview, Run; önbellekler Catalog.cs'te tek satır",
      "Services — FileCleaner, CommandRunner, ProcessService, ScheduleService (schtasks)",
      "UI — WPF MainWindow + Controls",
      "Testler — xUnit, her test yeni geçici klasörde",
    ],
    kararlar: [
      {
        secim: "Her görev silmeden önce önizleme verir",
        neden: "Neyin silineceği önceden görünsün",
        bedel: "Her görev analiz ve önizleme de uygulamak zorunda",
      },
      {
        secim: "Yalnız yeniden oluşturulabilir dosyalar; çerez/şifre korunur, junction'a girilmez",
        neden: "Veri kaybı riski",
        bedel: "Spotify, derleme depoları gibi büyük kazançlar varsayılan kapalı",
      },
      {
        secim: "Servis yok; zamanlama Görev Zamanlayıcı ile yöneticisiz",
        neden: "Arka plan servisi ve telemetri yok",
        bedel: "Yönetici gerektiren görevler zamanlı çalışmada atlanır",
      },
      {
        secim: "RAM zorla boşaltılmaz",
        neden: "Windows veriyi diskten geri okur, yavaşlatır",
        bedel: "RAM kazancı kullanıcının program kapatmasına bağlı",
      },
    ],
  },
  "posinowa-redesign": {
    ozet: "Next.js 16 App Router; içerik tek dosyada, proje sayfaları derlemede statik üretilen hareket odaklı kurumsal site.",
    katmanlar: [
      "İçerik — src/lib/content.ts",
      "Sayfalar — projeler/[slug] generateStaticParams ile statik",
      "Hareket — Reveal, SplitText, Magnetic, TiltCard primitifleri + Lenis",
      "Küre — d3-geo ortografik projeksiyon + topojson, canvas",
      "İletişim — Server Action + nodemailer SMTP",
    ],
    kararlar: [
      {
        secim: "Küre canvas'a d3-geo ile çizilir",
        neden: "Gerçek dünya verisi, tek eğriyle Ankara'da durur",
        bedel: "Çizim ve reduced-motion yolu elle yazıldı",
      },
      {
        secim: "Form Server Action; SMTP yoksa çökmez",
        neden: "Sır koda girmez; kullanıcıya doğrudan e-posta önerilir",
        bedel: "Hız sınırı süreç belleğinde, çok instance'ta paylaşımlı depo gerekir",
      },
      {
        secim: "Görseller betikle WebP'ye",
        neden: "9,95 MB'tan 705 KB'a",
        bedel: "Yeni görselde betik elle çalıştırılır",
      },
    ],
  },
  aisigner: {
    ozet: "Next.js 15 modüler monolit: rol gruplu rotalar, features/ alan modülleri, Prisma + PostgreSQL ve Vertex AI (Gemini).",
    katmanlar: [
      "Rotalar — (admin) (mentor) (student) (auth) + api/; middleware rol ve hesap kapısı",
      "features/ — roadmap, ai, kvkk, messaging, certificate; tek doğru kaynak modüller",
      "Veri — Prisma + PostgreSQL; toplama ve sayaçlar veritabanında",
      "AI — Vertex AI; girdiler sarılır, çıktılar şema doğrulamasından geçer",
      "Entegrasyon — GitHub depo/issue + webhook, SSE, GCS veya disk",
    ],
    kararlar: [
      {
        secim: "JWT oturumu, rol ve hesap durumu her istekte DB'den tazelenir",
        neden: "Rol ve onay değişikliği anında geçerli",
        bedel: "Her istekte DB sorgusu",
      },
      {
        secim: "AI açık rızaya bağlı; rıza geri alınınca türev veriler senkron silinir",
        neden: "KVKK yurt dışı aktarım",
        bedel: "Rıza yoksa AI'sız akış; takımda herkesin rızası gerekir",
      },
      {
        secim: "Süreç belleğinde durum yok; rate-limit DB'de",
        neden: "Çok instance'a ölçeklenebilsin",
        bedel: "SSE pod başına tik başına ~5 sorgu; DB yoksa rate-limit fail-open",
      },
    ],
  },
  "hospital-system": {
    ozet: "Java konsol uygulaması: hazır koleksiyonlar yerine elle yazılmış bağlı liste, öncelikli kuyruk ve yığın, tek denetleyicide.",
    katmanlar: [
      "HospitalSystem — liste, kuyruk, yığın ve HashMap'i birleştirir",
      "PatientList — tekli bağlı liste, şiddete göre bubble sort",
      "TreatmentQueue — acil istek normallerin önüne, mevcut acillerin arkasına",
      "DischargeStack — taburcu geçmişi, LIFO",
      "Veri sınıfları — Patient, TreatmentRequest, DischargeRecord",
    ],
    kararlar: [
      {
        secim: "HashMap dışında hazır koleksiyon yok",
        neden: "CENG 201 Veri Yapıları ödev şartı",
        bedel: "Daha fazla elle kod ve hata riski",
      },
      {
        secim: "ID erişimi için HashMap",
        neden: "O(1) hasta erişimi",
        bedel: "Liste ve map'i senkron tutmak gerekir (çıkarım)",
      },
      {
        secim: "Öncelik, tek bağlı listede sıralı ekleme",
        neden: "Acil sıra atlar, kendi arasında FIFO",
        bedel: "Acil eklemede O(n) tarama",
      },
    ],
  },
  logsentry: {
    ozet: "Boru hattı mimarisinde Ruby mini SIEM; izleme, web ve arşiv ayrı süreçler.",
    katmanlar: [
      "Tailer — log dosyasını tail -f gibi izler",
      "Parser — regex ile satırı Entry'ye çevirir, bozuğu atar",
      "Engine + rules/ — kayan pencereli kurallar, MITRE ATT&CK eşlemesi",
      "Notifiers — konsol, JSONL, SQLite, Telegram, Slack, Syslog, webhook",
      "Sinatra paneli (SSE) ve Archiver (gzip + hash zinciri)",
    ],
    kararlar: [
      {
        secim: "Daemon, web ve arşivleyici ayrı süreçler, SQLite/dosya üzerinden",
        neden: "Web çökse de izleme durmasın",
        bedel: "Süreçler arasında doğrudan iletişim yok",
      },
      {
        secim: "Kayan pencere",
        neden: "IP başına sabit bellek",
        bedel: "Pencereyi aşan yavaş saldırı için ayrı kural (çıkarım)",
      },
      {
        secim: "Sıcak SQLite + soğuk ham gzip, hash zinciri",
        neden: "Hızlı sorgu ile değişmemiş kanıt ayrı; 5651/KVKK saklama aralığı",
        bedel: "Arşiv sorgulanamaz",
      },
      {
        secim: "WebSocket yerine SSE",
        neden: "Veri tek yönlü akıyor",
        bedel: "Canlı akışta çift yönlü kanal yok",
      },
    ],
  },
  "kitapyurdu-redesign": {
    ozet: "Derlemesiz tek dosya prototip: index.html içinde CDN'den React 18 + Babel standalone, mock veri, state tabanlı gezinme.",
    katmanlar: [
      "index.html — tüm bileşenler, stil, mock veri",
      "React UMD + Babel standalone — JSX tarayıcıda derlenir (SRI'lı CDN)",
      "Gezinme — useState ile 6 sayfa, router yok",
      "AI uyum — window.claude.complete, JSON yanıt regex'le ayrıştırılır",
    ],
    kararlar: [
      {
        secim: "Tek dosya + CDN, build yok",
        neden: "Kurulumsuz, tarayıcıda açılır",
        bedel: "Development build'i ve tarayıcı derlemesi yavaş; modülerlik yok",
      },
      {
        secim: "Backend yok, mock veri",
        neden: "Redesign prototipi",
        bedel: "Sepet ve ödeme gerçek değil",
      },
      {
        secim: "AI için window.claude.complete",
        neden: "Claude artifact ortamında anahtarsız çalışır (çıkarım)",
        bedel: "O ortam dışında analiz hata verir (çıkarım)",
      },
    ],
  },
  aloah: {
    ozet: "Flutter iOS/Android istemcisi; Firestore ve istemciden doğrudan Gemini, ekranların çoğu yerel örnek veriyle.",
    katmanlar: [
      "screens/ — 15 ekran, setState ile durum",
      "Firestore — ana sayfada 'places' koleksiyonu canlı stream",
      "dummy_data.dart — işletme, şehir, yorum örnek verisi",
      "ai_service.dart — google_generative_ai ile Gemini",
      "Konum — google_maps_flutter, geolocator; QR, rehber",
    ],
    kararlar: [
      {
        secim: "Firebase Firestore backend",
        neden: "Sunucu yazmadan gerçek zamanlı veri (çıkarım)",
        bedel: "Yalnız 'places' bağlı, gerisi örnek veri",
      },
      {
        secim: "Gemini istemciden, anahtar .env (flutter_dotenv)",
        neden: "Hızlı prototip (çıkarım)",
        bedel: "Anahtar pakete girer, proxy yok",
      },
      {
        secim: "State kütüphanesi yok, setState",
        neden: "Küçük prototip (çıkarım)",
        bedel: "Ekranlar arası veri paylaşımı zor",
      },
    ],
  },
};
