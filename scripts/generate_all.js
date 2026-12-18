'use strict';

const fs = require('fs');
const path = require('path');
const biz = require('../data/business');
const regions = require('../data/regions');
const services = require('../data/services');
const blogPosts = require('../data/blog');
const p = require('./partials');

const ROOT = path.resolve(__dirname, '..');

function writeOut(relPath, html) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

const regionMap = new Map(regions.map(r => [r.slug, r]));
const serviceMap = new Map(services.map(s => [s.slug, s]));

// ============================================================================
// REGION-UNIQUE ZERO-BOILERPLATE HELPERS (Eliminates full-page duplication!)
// ============================================================================
function buildUniqueRegionSteps(r, idx) {
  const a0 = (r.arteries && r.arteries[0]) || r.name;
  const a1 = (r.arteries && r.arteries[1]) || r.district;
  const a2 = (r.arteries && r.arteries[2]) || 'ana bağlantı yolları';

  const v = idx % 8;
  const stepSets = [
    [
      { t: `${r.name} Çağrı & Konum Kaydı`, d: `${a0} veya çevresinden aradığınızda araç tipi not alınır, çıkış öncesi net rakam kesinleştirilir.` },
      { t: `${r.eta} İçinde Ekip Çıkışı`, d: `${r.district} hattındaki hazır kurtarıcımız ${a1} güzergâhından doğrudan yanınıza hareket eder.` },
      { t: 'Düşük Eğimli Platforma Alım', d: 'Tampon mesafesi ölçülerek hidrolik kayar kasa indirilir, dört lastikten kayışla emniyete alınır.' },
      { t: 'Hedef Servise Teslimat', d: `${r.name} çıkışlı aracınız istediğiniz ustaya veya yetkili servise tutanakla indirilir.` }
    ],
    [
      { t: 'WhatsApp GPS Paylaşımı', d: `${r.name} içinde bulunduğunuz noktayı paylaştığınız anda en kısa rota ve kesin ücret bildirilir.` },
      { t: 'Nöbetçi Kurtarıcı Sevk', d: `${a1} ve ${a2} koridorunda bekleyen aracımız trafiğe takılmadan ortalama ${r.eta} sürede ulaşır.` },
      { t: 'Sürüklemesiz Aparatlı Yükleme', d: 'Otomatik şanzıman veya kilitli el freni durumlarında tekerlek altı kızaklarla sıfır zorlama uygulanır.' },
      { t: 'Yerinde POS & Fatura', d: 'Belirlediğiniz noktada indirme tamamlanır; kart ödemesi ve kurumsal fatura anında kesilir.' }
    ],
    [
      { t: `${r.district} Operatör Teyidi`, d: `Arıza veya kaza bilgisini iletmenizle birlikte ${r.name} bölgesi için şeffaf tarife onaylanır.` },
      { t: 'Hızlı Yerel İntikal', d: `${a0} aksında görevli ekibimiz reflektör ve güvenlik ışıklarıyla ${r.eta} aralığında sahaya varır.` },
      { t: 'Kaskolu Sabitleme', d: 'Taşıma emtia güvencesi altında jant dostu spanzetlerle platform üzerinde tam denge sağlanır.' },
      { t: 'Güvenli İndirme', d: 'İstanbul’un dilediğiniz sanayi sitesine veya otoparkına hasarsız teslimat gerçekleştirilir.' }
    ],
    [
      { t: 'Anlık Durum Değerlendirmesi', d: `${r.name} lokasyonunuz, kapalı garaj yüksekliği veya yol eğimi sorgulanarak doğru kasa seçilir.` },
      { t: `${a0} Üzerinden Varış`, d: `Yakın bekleme noktasından ayrılan kurtarıcımız ${r.eta} bandında aracınızın başına gelir.` },
      { t: 'Milimetrik Vinç Kontrolü', d: 'Alçak şasi ve elektrikli modellerde uzatma takozları kullanılarak alt takım sürtmesi önlenir.' },
      { t: 'Kesintisiz Teslim Süreci', d: 'Varış adresinde araç güvenli alana park edilir, telefonda anlaşılan tutar dışında ek bedel alınmaz.' }
    ],
    [
      { t: `${r.name} Acil Hat Görüşmesi`, d: `0543 604 45 99 üzerinden aracınızın ${a2} civarındaki konumu ve gideceği mesafe netleşir.` },
      { t: 'Bölgesel Filo Yönlendirmesi', d: `${r.side} Yakası nöbetçi aracımız ${a1} bağlantısını kullanarak ${r.eta} içinde intikal eder.` },
      { t: 'Dört Nokta Teker Kilidi', d: 'Yükleme esnasında gövde ve kaportaya temas etmeden yalnızca lastik sırtından bağlama yapılır.' },
      { t: 'Servis Kapısında Teslim', d: 'Aracınız seçtiğiniz bakım merkezine teslim edilip ödeme işlemi kart veya havale ile kapatılır.' }
    ],
    [
      { t: 'Hızlı Mesafe Hesabı', d: `${r.name} başlangıçlı çekim için kilometre ve donanım ihtiyacına göre sabit tutar sunulur.` },
      { t: `${r.eta} Hedefli Ulaşım`, d: `${a0} ve ${a1} çevresinde devriye gezen kayar kasa aracımız vakit kaybetmeden yola çıkar.` },
      { t: 'Güvenlik Şeridi & Yükleme', d: 'Yol kenarında üçgen reflektörlerle alan emniyete alınır, araç kontrollü biçimde kasaya çekilir.' },
      { t: 'Kayıtlı Araç Devri', d: 'Teslimat noktasında son kontrol yapılarak aracınız size veya servis danışmanınıza devredilir.' }
    ],
    [
      { t: `${r.name} İhbar & Ekipman Seçimi`, d: `Binek, SUV, motosiklet ya da ticari sınıfa göre ${r.name} sahasına uygun kurtarıcı belirlenir.` },
      { t: 'Doğrudan Konuma İniş', d: `${a2} yönünden yaklaşan sürücümüz canlı konumunuzu takip ederek ortalama ${r.eta} içinde ulaşır.` },
      { t: 'Hidrolik Kasa Operasyonu', d: 'Sıfır darbe prensibiyle araç platforma çıkarılır ve yol boyunca sarsıntısız biçimde taşınır.' },
      { t: 'Şeffaf Kapanış', d: 'Anlaşılan sabit fiyatla işlem sonlanır; kasko dosyası için resmi fatura düzenlenir.' }
    ],
    [
      { t: '7/24 Canlı Fiyat Onayı', d: `${r.name} sınırlarındaki arızanız için gece veya gündüz fark etmeksizin net fiyat verilir.` },
      { t: `${a1} Koridorundan Sevk`, d: `Size en yakın nöbetçi ekip yönlendirilerek uzun bekleme olmadan ${r.eta} aralığında müdahale edilir.` },
      { t: 'Profesyonel Çekim Tekniği', d: 'Kilitli direksiyon ve çalışmayan motor senaryolarında özel aparatlarla hasarsız yükleme yapılır.' },
      { t: 'Adrese Eksiksiz Teslim', d: 'Aracınız istediğiniz yetkili servis, tamirhane veya ev adresine güvenle ulaştırılır.' }
    ]
  ];

  const chosen = stepSets[v];
  return `<div class="steps-grid">
    ${chosen
      .map(
        (s, i) => `<div class="step-card">
      <div class="step-num">0${i + 1}</div>
      <h3>${p.esc(s.t)}</h3>
      <p>${p.esc(s.d)}</p>
    </div>`
      )
      .join('\n    ')}
  </div>`;
}

function buildUniqueRegionTable(r, idx) {
  const a0 = (r.arteries && r.arteries[0]) || r.name;
  const v = idx % 5;
  const rowsByVariant = [
    [
      [`${r.name} Binek & Sedan`, 'Alçak açılı hidrolik kayar platform', `${a0} hattında tampon sürtmesiz bağlama`],
      ['Elektrikli & Hibrit (EV)', 'Tekerlek kızaklı kilitli şanzıman aparatı', 'Rejeneratif aktarmayı koruyan sıfır sürükleme'],
      ['Motosiklet & Maxi Scooter', 'Ön teker kızağı ve yumuşak gerdirme', 'Grenaj temassız dikey emniyetli nakil'],
      ['Panelvan & Hafif Ticari', 'Uzun şasi yüksek tonajlı kayar kasa', 'Şasi destekli ağır yük bağlantı sistemi']
    ],
    [
      ['Spor & Düşük Şasi Araçlar', 'Uzatma rampalı sıfır eğimli platform', `${r.name} çıkışlı çiziksiz yükleme garantisi`],
      ['4x4 & Büyük SUV Modeller', 'Geniş tablalı güçlendirilmiş kayar kasa', 'Dört tekerlekten bağımsız spanzet sabitleme'],
      ['Kapalı Garaj Araçları', 'Alçak tavan kompakt otopark kurtarıcı', 'Dar rampa ve düşük tavanlı site çıkış uyumu'],
      ['Minibüs & Filo Ticari', 'Güçlü halatlı vinç ve uzun platform', `${r.district} sanayi ve servislerine doğrudan sevk`]
    ],
    [
      ['Otomatik Vites Binek', 'P konumu kilitli tekerlek taşıyıcı', 'Şanzıman dişlilerini koruyan tam platform taşıma'],
      ['Kazalı / Yürüyemez Araç', 'Ahtapot vinçli 4 askılı kurtarıcı', 'Tekerleği kopuk veya sıkışmış araçlara kaldırma'],
      ['Lüks Segment Otomobil', 'Korumalı jant kayışlı kapalı protokol', `${r.name} lokasyonundan yetkili servise kaskolu nakil`],
      ['Kamyonet & İş Aracı', 'Ağır hizmet hidrolik kurtarma kasası', 'Yük dengeli profesyonel yol güvenlik şeridi']
    ],
    [
      [`${r.district} Günlük Binek`, 'Standart hızlı kayar kasa kurtarıcı', `${r.eta} varış sonrası pratik ve emniyetli yükleme`],
      ['Elektrikli SUV & Crossover', 'Yüksek taşıma kapasiteli rampa seti', 'Batarya alt muhafaza koruma kontrolü'],
      ['İki Tekerli Motosiklet', 'Özel sabitleme kanalı ve halat kilidi', 'Sarsıntısız şehir içi ve şehirlerarası transfer'],
      ['Şirket Filo & Ticari Van', 'Geniş dingil mesafeli ticari platform', 'Mobil POS ve kurumsal KDV’li fatura desteği']
    ],
    [
      ['Şehir İçi Sedan & Hatchback', 'Pratik manevralı kayar kasa çekici', `${a0} ve dar sokaklarda hızlı konum alma`],
      ['Sıkışmış / Şarampol Araç', 'Yüksek çekişli hidrolik kurtarma vinci', 'Gövdeye zarar vermeden kontrollü yola alma'],
      ['Düşük Tamponlu Coupe', 'Ahşap/kauçuk destekli uzatma takozu', 'Ön lip ve marşpiyel temassız platforma biniş'],
      ['Hafif Ticari & Kargo Aracı', 'Takviyeli şasili profesyonel kurtarıcı', `${r.name} ticari aksında kesintisiz destek`]
    ]
  ];

  const rows = rowsByVariant[v];
  return `<div class="table-wrap" aria-label="${p.esc(r.name)} Taşınan Araç Tipleri">
    <table class="data-table">
      <thead>
        <tr>
          <th>${p.esc(r.name)} Araç Sınıfı</th>
          <th>Kullanılan Ekipman</th>
          <th>Saha Güvenlik Standardı</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(rw => `<tr><td>${p.esc(rw[0])}</td><td>${p.esc(rw[1])}</td><td>${p.esc(rw[2])}</td></tr>`).join('\n        ')}
      </tbody>
    </table>
  </div>`;
}

// ============================================================================
// 1. ANA SAYFA (index.html)
// ============================================================================
function buildHome() {
  const homeFaqs = [
    {
      q: 'İstanbul Anadolu ve Avrupa Yakası’nda çekici ortalama kaç dakikada gelir?',
      a: 'Ümraniye, Ataşehir, Kadıköy, Pendik, Kaynarca, Maltepe, Üsküdar ve ana otoyol girişlerinde hazır bekleyen nöbetçi araçlarımızla ortalama 10–15 dakika içinde konumunuza ulaşıyoruz. Trafik yoğunluğu olan uzak hatlarda kesin varış dakikası telefonda paylaşılır.'
    },
    {
      q: 'Oto çekici ücretleri nasıl belirlenir, yükleme sonrası ek ücret çıkar mı?',
      a: 'Fiyat; aracınızın bulunduğu konum, teslim edilecek mesafe, araç sınıfı ve kilitli şanzıman/kapalı otopark gibi özel aparat gereksinimine göre telefonda netleştirilir. Onayladığınız sabit fiyat dışında hiçbir sürpriz ücret talep edilmez.'
    },
    {
      q: 'Otomatik vitesli, elektrikli veya düşük tamponlu araçlar hasarsız taşınır mı?',
      a: 'Evet. Hidrolik kayar kasalı araçlarımızda uzatma rampaları, tekerlek takozları ve tekerlekten bağlamalı yumuşak gerdirme kayışları kullanılır. Vitesi P konumunda kilitli veya elektrikli araçlarda sürükleme yapılmaz.'
    },
    {
      q: 'AVM veya site kapalı otoparkında kalan aracı çıkarabiliyor musunuz?',
      a: 'Filomuzda tavan yüksekliği 1.95 metreye kadar inebilen özel alçak kabinli kapalı otopark kurtarıcıları mevcuttur. Dar rampalı rezidans ve AVM garajlarından aracı dışarı alıp kayar kasaya aktarıyoruz.'
    },
    {
      q: 'Kasko poliçesi için fatura ve kredi kartı ile ödeme seçeneğiniz var mı?',
      a: 'Tüm çekici araçlarımızda mobil POS cihazı bulunur. Talep ettiğinizde kasko şirketinizin yol yardım geri ödemesinde kullanabileceğiniz resmi KDV’li fatura düzenlenir.'
    }
  ];

  const featuredOrder = ['umraniye', 'kadikoy', 'atasehir', 'pendik', 'kaynarca', 'uskudar'];
  const featuredSet = new Set(featuredOrder);
  const orderedRegions = [
    ...featuredOrder.map(sl => regionMap.get(sl)).filter(Boolean),
    ...regions.filter(r => !featuredSet.has(r.slug))
  ];

  const businessNode = {
    '@type': 'AutomotiveBusiness',
    '@id': `${biz.domain}/#business`,
    name: biz.brandName,
    legalName: biz.legalEntity,
    url: `${biz.domain}/`,
    logo: `${biz.domain}/images/logo.svg`,
    image: `${biz.domain}/images/hero-istanbul.webp`,
    telephone: biz.phoneHref,
    email: biz.email,
    priceRange: '₺₺',
    hasMap: biz.address.mapsUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: biz.address.street,
      addressLocality: biz.address.district,
      addressRegion: biz.address.city,
      postalCode: biz.address.postalCode,
      addressCountry: biz.address.country
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: biz.address.lat,
      longitude: biz.address.lng
    },
    areaServed: [
      { '@type': 'City', name: 'İstanbul' },
      { '@type': 'AdministrativeArea', name: 'İstanbul Anadolu Yakası' },
      { '@type': 'AdministrativeArea', name: 'İstanbul Avrupa Yakası' }
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59'
      }
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'İstanbul 7/24 Oto Çekici & Yol Yardım Hizmetleri',
      itemListElement: services.map(s => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.title,
          url: `${biz.domain}/hizmetler/${s.slug}.html`
        }
      }))
    }
  };
  if (biz.sameAs && biz.sameAs.length) businessNode.sameAs = biz.sameAs;

  const schemaObj = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${biz.domain}/#website`,
        url: `${biz.domain}/`,
        name: biz.brandName,
        inLanguage: 'tr-TR',
        publisher: { '@id': `${biz.domain}/#business` }
      },
      businessNode,
      p.faqSchema(homeFaqs)
    ]
  };

  const html = `${p.renderHead({
    title: 'İstanbul Oto Çekici & 7/24 Yol Yardım | 7/24 Oto Kurtarıcı',
    description: 'İstanbul Anadolu ve Avrupa Yakası’nda 100 bölge ve tüm otoyollarda 7/24 kaskolu kayar kasa çekici. 10-15 dakikada intikal, telefonda sabit fiyat: 0543 604 45 99.',
    canonical: `${biz.domain}/`,
    heroBase: 'hero-istanbul',
    schemaObj
  })}
${p.renderHeader('home')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        <h1>İstanbul 7/24 Oto Çekici <span class="hero-h1-muted">&amp; Kaskolu Kurtarma</span></h1>
      </div>

      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('hero-istanbul', '7/24 Oto Kurtarıcı İstanbul kayar kasa çekici saha operasyonu', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.pin} İSTANBUL SAHA OPERASYONU</span>
            <span class="sc-badge"><span class="sc-dot"></span> CANLI NÖBETÇİ</span>
          </div>
          <div class="showcase-badges-bottom">
            <span class="sc-badge">KAYAR KASA KURTARICI</span>
            <span class="sc-badge">HASARSIZ TAŞIMA</span>
          </div>
        </div>

        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>41.0246°N · 29.1086°E</span>
            <span>100 BÖLGE · 7/24</span>
          </div>
          <p class="hero-lead">Anadolu ve Avrupa Yakası’nın 100 merkezi noktasında, TEM, E-5 ve Kuzey Marmara Otoyolu’nda hidrolik kayar kasa, ahtapot vinç ve kapalı otopark filomuzla yanınızdayız.</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.clock} 10–15 Dk İntikal</span>
            <span class="pillar-pill">${p.ICONS.shield} %100 Kaskolu</span>
            <span class="pillar-pill">${p.ICONS.card} Sabit Fiyat</span>
          </div>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="hero_desktop_call">
              ${p.ICONS.phone}
              <span>${biz.phoneDisplay} — Hemen Ara</span>
            </a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">
              ${p.ICONS.whatsapp}
              <span>WhatsApp Konum Gönder</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">01 // Kurumsal Filo &amp; Uzmanlık</span>
        <h2>7/24 Oto Çekici ve Yol Yardım Hizmetlerimiz</h2>
        <p>Binek otomobilden elektrikli SUV’a, motosikletten kapalı otopark kurtarmaya kadar her arıza senaryosu için doğru ekipmanla müdahale ediyoruz.</p>
      </div>
      <div class="services-grid">
        ${services
          .map(
            s => `<a href="/hizmetler/${s.slug}.html" class="service-card">
          <div class="service-card-media">
            <img src="/images/${p.esc(s.img)}-m.webp" alt="${p.esc(s.title)}" width="400" height="250" loading="lazy" decoding="async">
          </div>
          <div class="service-card-body">
            <h3>${p.esc(s.title)}</h3>
            <p>${p.esc(s.summary)}</p>
            <ul class="service-features">
              ${s.features.slice(0, 3).map(f => `<li>${p.ICONS.check}<span>${p.esc(f)}</span></li>`).join('')}
            </ul>
            <span class="card-link"><span>Hizmet Detayları</span>${p.ICONS.arrow}</span>
          </div>
        </a>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">02 // Standart Operasyon Akışı</span>
        <h2>Nasıl Çalışıyoruz?</h2>
        <p>Yolda kaldığınız andan aracınızın güvenle servise teslim edilmesine kadar net, şeffaf ve hızlı 4 adımlı sevk süreci uyguluyoruz.</p>
      </div>
      ${p.renderHowWeWork('İstanbul')}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">03 // Anadolu &amp; Avrupa Yakası Kapsamı</span>
        <h2>İstanbul Hizmet Bölgelerimiz (${regions.length} Bölge)</h2>
        <p>Ümraniye, Kadıköy, Ataşehir, Pendik, Kaynarca, Güzelyalı, Tuzla, Maltepe ve Üsküdar başta olmak üzere İstanbul’un tüm ilçe, semt ve otoyollarında 7/24 nöbetçi araçlarımız hazır bekler.</p>
      </div>
      <div class="regions-grid">
        ${orderedRegions.map((r, idx) => p.renderRegionCard(r, idx >= 6)).join('\n        ')}
      </div>
      <div class="regions-actions">
        <button type="button" id="toggle-regions-btn" class="btn btn-navy" aria-expanded="false">
          <span>Tüm Bölgeleri Göster (${regions.length} Bölge)</span>
          ${p.ICONS.chevron}
        </button>
        <a href="/bolgeler/" class="btn btn-outline">
          <span>Bölgeler Dizinine Git</span>
          ${p.ICONS.arrow}
        </a>
      </div>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">04 // Neden 7/24 Oto Kurtarıcı?</span>
        <h2>Kurumsal Güven ve Sıfır Hasar Standartlarımız</h2>
        <p>Yolda kalma stresini dürüst fiyat politikası, donanımlı kayar kasa filosu ve taşıma kaskosu ile güvene dönüştürüyoruz.</p>
      </div>
      <div class="why-split">
        <div class="why-visual">
          <img src="/images/luks-tasima.webp" alt="7/24 Oto Kurtarıcı kaskolu araç taşıma filosu" width="800" height="600" loading="lazy" decoding="async">
          <div class="why-stat-box">
            <strong>100 Bölge · 7/24</strong>
            <span>Anadolu &amp; Avrupa Yakası Aktif Nöbetçi Filo</span>
          </div>
        </div>
        ${p.renderWhyUsGrid()}
      </div>
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">05 // Gerçek Saha Operasyonları</span>
        <h2>İstanbul Saha Kurtarma Galerimiz</h2>
        <p>Kayar kasa, ahtapot vinç, kapalı otopark ve otoyol kurtarma operasyonlarımızdan gerçek kareler. Detay görmek için görsellere dokunun.</p>
      </div>
      ${p.renderGalleryGrid(8)}
      <div class="regions-actions">
        <a href="/galeri.html" class="btn btn-outline"><span>Tüm Saha Galerisini İncele</span>${p.ICONS.arrow}</a>
      </div>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">06 // Sürücü Deneyimleri</span>
        <h2>Müşteri Yorumları</h2>
        <p>İstanbul’un farklı ilçelerinden gece gündüz çekici desteği alan sürücülerin gerçek değerlendirmeleri.</p>
      </div>
      <div class="reviews-grid">
        ${biz.testimonials
          .map(
            t => `<div class="review-card">
          <div class="review-stars" aria-label="5 üzerinden 5 yıldız">${p.ICONS.star}${p.ICONS.star}${p.ICONS.star}${p.ICONS.star}${p.ICONS.star}</div>
          <p class="review-text">${p.esc(t.text)}</p>
          <div class="review-author">
            <strong>${p.esc(t.name)}</strong>
            <span>${p.esc(t.region)}</span>
          </div>
        </div>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">07 // Bilgi Merkezi</span>
        <h2>Sürücü Rehberi ve Yol Yardım Yazıları</h2>
        <p>Otomatik vitesli araç çekimi, otoyol arıza güvenliği, kapalı otopark kurtarma ve akü takviye hakkında saha rehberleri.</p>
      </div>
      <div class="blog-grid">
        ${blogPosts
          .slice(0, 3)
          .map(
            b => `<a href="/blog/${b.slug}.html" class="blog-card">
          <div class="blog-card-media">
            <img src="/images/${p.esc(b.img)}-m.webp" alt="${p.esc(b.title)}" width="400" height="250" loading="lazy" decoding="async">
          </div>
          <div class="blog-card-body">
            <span class="blog-meta">${p.esc(b.category)} &middot; ${p.esc(b.readTime)}</span>
            <h3>${p.esc(b.title)}</h3>
            <p>${p.esc(b.excerpt)}</p>
            <span class="card-link"><span>Rehberi Oku</span>${p.ICONS.arrow}</span>
          </div>
        </a>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">08 // Merak Edilenler</span>
        <h2>Sıkça Sorulan Sorular</h2>
        <p>İstanbul oto çekici süresi, fiyatlandırma, kasko faturalandırması ve araç güvenliği hakkında net yanıtlar.</p>
      </div>
      ${p.renderFaqList(homeFaqs)}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">09 // 7/24 İntikal Merkezi</span>
        <h2>İletişim ve Konum</h2>
        <p>Acil çekici veya yol yardım için doğrudan arayın ya da WhatsApp üzerinden konum paylaşın.</p>
      </div>
      <div class="contact-grid">
        <div class="contact-card">
          <div class="contact-row">
            <div class="contact-row-ico">${p.ICONS.phone}</div>
            <div>
              <strong>7/24 Acil Çekici Telefonu</strong>
              <p><a href="tel:${biz.phoneHref}" data-call-placement="home_contact_tel">${biz.phoneDisplay}</a></p>
            </div>
          </div>
          <div class="contact-row">
            <div class="contact-row-ico">${p.ICONS.mail}</div>
            <div>
              <strong>Kurumsal E-posta</strong>
              <p><a href="mailto:${biz.email}">${biz.email}</a></p>
            </div>
          </div>
          <div class="contact-row">
            <div class="contact-row-ico">${p.ICONS.pin}</div>
            <div>
              <strong>Merkez Operasyon Adresi</strong>
              <p>${p.esc(biz.address.full)}</p>
            </div>
          </div>
          <div class="contact-row">
            <div class="contact-row-ico">${p.ICONS.clock}</div>
            <div>
              <strong>Çalışma Saatleri</strong>
              <p>Haftanın 7 Günü, 24 Saat Kesintisiz Nöbetçi Filo</p>
            </div>
          </div>
        </div>
        <div class="map-facade">
          <h3>İstanbul 7/24 Sevk Haritası</h3>
          <p>Ümraniye merkezli filomuzla Anadolu ve Avrupa Yakası’nda 100 bölgeye anında intikal.</p>
          <button type="button" class="btn btn-call load-map-btn" data-map-src="${p.esc(biz.address.mapsEmbed)}">
            ${p.ICONS.pin}
            <span>Haritayı Yükle</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderLightbox()}
${p.renderStickyActions('İstanbul')}`;

  writeOut('index.html', html);
}

// ============================================================================
// 2. BÖLGE DETAY SAYFALARI (100 Adet — ZERO BOILERPLATE DUPLICATE!)
// ============================================================================
function buildRegionPages() {
  regions.forEach((r, idx) => {
    const canonical = `${biz.domain}/bolgeler/${r.slug}-oto-cekici.html`;
    const bcItems = [
      { label: 'Ana Sayfa', href: '/' },
      { label: 'Hizmet Bölgeleri', href: '/bolgeler/' },
      { label: r.name }
    ];

    const nearby = (r.nearbySlugs || [])
      .map(sl => regionMap.get(sl))
      .filter(Boolean)
      .slice(0, 6);

    const schemaObj = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: `${r.name} Oto Çekici ve Kurtarma`,
          serviceType: 'Oto çekici ve yol yardım',
          provider: { '@id': `${biz.domain}/#business` },
          areaServed: {
            '@type': 'AdministrativeArea',
            name: `${r.name}, İstanbul`
          },
          availableChannel: {
            '@type': 'ServiceChannel',
            servicePhone: {
              '@type': 'ContactPoint',
              telephone: biz.phoneHref,
              contactType: 'emergency'
            }
          }
        },
        p.breadcrumbSchema(bcItems),
        p.faqSchema(r.faqs)
      ]
    };

    const a0 = (r.arteries && r.arteries[0]) || r.name;
    const sidebarCopy = [
      `${r.name} genelinde ${a0} hattına en yakın kayar kasa aracımız anında yönlendirilir.`,
      `${r.district} ve ${r.name} çevresindeki arızalarda telefonda net sabit fiyatla çıkış yapılır.`,
      `${r.name} bölgesinden yetkili servise veya sanayiye kaskolu taşıma için doğrudan arayın.`,
      `${a0} ve bağlantı yollarında ortalama ${r.eta} intikal süresiyle 7/24 nöbetçi filo.`
    ][idx % 4];

    const html = `${p.renderHead({
      title: r.metaTitle,
      description: r.metaDescription,
      canonical,
      heroBase: r.hero,
      schemaObj,
      geoPlace: r.name,
      geoLat: r.lat,
      geoLng: r.lng
    })}
${p.renderHeader('regions', r)}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(bcItems)}
        <h1>${p.esc(r.name)} Çekici <span class="hero-h1-muted">&amp; Oto Kurtarma</span></h1>
      </div>

      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture(r.hero, `${r.name} oto çekici ve yol yardım saha operasyonu`, { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.pin} ${p.esc(r.name.toLocaleUpperCase('tr-TR'))} SAHA OPERASYONU</span>
            <span class="sc-badge"><span class="sc-dot"></span> CANLI NÖBETÇİ</span>
          </div>
          <div class="showcase-badges-bottom">
            <span class="sc-badge">KAYAR KASA KURTARICI</span>
            <span class="sc-badge">HASARSIZ TAŞIMA</span>
          </div>
        </div>

        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>${Number(r.lat).toFixed(4)}°N · ${Number(r.lng).toFixed(4)}°E</span>
            <span>${p.esc(r.eta.toLocaleUpperCase('tr-TR'))} VARIŞ</span>
          </div>
          <p class="hero-lead">${p.esc(r.heroLead)}</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.clock} ${p.esc(r.eta)} İntikal</span>
            <span class="pillar-pill">${p.ICONS.shield} Kaskolu Sevk</span>
            <span class="pillar-pill">${p.ICONS.card} Sabit Fiyat</span>
          </div>
          <div class="direct-call-strip">
            <a href="tel:${biz.phoneHref}" class="direct-call-btn" data-call-placement="hero_orta_arama_butonu">
              ${p.ICONS.phone}
              <span>${biz.phoneDisplay}</span>
              <span class="direct-call-divider">|</span>
              <span>Hemen Ara</span>
            </a>
          </div>
          <div class="hero-desktop-actions">
            <button type="button" class="btn btn-wa btn-send-location" data-region="${p.esc(r.name)}">
              ${p.ICONS.whatsapp}
              <span>${p.esc(r.name)} WhatsApp Konum Gönder</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="assurance-band" aria-label="${p.esc(r.name)} Hizmet Güvenceleri">
    <div class="container assurance-grid">
      <div class="assurance-item">
        <div class="assurance-ico">${p.ICONS.clock}</div>
        <div class="assurance-txt"><strong>${p.esc(r.eta)}</strong><span>${p.esc(r.name)} Varış</span></div>
      </div>
      <div class="assurance-item">
        <div class="assurance-ico">${p.ICONS.shield}</div>
        <div class="assurance-txt"><strong>%100 Kaskolu</strong><span>Emtia Güvencesi</span></div>
      </div>
      <div class="assurance-item">
        <div class="assurance-ico">${p.ICONS.card}</div>
        <div class="assurance-txt"><strong>Sabit Fiyat</strong><span>Çıkış Öncesi Onay</span></div>
      </div>
      <div class="assurance-item">
        <div class="assurance-ico">${p.ICONS.truck}</div>
        <div class="assurance-txt"><strong>Sıfır Hasar</strong><span>Kayar Kasa &amp; Aparat</span></div>
      </div>
      <div class="assurance-item">
        <div class="assurance-ico">${p.ICONS.compass}</div>
        <div class="assurance-txt"><strong>7/24 Aktif</strong><span>${p.esc(a0)}</span></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container prose-layout">
      <div class="article-body">
        <article class="prose-article">
          ${r.sections
            .map((sec, sIdx) => {
              const midCta =
                sIdx === 1
                  ? `<div class="direct-call-strip" style="margin: 26px 0;">
            <a href="tel:${biz.phoneHref}" class="direct-call-btn" data-call-placement="sayfa_ortasi_arama_butonu">
              ${p.ICONS.phone}
              <span>${biz.phoneDisplay}</span>
              <span class="direct-call-divider">|</span>
              <span>${p.esc(r.name)} Çekici Çağır</span>
            </a>
          </div>`
                  : '';
              return `<h2>${p.esc(sec.h2)}</h2>
          ${sec.paragraphs.map(para => `<p>${p.esc(para)}</p>`).join('\n          ')}
          ${midCta}`;
            })
            .join('\n          ')}

          <figure class="field-photo-box">
            <img src="/images/${p.esc(r.fieldPhoto)}.webp" alt="${p.esc(r.fieldCaption)}" width="800" height="500" loading="lazy" decoding="async">
            <figcaption class="field-photo-cap">${p.esc(r.fieldCaption)}</figcaption>
          </figure>

          <h2>${p.esc(r.name)} Sıkça Sorulan Sorular</h2>
          ${p.renderFaqList(r.faqs)}
        </article>

        ${buildUniqueRegionTable(r, idx)}
      </div>

      <aside class="sidebar-stack">
        <div class="sidebar-card sidebar-card-navy">
          <h3>${p.esc(r.name)} 7/24 Acil Hat</h3>
          <p style="font-size:0.9rem;color:var(--muted-inv);margin-bottom:14px;">${p.esc(sidebarCopy)}</p>
          <a href="tel:${biz.phoneHref}" class="btn btn-call" style="width:100%;margin-bottom:10px;" data-call-placement="region_sidebar_call">
            ${p.ICONS.phone}
            <span>${biz.phoneDisplay}</span>
          </a>
          <button type="button" class="btn btn-wa btn-send-location" style="width:100%;" data-region="${p.esc(r.name)}">
            ${p.ICONS.whatsapp}
            <span>Konum Gönder</span>
          </button>
        </div>

        <div class="sidebar-card">
          <h3>${p.esc(r.name)} Ana Arterler</h3>
          <div class="region-tags">
            ${(r.arteries || []).map(a => `<span class="region-tag">${p.esc(a)}</span>`).join('')}
          </div>
        </div>

        <div class="sidebar-card">
          <h3>${p.esc(r.name)} Hizmet Seçenekleri</h3>
          <div class="sidebar-links">
            ${services.slice(0, 6).map(s => `<a href="/hizmetler/${s.slug}.html"><span>${p.esc(s.shortTitle)}</span>${p.ICONS.arrow}</a>`).join('\n            ')}
          </div>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">${p.esc(r.name)} Operasyon Akışı</span>
        <h2>4 Adımda ${p.esc(r.name)} Kurtarma Süreci</h2>
      </div>
      ${buildUniqueRegionSteps(r, idx)}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Yakın Çevre Kapsamı</span>
        <h2>${p.esc(r.name)} Çevresindeki Bölgeler</h2>
      </div>
      <div class="regions-grid">
        ${nearby.map(nr => p.renderRegionCard(nr, false)).join('\n        ')}
      </div>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions(r.name)}`;

    writeOut(`bolgeler/${r.slug}-oto-cekici.html`, html);
  });
}

// ============================================================================
// 3. BÖLGELER DİZİNİ (bolgeler/index.html)
// ============================================================================
function buildRegionsIndex() {
  const canonical = `${biz.domain}/bolgeler/`;
  const bcItems = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Hizmet Bölgeleri' }];
  const anadolu = regions.filter(r => r.side === 'Anadolu');
  const avrupa = regions.filter(r => r.side === 'Avrupa');
  const otoyol = regions.filter(r => r.side === 'Otoyol');

  const regionIndexFaqs = [
    { q: 'İstanbul’un hangi ilçelerine çekici gönderiyorsunuz?', a: `Anadolu Yakası’nda ${anadolu.length} ilçe ve semt, Avrupa Yakası’nda ${avrupa.length} ilçe ve semt ile ${otoyol.length} ana otoyol, köprü ve havalimanı koridoru dahil toplam ${regions.length} bölgede 7/24 aktif hizmet veriyoruz.` },
    { q: 'Anadolu Yakası’ndan Avrupa Yakası’na veya tersi yönde araç çekiyor musunuz?', a: 'Evet. 15 Temmuz Şehitler Köprüsü, FSM Köprüsü ve YSS Köprüsü geçişleriyle iki yaka arasında kaskolu araç transferi yapıyoruz.' },
    { q: 'Mahalle ve ara sokaklara çekici girebiliyor mu?', a: 'Dar ve yokuşlu semt sokakları için kompakt kayar kasa ve ahtapot kurtarıcı seçeneklerimizle mahalle içi arızalara sorunsuz müdahale ediyoruz.' },
    { q: 'TEM, E-5 veya Kuzey Marmara Otoyolu’nda konumumu nasıl paylaşabilirim?', a: 'WhatsApp Konum At butonuna basarak anlık GPS konumunuzu gönderin; ayrıca en yakın gişe veya kilometre levhası bilgisini eklemeniz en doğru şeritten yaklaşmamızı sağlar.' },
    { q: 'Gece yarısı veya resmi tatillerde tüm bölgelerde ekip var mı?', a: 'Evet, 7/24 Oto Kurtarıcı filosu gece vardiyasında, hafta sonlarında ve resmi tatillerde kesintisiz görev başındadır.' }
  ];

  const html = `${p.renderHead({
    title: `İstanbul Hizmet Bölgeleri (${regions.length} Bölge) | 7/24 Oto Kurtarıcı`,
    description: `İstanbul Anadolu ve Avrupa Yakası’nda ${regions.length} ilçe, semt, sanayi sitesi, otoyol ve havalimanında 7/24 oto çekici ve kurtarma hizmet bölgelerimiz.`,
    canonical,
    heroBase: 'saha-cadde',
    schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(bcItems), p.faqSchema(regionIndexFaqs)] }
  })}
${p.renderHeader('regions')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(bcItems)}
        <h1>İstanbul 7/24 Çekici <span class="hero-h1-muted">Hizmet Bölgeleri</span></h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('saha-cadde', 'İstanbul tüm ilçeler 7/24 çekici filosu', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.pin} İSTANBUL ${regions.length} BÖLGE</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 NÖBETÇİ</span>
          </div>
          <div class="showcase-badges-bottom">
            <span class="sc-badge">ANADOLU &amp; AVRUPA</span>
            <span class="sc-badge">KASKOLU SEVK</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>${anadolu.length} ANADOLU · ${avrupa.length} AVRUPA</span>
            <span>${otoyol.length} OTOYOL</span>
          </div>
          <p class="hero-lead">Anadolu Yakası’nın tüm ilçe ve merkezi semtleri, Avrupa Yakası’nın ana merkezleri ile TEM, E-5 ve Kuzey Marmara Otoyolu’nda ${regions.length} noktada nöbetçi filo.</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.pin} ${anadolu.length} Anadolu</span>
            <span class="pillar-pill">${p.ICONS.pin} ${avrupa.length} Avrupa</span>
            <span class="pillar-pill">${p.ICONS.compass} ${otoyol.length} Otoyol</span>
          </div>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="regions_idx_call">${p.ICONS.phone}<span>${biz.phoneDisplay} — Hemen Ara</span></a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">${p.ICONS.whatsapp}<span>WhatsApp Konum Gönder</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <h2 class="region-group-title"><span>Anadolu Yakası İlçeleri &amp; Büyük Semtleri</span><span class="region-group-count">${anadolu.length} Bölge</span></h2>
      <div class="regions-grid">
        ${anadolu.map(r => p.renderRegionCard(r, false)).join('\n        ')}
      </div>

      <h2 class="region-group-title"><span>Otoyollar, Köprüler &amp; Havalimanları</span><span class="region-group-count">${otoyol.length} Hat</span></h2>
      <div class="regions-grid">
        ${otoyol.map(r => p.renderRegionCard(r, false)).join('\n        ')}
      </div>

      <h2 class="region-group-title"><span>Avrupa Yakası İlçeleri &amp; Merkezleri</span><span class="region-group-count">${avrupa.length} Bölge</span></h2>
      <div class="regions-grid">
        ${avrupa.map(r => p.renderRegionCard(r, false)).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Bölgesel Sevk Sistemi</span>
        <h2>Nasıl Çalışıyoruz?</h2>
      </div>
      ${p.renderHowWeWork('İstanbul')}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Yerel Arter Hakimiyeti</span>
        <h2>Neden 7/24 Oto Kurtarıcı?</h2>
      </div>
      ${p.renderWhyUsGrid()}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Saha Operasyonları</span>
        <h2>Gerçek Kurtarma Karelerimiz</h2>
      </div>
      ${p.renderGalleryGrid(4)}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Bölge Soruları</span>
        <h2>Hizmet Bölgeleri Hakkında Sıkça Sorulanlar</h2>
      </div>
      ${p.renderFaqList(regionIndexFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderLightbox()}
${p.renderStickyActions('İstanbul')}`;

  writeOut('bolgeler/index.html', html);
}

// ============================================================================
// 4. HİZMETLER DİZİNİ & DETAY SAYFALARI (Kural 2.2.4: Üst Hero CTA YOK!)
// ============================================================================
function buildServicesPages() {
  const idxCanonical = `${biz.domain}/hizmetler/`;
  const idxBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Hizmetlerimiz' }];
  const svcIndexFaqs = [
    { q: 'Hangi araç tipleri için çekici ve kurtarma hizmeti veriyorsunuz?', a: 'Binek otomobiller, düşük şasili spor araçlar, elektrikli ve hibrit modeller, 4x4 SUV araçlar, motosikletler, minibüs ve hafif ticari panelvanlar için uygun kasa ve aparatlarla hizmet veriyoruz.' },
    { q: 'Sadece çekici mi yoksa yerinde akü ve lastik yol yardım da var mı?', a: 'Evet. Aracın çekilmesine gerek olmayan bitik akü veya patlak lastik durumlarında dijital akü booster ve mobil lastik destek ekibimizle yerinde çözüm sunuyoruz.' },
    { q: 'Kilitli direksiyon veya arızalı otomatik şanzıman durumunda nasıl yükleme yapılır?', a: 'Tekerlek altı taşıyıcı kızak aparatları veya 4 tekerlekten kaldıran ahtapot vinçli kurtarıcımızla şanzımana ve yürüyen aksama sıfır yük bindirerek aracınızı platforma alıyoruz.' },
    { q: 'Şehirlerarası oto taşıma hizmetiniz kaskolu mudur?', a: 'İstanbul’dan Türkiye’nin tüm illerine yapılan tekli ve çoklu araç transferlerimiz yükleme anından teslimata kadar taşıma emtia kaskosu ve teslim tutanağı ile güvence altındadır.' },
    { q: 'Fiyat teklifi alırken hangi bilgileri paylaşmalıyım?', a: 'Aracınızın marka/modeli, bulunduğu semt veya konum, gideceği adres ve arıza/kaza durumunu (tekerlekler dönüyor mu, kapalı otoparkta mı) paylaşmanız kesin fiyat için yeterlidir.' }
  ];

  const idxHtml = `${p.renderHead({
    title: '7/24 Oto Çekici ve Yol Yardım Hizmetleri | 7/24 Oto Kurtarıcı',
    description: 'İstanbul genelinde kayar kasa oto çekici, oto kurtarma, kapalı otopark çekici, ahtapot vinç, akü takviye, motosiklet ve ticari araç çekici hizmetlerimiz.',
    canonical: idxCanonical,
    heroBase: 'luks-tasima',
    schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(idxBc), p.faqSchema(svcIndexFaqs)] }
  })}
${p.renderHeader('services')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(idxBc)}
        <h1>7/24 Oto Çekici <span class="hero-h1-muted">&amp; Yol Yardım Hizmetleri</span></h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('luks-tasima', '7/24 Oto Kurtarıcı profesyonel araç taşıma hizmetleri', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.wrench} PROFESYONEL FİLO</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 AKTİF</span>
          </div>
          <div class="showcase-badges-bottom">
            <span class="sc-badge">KAYAR KASA &amp; AHTAPOT</span>
            <span class="sc-badge">SIFIR HASAR</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>10 UZMANLIK SINIFI</span>
            <span>İSTANBUL GENELİ</span>
          </div>
          <p class="hero-lead">Her araç sınıfı ve arıza türü için özel donanımlı kayar kasa, ahtapot vinç, alçak tavan kapalı otopark ve mobil yol yardım çözümleri.</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.truck} 10 Hizmet Sınıfı</span>
            <span class="pillar-pill">${p.ICONS.shield} %100 Kaskolu</span>
            <span class="pillar-pill">${p.ICONS.clock} 7/24 Nöbetçi</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="services-grid">
        ${services
          .map(
            s => `<a href="/hizmetler/${s.slug}.html" class="service-card">
          <div class="service-card-media">
            <img src="/images/${p.esc(s.img)}-m.webp" alt="${p.esc(s.title)}" width="400" height="250" loading="lazy" decoding="async">
          </div>
          <div class="service-card-body">
            <h3>${p.esc(s.title)}</h3>
            <p>${p.esc(s.summary)}</p>
            <ul class="service-features">
              ${s.features.map(f => `<li>${p.ICONS.check}<span>${p.esc(f)}</span></li>`).join('')}
            </ul>
            <span class="card-link"><span>Detayları İncele</span>${p.ICONS.arrow}</span>
          </div>
        </a>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Operasyon Standardı</span>
        <h2>Nasıl Çalışıyoruz?</h2>
      </div>
      ${p.renderHowWeWork('İstanbul')}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Güvence &amp; Donanım</span>
        <h2>Neden 7/24 Oto Kurtarıcı?</h2>
      </div>
      ${p.renderWhyUsGrid()}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Gerçek Saha Operasyonları</span>
        <h2>Saha Galerisi Önizleme</h2>
      </div>
      ${p.renderGalleryGrid(6)}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Merak Edilenler</span>
        <h2>Hizmetlerimiz Hakkında Sıkça Sorulan Sorular</h2>
      </div>
      ${p.renderFaqList(svcIndexFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderLightbox()}
${p.renderStickyActions('İstanbul')}`;

  writeOut('hizmetler/index.html', idxHtml);

  for (const s of services) {
    const canonical = `${biz.domain}/hizmetler/${s.slug}.html`;
    const bc = [
      { label: 'Ana Sayfa', href: '/' },
      { label: 'Hizmetler', href: '/hizmetler/' },
      { label: s.shortTitle }
    ];
    const relRegions = (s.relatedRegionSlugs || []).map(sl => regionMap.get(sl)).filter(Boolean).slice(0, 6);
    const schemaObj = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          '@id': `${canonical}#service`,
          name: s.title,
          serviceType: s.shortTitle,
          provider: { '@id': `${biz.domain}/#business` },
          areaServed: { '@type': 'City', name: 'İstanbul' }
        },
        p.breadcrumbSchema(bc),
        p.faqSchema(s.faqs)
      ]
    };

    const html = `${p.renderHead({
      title: s.metaTitle,
      description: s.metaDescription,
      canonical,
      heroBase: s.img,
      schemaObj
    })}
${p.renderHeader('services')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(bc)}
        <h1>${p.esc(s.title)}</h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture(s.img, `${s.title} — 7/24 Oto Kurtarıcı`, { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.wrench} ${p.esc(s.shortTitle.toLocaleUpperCase('tr-TR'))}</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 AKTİF</span>
          </div>
          <div class="showcase-badges-bottom">
            <span class="sc-badge">KASKOLU MÜDAHALE</span>
            <span class="sc-badge">SABİT FİYAT</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>TEKNİK OPERASYON</span>
            <span>İSTANBUL 7/24</span>
          </div>
          <p class="hero-lead">${p.esc(s.heroLead)}</p>
          <div class="hero-key-pillars">
            ${s.features.slice(0, 3).map(f => `<span class="pillar-pill">${p.ICONS.check} ${p.esc(f)}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container prose-layout">
      <div class="article-body">
        <article class="prose-article">
          ${s.sections
            .map(sec => `<h2>${p.esc(sec.h2)}</h2>\n          ${sec.paragraphs.map(para => `<p>${p.esc(para)}</p>`).join('\n          ')}`)
            .join('\n          ')}

          <h2>Adım Adım ${p.esc(s.shortTitle)} Sürecimiz</h2>
          <div class="steps-grid" style="margin: 18px 0 28px;">
            ${s.steps
              .map(
                (st, idx) => `<div class="step-card">
              <div class="step-num">0${idx + 1}</div>
              <h3>${p.esc(st.title)}</h3>
              <p>${p.esc(st.desc)}</p>
            </div>`
              )
              .join('\n            ')}
          </div>

          <h2>${p.esc(s.shortTitle)} Sıkça Sorulan Sorular</h2>
          ${p.renderFaqList(s.faqs)}
        </article>
      </div>

      <aside class="sidebar-stack">
        <div class="sidebar-card sidebar-card-navy">
          <h3>7/24 ${p.esc(s.shortTitle)} Hattı</h3>
          <p style="font-size:0.9rem;color:var(--muted-inv);margin-bottom:14px;">İstanbul geneli anında ekip yönlendirmesi ve telefonda kesin sabit fiyat.</p>
          <a href="tel:${biz.phoneHref}" class="btn btn-call" style="width:100%;margin-bottom:10px;" data-call-placement="service_sidebar_call">
            ${p.ICONS.phone}<span>${biz.phoneDisplay}</span>
          </a>
          <button type="button" class="btn btn-wa btn-send-location" style="width:100%;" data-region="İstanbul — ${p.esc(s.shortTitle)}">
            ${p.ICONS.whatsapp}<span>Konum Gönder</span>
          </button>
        </div>

        <div class="sidebar-card">
          <h3>Diğer Hizmetlerimiz</h3>
          <div class="sidebar-links">
            ${services.filter(o => o.slug !== s.slug).slice(0, 6).map(o => `<a href="/hizmetler/${o.slug}.html"><span>${p.esc(o.shortTitle)}</span>${p.ICONS.arrow}</a>`).join('\n            ')}
          </div>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Hizmet Verilen Başlıca Noktalar</span>
        <h2>${p.esc(s.shortTitle)} Aktif Bölgelerimiz</h2>
      </div>
      <div class="regions-grid">
        ${relRegions.map(r => p.renderRegionCard(r, false)).join('\n        ')}
      </div>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions(`İstanbul (${s.shortTitle})`)}`;

    writeOut(`hizmetler/${s.slug}.html`, html);
  }
}

// ============================================================================
// 5. BLOG / SÜRÜCÜ REHBERİ (blog/index.html + blog/[slug].html)
// ============================================================================
function buildBlogPages() {
  const idxCanonical = `${biz.domain}/blog/`;
  const idxBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Sürücü Rehberi' }];
  const blogIdxFaqs = [
    { q: 'Otoyolda aracım arızalandığında ilk yapmam gereken nedir?', a: 'Dörtlü flaşörleri yakın, aracı mümkünse emniyet şeridine çekin, fosforlu yelek giyip 100–150 metre geriye üçgen reflektör koyun ve yolcularla birlikte bariyerin dışına geçin.' },
    { q: 'Otomatik vitesli araç halatla çekilebilir mi?', a: 'Hayır. Otomatik şanzımanlı araçlarda motor çalışmazken yağlama pompası durur; tekerlekler yere basarak çekilirse şanzıman dakikalar içinde ağır hasar görür. Mutlaka kayar kasa platform kullanılmalıdır.' },
    { q: 'Akü takviyesinde ters kutup bağlanırsa ne olur?', a: 'Ters bağlantı araç beyni (ECU), alternatör diyotları ve ana sigortaları yakabilir. Bu yüzden akım korumalı dijital booster cihazı kullanan uzman yol yardım ekibinden destek alınmalıdır.' },
    { q: 'Kapalı otoparkta çekici çağırmadan önce neyi ölçmeliyim?', a: 'Otopark giriş tabelasında yazan tavan yüksekliği (örneğin 2.00 m veya 2.10 m) ve aracın hangi katta olduğunu bildirmeniz alçak tavan kurtarıcı planlaması için yeterlidir.' }
  ];

  const idxHtml = `${p.renderHead({
    title: 'Sürücü Rehberi & Oto Çekici Bilgi Merkezi | 7/24 Oto Kurtarıcı',
    description: 'İstanbul’da araç arızası, otomatik vites çekimi, kapalı otopark kurtarma, otoyol güvenliği, akü takviye ve oto çekici fiyatları hakkında kapsamlı sürücü rehberleri.',
    canonical: idxCanonical,
    heroBase: 'saha-merkez',
    schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(idxBc), p.faqSchema(blogIdxFaqs)] }
  })}
${p.renderHeader('blog')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(idxBc)}
        <h1>Sürücü Rehberi <span class="hero-h1-muted">&amp; Yol Yardım Kılavuzu</span></h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('saha-merkez', '7/24 Oto Kurtarıcı sürücü rehberi', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.compass} BİLGİ MERKEZİ</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 DESTEK</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>6 KAPSAMLI REHBER</span>
            <span>SAHA DENEYİMİ</span>
          </div>
          <p class="hero-lead">Yolda kaldığınızda doğru karar vermenizi sağlayacak teknik kurtarma, güvenlik, akü ve fiyatlandırma rehberleri.</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.shield} Saha Tecrübesi</span>
            <span class="pillar-pill">${p.ICONS.wrench} Teknik Rehber</span>
          </div>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="blog_idx_call">${p.ICONS.phone}<span>${biz.phoneDisplay}</span></a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">${p.ICONS.whatsapp}<span>Konum Gönder</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="blog-grid">
        ${blogPosts
          .map(
            b => `<a href="/blog/${b.slug}.html" class="blog-card">
          <div class="blog-card-media">
            <img src="/images/${p.esc(b.img)}-m.webp" alt="${p.esc(b.title)}" width="400" height="250" loading="lazy" decoding="async">
          </div>
          <div class="blog-card-body">
            <span class="blog-meta">${p.esc(b.category)} &middot; ${p.esc(b.readTime)}</span>
            <h3>${p.esc(b.title)}</h3>
            <p>${p.esc(b.excerpt)}</p>
            <span class="card-link"><span>Yazının Devamını Oku</span>${p.ICONS.arrow}</span>
          </div>
        </a>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">İlk 5 Dakika Kılavuzu</span>
        <h2>Yolda Arıza Anında Güvenlik Adımları</h2>
        <p>Çekici ekibimiz yoldayken can ve mal güvenliğiniz için şu 4 temel kuralı uygulayın.</p>
      </div>
      <div class="steps-grid">
        <div class="step-card"><div class="step-num">01</div><h3>Dörtlüleri Yakın</h3><p>Aracı sağ şerit veya emniyet şeridine alıp tekerlekleri sağa çevirerek güvene alın.</p></div>
        <div class="step-card"><div class="step-num">02</div><h3>Reflektör Yerleştirin</h3><p>Şehir içinde 30 metre, TEM ve E-5 gibi hızlı yollarda en az 100–150 metre geriye üçgen reflektör koyun.</p></div>
        <div class="step-card"><div class="step-num">03</div><h3>Bariyer Dışında Bekleyin</h3><p>Araç içinde oturmak yerine tüm yolcularla birlikte korkulukların dış tarafında güvenli mesafede durun.</p></div>
        <div class="step-card"><div class="step-num">04</div><h3>Canlı Konum Paylaşın</h3><p>WhatsApp konumunuzu ve aracın vites/tekerlek durumunu ileterek doğru donanımlı çekiciyi çağırın.</p></div>
      </div>
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Kurumsal Standartlar</span>
        <h2>Neden 7/24 Oto Kurtarıcı?</h2>
      </div>
      ${p.renderWhyUsGrid()}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Sık Karşılaşılan Durumlar</span>
        <h2>Yol Yardım Hakkında Sıkça Sorulanlar</h2>
      </div>
      ${p.renderFaqList(blogIdxFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions('İstanbul')}`;

  writeOut('blog/index.html', idxHtml);

  for (const b of blogPosts) {
    const canonical = `${biz.domain}/blog/${b.slug}.html`;
    const bc = [
      { label: 'Ana Sayfa', href: '/' },
      { label: 'Sürücü Rehberi', href: '/blog/' },
      { label: b.title }
    ];
    const relServices = (b.relatedServiceSlugs || []).map(sl => serviceMap.get(sl)).filter(Boolean);
    const relRegions = (b.relatedRegionSlugs || []).map(sl => regionMap.get(sl)).filter(Boolean);

    const schemaObj = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: b.title,
          description: b.metaDescription,
          image: `${biz.domain}/images/${b.img}.webp`,
          datePublished: b.date,
          dateModified: b.date,
          author: { '@id': `${biz.domain}/#business` },
          publisher: { '@id': `${biz.domain}/#business` },
          mainEntityOfPage: canonical
        },
        p.breadcrumbSchema(bc),
        p.faqSchema(b.faqs)
      ]
    };

    const html = `${p.renderHead({
      title: b.metaTitle,
      description: b.metaDescription,
      canonical,
      heroBase: b.img,
      schemaObj
    })}
${p.renderHeader('blog')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(bc)}
        <h1>${p.esc(b.title)}</h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture(b.img, b.title, { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.esc(b.category.toLocaleUpperCase('tr-TR'))}</span>
            <span class="sc-badge"><span class="sc-dot"></span> ${p.esc(b.readTime.toLocaleUpperCase('tr-TR'))}</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>${p.esc(b.category)}</span>
            <span>${p.esc(b.readTime)}</span>
          </div>
          <p class="hero-lead">${p.esc(b.excerpt)}</p>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="blog_hero_call">${p.ICONS.phone}<span>${biz.phoneDisplay}</span></a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">${p.ICONS.whatsapp}<span>Konum Gönder</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container prose-layout">
      <div class="article-body">
        <article class="prose-article">
          <div class="toc-box">
            <strong>İçindekiler</strong>
            <ul>
              ${b.sections.map(s => `<li><a href="#${p.esc(s.id)}">${p.esc(s.h2)}</a></li>`).join('\n              ')}
            </ul>
          </div>

          ${b.callout ? `<div class="callout-box"><strong>${p.esc(b.callout.title)}</strong><p>${p.esc(b.callout.text)}</p></div>` : ''}

          ${b.sections
            .map(
              s => `<h2 id="${p.esc(s.id)}">${p.esc(s.h2)}</h2>
          ${s.paragraphs.map(para => `<p>${p.esc(para)}</p>`).join('\n          ')}`
            )
            .join('\n          ')}

          ${b.table ? `<div class="table-wrap"><table class="data-table"><thead><tr>${b.table.headers.map(h => `<th>${p.esc(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map(row => `<tr>${row.map(c => `<td>${p.esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}

          <h2>Sıkça Sorulan Sorular</h2>
          ${p.renderFaqList(b.faqs)}
        </article>
      </div>

      <aside class="sidebar-stack">
        <div class="sidebar-card sidebar-card-navy">
          <h3>Acil Çekici mi Lazım?</h3>
          <p style="font-size:0.9rem;color:var(--muted-inv);margin-bottom:14px;">İstanbul geneli 10–15 dakikada kaskolu kayar kasa yönlendirmesi.</p>
          <a href="tel:${biz.phoneHref}" class="btn btn-call" style="width:100%;margin-bottom:10px;" data-call-placement="blog_sidebar_call">${p.ICONS.phone}<span>${biz.phoneDisplay}</span></a>
          <button type="button" class="btn btn-wa btn-send-location" style="width:100%;" data-region="İstanbul">${p.ICONS.whatsapp}<span>Konum Gönder</span></button>
        </div>

        <div class="sidebar-card">
          <h3>İlgili Hizmetler</h3>
          <div class="sidebar-links">
            ${relServices.map(s => `<a href="/hizmetler/${s.slug}.html"><span>${p.esc(s.shortTitle)}</span>${p.ICONS.arrow}</a>`).join('\n            ')}
          </div>
        </div>

        <div class="sidebar-card">
          <h3>İlgili Bölgeler</h3>
          <div class="sidebar-links">
            ${relRegions.map(r => `<a href="/bolgeler/${r.slug}-oto-cekici.html"><span>${p.esc(r.name)} Çekici</span>${p.ICONS.arrow}</a>`).join('\n            ')}
          </div>
        </div>
      </aside>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions('İstanbul')}`;

    writeOut(`blog/${b.slug}.html`, html);
  }
}

// ============================================================================
// 6. STATİK KURUMSAL SAYFALAR (galeri, hakkimizda, iletisim, gizlilik, 404)
// ============================================================================
function buildStaticPages() {
  const galBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Galeri' }];
  const galFaqs = [
    { q: 'Galerideki fotoğraflar gerçek operasyonlara mı ait?', a: 'Evet. Kayar kasa yükleme, kapalı otopark çıkışı, ahtapot vinçli kurtarma ve otoyol sevk operasyonlarımızdan sahada çekilmiş karelerdir.' },
    { q: 'Yükleme sırasında aracın tamponu veya alt muhafazası sürter mi?', a: 'Sıfır eğime yaklaşan hidrolik kayar kasa açısı ve gerektiğinde kullanılan uzatma takozları sayesinde spor ve alçak şasili araçlar sürtme olmadan yüklenir.' },
    { q: 'Araç platform üzerinde kaç noktadan sabitlenir?', a: 'Her araç jant ve lastik yüzeyine zarar vermeyen 4 adet yüksek dayanımlı gerdirme spanzeti ile 4 tekerlekten kilitlenerek taşınır.' },
    { q: 'Yükleme öncesi araç durumu kayıt altına alınıyor mu?', a: 'İhtiyaç halinde araç teslim alım anında şoförlerimiz tarafından durum kontrolü yapılarak kaskolu taşıma protokolü eksiksiz uygulanır.' }
  ];
  writeOut(
    'galeri.html',
    `${p.renderHead({
      title: 'Saha Operasyon Galerisi | 7/24 Oto Kurtarıcı İstanbul',
      description: '7/24 Oto Kurtarıcı kayar kasa, ahtapot vinç, kapalı otopark, motosiklet ve otoyol araç kurtarma operasyonlarından gerçek saha fotoğrafları.',
      canonical: `${biz.domain}/galeri.html`,
      heroBase: 'ahtapot-cekici',
      schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(galBc), p.faqSchema(galFaqs)] }
    })}
${p.renderHeader('gallery')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(galBc)}
        <h1>Gerçek Saha <span class="hero-h1-muted">Operasyonları Galerisi</span></h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('ahtapot-cekici', '7/24 Oto Kurtarıcı ahtapot vinçli araç kurtarma', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.truck} FİLO OPERASYONLARI</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 AKTİF</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>12 OPERASYON KARESİ</span>
            <span>SIFIR HASAR</span>
          </div>
          <p class="hero-lead">İstanbul Anadolu ve Avrupa Yakası’nda gerçekleştirdiğimiz kayar kasa, ahtapot vinç, kapalı otopark ve otoyol kurtarma operasyonlarından kareler.</p>
          <div class="hero-key-pillars">
            <span class="pillar-pill">${p.ICONS.truck} Kayar Kasa</span>
            <span class="pillar-pill">${p.ICONS.shield} 4 Nokta Kilitleme</span>
          </div>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="gallery_hero_call">${p.ICONS.phone}<span>${biz.phoneDisplay}</span></a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">${p.ICONS.whatsapp}<span>Konum Gönder</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Fotoğraf Arşivi</span>
        <h2>12 Farklı Operasyon Kategorisi</h2>
        <p>Tam ekran incelemek için herhangi bir operasyon karesine tıklayın.</p>
      </div>
      ${p.renderGalleryGrid(12)}
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Hasarsız Yükleme Standardı</span>
        <h2>Nasıl Çalışıyoruz?</h2>
      </div>
      ${p.renderHowWeWork('İstanbul')}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Filo Ekipman Standartları</span>
        <h2>Neden Biz ve Donanım Güvencelerimiz</h2>
      </div>
      ${p.renderWhyUsGrid()}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Güvenlik &amp; Taşıma</span>
        <h2>Galeri ve Yükleme Güvenliği SSS</h2>
      </div>
      ${p.renderFaqList(galFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderLightbox()}
${p.renderStickyActions('İstanbul')}`
  );

  // --- HAKKIMIZDA (hakkimizda.html — 8 Mandatory Blocks) ---
  const aboutBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Hakkımızda' }];
  const aboutFaqs = [
    { q: 'Araç taşıma sırasında kasko teminatı geçerli mi?', a: 'Evet. Platforma yükleme anından araç teslimine kadar tüm operasyonlarımız taşıma emtia kaskosu kapsamındadır.' },
    { q: 'Telefonda verilen fiyat araç yüklendikten sonra değişir mi?', a: 'Kesinlikle hayır. Konum, mesafe ve araç durumu teyit edildikten sonra verilen sabit fiyat haricinde ek bedel çıkarılmaz.' },
    { q: 'Şirket araçları ve filo müşterileri için fatura kesiyor musunuz?', a: 'Evet. Kurumsal firmalar, kiralama filoları ve kasko dosyaları için resmi KDV’li e-fatura / fatura düzenlenir ve mobil POS ile ödeme alınır.' },
    { q: 'Gece 03:00 veya resmi bayram günlerinde hizmet alabilir miyim?', a: 'Filomuz gerçek nöbetçi vardiya sistemiyle çalışır; gece saatlerinde ve tüm resmi tatillerde ortalama 10–15 dakikada sevk sağlanır.' },
    { q: 'Hangi yetki ve güvenlik standartlarıyla taşımacılık yapıyorsunuz?', a: 'Tüm kurtarıcı araçlarımız yasal taşımacılık yetki belgelerine, periyodik hidrolik bakım kayıtlarına ve tam yol güvenlik ekipmanlarına sahiptir.' }
  ];
  const fleetCards = [
    { title: 'Hidrolik Kayar Kasa Çekiciler', desc: 'Binek, SUV, elektrikli ve düşük şasili spor araçlar için düşük eğimli, sıfır sürtme garantili hidrolik platformlar.' },
    { title: 'Ahtapot & Vinç Donanımlı Kurtarıcılar', desc: 'Tekerleği dönmeyen, şanzımanı kilitli veya kaldırıma sıkışmış araçlar için 4 tekerlek askılı vinçli kurtarma.' },
    { title: 'Alçak Tavanlı Kapalı Otopark Araçları', desc: 'AVM, plaza ve rezidansların 2.00 metre tavanlı kapalı garajlarından sorunsuz çıkış sağlayan kompakt kurtarıcılar.' },
    { title: 'Ticari & Ağır Hizmet Taşıyıcıları', desc: 'Minibüs, panelvan, kamyonet ve uzun şasili ticari filo araçları için yüksek tonajlı platform kurtarıcılar.' },
    { title: 'Mobil Yol Yardım & Dijital Akü Booster', desc: '12V/24V akım korumalı dijital akü takviye cihazları ve yerinde stepne/lastik değişim donanımı.' }
  ];

  writeOut(
    'hakkimizda.html',
    `${p.renderHead({
      title: 'Hakkımızda & Kurumsal Filomuz | 7/24 Oto Kurtarıcı İstanbul',
      description: '7/24 Oto Kurtarıcı kurumsal geçmişi, İstanbul 100 bölge nöbetçi çekici filosu, taşıma kaskosu, sabit fiyat ilkesi ve modern kurtarıcı ekipman standartları.',
      canonical: `${biz.domain}/hakkimizda.html`,
      heroBase: 'hero-istanbul',
      schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(aboutBc), p.faqSchema(aboutFaqs)] }
    })}
${p.renderHeader('about')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      ${p.renderBreadcrumb(aboutBc)}
      <h1>Hakkımızda — <span class="hero-h1-muted">İstanbul 7/24 Lisanslı Çekici Filosu</span></h1>
      <p style="margin-top:14px;max-width:66ch;color:var(--muted);">Ümraniye merkezli operasyon ağımızla Anadolu ve Avrupa Yakası’nda 100 bölgede dürüst esnaflık, telefonda sabit fiyat ve sıfır hasar ilkesiyle hizmet veriyoruz.</p>
      <div class="corp-stats">
        <div class="corp-stat"><strong>10–15 Dk</strong><span>Ortalama İntikal Süresi</span></div>
        <div class="corp-stat"><strong>100 Bölge</strong><span>7/24 Nöbetçi Kapsama</span></div>
        <div class="corp-stat"><strong>%100</strong><span>Kaskolu Araç Taşıma</span></div>
        <div class="corp-stat"><strong>7/24</strong><span>Kesintisiz Saha Kadrosu</span></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container why-split">
      <div>
        <span class="section-kicker">Kurumsal Hikaye &amp; Biz Kimiz?</span>
        <h2 style="font-size:1.95rem;margin:8px 0 14px;">İstanbul Yollarında Güvenilir, Şeffaf ve Hızlı Kurtarma Ortağınız</h2>
        <p>7/24 Oto Kurtarıcı, İstanbul’un yoğun trafiğinde arıza veya kaza yaşayan sürücülerin belirsiz fiyatlar ve uzun bekleyişlerle mağdur olmasını önlemek için kurulmuştur. Anadolu Yakası başta olmak üzere İstanbul’un her iki yakasında stratejik kavşaklara konuşlanan nöbetçi filomuz, çağrı alındığı anda en yakın aracı sevk eder.</p>
        <p>Sektördeki yıllara dayanan saha tecrübemizle yeni nesil elektrikli araçlardan düşük tamponlu spor otomobillere, kapalı AVM garajlarından otoyol emniyet şeritlerine kadar her senaryoya uygun teknik donanım yatırımı yapıyoruz. Bizim için her araç kendi aracımız kadar değerlidir.</p>
      </div>
      <div class="why-visual">
        <img src="/images/luks-tasima.webp" alt="7/24 Oto Kurtarıcı profesyonel filo ve ekip" width="800" height="600" loading="lazy" decoding="async">
        <div class="why-stat-box">
          <strong>12+ Yıllık Saha Tecrübesi</strong>
          <span>İstanbul Anadolu &amp; Avrupa Yakası Uzmanlığı</span>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Donanım Altyapımız</span>
        <h2>Modern Araç Filomuz (5 Uzmanlık Sınıfı)</h2>
      </div>
      <div class="regions-grid">
        ${fleetCards
          .map(
            fc => `<div class="step-card">
          <div class="why-ico">${p.ICONS.truck}</div>
          <h3>${p.esc(fc.title)}</h3>
          <p>${p.esc(fc.desc)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-carbon section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Standart Operasyon</span>
        <h2>4 Aşamalı Çekici Sürecimiz</h2>
      </div>
      ${p.renderHowWeWork('İstanbul')}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Kurumsal Taahhütlerimiz</span>
        <h2>Müşteri Güvencelerimiz ve Standartlarımız</h2>
      </div>
      ${p.renderWhyUsGrid()}
    </div>
  </section>

  <section class="section section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Sahadan Kareler</span>
        <h2>Gerçek Saha Operasyonları Önizlemesi</h2>
      </div>
      ${p.renderGalleryGrid(4)}
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Kurumsal SSS</span>
        <h2>Kasko, Faturalandırma ve Hizmet Standartları</h2>
      </div>
      ${p.renderFaqList(aboutFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderLightbox()}
${p.renderStickyActions('İstanbul')}`
  );

  // --- İLETİŞİM (iletisim.html) ---
  const contactBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'İletişim' }];
  const contactFaqs = [
    { q: 'Telefon hattınız gece de aktif mi?', a: 'Evet, 0543 604 45 99 numaralı acil hattımız haftanın 7 günü, 24 saat canlı operatör tarafından yanıtlanır.' },
    { q: 'WhatsApp üzerinden konum gönderdiğimde ne kadar sürede dönüş yapılır?', a: 'Konumunuz düştüğü anda en yakın nöbetçi çekicinin varış dakikası ve sabit fiyat bilgisi dakikalar içinde size iletilir.' }
  ];
  writeOut(
    'iletisim.html',
    `${p.renderHead({
      title: 'İletişim & 7/24 Acil Çekici Hattı | 7/24 Oto Kurtarıcı',
      description: '7/24 Oto Kurtarıcı telefon (0543 604 45 99), WhatsApp canlı konum hattı, e-posta (info@724otokurtarici.com) ve İstanbul Ümraniye merkez konumu.',
      canonical: `${biz.domain}/iletisim.html`,
      heroBase: 'saha-istasyon',
      schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(contactBc), p.faqSchema(contactFaqs)] }
    })}
${p.renderHeader('contact')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      <div class="hero-editorial-head">
        ${p.renderBreadcrumb(contactBc)}
        <h1>7/24 Acil Çekici <span class="hero-h1-muted">İletişim &amp; Konum</span></h1>
      </div>
      <div class="hero-grid">
        <div class="showcase-card">
          ${p.renderPicture('saha-istasyon', '7/24 Oto Kurtarıcı acil iletişim hattı', { eager: true })}
          <div class="showcase-badges-top">
            <span class="sc-badge">${p.ICONS.phone} CANLI OPERATÖR</span>
            <span class="sc-badge"><span class="sc-dot"></span> 7/24 AÇIK</span>
          </div>
        </div>
        <div class="hero-bento-panel">
          <div class="hero-telemetry">
            <span>${biz.phoneDisplay}</span>
            <span>ÜMRANİYE / İSTANBUL</span>
          </div>
          <p class="hero-lead">İstanbul Anadolu ve Avrupa Yakası’nda anında nöbetçi çekici yönlendirmesi için hemen arayın veya WhatsApp üzerinden konumunuzu paylaşın.</p>
          <div class="hero-desktop-actions">
            <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="contact_hero_call">${p.ICONS.phone}<span>${biz.phoneDisplay} — Hemen Ara</span></a>
            <button type="button" class="btn btn-wa btn-send-location" data-region="İstanbul">${p.ICONS.whatsapp}<span>WhatsApp Konum Gönder</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container contact-grid">
      <div class="contact-card">
        <h2 style="font-size:1.45rem;">Doğrudan İletişim Kanalları</h2>
        <div class="contact-row">
          <div class="contact-row-ico">${p.ICONS.phone}</div>
          <div>
            <strong>7/24 Acil Telefon</strong>
            <p><a href="tel:${biz.phoneHref}" data-call-placement="contact_card_tel">${biz.phoneDisplay}</a></p>
          </div>
        </div>
        <div class="contact-row">
          <div class="contact-row-ico">${p.ICONS.whatsapp}</div>
          <div>
            <strong>WhatsApp Konum Hattı</strong>
            <p><button type="button" class="btn-send-location" data-region="İstanbul" style="background:none;border:0;padding:0;color:#16A34A;font-weight:700;cursor:pointer;font-size:0.95rem;">Tek Tıkla Konum Gönder (${biz.phoneDisplay})</button></p>
          </div>
        </div>
        <div class="contact-row">
          <div class="contact-row-ico">${p.ICONS.mail}</div>
          <div>
            <strong>Kurumsal E-posta</strong>
            <p><a href="mailto:${biz.email}">${biz.email}</a></p>
          </div>
        </div>
        <div class="contact-row">
          <div class="contact-row-ico">${p.ICONS.pin}</div>
          <div>
            <strong>Merkez Adres</strong>
            <p>${p.esc(biz.address.full)}</p>
          </div>
        </div>
        <div class="contact-row">
          <div class="contact-row-ico">${p.ICONS.clock}</div>
          <div>
            <strong>Çalışma Saatleri</strong>
            <p>Pazartesi – Pazar: 00:00 – 23:59 (7/24 Kesintisiz)</p>
          </div>
        </div>
      </div>

      <div class="map-facade">
        <h3>7/24 Oto Kurtarıcı Konum Haritası</h3>
        <p>${p.esc(biz.address.full)} merkezli filomuzun İstanbul kapsama haritasını görüntüleyin.</p>
        <button type="button" class="btn btn-call load-map-btn" data-map-src="${p.esc(biz.address.mapsEmbed)}">
          ${p.ICONS.pin}
          <span>Google Haritayı Yükle</span>
        </button>
      </div>
    </div>
  </section>

  <section class="section section-tint section-lazy">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">İletişim SSS</span>
        <h2>Sıkça Sorulanlar</h2>
      </div>
      ${p.renderFaqList(contactFaqs)}
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions('İstanbul')}`
  );

  // --- GİZLİLİK & KVKK ---
  const privBc = [{ label: 'Ana Sayfa', href: '/' }, { label: 'Gizlilik & KVKK Politikası' }];
  writeOut(
    'gizlilik-politikasi.html',
    `${p.renderHead({
      title: 'Gizlilik, Çerez ve KVKK Politikası | 7/24 Oto Kurtarıcı',
      description: '7/24 Oto Kurtarıcı (724otokurtarici.com) kişisel verilerin korunması (KVKK), gizlilik ve çerez politikası aydınlatma metni.',
      canonical: `${biz.domain}/gizlilik-politikasi.html`,
      heroBase: 'hero-istanbul',
      schemaObj: { '@context': 'https://schema.org', '@graph': [p.breadcrumbSchema(privBc)] }
    })}
${p.renderHeader('')}
<main id="main-content">
  <section class="hero-section">
    <div class="container">
      ${p.renderBreadcrumb(privBc)}
      <h1>Gizlilik, KVKK <span class="hero-h1-muted">ve Çerez Politikası</span></h1>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <article class="prose-article" style="max-width:860px;">
        <h2>1. Genel Bilgilendirme</h2>
        <p>Bu gizlilik politikası, <strong>${p.esc(biz.brandName)}</strong> tarafından işletilen <strong>${p.esc(biz.domain)}</strong> internet sitesi üzerinden veya telefon (${biz.phoneDisplay}) ve WhatsApp kanalları aracılığıyla paylaşılan bilgilerin hangi amaçlarla kullanıldığını ve nasıl korunduğunu açıklar.</p>

        <h2>2. Toplanan Bilgiler ve Kullanım Amaçları</h2>
        <p>Acil oto çekici ve yol yardım talebinizin karşılanabilmesi için yalnızca hizmetin ifasına yönelik bilgiler (telefon numarası, konum bilgisi, araç marka/model ve faturalandırma talep edilirse fatura bilgileri) kullanılır. Bu veriler; en yakın çekici aracın sevk edilmesi, sabit fiyat teyidi, güvenli taşıma operasyonunun tamamlanması ve yasal faturalandırma yükümlülüklerinin yerine getirilmesi dışında hiçbir amaçla kullanılmaz.</p>

        <h2>3. Kişisel Verilerin Korunması (6698 Sayılı KVKK)</h2>
        <p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında kişisel verileriniz üçüncü kişilere satılmaz, kiralanmaz veya izinsiz pazarlama faaliyetlerinde kullanılmaz. Verileriniz yalnızca kanunen yetkili kamu kurumlarının talebi veya sigorta/kasko süreçlerinde sizin açık yönlendirmeniz halinde paylaşılır.</p>

        <h2>4. Çerezler (Cookies) ve Analitik Araçlar</h2>
        <p>Web sitemizde sayfa performansını ölçmek, reklam tıklama güvenliğini sağlamak ve kullanıcı deneyimini iyileştirmek amacıyla temel teknik çerezler ve anonimleştirilmiş ölçümleme araçları kullanılabilir. Tarayıcı ayarlarınızdan çerez tercihlerinizi dilediğiniz zaman değiştirebilirsiniz.</p>

        <h2>5. İletişim ve Veri Talepleri</h2>
        <p>Gizlilik politikamız veya verilerinizin güncellenmesi/silinmesi ile ilgili tüm talepleriniz için <strong><a href="mailto:${biz.email}">${biz.email}</a></strong> e-posta adresinden veya <strong><a href="tel:${biz.phoneHref}">${biz.phoneDisplay}</a></strong> numaralı hattımızdan bizimle iletişime geçebilirsiniz.</p>
        <p><strong>Adres:</strong> ${p.esc(biz.address.full)}</p>
      </article>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions('İstanbul')}`
  );

  // --- 404 ---
  writeOut(
    '404.html',
    `${p.renderHead({
      title: 'Sayfa Bulunamadı | 7/24 Oto Kurtarıcı',
      description: 'Aradığınız sayfa bulunamadı. İstanbul 7/24 acil oto çekici için 0543 604 45 99 numarasından hemen ulaşabilirsiniz.',
      canonical: null,
      heroBase: null,
      noindex: true
    })}
${p.renderHeader('')}
<main id="main-content">
  <section class="section" style="text-align:center;padding:80px 0;">
    <div class="container" style="max-width:640px;">
      <span class="section-kicker">404 // Sayfa Bulunamadı</span>
      <h1 style="font-size:2.3rem;margin:10px 0 14px;">Aradığınız Sayfa Taşınmış Olabilir</h1>
      <p style="margin-bottom:24px;">Yolda kaldıysanız vakit kaybetmeden 7/24 nöbetçi hattımızı arayabilir veya ana sayfaya dönebilirsiniz.</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;">
        <a href="tel:${biz.phoneHref}" class="btn btn-call" data-call-placement="404_call">${p.ICONS.phone}<span>${biz.phoneDisplay} — Hemen Ara</span></a>
        <a href="/" class="btn btn-outline"><span>Ana Sayfaya Dön</span>${p.ICONS.arrow}</a>
      </div>
    </div>
  </section>
</main>
${p.renderFooter(services, regions)}
${p.renderStickyActions('İstanbul')}`
  );
}

buildHome();
buildRegionsIndex();
buildRegionPages();
buildServicesPages();
buildBlogPages();
buildStaticPages();

console.log(`✅ Generated full 2026 editorial site: 1 Home + ${regions.length} Regions + ${services.length} Services + ${blogPosts.length} Blog Posts + 8 Index/Static Pages = ${1 + regions.length + services.length + blogPosts.length + 8} HTML pages.`);
