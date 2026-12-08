(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the hero console: each Send asks for a different set of fields ---------- */
  const RESPONSES = [
    { q: '?fields=summary', body: {
      name: 'Pretheshwaran S', role: '.NET Developer', base: 'Puducherry, IN',
      experienceYears: 2, lastCompany: 'Canwin Technologies', available: true, noticePeriodDays: 0,
      openTo: ['Chennai', 'Bengaluru', 'Remote'] } },
    { q: '?fields=backend', body: {
      languages: ['C#', 'LINQ', 'SQL', 'TypeScript'],
      frameworks: ['ASP.NET Core 8 Web API', 'ASP.NET MVC 5', '.NET Framework 4.6.2'],
      databases: ['Oracle', 'PostgreSQL', 'SQL Server', 'MongoDB', 'SQLite'],
      dataAccess: ['Dapper', 'ADO.NET', 'Npgsql', 'Stored procedures'],
      auth: ['JWT', 'RBAC', 'SSO'] } },
    { q: '?fields=projects', body: {
      projects: [
        { name: 'OEDS Merge', domain: 'engineering workflow', db: 'Oracle' },
        { name: 'agentAUX Meta', domain: 'insurance', db: 'PostgreSQL' },
        { name: 'Course Builder', domain: 'e-learning (LMS)', db: 'MongoDB' }] } },
  ];
  let turn = 0, typing = null;

  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function paint(json) {
    // colour a pretty-printed JSON string: keys, strings, numbers and literals
    return esc(json).replace(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g, (m, str, colon, lit, num) => {
      if (str) return colon ? `<span class="k">${str}</span><span class="p">:</span>` : `<span class="s">${str}</span>`;
      if (lit) return `<span class="n">${lit}</span>`;
      return `<span class="n">${num}</span>`;
    }).replace(/([{}\[\],])/g, '<span class="p">$1</span>');
  }

  function send() {
    const r = RESPONSES[turn % RESPONSES.length]; turn++;
    const url = $('#hero-url'), body = $('#hero-body');
    url.innerHTML = `/api/v1/pretheshwaran<span class="q">${r.q}</span>`;
    $('#hero-code').textContent = '…';
    $('#hero-time').textContent = ''; $('#hero-size').textContent = '';
    clearInterval(typing);
    const text = JSON.stringify(r.body, null, 2)
      .replace(/\[\s+([^\[\]{}]*?)\s+\]/g, (m, inner) => '[' + inner.replace(/\s*\n\s*/g, ' ') + ']')
      .replace(/\{\s+([^\[\]{}]*?)\s+\}/g, (m, inner) => '{ ' + inner.replace(/\s*\n\s*/g, ' ') + ' }');
    const ms = 28 + Math.floor(Math.random() * 30);
    setTimeout(() => {
      $('#hero-code').innerHTML = '<span class="ok">200 OK</span>';
      $('#hero-time').textContent = ms + ' ms';
      $('#hero-size').textContent = new Blob([text]).size + ' B';
      if (reduce) { body.innerHTML = paint(text); return; }
      let i = 0;
      typing = setInterval(() => {
        i = Math.min(text.length, i + 6);
        body.innerHTML = paint(text.slice(0, i)) + '<span class="caret"></span>';
        if (i >= text.length) { clearInterval(typing); body.innerHTML = paint(text) + '<span class="caret"></span>'; }
      }, 16);
    }, reduce ? 0 : 260);
  }
  $('#hero-send').addEventListener('click', send);
  setTimeout(send, reduce ? 0 : 900);

  /* ---------- bar border once the page scrolls ---------- */
  const bar = $('#bar');
  const onScroll = () => bar.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in'); io.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
  const log = $('#log-box');
  [...log.children].forEach((p, i) => { p.style.transitionDelay = (i * 110) + 'ms'; });
  io.observe(log);

  /* ---------- ⌘K route menu ---------- */
  const ROUTES = [...document.querySelectorAll('.routes a')].map((a) => ({
    href: a.getAttribute('href'), verb: a.querySelector('.verb').textContent,
    path: a.querySelector('.path').textContent, desc: a.querySelector('.desc').textContent }));
  ROUTES.unshift({ href: '#top', verb: 'GET', path: '/', desc: 'Top of the page' });
  const cmdk = $('#cmdk'), q = $('#cmdk-q'), list = $('#cmdk-list');
  let on = 0, shown = ROUTES, lastFocus = null;
  function render() {
    const t = q.value.trim().toLowerCase();
    shown = ROUTES.filter((r) => !t || (r.path + ' ' + r.desc).toLowerCase().includes(t));
    on = Math.min(on, Math.max(0, shown.length - 1));
    list.innerHTML = shown.map((r, i) => `<li class="${i === on ? 'is-on' : ''}"><a href="${r.href}"><span class="v">${r.verb}</span>${r.path}<span class="d">${r.desc}</span></a></li>`).join('')
      || '<li><a href="#hire"><span class="v" style="color:var(--signal)">404</span>No such route. Try /hire<span class="d"></span></a></li>';
  }
  function open() { lastFocus = document.activeElement; cmdk.classList.add('is-open'); q.value = ''; on = 0; render(); setTimeout(() => q.focus(), 20); }
  function close() { cmdk.classList.remove('is-open'); if (lastFocus) lastFocus.focus(); }
  $('#cmdk-open').addEventListener('click', open);
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk.classList.contains('is-open') ? close() : open(); return; }
    if (!cmdk.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') { e.preventDefault(); on = Math.min(shown.length - 1, on + 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); on = Math.max(0, on - 1); render(); }
    else if (e.key === 'Enter' && shown[on]) { e.preventDefault(); close(); location.hash = shown[on].href; }
  });
  q.addEventListener('input', () => { on = 0; render(); });
  cmdk.addEventListener('click', (e) => { if (e.target === cmdk) close(); if (e.target.closest('a')) close(); });

  /* ---------- POST /hire: composes an email ---------- */
  $('#hire-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target), v = (k) => (f.get(k) || '').toString().trim();
    const resp = $('#hire-resp');
    if (!v('company') && !v('role')) {
      resp.className = 'resp'; resp.textContent = '400 Bad Request: add at least "company" or "role".'; return;
    }
    const subject = `${v('role') || 'A role'} at ${v('company') || 'our company'}`;
    const body = [`Hi Pretheshwaran,`, ``, `Company: ${v('company') || '-'}`, `Role: ${v('role') || '-'}`, `Location: ${v('location') || '-'}`, ``, v('message'), ``].join('\n');
    location.href = `mailto:eshwaran1892@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    resp.className = 'resp ok'; resp.textContent = '202 Accepted: opening your mail app with the email written.';
  });
})();
