'use strict';

const biz = require('../data/business');

const ICONS = {
  phone: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24 11.72 11.72 0 003.68.59 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.72 11.72 0 00.59 3.68 1 1 0 01-.24 1.02l-2.23 2.09z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 012.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.01-1.24-.74-.66-1.25-1.48-1.39-1.73-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.43.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`,
  chevron: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>`,
  star: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
  card: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  wrench: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`
};

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPicture(imgBase, alt, opts = {}) {
  const eager = Boolean(opts.eager);
  const w = opts.width || 800;
  const h = opts.height || 600;
  const cls = opts.className ? ` class="${opts.className}"` : '';
  const loadAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<picture>
    <source media="(max-width: 768px)" srcset="/images/${esc(imgBase)}-m.webp" type="image/webp">
    <img src="/images/${esc(imgBase)}.webp" alt="${esc(alt)}" width="${w}" height="${h}" ${loadAttr} decoding="async"${cls}>
  </picture>`;
}

function renderBreadcrumb(items) {
  const html = items
    .map((it, idx) => {
      if (idx === items.length - 1) {
        return `<span class="bc-current" aria-current="page">${esc(it.label)}</span>`;
      }
      return `<a href="${it.href}">${esc(it.label)}</a><span class="bc-sep" aria-hidden="true">/</span>`;
    })
    .join('');
  return `<nav class="breadcrumb" aria-label="Sayfa Konumu">${html}</nav>`;
}

function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.label,
      ...(it.href ? { item: `${biz.domain}${it.href}` } : {})
    }))
  };
}

function faqSchema(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
}

function renderFaqList(faqs) {
  return `<div class="faq-list">
    ${faqs
      .map(
        (f, i) => `<div class="faq-item${i === 0 ? ' open' : ''}">
      <button type="button" class="faq-btn" aria-expanded="${i === 0 ? 'true' : 'false'}">
        <span>${esc(f.q)}</span>
        ${ICONS.chevron}
      </button>
      <div class="faq-ans">${esc(f.a)}</div>
    </div>`
      )
      .join('\n    ')}
  </div>`;
}

function renderHead({
  title,
  description,
  canonical,
  heroBase = 'vitrin-mclaren-taycan',
  schemaObj = null,
  noindex = false,
  geoPlace = 'İstanbul',
  geoLat = biz.address.lat,
  geoLng = biz.address.lng
}) {
  const adsConfig = JSON.stringify({
    brandName: biz.brandName,
    whatsappNumber: biz.whatsappNumber,
    ga4Id: biz.analytics.ga4Id,
    adsId: biz.analytics.adsId,
    adsCallConversion: biz.analytics.adsCallConversion,
    adsWhatsappConversion: biz.analytics.adsWhatsappConversion
  });

  const fontsUrl = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@600;700&display=swap';
  const robots = noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const heroDesktop = heroBase ? `/images/${heroBase}.webp` : null;
  const heroMobile = heroBase ? `/images/${heroBase}-m.webp` : null;
  const ogImg = `${biz.domain}${heroDesktop || '/images/vitrin-mclaren-taycan.webp'}`;
  const gscMeta = biz.analytics.searchConsoleVerification
    ? `\n  <meta name="google-site-verification" content="${esc(biz.analytics.searchConsoleVerification)}">`
    : '';

  let finalSchema = schemaObj;
  if (schemaObj && canonical && !noindex && Array.isArray(schemaObj['@graph'])) {
    finalSchema = {
      ...schemaObj,
      '@graph': [
        ...schemaObj['@graph'],
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: title,
          description,
          inLanguage: 'tr-TR',
          isPartOf: { '@id': `${biz.domain}/#website` },
          about: { '@id': `${biz.domain}/#business` },
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['h1', '.hero-lead', '.prose-article h2', '.faq-ans']
          }
        }
      ]
    };
  }

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${robots}">${gscMeta}
  ${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n  <link rel="alternate" hreflang="tr" href="${esc(canonical)}">\n  <link rel="alternate" hreflang="x-default" href="${esc(canonical)}">` : ''}
  <meta name="theme-color" content="#0C0D10">
  <meta name="geo.region" content="TR-34">
  <meta name="geo.placename" content="${esc(geoPlace)}, İstanbul">
  <meta name="geo.position" content="${geoLat};${geoLng}">
  <meta name="ICBM" content="${geoLat}, ${geoLng}">

  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  ${canonical ? `<meta property="og:url" content="${esc(canonical)}">` : ''}
  <meta property="og:image" content="${esc(ogImg)}">
  <meta property="og:image:width" content="800">
  <meta property="og:image:height" content="600">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:site_name" content="${esc(biz.brandName)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImg)}">

  <link rel="icon" type="image/svg+xml" href="/images/logo.svg">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs Information">
  ${heroMobile ? `<link rel="preload" as="image" href="${heroMobile}" media="(max-width: 768px)" fetchpriority="high">` : ''}
  ${heroDesktop ? `<link rel="preload" as="image" href="${heroDesktop}" media="(min-width: 769px)" fetchpriority="high">` : ''}

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${fontsUrl}" media="print" onload="this.media='all'">
  <noscript><link rel="stylesheet" href="${fontsUrl}"></noscript>
  <link rel="stylesheet" href="/css/style.css?v=8">
  <script data-gp-prelock="1">(function(){try{var q=location.search||'';if(!q)return;if(/adsbot|googlebot|google-adwords|lighthouse|pagespeed|google-safety|googleother|googleproducer|google-inspectiontool|bingbot|applebot/i.test(navigator.userAgent||''))return;var pv=/(?:[?&])gp_red_preview=1(?:&|$)/.test(q),pd=/(?:[?&])(?:gclid|wbraid|gbraid|gad_source)=|(?:[?&])utm_medium=cpc(?:&|$)/i.test(q),lk=pv;if(!lk&&pd){var st=JSON.parse(localStorage.getItem('gp_guard_st90_${biz.adsGuardSiteId}')||'null');if(st){var n=Date.now(),s90=(st.stamps||[]).filter(function(t){return n-t<7776e6}),s30=s90.filter(function(t){return n-t<=2592e6}),pS='';try{pS=sessionStorage.getItem('gp_guard_last_gclid_${biz.adsGuardSiteId}')||''}catch(e){}var m=q.match(/[?&](?:gclid|wbraid|gbraid)=([^&]+)/),cS=m?decodeURIComponent(m[1]):(location.pathname+':'+q),rld=Boolean(pS&&pS===cS),ht=Boolean(st.telAt&&n-st.telAt<=864e5&&(s90.length+(rld?0:1))<3);if(!ht&&(st.redLocked||(!rld&&(s30.length>=2||(s30.length>=1&&st.lastFastBounce)))))lk=true}}if(lk){var s=document.createElement('style');s.id='gp-prelock';s.textContent='html,body{background:#09090b!important;overflow:hidden!important}body>*{visibility:hidden!important}';document.head.appendChild(s);setTimeout(function(){var x=document.getElementById('gp-prelock');if(x&&!document.getElementById('gp-forensic-root'))x.remove()},2500)}}catch(e){}})();</script>
  <script>window.__SITE_ADS__=${adsConfig};</script>${biz.analytics.adsId || biz.analytics.ga4Id ? `
  <script async src="https://www.googletagmanager.com/gtag/js?id=${esc(biz.analytics.adsId || biz.analytics.ga4Id)}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
      region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB'],
      wait_for_update: 500
    });
    gtag('consent', 'default', {
      ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted',
      wait_for_update: 500
    });
    window.updateConsent = function (granted) {
      var st = granted ? 'granted' : 'denied';
      gtag('consent', 'update', { ad_storage: st, ad_user_data: st, ad_personalization: st, analytics_storage: st });
      try { localStorage.setItem('gp_cookie_consent', st); } catch (e) {}
    };
    try {
      var savedC = localStorage.getItem('gp_cookie_consent');
      if (savedC === 'granted' || savedC === 'denied') window.updateConsent(savedC === 'granted');
    } catch (e) {}
    gtag('js', new Date());${biz.analytics.ga4Id ? `\n    gtag('config', '${esc(biz.analytics.ga4Id)}', { anonymize_ip: true });` : ''}${biz.analytics.adsId ? `\n    gtag('config', '${esc(biz.analytics.adsId)}');` : ''}
  </script>` : ''}
  ${finalSchema ? `<script type="application/ld+json">${JSON.stringify(finalSchema)}</script>` : ''}
</head>
<body data-theme="${esc(biz.themeId)}">`;
}

function renderHeader(activeKey = 'home', regionCtx = null) {
  const title = regionCtx
    ? `${regionCtx.name.toLocaleUpperCase('tr-TR')} ÇEKİCİ`
    : biz.brandName.toLocaleUpperCase('tr-TR');
  const sub = regionCtx
    ? `7/24 ${regionCtx.name} Nöbetçi Filosu`
    : biz.tagline;

  const navLinks = [
    { key: 'home', href: '/', label: 'Ana Sayfa' },
    { key: 'services', href: '/hizmetler/', label: 'Hizmetler' },
    { key: 'regions', href: '/bolgeler/', label: 'Bölgeler' },
    { key: 'gallery', href: '/galeri.html', label: 'Galeri' },
    { key: 'blog', href: '/blog/', label: 'Rehber' },
    { key: 'about', href: '/hakkimizda.html', label: 'Hakkımızda' },
    { key: 'contact', href: '/iletisim.html', label: 'İletişim' }
  ];

  const desktopHtml = navLinks
    .map(l => `<a href="${l.href}"${activeKey === l.key ? ' class="active" aria-current="page"' : ''}>${l.label}</a>`)
    .join('\n      ');

  const mobileHtml = navLinks
    .map(l => `<a href="${l.href}"${activeKey === l.key ? ' class="active" aria-current="page"' : ''}><span>${l.label}</span>${ICONS.arrow}</a>`)
    .join('\n    ');

  return `
<a class="skip-link" href="#main-content">Ana içeriğe geç</a>
<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="brand-link" aria-label="${esc(title)} Ana Sayfa">
      <img src="/images/logo.svg" alt="${esc(biz.brandName)} Logo" class="brand-logo" width="40" height="40">
      <div class="brand-text">
        <span class="brand-name">${esc(title)}</span>
        <span class="brand-sub">${esc(sub)}</span>
      </div>
    </a>
    <nav class="main-nav" aria-label="Ana Menü">
      ${desktopHtml}
    </nav>
    <div class="header-actions">
      <a href="tel:${biz.phoneHref}" class="header-call-btn" data-call-placement="header_nav">
        ${ICONS.phone}
        <span>${biz.phoneDisplay}</span>
      </a>
      <button type="button" id="menu-toggle" class="menu-toggle-btn" aria-label="Menüyü Aç" aria-expanded="false" aria-controls="mobile-drawer">
        ${ICONS.menu}
      </button>
    </div>
  </div>
</header>
<nav id="mobile-drawer" class="mobile-drawer" aria-label="Mobil Menü">
  <div class="mobile-drawer-inner">
    ${mobileHtml}
  </div>
  <div class="mobile-drawer-foot">
    <strong>7/24 Oto Kurtarıcı — İstanbul Filosu</strong>
    <span>Anadolu &amp; Avrupa Yakası · 100 Bölge 7/24 Nöbetçi</span>
  </div>
</nav>`;
}

function renderFooter(services, regions) {
  const topServices = services.slice(0, 6);
  const featuredSlugs = ['umraniye', 'kadikoy', 'atasehir', 'pendik', 'kaynarca', 'uskudar'];
  const topRegions = featuredSlugs
    .map(sl => regions.find(r => r.slug === sl))
    .filter(Boolean);

  return `
<footer id="site-footer" class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="f-brand">
        <a href="/" class="f-brand-head" aria-label="${esc(biz.brandName)} Ana Sayfa">
          <img src="/images/logo.svg" alt="${esc(biz.brandName)}" width="40" height="40" loading="lazy">
          <div>
            <span class="f-brand-name">${esc(biz.brandName)}</span>
            <span class="f-brand-sub">7/24 İstanbul Profesyonel Oto Çekici &amp; Kurtarma</span>
          </div>
        </a>
        <p class="f-brand-desc">Anadolu ve Avrupa Yakası’nda 100 bölge, TEM, E-5 ve Kuzey Marmara Otoyolu’nda kayar kasa, ahtapot vinç ve alçak tavan kurtarıcı filomuzla 7/24 kesintisiz hizmet veriyoruz.</p>
        <div class="f-nap-list">
          <a href="tel:${biz.phoneHref}" class="f-nap-item" data-call-placement="footer_nap">
            ${ICONS.phone}
            <span><strong>${biz.phoneDisplay}</strong> — 7/24 Acil Çekici Hattı</span>
          </a>
          <a href="mailto:${biz.email}" class="f-nap-item">
            ${ICONS.mail}
            <span>${biz.email}</span>
          </a>
          <a href="${biz.address.mapsUrl}" target="_blank" rel="noopener noreferrer" class="f-nap-item">
            ${ICONS.pin}
            <span>${esc(biz.address.full)}</span>
          </a>
        </div>
      </div>

      <div class="f-col">
        <h3>Hizmetlerimiz</h3>
        <ul>
          ${topServices.map(s => `<li><a href="/hizmetler/${s.slug}.html">${esc(s.shortTitle)}</a></li>`).join('\n          ')}
        </ul>
      </div>

      <div class="f-col">
        <h3>Popüler Bölgeler</h3>
        <ul>
          ${topRegions.map(r => `<li><a href="/bolgeler/${r.slug}-oto-cekici.html">${esc(r.name)} Oto Çekici</a></li>`).join('\n          ')}
        </ul>
      </div>

      <div class="f-col f-col-corp">
        <h3>Kurumsal</h3>
        <ul>
          <li><a href="/hakkimizda.html">Hakkımızda</a></li>
          <li><a href="/bolgeler/">Tüm Bölgelerimiz (${regions.length})</a></li>
          <li><a href="/hizmetler/">Tüm Hizmetler</a></li>
          <li><a href="/galeri.html">Galeri</a></li>
          <li><a href="/blog/">Blog &amp; Rehber</a></li>
          <li><a href="/iletisim.html">İletişim</a></li>
          <li><a href="/gizlilik-politikasi.html">Gizlilik &amp; KVKK Politikası</a></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="container">
      <div class="footer-bottom-inner">
        <div class="footer-legal">
          <span>&copy; 2026 ${esc(biz.brandName)}. Tüm hakları saklıdır.</span>
          <span class="footer-legal-dot" aria-hidden="true">&middot;</span>
          <a href="/gizlilik-politikasi.html" class="footer-legal-link">Gizlilik &amp; KVKK Politikası</a>
        </div>
        <a href="https://getpindijital.com/" target="_blank" rel="noopener noreferrer" class="getpin-badge">
          Crafted with precision by <strong>getpin</strong>
        </a>
      </div>
    </div>
  </div>
</footer>`;
}

function renderStickyActions(regionName = 'İstanbul') {
  return `
<div id="sticky-actions" class="sticky-actions mobile-sticky-dock" role="region" aria-label="Acil İletişim">
  <a href="tel:${biz.phoneHref}" class="sticky-btn sticky-btn-call" data-call-placement="mobil_sabit_alt_bar">
    <span class="sticky-ico sticky-ico-call">${ICONS.phone}</span>
    <span>Hemen Ara</span>
  </a>
  <button type="button" class="sticky-btn sticky-btn-wa btn-send-location" data-region="${esc(regionName)}">
    <span class="sticky-ico sticky-ico-wa">${ICONS.whatsapp}</span>
    <span>Konum At</span>
  </button>
</div>
<script src="/js/main.js?v=1" defer></script>
<script src="https://getpin-ads-guard.getpindijital.workers.dev/guard.js?site=${esc(biz.adsGuardSiteId)}" defer></script>
</body>
</html>`;
}

function renderLightbox() {
  return `
<div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Fotoğraf Önizleme">
  <button type="button" id="lightbox-close" class="lightbox-close" aria-label="Kapat">&times;</button>
  <div class="lightbox-inner">
    <img id="lightbox-img" src="/images/vitrin-mclaren-taycan.webp" alt="Operasyon Önizleme" width="800" height="600">
    <div id="lightbox-caption" class="lightbox-caption"></div>
  </div>
</div>`;
}

function renderGalleryGrid(limit = 8) {
  return `<div class="gallery-grid">
    ${biz.gallery
      .slice(0, limit)
      .map(
        g => `<button type="button" class="gallery-item" data-full="/images/${esc(g.img)}.webp" data-cap="${esc(g.caption)}" aria-label="${esc(g.title)} büyüt">
      <img src="/images/${esc(g.img)}-m.webp" alt="${esc(g.title)}" width="400" height="300" loading="lazy" decoding="async">
    </button>`
      )
      .join('\n    ')}
  </div>`;
}

function renderRegionCard(r, extra = false) {
  return `<a href="/bolgeler/${r.slug}-oto-cekici.html" class="region-card${extra ? ' is-extra is-hidden' : ''}">
    <div class="region-card-top">
      <div class="region-pin">${ICONS.pin}</div>
      <span class="status-pill">7/24 Aktif</span>
    </div>
    <h3>${esc(r.name)} Oto Çekici</h3>
    <p>${esc(r.shortDesc)}</p>
    <span class="card-link"><span>Bölgeyi İncele</span>${ICONS.arrow}</span>
  </a>`;
}

function renderHowWeWork(regionLabel = 'İstanbul') {
  const steps = [
    {
      num: '01',
      title: 'İhbar & Net Fiyat Teyidi',
      desc: `${regionLabel} içindeki konumunuzu ve aracınızın durumunu paylaştığınızda telefonda kesin, sürprizsiz sabit fiyat verilir.`
    },
    {
      num: '02',
      title: '10–15 Dakikada İntikal',
      desc: 'Size en yakın nöbetçi kayar kasa veya aparatlı kurtarıcımız WhatsApp konumunuza doğrudan sevk edilir.'
    },
    {
      num: '03',
      title: 'Hasarsız & hasarsız Yükleme',
      desc: 'Sıfır eğimli hidrolik platforma tampon ve şasi korumalı 4 noktadan gerdirme kayışlarıyla sabitleme yapılır.'
    },
    {
      num: '04',
      title: 'Servise Güvenli Teslimat',
      desc: 'Aracınız seçtiğiniz yetkili servise, sanayiye veya adrese teslim edilir; mobil POS ve KDV’li fatura sunulur.'
    }
  ];
  return `<div class="steps-grid">
    ${steps
      .map(
        s => `<div class="step-card">
      <div class="step-num">${s.num}</div>
      <h3>${esc(s.title)}</h3>
      <p>${esc(s.desc)}</p>
    </div>`
      )
      .join('\n    ')}
  </div>`;
}

function renderWhyUsGrid() {
  const items = [
    { ico: ICONS.clock, title: 'Ortalama 10–15 Dk Varış', desc: 'Anadolu ve Avrupa Yakası stratejik bekleme noktalarıyla uzun beklemeyi ortadan kaldırıyoruz.' },
    { ico: ICONS.shield, title: '%100 Hasarsız Taşıma', desc: 'Yükleme anından teslimata kadar aracınız kurumsal taşıma Hasarsız Taşıma altındadır.' },
    { ico: ICONS.card, title: 'Telefonda Sabit Fiyat', desc: 'Yola çıkmadan önce tüm mesafe ve işlem ücreti netleştirilir, yükleme sonrası ek bedel çıkmaz.' },
    { ico: ICONS.truck, title: 'Sıfır Hasarlı Kayar Kasa', desc: 'Düşük tamponlu spor, otomatik vites ve elektrikli araçlar için düşük açılı hidrolik rampalar.' },
    { ico: ICONS.wrench, title: 'Ahtapot & Kapalı Otopark', desc: 'Tekerleği kilitli araçlar ve alçak tavanlı AVM/site garajları için özel donanımlı kurtarıcılar.' },
    { ico: ICONS.check, title: 'Mobil POS & Kurumsal Fatura', desc: 'Kredi kartı ile yerinde ödeme imkânı, kurumsal muhasebe ve şirket giderleri için resmi fatura.' }
  ];
  return `<div class="why-grid">
    ${items
      .map(
        it => `<div class="why-card">
      <div class="why-ico">${it.ico}</div>
      <div>
        <h3>${esc(it.title)}</h3>
        <p>${esc(it.desc)}</p>
      </div>
    </div>`
      )
      .join('\n    ')}
  </div>`;
}

module.exports = {
  ICONS,
  esc,
  renderPicture,
  renderBreadcrumb,
  breadcrumbSchema,
  faqSchema,
  renderFaqList,
  renderHead,
  renderHeader,
  renderFooter,
  renderStickyActions,
  renderLightbox,
  renderGalleryGrid,
  renderRegionCard,
  renderHowWeWork,
  renderWhyUsGrid
};
