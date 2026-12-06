(function(){
  const page = document.body.dataset.page;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paras = s => String(s||'').split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  const get = f => fetch('data/' + f + '.json', {cache:'no-cache'}).then(r => r.json()).catch(() => ({}));
  const fmtDate = d => { if(!d) return ''; const x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}); };
  const slug = s => String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const ytId = u => { const m = String(u||'').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); return m ? m[1] : ''; };

  // Himalaya silhouette (Machhapuchhre-inspired) used in heroes
  const mountains = `<svg viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
    <path fill="#3a3c3e" d="M0 250 L160 170 L260 210 L420 120 L540 190 L640 140 L720 40 L760 95 L800 60 L900 170 L1040 110 L1180 190 L1300 130 L1440 200 L1440 320 L0 320Z"/>
    <path fill="#48494b" d="M0 290 L200 230 L380 265 L560 215 L760 270 L960 225 L1160 268 L1320 235 L1440 255 L1440 320 L0 320Z"/>
    <path fill="#f4f2ee" opacity=".18" d="M720 40 L745 78 L730 72 L712 88 L700 70Z"/></svg>`;

  const NAV = [['index.html','Home','home'],['articles.html','Articles & Blogs','articles'],['projects.html','Projects','projects'],['media.html','Media','media'],['contact.html','Contact','contact']];

  get('site').then(site => {
    document.title = (page === 'home' ? '' : (NAV.find(n => n[2] === page)||['', ''])[1] + ' | ') + (site.name || 'Prabesh Poudel');
    renderChrome(site);
    const r = {home, articles, post, projects, media, contact}[page];
    if (r) r(site);
  });

  function renderChrome(site){
    const h = document.getElementById('header');
    h.innerHTML = `<div class="nav"><a class="brand" href="index.html">${esc(site.name)}</a>
      <button class="menu-toggle" aria-label="Menu">&#9776;</button>
      <ul class="menu">${NAV.map(n => `<li><a href="${n[0]}" class="${(page===n[2] || (page==='post'&&n[2]==='articles'))?'active':''}">${n[1]}</a></li>`).join('')}</ul></div>`;
    h.querySelector('.menu-toggle').onclick = () => h.querySelector('.menu').classList.toggle('open');
    const socials = [['linkedin','LinkedIn'],['facebook','Facebook'],['twitter','X'],['instagram','Instagram']]
      .filter(s => site[s[0]]).map(s => `<a href="${esc(site[s[0]])}" target="_blank" rel="noopener">${s[1]}</a>`).join('');
    document.getElementById('footer').innerHTML = `<div class="wrap"><div>© ${new Date().getFullYear()}<br>www.prabeshpoudel.com</div><div class="social">${socials}</div></div>`;
  }

  function pageHero(title){ return `<div class="page-hero">${mountains}<h1>${esc(title)}</h1></div>`; }

  function home(site){
    const initials = (site.name||'').split(' ').map(w => w[0]).join('');
    const heroStyle = site.hero_image ? `style="background-image:url('${esc(site.hero_image)}')"` : '';
    document.getElementById('main').innerHTML = `
      <div class="hero" ${heroStyle}>${site.hero_image ? '' : mountains}</div>
      <p class="tagline">${esc(site.tagline)}</p>
      <section class="band"><div class="wrap about">
        <div class="photo" ${site.photo ? `style="background-image:url('${esc(site.photo)}')"` : ''}>${site.photo ? '' : esc(initials)}</div>
        <div class="prose"><p>${esc(site.intro)}</p>${(site.bio||[]).map(p => `<p>${esc(p)}</p>`).join('')}</div>
      </div></section>
      <section class="section"><div class="wrap cols">
        <div><h2>Experience</h2><ul class="timeline">${(site.experience||[]).map(e => `<li><strong>${esc(e.role)}</strong>${esc(e.org)}<br><span>${esc(e.period)}${e.place ? ' · ' + esc(e.place) : ''}</span></li>`).join('')}</ul></div>
        <div><h2>Education</h2><ul class="timeline">${(site.education||[]).map(e => `<li><strong>${esc(e.degree)}</strong>${esc(e.school)}<br><span>${esc(e.period)}</span></li>`).join('')}</ul></div>
      </div></section>`;
  }

  function articles(){
    get('articles').then(d => {
      const items = (d.items||[]).sort((a,b) => String(b.date).localeCompare(String(a.date)));
      const main = document.getElementById('main');
      main.innerHTML = pageHero('Articles & Blogs') + `<section class="section"><div class="wrap">
        <div class="filters"><button data-f="all" class="on">All</button><button data-f="Newspaper Article">Newspaper Articles</button><button data-f="Blog">Blogs</button></div>
        <div class="grid" id="list"></div></div></section>`;
      const draw = f => {
        const list = items.filter(i => f === 'all' || i.type === f);
        main.querySelector('#list').innerHTML = list.length ? list.map(i => {
          const href = i.type === 'Newspaper Article' && i.link ? esc(i.link) : 'post.html?p=' + slug(i.title);
          const ext = href.startsWith('http');
          return `<article class="card"><div class="thumb" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}></div><div class="body">
            <div class="meta">${esc(i.type)}${i.outlet ? ' · ' + esc(i.outlet) : ''} · ${fmtDate(i.date)}</div>
            <h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
            <a class="more" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ''}>${ext ? 'Read on ' + esc(i.outlet || 'site') + ' →' : 'Read more →'}</a></div></article>`;
        }).join('') : '<p class="empty">Nothing here yet.</p>';
      };
      main.querySelectorAll('.filters button').forEach(b => b.onclick = () => {
        main.querySelectorAll('.filters button').forEach(x => x.classList.remove('on')); b.classList.add('on'); draw(b.dataset.f);
      });
      const q = new URLSearchParams(location.search).get('type');
      const start = q === 'blogs' ? 'Blog' : q === 'articles' ? 'Newspaper Article' : 'all';
      main.querySelector(`[data-f="${start}"]`).click();
    });
  }

  function post(){
    const s = new URLSearchParams(location.search).get('p');
    get('articles').then(d => {
      const i = (d.items||[]).find(x => slug(x.title) === s);
      document.getElementById('main').innerHTML = i ? `<article class="post">
        <div class="meta">${esc(i.type)} · ${fmtDate(i.date)}</div><h1>${esc(i.title)}</h1>
        ${i.image ? `<img class="cover" src="${esc(i.image)}" alt="">` : ''}
        ${paras(i.body || i.summary)}
        ${i.link ? `<p><a href="${esc(i.link)}" target="_blank" rel="noopener">Original link →</a></p>` : ''}
        <p><a href="articles.html">← All articles & blogs</a></p></article>` : '<div class="post"><p class="empty">Post not found.</p></div>';
      if (i) document.title = i.title + ' | Prabesh Poudel';
    });
  }

  function projects(){
    get('projects').then(d => {
      document.getElementById('main').innerHTML = pageHero('Projects') + `<section class="band"><div class="wrap grid">${(d.items||[]).map(i => `
        <article class="card"><div class="thumb" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}></div><div class="body">
        <div class="meta">${esc(i.role)}</div><h3>${esc(i.title)}</h3><p>${esc(i.summary)}</p>
        ${i.link ? `<a class="more" href="${esc(i.link)}" target="_blank" rel="noopener">Visit →</a>` : ''}</div></article>`).join('') || '<p class="empty">Nothing here yet.</p>'}</div></section>`;
    });
  }

  function media(){
    get('media').then(d => {
      const items = (d.items||[]).sort((a,b) => String(b.date).localeCompare(String(a.date)));
      document.getElementById('main').innerHTML = pageHero('Media') + `<section class="section"><div class="wrap grid">${items.map(i => {
        const y = ytId(i.youtube);
        const visual = y ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${y}" allowfullscreen loading="lazy" title="${esc(i.title)}"></iframe>` : `<div class="thumb" ${i.image ? `style="background-image:url('${esc(i.image)}')"` : ''}></div>`;
        return `<article class="card">${visual}<div class="body"><div class="meta">${esc(i.type)} · ${fmtDate(i.date)}</div><h3>${esc(i.title)}</h3><p>${esc(i.caption)}</p>
          ${i.link ? `<a class="more" href="${esc(i.link)}" target="_blank" rel="noopener">Open →</a>` : ''}</div></article>`;
      }).join('') || '<p class="empty">Nothing here yet.</p>'}</div></section>`;
    });
  }

  function contact(site){
    document.getElementById('main').innerHTML = pageHero('Contact') + `<section class="section"><div class="wrap contact">
      <div><h2 style="font-family:var(--serif)">Get in touch</h2><p>For speaking, teaching, partnerships, volunteering with Global Citizens or business enquiries, send a message.</p>
        <dl>${site.email ? `<dt>Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd>` : ''}
        ${site.phone ? `<dt>Phone</dt><dd>${esc(site.phone)}</dd>` : ''}
        ${site.location ? `<dt>Location</dt><dd>${esc(site.location)}</dd>` : ''}
        ${site.linkedin ? `<dt>LinkedIn</dt><dd><a href="${esc(site.linkedin)}" target="_blank" rel="noopener">linkedin.com/in/prabeshpoudel</a></dd>` : ''}</dl></div>
      <form action="https://formsubmit.co/${esc(site.email)}" method="POST">
        <input type="hidden" name="_subject" value="New message from prabeshpoudel.com">
        <input type="hidden" name="_template" value="table"><input type="text" name="_honey" style="display:none">
        <input type="hidden" name="_next" value="${location.origin}${location.pathname}?sent=1">
        ${new URLSearchParams(location.search).get('sent') ? '<p><strong>Thank you — your message has been sent.</strong></p>' : ''}
        <label for="n">Name</label><input id="n" name="name" required>
        <label for="e">Email</label><input id="e" type="email" name="email" required>
        <label for="m">Message</label><textarea id="m" name="message" required></textarea>
        <button class="btn" type="submit">Send message</button></form></div></section>`;
  }
})();
