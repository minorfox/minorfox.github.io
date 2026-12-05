import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataCode = fs.readFileSync(path.join(root, 'js', 'data.js'), 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(dataCode, sandbox);
const D = sandbox.window.SITE_DATA;
const P = D.profile;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function t(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj.zh || obj.en || '';
}

function formatAuthor(a) {
  return /^Li Huang\*?$|^黄鹂\*?$/.test(a.trim()) ? `<strong>${esc(a)}</strong>` : esc(a);
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://minorfox.github.io/#website',
      url: 'https://minorfox.github.io/',
      name: '黄鹂 (Li Huang) · 个人学术主页',
      alternateName: 'Li Huang (SWUFE) Personal Academic Homepage',
      inLanguage: ['zh-CN', 'en'],
    },
    {
      '@type': 'ProfilePage',
      '@id': 'https://minorfox.github.io/#profilepage',
      url: 'https://minorfox.github.io/',
      name: '黄鹂 (Li Huang) · 西南财经大学副教授',
      dateModified: '2026-12-05',
      isPartOf: { '@id': 'https://minorfox.github.io/#website' },
      mainEntity: { '@id': 'https://minorfox.github.io/#person' },
    },
    {
      '@type': 'Person',
      '@id': 'https://minorfox.github.io/#person',
      name: '黄鹂',
      alternateName: ['Li Huang', 'Dr. Li Huang', '黄鹂副教授', 'minorfox'],
      url: 'https://minorfox.github.io/',
      image: 'https://minorfox.github.io/assets/portrait.jpg',
      email: `mailto:${P.email}`,
      jobTitle: '副教授、硕士生导师、人工智能系主任、计算能力培养中心主任',
      description: D.meta.description.zh,
      worksFor: {
        '@type': 'CollegeOrUniversity',
        name: '西南财经大学 (Southwestern University of Finance and Economics)',
        department: {
          '@type': 'Organization',
          name: '计算机与人工智能学院 (School of Computing and Artificial Intelligence)',
        },
        url: P.swufeUrl,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Chengdu',
        addressRegion: 'Sichuan',
        addressCountry: 'CN',
      },
      knowsAbout: [
        'Contextual Effects in Generation',
        'Natural Language Processing',
        'Retrieval-Augmented Generation (RAG)',
        'In-Context Learning',
        'Agentic AI',
        'AI for Business',
        'Spatiotemporal Data Mining',
      ],
      sameAs: [
        P.scholarUrl,
        P.githubUrl,
        P.swufeUrl,
        P.echorialUrl,
      ],
    },
  ],
};

// Static Chinese HTML fallbacks matching js/app.js markup so crawlers index 100% of content on phase-1 HTML fetch.
const homeNameHtml = `${esc(P.nameZh)}<span class="home-name-sub">${esc(P.nameEn)}</span>`;
const typedTextHtml = esc(t(P.heroSubtitle));
const aboutNameHtml = '黄鹂 · 西南财经大学副教授';
const aboutMetaHtml = `
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">职务:</span><span class="meta-val">人工智能系主任 · 计算能力培养中心主任</span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">Google Scholar:</span><span class="meta-val"><a href="${esc(P.scholarUrl)}" target="_blank" rel="noopener noreferrer">Li Huang (h-index 10)</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">邮箱:</span><span class="meta-val"><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">GitHub:</span><span class="meta-val"><a href="${esc(P.githubUrl)}" target="_blank" rel="noopener noreferrer">@minorfox</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">城市:</span><span class="meta-val">${esc(t(P.city))}</span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">西财主页:</span><span class="meta-val"><a href="${esc(P.swufeUrl)}" target="_blank" rel="noopener noreferrer">计算机与人工智能学院</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">维护项目:</span><span class="meta-val"><a href="${esc(P.echorialUrl)}" target="_blank" rel="noopener noreferrer">艾可瑞亚 Echorial</a> · <a href="https://github.com/minorfox/yujian-sign-translation" target="_blank" rel="noopener noreferrer">语见</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">开源工具:</span><span class="meta-val"><a href="https://github.com/minorfox/FoxReader" target="_blank" rel="noopener noreferrer">FoxReader</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">公众号 / Agent:</span><span class="meta-val"><a href="#project-wensi-lili">问思狸狸 · swufe问思</a></span></div>
      <div class="meta-item"><span class="meta-chevron">›</span><span class="meta-label">视频号:</span><span class="meta-val"><a href="#project-yuanlairuci">元来如此（两分钟一个AI概念）</a></span></div>`;

const aboutBioHtml = P.bio.zh.map(p => `<p>${p}</p>`).join('\n            ');

const newsHtml = D.news.slice(0, 9).map(n => `
        <div class="news-item">
          <span class="news-date">${esc(n.date)}</span>
          <span class="news-icon" aria-hidden="true"></span>
          <div class="news-text">${t(n)}</div>
        </div>`).join('');

const selectedPubs = D.publications.filter(p => p.selected);
const pubListHtml = selectedPubs.map(p => {
  const awardHtml = p.award ? `<span class="pub-award">★ ${esc(t(p.award))}</span>` : '';
  const codeHtml = p.codeUrl ? `<a href="${esc(p.codeUrl)}" target="_blank" rel="noopener noreferrer">[Code]</a>` : '';
  const noteHtml = p.note ? `<span class="pub-note">(${esc(t(p.note))})</span>` : '';
  return `
          <article class="pub-item">
            <h4 class="pub-title"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a>${awardHtml}</h4>
            <p class="pub-authors">${p.authors.map(formatAuthor).join(', ')}</p>
            <p class="pub-venue-row"><em>${esc(p.venue)}</em>${noteHtml}<span class="pub-inline-links"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">[Paper]</a>${codeHtml}</span></p>
          </article>`;
}).join('');

function renderProjectCardStatic(p, wide) {
  const highlights = t(p.highlights) || [];
  const head = `<div class="project-head">${p.icon ? `<img class="project-icon-sm" src="${esc(p.icon)}" alt="" />` : ''}<h4 class="project-name">${esc(p.name)}</h4></div><span class="project-meta">${esc(t(p.badge))}</span>`;
  const links = `<div class="project-links">${p.links.filter(l => l.url).map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">[${esc(t(l.label))}]</a>`).join('')}</div>`;
  if (wide) {
    return `<article class="project-item project-item-wide" id="project-${esc(p.id)}"><div class="project-wide-main">${head}<p class="project-desc">${esc(t(p.description))}</p><p class="project-stack">${esc(p.stack.join(' · '))}</p>${links}</div>${highlights.length ? `<ul class="project-wide-highlights">${highlights.map(h => `<li><span class="meta-chevron" aria-hidden="true">›</span><span>${esc(h)}</span></li>`).join('')}</ul>` : ''}</article>`;
  }
  return `<article class="project-item" id="project-${esc(p.id)}">${head}<p class="project-desc">${esc(t(p.description))}</p><p class="project-stack">${esc(p.stack.join(' · '))}</p>${links}</article>`;
}

function renderGroupStatic(title, items) {
  const isSingle = items.length === 1;
  return `<div class="project-group"><h3 class="project-group-title">${esc(title)}</h3><div class="${isSingle ? 'projects-grid projects-grid-single' : 'projects-grid'}">${items.map(p => renderProjectCardStatic(p, isSingle)).join('')}</div></div>`;
}

const projectsHtml =
  renderGroupStatic('维护项目', D.projects.filter(p => p.category === 'project')) +
  renderGroupStatic('公众号、Agent 与视频号', D.projects.filter(p => p.category === 'outreach')) +
  renderGroupStatic('开源工具', D.projects.filter(p => p.category === 'tool')) +
  `<div class="projects-more-bar"><div class="projects-more-info"><span class="projects-more-title">更多论文开源代码</span><span class="projects-more-desc">已发表论文的实验与复现代码正按时间顺序陆续迁入 GitHub，单篇入口亦见<a href="#publications">学术论文</a>栏的 <code>[Code]</code> 链接。</span></div><a class="btn-outline btn-sm projects-more-btn" href="${esc(P.githubUrl)}?tab=repositories" target="_blank" rel="noopener noreferrer">Learn more →</a></div>`;

const resumeLeftHtml = `<h3 class="resume-title">教学与课程建设</h3><div class="resume-item"><h4>四川省人工智能高阶课程 · 省线下一流课程</h4><h5>CST122 · 835 / 305 / 121</h5><p>${esc(t(D.teaching.highlight))}</p></div>` +
  D.teaching.courses.map(c => `<div class="resume-item"><h4>${esc(t(c.title))}</h4><h5>${esc(t(c.level))} · ${esc(t(c.role))}</h5></div>`).join('');

const resumeRightHtml = `<h3 class="resume-title">荣誉与获奖</h3>` +
  D.honors.map(h => `<div class="resume-item"><h4>${esc(t(h))}</h4><h5>${esc(h.year)}</h5></div>`).join('');

const resumeServiceHtml = `<h3 class="resume-title">学术服务</h3><div class="resume-service-grid">` +
  D.services.map(s => `<div class="resume-item"><h4>${esc(t(s.group))}</h4><p>${esc(t(s.items))}</p></div>`).join('') + `</div>`;

const R = D.recruitment;
const serviceListHtml = `
      <div class="service-item"><h4>${esc(t(R.tracks[0].title))}</h4><p>${esc(t(R.tracks[0].body))}</p></div>
      <div class="service-item"><h4>${esc(t(R.tracks[1].title))}</h4><p>${esc(t(R.tracks[1].body))}</p></div>
      <div class="service-item"><h4>申请与联系说明</h4><p>${esc(t(R.intro))} ${esc(t(R.ctaNote))}</p></div>`;

const contactGridHtml = `
      <div class="contact-item"><div><h4>办公地点</h4><p>${esc(t(P.office))}</p></div></div>
      <div class="contact-item"><div><h4>电子邮箱</h4><p><a href="mailto:${esc(P.email)}">${esc(P.email)}</a></p></div></div>
      <div class="contact-item"><div><h4>学术与开源主页</h4><p><a href="${esc(P.scholarUrl)}" target="_blank" rel="noopener noreferrer">Google Scholar</a> · <a href="${esc(P.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="${esc(P.echorialUrl)}" target="_blank" rel="noopener noreferrer">Echorial</a> · <a href="${esc(P.swufeUrl)}" target="_blank" rel="noopener noreferrer">SWUFE</a></p></div></div>`;

const v = '20261205b';

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>黄鹂 (Li Huang) · 西南财经大学副教授 | 个人学术主页</title>
  <meta name="description" content="${esc(D.meta.description.zh)}" />
  <meta name="keywords" content="黄鹂, Li Huang, 西南财经大学, SWUFE, 人工智能, 自然语言处理, NLP, RAG, In-Context Learning, AI for Business, 时空数据挖掘, Echorial, 艾可瑞亚, 语见, FoxReader, 问思狸狸, 元来如此" />
  <meta name="author" content="黄鹂 (Li Huang)" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://minorfox.github.io/" />
  <link rel="alternate" hreflang="zh-CN" href="https://minorfox.github.io/" />
  <link rel="alternate" hreflang="en" href="https://minorfox.github.io/?lang=en" />
  <link rel="alternate" hreflang="x-default" href="https://minorfox.github.io/" />
  <meta property="og:title" content="黄鹂 (Li Huang) · 西南财经大学副教授" />
  <meta property="og:description" content="${esc(D.meta.description.en)}" />
  <meta property="og:type" content="profile" />
  <meta property="og:url" content="https://minorfox.github.io/" />
  <meta property="og:site_name" content="黄鹂 (Li Huang) · SWUFE" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:locale:alternate" content="en_US" />
  <meta property="og:image" content="https://minorfox.github.io/assets/portrait.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="黄鹂 (Li Huang) · Associate Professor, SWUFE" />
  <meta name="twitter:description" content="${esc(D.meta.description.en)}" />
  <meta name="twitter:image" content="https://minorfox.github.io/assets/portrait.jpg" />
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />

  <script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
  </script>

  <!-- Clean geometric sans (Raleway + Roboto + Poppins + Noto Sans SC, graceful offline fallback) -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&family=Poppins:wght@500;600;700&family=Raleway:wght@600;700;800&family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap" rel="stylesheet" />

  <link rel="stylesheet" href="css/styles.css?v=${v}" />
</head>
<body>
  <!-- Prominent Top-Right Language Switch -->
  <div class="floating-tools" role="group" aria-label="Language switch">
    <span class="lang-globe" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
    </span>
    <button type="button" class="lang-btn active" data-lang="zh">中文</button>
    <button type="button" class="lang-btn" data-lang="en">English</button>
  </div>

  <!-- Mobile Sidebar Toggle Button (<1200px) -->
  <button type="button" class="header-toggle" id="header-toggle" aria-label="Toggle navigation" aria-expanded="false">
    <svg id="menu-icon-open" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <line x1="4" y1="7" x2="20" y2="7"></line>
      <line x1="4" y1="12" x2="20" y2="12"></line>
      <line x1="4" y1="17" x2="20" y2="17"></line>
    </svg>
    <svg id="menu-icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <line x1="6" y1="6" x2="18" y2="18"></line>
      <line x1="18" y1="6" x2="6" y2="18"></line>
    </svg>
  </button>

  <!-- Floating Left Circular Pill Navigation (MyResume style) -->
  <header id="header" class="header" aria-label="Primary navigation">
    <nav class="navmenu" id="navmenu">
      <ul id="nav-links"></ul>
    </nav>
  </header>

  <main class="main">
    <!-- 1. Compact Full-Bleed Atmospheric Hero -->
    <section id="home" class="home">
      <img class="home-bg" src="assets/hero-bg.jpg" alt="" aria-hidden="true" />
      <div class="container home-inner">
        <div class="home-content">
          <h1 class="home-name" id="home-name">${homeNameHtml}</h1>
          <p class="home-typed-line">
            <span class="typed-text" id="typed-text">${typedTextHtml}</span>
          </p>
          <div class="social-links" id="home-socials"></div>
        </div>
      </div>
    </section>

    <!-- 2. Profile & Facts (directly below hero, no redundant "About" heading) -->
    <section id="about" class="section section-profile">
      <div class="container">
        <div class="about-grid">
          <div class="about-photo">
            <img src="assets/portrait.jpg?v=2" alt="黄鹂副教授 (Dr. Li Huang), 西南财经大学" />
          </div>

          <div class="about-content">
            <h3 class="about-name" id="about-name">${aboutNameHtml}</h3>
            <div class="about-meta-grid" id="about-meta">${aboutMetaHtml}</div>
            <div class="about-bio" id="about-bio">${aboutBioHtml}</div>
          </div>
        </div>

        <!-- Borderless Facts Row -->
        <div class="facts-row" id="facts-row"></div>
      </div>
    </section>

    <!-- 3. News -->
    <section id="news" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="news-heading">近期动态</h2>
        </div>
        <div class="news-list" id="news-list">${newsHtml}</div>
        <div class="news-more-wrap" id="news-more-wrap"></div>
      </div>
    </section>

    <!-- 4. Publications (Borderless Typographic List) -->
    <section id="publications" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="pub-heading">学术论文</h2>
          <p id="pub-subtitle">围绕生成过程中的上下文效应，聚焦 NLP / RAG / ICL、AI for Business 与时空数据挖掘</p>
        </div>

        <div class="pub-controls">
          <div class="pub-filters" id="pub-filters" role="tablist" aria-label="Publication filters"></div>
          <label class="pub-search" aria-label="Search publications">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="search" id="pub-search-input" autocomplete="off" />
          </label>
        </div>

        <div class="pub-meta-line">
          <span id="pub-count"></span>
          <span id="pub-legend">* 表示通讯作者；加粗标出本人姓名</span>
        </div>

        <div class="pub-list" id="pub-list">${pubListHtml}</div>
      </div>
    </section>

    <!-- 5. Projects, Outreach & Open-Source Tools -->
    <section id="projects" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="proj-heading">维护项目、科普与开源工具</h2>
          <p id="proj-subtitle">涵盖个人维护项目、课程伴学 Agent 与 AI 科普渠道，以及开源科研工具；多篇论文代码陆续汇入 GitHub 仓库</p>
        </div>
        <div class="projects-layout" id="projects-grid">${projectsHtml}</div>
      </div>
    </section>

    <!-- 6. Teaching, Honors & Service -->
    <section id="resume" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="resume-heading">教学、荣誉与学术服务</h2>
        </div>
        <div class="resume-grid">
          <div class="resume-col" id="resume-col-left">${resumeLeftHtml}</div>
          <div class="resume-col" id="resume-col-right">${resumeRightHtml}</div>
          <div class="resume-col-full" id="resume-service-row">${resumeServiceHtml}</div>
        </div>
      </div>
    </section>

    <!-- 7. Service & Prospective Students -->
    <section id="service" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="service-heading">招生与科研合作</h2>
        </div>
        <div class="service-list" id="service-list">${serviceListHtml}</div>
      </div>
    </section>

    <!-- 8. Contact -->
    <section id="contact" class="section">
      <div class="container">
        <div class="section-title">
          <h2 id="contact-heading">联系方式</h2>
        </div>
        <div class="contact-grid" id="contact-grid">${contactGridHtml}</div>
      </div>
    </section>
  </main>

  <!-- Subtle Off-White Centered Footer -->
  <footer id="footer" class="footer">
    <div class="container">
      <h3 class="footer-name" id="footer-name">黄鹂 (Li Huang)</h3>
      <p class="footer-motto" id="footer-motto">${esc(t(P.motto))}</p>
      <div class="footer-socials" id="footer-socials"></div>
      <div class="footer-copyright" id="footer-copy">© 2026 Li Huang (黄鹂) · 最后更新: ${esc(t(D.meta.lastUpdated))}</div>
    </div>
  </footer>

  <!-- Fixed Scroll-To-Top Button -->
  <a href="#home" class="scroll-top" id="scroll-top" aria-label="Scroll to top">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="19" x2="12" y2="5"></line>
      <polyline points="5 12 12 5 19 12"></polyline>
    </svg>
  </a>

  <!-- Lightweight BibTeX Modal -->
  <div class="modal-backdrop" id="bib-modal" role="dialog" aria-modal="true" aria-labelledby="bib-modal-title" hidden>
    <div class="modal-dialog">
      <div class="modal-head">
        <h3 class="modal-title" id="bib-modal-title">BibTeX</h3>
        <button type="button" class="modal-close" id="bib-close" aria-label="Close">×</button>
      </div>
      <pre class="modal-pre" id="bib-code"></pre>
      <div class="modal-actions">
        <button type="button" class="btn-outline" id="bib-close-btn"></button>
        <button type="button" class="btn-solid" id="bib-copy-btn"></button>
      </div>
    </div>
  </div>

  <!-- Toast -->
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="js/data.js?v=${v}"></script>
  <script src="js/app.js?v=${v}"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(root, 'index.html'), html, 'utf8');
console.log('PRERENDER_OK', 'bytes=' + Buffer.byteLength(html, 'utf8'), 'selectedPubs=' + selectedPubs.length);
