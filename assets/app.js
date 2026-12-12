(function(){
  const page = document.body.dataset.page;
  const $ = (s, r=document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paras = s => String(s||'').split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  const get = f => fetch('/data/' + f + '.json', {cache:'no-cache'}).then(r => r.json()).catch(() => ({}));
  const fmtDate = d => { if(!d) return ''; const x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); };
  const slug = s => String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const ytId = u => { const m = String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ''; };
  const byDate = a => (a||[]).slice().sort((x,y) => String(y.date).localeCompare(String(x.date)));
  const initials = n => String(n||'').split(' ').map(w => w[0]).join('').slice(0,2);

  const ridges = `<svg class="ridges" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#1a2944" opacity=".9" d="M0 170 L140 110 L240 140 L380 70 L500 130 L610 90 L700 20 L735 55 L770 35 L870 120 L1010 75 L1150 140 L1290 85 L1440 140 L1440 260 L0 260Z"/>
    <path fill="#e6c77a" opacity=".22" d="M700 20 L722 48 L708 44 L692 58 L684 42Z"/>
    <path fill="#111d31" d="M0 215 L180 170 L360 205 L560 160 L760 210 L960 168 L1160 208 L1320 178 L1440 195 L1440 260 L0 260Z"/>
    <path fill="var(--paper,#fbfaf7)" d="M0 250 L1440 250 L1440 260 L0 260Z"/></svg>`;

  const NAV = [['/','Home','home'],['/articles.html','Articles & Blogs','articles'],['/projects.html','Ventures & Projects','projects'],['/media.html','Media','media'],['/contact.html','Contact','contact']];

  get('site').then(site => {
    const cur = NAV.find(n => n[2] === page);
    document.title = (page === 'home' || !cur ? '' : cur[1] + ' | ') + (site.name || 'Prabesh Poudel') + (page === 'home' ? ' | Tourism · Entrepreneurship · Community' : '');
    chrome(site);
    const r = {home, articles, post, projects, media, contact}[page];
    Promise.resolve(r && r(site)).then(effects);
  });

  function chrome(site){
    const h = $('#header');
    h.innerHTML = `<div class="nav"><a class="brand" href="/"><img class="mono" src="/assets/avatar.svg?v=9" alt="Prabesh Poudel"><b>${esc(site.name)}</b></a>
      <button class="menu-toggle" aria-label="Menu">&#9776;</button>
      <ul class="menu">${NAV.map(n => `<li><a href="${n[0]}" class="${(page===n[2] || (page==='post'&&n[2]==='articles'))?'active':''}">${n[1]}</a></li>`).join('')}</ul></div>`;
    $('.menu-toggle', h).onclick = () => $('.menu', h).classList.toggle('open');
    document.body.insertAdjacentHTML('afterbegin', '<div class="progress"></div>');
    const soc = [['linkedin','in'],['facebook','f'],['twitter','X'],['instagram','ig']].filter(s => site[s[0]])
      .map(s => `<a href="${esc(site[s[0]])}" target="_blank" rel="noopener" aria-label="${s[0]}">${s[1]}</a>`).join('');
    $('#footer').innerHTML = `<div class="wrap"><div class="fgrid">
      <div class="fbrand"><b>${esc(site.name)}</b><p>${esc((site.roles||[]).slice(0,4).join(' · '))}<br>${esc(site.location)}</p><div class="social">${soc}</div></div>
      <div><h5>Explore</h5>${NAV.map(n => `<a href="${n[0]}">${n[1]}</a>`).join('')}</div>
      <div><h5>Get in touch</h5>${site.email ? `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>` : ''}${site.phone ? `<a href="tel:${esc(site.phone)}">${esc(site.phone)}</a>` : ''}<a href="/contact.html">Send a message →</a></div>
      </div><div class="fbottom"><span>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span><span>prabeshpoudel.com</span></div></div>`;
    document.body.insertAdjacentHTML('beforeend', `<button class="to-top" aria-label="Back to top">↑</button>` +
      (site.whatsapp ? `<a class="wa" href="https://wa.me/${esc(String(site.whatsapp).replace(/\D/g,''))}" target="_blank" rel="noopener">WhatsApp</a>` : ''));
    if (page !== 'home') document.querySelector('.site-header').classList.add('solid');
  }

  function pageHero(eyebrow, title, sub){
    return `<section class="page-hero">${ridges}<span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</section>`;
  }

  function articleCard(i){
    const ext = i.type === 'Newspaper Article' && i.link;
    const href = ext ? esc(i.link) : '/post.html?p=' + slug(i.title);
    return `<article class="card reveal"><div class="thumb ${i.image ? '' : 'empty'}" data-i="✎" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}><span class="tag">${esc(i.type)}</span></div><div class="body">
      <div class="meta">${i.outlet ? esc(i.outlet) + ' · ' : ''}${fmtDate(i.date)}</div>
      <h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
      <a class="more" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ext ? 'Read on ' + esc(i.outlet || 'source') : 'Read the story'}</a></div></article>`;
  }
  function projectCard(i){
    const vis = i.logo ? `<div class="plate ${i.dark ? 'dark' : ''}"><img src="${esc(i.logo)}" alt="${esc(i.title)} logo" loading="lazy"></div>`
      : `<div class="thumb ${i.image ? '' : 'empty'}" data-i="${esc(initials(i.title))}" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}></div>`;
    return `<article class="card reveal">${vis}<div class="body">
      <div class="meta">${esc(i.role)}</div><h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
      ${i.link ? `<a class="more" href="${esc(i.link)}" target="_blank" rel="noopener">Visit ${esc(i.link.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,''))}</a>` : ''}</div></article>`;
  }
  function orgCard(o, cls){
    return `<a class="org reveal ${cls||''}" ${o.url ? `href="${esc(o.url)}" target="_blank" rel="noopener"` : ''}>
      <div class="plate ${o.dark ? 'dark' : ''}">${o.logo ? `<img src="${esc(o.logo)}" alt="${esc(o.name || o.org)} logo" loading="lazy">` : `<span class="plate-i">${esc(initials(o.name || o.org))}</span>`}</div>
      <div class="org-body">${o.role ? `<div class="meta">${esc(o.role)}</div>` : ''}<h3>${esc(o.name || o.org)}</h3><p>${esc(o.text)}</p>
      ${o.url ? '' : '<!--'}<span class="visit">${esc(String(o.url||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))} ↗</span>${o.url ? '' : '-->'}</div></a>`;
  }

  async function home(site){
    const [arts, projs] = await Promise.all([get('articles'), get('projects')]);
    const heroBg = site.hero_image ? `style="background-image:url('${esc(site.hero_image)}')"` : '';
    const st = site.stats || [];
    const hw = esc(site.headline || site.name).split(' ');
    const wrapW = (w, i, em) => `<span class="w"><span style="animation-delay:${0.15 + i*0.09}s">${em ? '<em>' + w + '</em>' : w}</span></span>`;
    const headline = hw.map((w, i) => wrapW(w, i, hw.length > 2 && i >= hw.length - 2)).join(' ');
    $('#main').innerHTML = `
    <section class="hero ${site.hero_image ? 'has-img' : ''}" ${heroBg}><div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div><div class="spot"></div><div class="stars"></div>${ridges}
      <div class="hero-inner">
        <div>
          <span class="eyebrow">${esc(site.location)}</span>
          <h1>${headline}</h1>
          <div class="rotator">I'm <strong style="font-weight:600">${esc(site.name)}</strong> — <span id="role">${esc((site.roles||[''])[0])}</span><i class="caret"></i></div>
          <p class="lead">${esc(site.tagline)}</p>
          <div class="ctas"><a class="btn btn-gold" href="#story">Read my story</a><a class="btn btn-ghost" href="/contact.html">Let's connect</a></div>
        </div>
        <div class="portrait" id="portrait"><div class="tilt">
          <div class="frame" ${site.photo ? `style="background-image:url('${esc(site.photo)}')"` : ''}>${site.photo ? '' : esc(initials(site.name))}<span class="shine"></span></div>
          ${(site.badges||[]).slice(0,2).map((g,k) => `<div class="badge slogan ${k ? 'b2' : ''}"><b>${esc(g.title)}</b>${esc(g.text)}</div>`).join('')}
        </div></div>
      </div>
    </section>

    ${st.length ? `<section class="stats" id="impact"><div class="wrap">${st.map(s => `<div class="stat reveal"><b>${esc(s.prefix)}<span class="count" data-to="${esc(s.value)}">0</span><sup>${esc(s.suffix)}</sup></b><span>${esc(s.label)}</span></div>`).join('')}</div></section>` : ''}

    ${[...(site.ventures||[]), ...(site.engagement||[])].length ? `<section class="logo-band"><div class="wrap"><p class="band-label">Organisations I build &amp; support</p></div>
      <div class="marquee"><div class="track">${[0,1].map(() => [...(site.ventures||[]), ...(site.engagement||[])].filter(o => o.logo).map(o => `<a href="${esc(o.url)}" target="_blank" rel="noopener" title="${esc(o.name || o.org)}" class="${o.dark ? 'dk' : ''}"><img src="${esc(o.logo)}" alt="${esc(o.name || o.org)}"></a>`).join('')).join('')}</div></div></section>` : ''}

    <section class="section" id="story"><div class="wrap about">
      <div class="reveal"><span class="eyebrow">My story</span><p class="quote">${esc(site.quote)}</p><div class="sig">${esc(site.name)}</div></div>
      <div class="prose reveal"><p class="lede">${esc(site.intro)}</p>${(site.bio||[]).map(p => `<p>${esc(p)}</p>`).join('')}
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:26px"><a class="btn btn-dark" href="/projects.html">See my work</a>${site.linkedin ? `<a class="btn" style="border-color:var(--line)" href="${esc(site.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}</div></div>
    </div></section>

    <section class="section bg-sand"><div class="wrap">
      <div class="head center reveal"><span class="eyebrow">What I do</span><h2>Four ways I connect people and places</h2><p>Tourism, jobs, community and learning — each one feeding the others.</p></div>
      <div class="pillars">${(site.pillars||[]).map(p => `<div class="pillar reveal"><div class="ico">${esc(p.icon)}</div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div>
    </div></section>

    <section class="ticker" aria-hidden="true"><div class="ticker-track">${[0,1].map(() => (site.pillars||[]).map(p => `<span>${esc(p.title)}</span><i>✦</i>`).join('')).join('')}</div></section>

    <section class="section"><div class="wrap">
      <div class="row-head"><div class="head reveal"><span class="eyebrow">Ventures</span><h2>Building things that last</h2></div><a class="link-arrow" href="/projects.html">All ventures & projects →</a></div>
      <div class="orgs">${(site.ventures||[]).map(o => orgCard(o)).join('') || (projs.items||[]).slice(0,3).map(projectCard).join('')}</div>
    </div></section>

    ${(site.engagement||[]).length ? `<section class="section bg-sand"><div class="wrap">
      <div class="head center reveal"><span class="eyebrow">Social engagement</span><h2>Development is more than economic numbers</h2><p>Community well-being depends on a healthy environment, public health, education and a real voice in decisions. These are the organisations I give my time to.</p></div>
      <div class="orgs">${site.engagement.map(o => orgCard(o)).join('')}</div>
    </div></section>` : ''}

    ${site.research_title ? `<section class="section bg-navy"><div class="wrap research">
      <div class="reveal"><span class="eyebrow">Research</span><h2 class="h2">${esc(site.research_title)}</h2><p class="muted">${esc(site.research_text)}</p></div>
      <ol class="rq">${(site.research_questions||[]).map(q => `<li class="reveal">${esc(q)}</li>`).join('')}</ol>
    </div></section>` : ''}

    <section class="section" id="journey"><div class="wrap">
      <div class="head center reveal"><span class="eyebrow">Journey</span><h2>Experience & education</h2><p>Tourism, business, banking and teaching — every step built on the last.</p></div>
      <div class="journey light">${(site.experience||[]).map(e => `<div class="step reveal"><div class="when">${esc(e.period)}</div><h4>${esc(e.role)}</h4><p>${esc(e.org)}${e.place ? ' · ' + esc(e.place) : ''}</p></div>`).join('')}</div>
      <div class="edu light">${(site.education||[]).map(e => `<div class="reveal"><b>${esc(e.degree)}</b><span>${esc(e.school)}</span><em>${esc(e.period)}</em></div>`).join('')}</div>
    </div></section>

    <section class="section bg-sand"><div class="wrap">
      <div class="row-head"><div class="head reveal"><span class="eyebrow">Writing</span><h2>Notes on tourism, community & Nepal</h2></div><a class="link-arrow" href="/articles.html">All articles & blogs →</a></div>
      <div class="grid">${byDate(arts.items).slice(0,3).map(articleCard).join('') || '<p class="empty">New writing coming soon.</p>'}</div>
    </div></section>

    <section class="section"><div class="wrap"><div class="cta reveal">
      <div><span class="eyebrow">Let's work together</span><h2>Travel, volunteer, partner or research with me</h2><p>Whether you want to experience Nepal with Global Citizens, outsource to SmileWorks, collaborate on community projects or talk tourism research — I'd love to hear from you.</p></div>
      <a class="btn btn-gold" href="/contact.html">Start a conversation</a></div></div></section>`;
  }

  async function articles(){
    const d = await get('articles');
    const items = byDate(d.items);
    $('#main').innerHTML = pageHero('Writing', 'Articles & Blogs', 'Newspaper columns and personal notes on tourism, community, enterprise and Nepal.') + `<section class="section"><div class="wrap">
      <div class="filters"><button data-f="all" class="on">All</button><button data-f="Newspaper Article">Newspaper Articles</button><button data-f="Blog">Blogs</button></div>
      <div class="grid" id="list"></div></div></section>`;
    const draw = f => {
      const list = items.filter(i => f === 'all' || i.type === f);
      $('#list').innerHTML = list.length ? list.map(articleCard).join('') : '<p class="empty">Nothing here yet.</p>';
      effects();
    };
    document.querySelectorAll('.filters button').forEach(b => b.onclick = () => {
      document.querySelectorAll('.filters button').forEach(x => x.classList.remove('on')); b.classList.add('on'); draw(b.dataset.f);
    });
    const q = new URLSearchParams(location.search).get('type');
    $(`[data-f="${q === 'blogs' ? 'Blog' : q === 'articles' ? 'Newspaper Article' : 'all'}"]`).click();
  }

  async function post(){
    const s = new URLSearchParams(location.search).get('p');
    const d = await get('articles');
    const i = (d.items||[]).find(x => slug(x.title) === s);
    if (!i) { $('#main').innerHTML = pageHero('Writing','Post not found','') ; return; }
    document.title = i.title + ' | Prabesh Poudel';
    const url = encodeURIComponent(location.href), t = encodeURIComponent(i.title);
    $('#main').innerHTML = pageHero(i.type + ' · ' + fmtDate(i.date), i.title, i.summary) + `<article class="post">
      ${i.image ? `<img class="cover" src="${esc(i.image)}" alt="">` : ''}
      ${paras(i.body || i.summary)}
      ${i.link ? `<p><a href="${esc(i.link)}" target="_blank" rel="noopener">Read the original →</a></p>` : ''}
      <div class="share"><strong style="margin-right:6px">Share</strong>
        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${url}" target="_blank" rel="noopener">LinkedIn</a>
        <a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener">Facebook</a>
        <a href="https://x.com/intent/tweet?url=${url}&text=${t}" target="_blank" rel="noopener">X</a>
        <a href="https://wa.me/?text=${t}%20${url}" target="_blank" rel="noopener">WhatsApp</a>
        <a href="/articles.html" style="margin-left:auto">← All writing</a></div></article>`;
  }

  async function projects(){
    const d = await get('projects');
    $('#main').innerHTML = pageHero('Ventures & Projects', 'Building tourism, jobs and communities', 'Organisations I founded or lead, and the teaching that connects them.') +
      `<section class="section bg-sand"><div class="wrap grid">${(d.items||[]).map(projectCard).join('') || '<p class="empty">Nothing here yet.</p>'}</div></section>`;
  }

  async function media(){
    const d = await get('media');
    $('#main').innerHTML = pageHero('Media', 'In the news & on stage', 'Photos, interviews, talks and press.') + `<section class="section"><div class="wrap grid">${byDate(d.items).map(i => {
      const y = ytId(i.youtube);
      const visual = y ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${y}" allowfullscreen loading="lazy" title="${esc(i.title)}"></iframe>`
        : `<div class="thumb ${i.image ? '' : 'empty'}" data-i="◉" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}><span class="tag">${esc(i.type)}</span></div>`;
      return `<article class="card reveal">${visual}<div class="body"><div class="meta">${fmtDate(i.date)}</div><h3>${esc(i.title)}</h3><p>${esc(i.caption)}</p>
        ${i.link ? `<a class="more" href="${esc(i.link)}" target="_blank" rel="noopener">Open</a>` : ''}</div></article>`;
    }).join('') || '<p class="empty">Nothing here yet.</p>'}</div></section>`;
  }

  function contact(site){
    const sent = new URLSearchParams(location.search).get('sent');
    $('#main').innerHTML = pageHero('Contact', "Let's build something together", 'Travel, volunteering, outsourcing, partnerships or research — every good conversation starts with a message.') + `<section class="section"><div class="wrap contact">
      <div class="info-card reveal"><h2>Get in touch</h2><p>I usually reply within two working days.</p>
        ${site.email ? `<div class="info-item"><div class="ico">✉</div><div><small>Email</small><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></div></div>` : ''}
        ${site.phone ? `<div class="info-item"><div class="ico">☎</div><div><small>Phone</small><a href="tel:${esc(site.phone)}">${esc(site.phone)}</a></div></div>` : ''}
        ${site.location ? `<div class="info-item"><div class="ico">⌖</div><div><small>Based in</small>${esc(site.location)}</div></div>` : ''}
        ${site.linkedin ? `<div class="info-item"><div class="ico">in</div><div><small>LinkedIn</small><a href="${esc(site.linkedin)}" target="_blank" rel="noopener">linkedin.com/in/prabeshpoudel</a></div></div>` : ''}
      </div>
      <div class="form-card reveal">${sent ? '<p class="ok"><strong>Thank you!</strong> Your message has been sent.</p>' : ''}
      <form action="https://formsubmit.co/${esc(site.email)}" method="POST">
        <input type="hidden" name="_subject" value="New message from prabeshpoudel.com">
        <input type="hidden" name="_template" value="table"><input type="text" name="_honey" style="display:none">
        <input type="hidden" name="_next" value="${location.origin}/contact.html?sent=1">
        <div class="two"><div><label for="n">Name</label><input id="n" name="name" required></div><div><label for="e">Email</label><input id="e" type="email" name="email" required></div></div>
        <label for="t">Topic</label><select id="t" name="topic"><option>Global Citizens / travel & volunteering</option><option>SmileWorks Solutions / outsourcing</option><option>Partnership or community project</option><option>Research or teaching</option><option>Speaking</option><option>Other</option></select>
        <label for="m">Message</label><textarea id="m" name="message" required></textarea>
        <button class="btn btn-gold" type="submit" style="margin-top:22px">Send message</button></form></div></div></section>`;
  }

  function effects(){
    // reveal on scroll
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12}) : null;
    document.querySelectorAll('.reveal:not(.in)').forEach((el, k) => { el.style.transitionDelay = (k % 4) * 90 + 'ms'; io ? io.observe(el) : el.classList.add('in'); });
    // counters
    const co = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; co.unobserve(e.target);
      const el = e.target, to = parseFloat(el.dataset.to) || 0, t0 = performance.now();
      const tick = n => { const p = Math.min(1, (n - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick); }), {threshold:.5}) : null;
    document.querySelectorAll('.count:not([data-done])').forEach(el => { el.dataset.done = 1; co ? co.observe(el) : el.textContent = el.dataset.to; });
    // portrait 3D tilt + hero spotlight
    const pt = $('#portrait');
    if (pt && !pt.dataset.on && matchMedia('(hover:hover)').matches) {
      pt.dataset.on = 1; const tl = $('.tilt', pt), hero = $('.hero');
      let rx = 0, ry = 0, cx = 0, cy = 0, gx = 50, gy = 30;
      hero.addEventListener('pointermove', e => {
        const r = pt.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width/2)) / (r.width/2), y = (e.clientY - (r.top + r.height/2)) / (r.height/2);
        ry = Math.max(-1, Math.min(1, x)) * 12; rx = Math.max(-1, Math.min(1, y)) * -10;
        gx = (e.clientX - r.left) / r.width * 100; gy = (e.clientY - r.top) / r.height * 100;
        const hr = hero.getBoundingClientRect();
        hero.style.setProperty('--sx', (e.clientX - hr.left) + 'px'); hero.style.setProperty('--sy', (e.clientY - hr.top) + 'px');
      });
      hero.addEventListener('pointerleave', () => { rx = ry = 0; gx = 50; gy = 30; });
      (function loop(){ cx += (rx - cx) * 0.08; cy += (ry - cy) * 0.08;
        tl.style.transform = `rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`;
        tl.style.setProperty('--gx', gx + '%'); tl.style.setProperty('--gy', gy + '%');
        requestAnimationFrame(loop); })();
    }
    // card spotlight
    document.querySelectorAll('.pillar, .org, .card, .engage-item').forEach(c => { if (c.dataset.sp) return; c.dataset.sp = 1;
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px'); }); });
    // role rotator
    if (!window.__rot && $('#role')) { window.__rot = 1; get('site').then(s => rotate(s.roles || [])); }
  }

  function rotate(roles){
    const el = $('#role'); if (!el || roles.length < 2) return;
    let i = 0, ch = roles[0].length, del = true;
    const step = () => {
      const w = roles[i];
      if (del) { ch--; el.textContent = w.slice(0, ch); if (ch <= 0) { del = false; i = (i + 1) % roles.length; } setTimeout(step, ch <= 0 ? 300 : 45); }
      else { const nw = roles[i]; ch++; el.textContent = nw.slice(0, ch); if (ch >= nw.length) { del = true; setTimeout(step, 1900); } else setTimeout(step, 85); }
    };
    setTimeout(step, 2200);
  }

  // header + progress + back to top
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    const p = $('.progress'); if (p) p.style.width = (h > 0 ? y / h * 100 : 0) + '%';
    const hd = $('.site-header'); if (hd && page === 'home') hd.classList.toggle('solid', y > 60);
    const tt = $('.to-top'); if (tt) tt.classList.toggle('show', y > 600);
  };
  addEventListener('scroll', onScroll, {passive:true});
  document.addEventListener('click', e => { if (e.target.closest('.to-top')) scrollTo({top:0, behavior:'smooth'}); });
})();
