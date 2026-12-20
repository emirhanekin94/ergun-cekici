'use strict';

const fs = require('fs');
const path = require('path');
const biz = require('../data/business');
const regions = require('../data/regions');
const services = require('../data/services');
const blogPosts = require('../data/blog');

const ROOT = path.resolve(__dirname, '..');
const TODAY = '2026-12-18';

const urls = [
  { loc: `${biz.domain}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${biz.domain}/bolgeler/`, priority: '0.9', changefreq: 'weekly' },
  { loc: `${biz.domain}/hizmetler/`, priority: '0.9', changefreq: 'weekly' },
  { loc: `${biz.domain}/blog/`, priority: '0.8', changefreq: 'weekly' },
  { loc: `${biz.domain}/galeri.html`, priority: '0.7', changefreq: 'monthly' },
  { loc: `${biz.domain}/hakkimizda.html`, priority: '0.7', changefreq: 'monthly' },
  { loc: `${biz.domain}/iletisim.html`, priority: '0.8', changefreq: 'monthly' },
  { loc: `${biz.domain}/gizlilik-politikasi.html`, priority: '0.4', changefreq: 'yearly' },
  ...regions.map(r => ({
    loc: `${biz.domain}/bolgeler/${r.slug}-oto-cekici.html`,
    priority: r.side === 'Anadolu' || r.side === 'Otoyol' ? '0.9' : '0.8',
    changefreq: 'weekly'
  })),
  ...services.map(s => ({
    loc: `${biz.domain}/hizmetler/${s.slug}.html`,
    priority: '0.85',
    changefreq: 'monthly'
  })),
  ...blogPosts.map(b => ({
    loc: `${biz.domain}/blog/${b.slug}.html`,
    priority: '0.75',
    changefreq: 'monthly'
  }))
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

User-agent: AdsBot-Google
Allow: /

Sitemap: ${biz.domain}/sitemap.xml
`;

const llmsTxt = `# ${biz.brandName}

> İstanbul Anadolu ve Avrupa Yakası’nda 100 bölge, TEM, E-5 (D-100), Kuzey Marmara Otoyolu ve havalimanlarında 7/24 profesyonel kayar kasa oto çekici, oto kurtarma, kapalı otopark çekici ve yol yardım hizmeti.

## İletişim
- Web: ${biz.domain}
- Telefon & WhatsApp: ${biz.phoneDisplay} (${biz.phoneHref})
- E-posta: ${biz.email}
- Merkez: ${biz.address.full}
- Çalışma Saatleri: 7/24 Kesintisiz

## Hizmetlerimiz (${services.length})
${services.map(s => `- [${s.title}](${biz.domain}/hizmetler/${s.slug}.html): ${s.summary}`).join('\n')}

## Hizmet Bölgelerimiz (${regions.length} İstanbul Bölgesi)
${regions.map(r => `- [${r.name} Oto Çekici](${biz.domain}/bolgeler/${r.slug}-oto-cekici.html)`).join('\n')}

## Sürücü Rehberleri (${blogPosts.length})
${blogPosts.map(b => `- [${b.title}](${biz.domain}/blog/${b.slug}.html)`).join('\n')}
`;

const llmsFullTxt = `# ${biz.brandName} — Kapsamlı Bilgi Kaynağı (Full)

> İstanbul Anadolu ve Avrupa Yakası’nda ${regions.length} bölge, TEM, E-5 (D-100), Kuzey Marmara Otoyolu, Şile Otoyolu, Boğaz Köprüleri ve havalimanlarında 7/24 profesyonel kayar kasa oto çekici, oto kurtarma, kapalı otopark çekici ve yol yardım hizmeti.

## Kurumsal İletişim & Kimlik
- Marka Adı: ${biz.brandName}
- Web Sitesi: ${biz.domain}
- 7/24 Telefon & WhatsApp: ${biz.phoneDisplay} (${biz.phoneHref})
- Kurumsal E-posta: ${biz.email}
- Merkez Adres: ${biz.address.full}
- Koordinatlar: ${biz.address.lat}, ${biz.address.lng}
- Çalışma Saatleri: Haftanın 7 günü, 24 saat kesintisiz

## Hizmetlerimiz (${services.length})
${services.map(s => `### ${s.title}
- URL: ${biz.domain}/hizmetler/${s.slug}.html
- Özet: ${s.summary}
- Teknik Özellikler: ${s.features.join(' | ')}`).join('\n\n')}

## İstanbul Hizmet Bölgelerimiz (${regions.length})
${regions.map(r => `- **${r.name}** (${r.side} / ${r.district}, ort. ${r.eta}) — Arterler: ${(r.arteries || []).join(', ')} — ${biz.domain}/bolgeler/${r.slug}-oto-cekici.html`).join('\n')}

## Sürücü Rehberleri (${blogPosts.length})
${blogPosts.map(b => `### ${b.title}
- Kategori: ${b.category} (${b.readTime})
- URL: ${biz.domain}/blog/${b.slug}.html
- Özet: ${b.excerpt}`).join('\n\n')}
`;

fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');
fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt, 'utf8');
fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), llmsFullTxt, 'utf8');

console.log(`✅ Generated sitemap.xml (${urls.length} URLs), robots.txt, llms.txt, and llms-full.txt.`);
