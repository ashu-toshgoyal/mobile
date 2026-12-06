// JavaScript that runs INSIDE the Amizone page. It is the phone version of
// login.py (fill form, wait for Cloudflare, press LOGIN) and fetch_attandance.py.

export const loginScript = (id, password) => `
(function () {
  if (window.__novaLogin) return;
  window.__novaLogin = true;
  var send = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function setValue(el, value) {
    var setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    el.focus();
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function visible(el) { return el && el.offsetParent !== null; }

  (async function () {
    var user, pass, t0 = Date.now();
    while (Date.now() - t0 < 12000) {
      pass = Array.from(document.querySelectorAll('input[type=password]')).find(visible);
      user = Array.from(document.querySelectorAll(
        "input[name='UserName'],input[name='username'],input[id*='serName' i],input[type=text]")).find(visible);
      if (user && pass) break;
      await sleep(150);
    }
    if (!user || !pass) { send({ type: 'challenge', reason: 'form' }); window.__novaLogin = false; return; }
    setValue(user, ${JSON.stringify(id)});
    setValue(pass, ${JSON.stringify(password)});

    // Wait for the Cloudflare check to finish by itself; ask the person only if it does not
    var asked = false;
    t0 = Date.now();
    while (Date.now() - t0 < 120000) {
      var box = document.querySelector("input[name='cf-turnstile-response']");
      if (!box || (box.value && box.value.length > 10)) break;
      if (!asked && Date.now() - t0 > 30000) { asked = true; send({ type: 'challenge', reason: 'cloudflare' }); }
      await sleep(200);
    }
    var buttons = Array.from(document.querySelectorAll("button,input[type=submit]"));
    var btn = buttons.find(function (b) { return /login|sign in|log in/i.test(b.innerText || b.value || ''); }) || buttons[0];
    if (!btn) { send({ type: 'challenge', reason: 'button' }); return; }
    send({ type: 'submitted' });
    btn.click();
  })().catch(function (e) { send({ type: 'error', message: String(e) }); });
})();
true;
`;

export const logoutScript = `
(function () {
  var send = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var link = document.querySelector('a[href*="ogout" i],a[href*="ogoff" i],a[href*="ignout" i]');
  if (!link) { send({ type: 'error', message: 'Could not log out the previous account' }); return; }
  fetch(link.href, { credentials: 'include' }).catch(function () {}).then(function () { location.href = '/'; });
})();
true;
`;

export const scrapeScript = `
(function () {
  if (window.__novaSync) return;
  window.__novaSync = true;
  var send = function (m) { window.ReactNativeWebView.postMessage(JSON.stringify(m)); };

  function text(el) {
    var walker = el.ownerDocument.createTreeWalker(el, 4), parts = [], node;
    while ((node = walker.nextNode())) { var t = node.nodeValue.trim(); if (t) parts.push(t); }
    return parts.join(' ');
  }
  async function get(url) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 20000);
    try {
      var r = await fetch(url, { credentials: 'include', headers: { 'X-Requested-With': 'XMLHttpRequest' }, signal: ctl.signal });
      return { ok: r.ok, status: r.status, html: await r.text() };
    } finally { clearTimeout(timer); }
  }
  function rows(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    return Array.from(doc.querySelectorAll('table tbody tr')).map(function (tr) {
      var link = tr.querySelector('a[href]');
      return { cells: Array.from(tr.querySelectorAll('td')).map(text), href: link ? link.getAttribute('href') : '' };
    });
  }
  function parseCourse(row) {
    var c = row.cells;
    if (c.length < 4 || !c[0] || ['course code', 's.no', 'sno'].indexOf(c[0].toLowerCase()) >= 0) return null;
    var attended = 0, total = 0, rest = c.slice(2);
    for (var i = 0; i < rest.length; i++) {
      var n = rest[i].indexOf('/') >= 0 ? rest[i].match(/\\d+/g) : null;
      if (n && n.length >= 2 && +n[1] > 0) { attended = +n[0]; total = +n[1]; break; }
    }
    if (!total) {
      var nums = rest.filter(function (t) { return /^\\d+$/.test(t); }).map(Number);
      if (nums.length >= 2 && nums[1] >= nums[0]) { attended = nums[0]; total = nums[1]; }
    }
    return { code: c[0], name: c[1], attended: attended, total: total, href: row.href, logs: [] };
  }
  function parseLog(row) {
    var c = row.cells;
    if (c.length < 3) return null;
    var status = c.find(function (t) { return /^(present|absent|p|a)$/i.test(t); });
    var present = 0, absent = 0;
    if (status) { if (/^p/i.test(status)) present = 1; else absent = 1; }
    else {
      var all = c.join(' ').toLowerCase();
      if (all.indexOf('absent') >= 0) absent = 1; else if (all.indexOf('present') >= 0) present = 1;
    }
    var date = c.find(function (t) { return /^\\d{2}\\/\\d{2}\\/\\d{4}/.test(t); }) || c[0];
    var day = c.find(function (t) { return /^(mon|tue|wed|thu|fri|sat|sun)/i.test(t); }) || '';
    var time = c.find(function (t) { return /\\d:\\d\\d/.test(t); }) || '';
    return { date: date, day: day, timings: time, present: present, absent: absent };
  }

  async function run() {
    var urls = ['/Academics/MyCourses', '/Academics/MyCourses/Index', '/Home'];
    var courses = [], statuses = [];
    for (var i = 0; i < urls.length && !courses.length; i++) {
      var res = await get(urls[i]);
      statuses.push(res.status);
      var low = res.html.toLowerCase();
      if (low.indexOf('login student') >= 0 && low.indexOf('forgot username') >= 0) continue;
      if (res.ok) courses = rows(res.html).map(parseCourse).filter(Boolean);
    }
    if (!courses.length) { send({ type: 'error', message: 'No courses found (HTTP ' + statuses.join(', ') + ')' }); return; }
    send({ type: 'courses', courses: courses });

    var queue = courses.filter(function (c) {
      return c.href && c.href.charAt(0) !== '#' && c.href.toLowerCase().indexOf('javascript') < 0;
    });
    var failed = 0;
    async function worker() {
      var course;
      while ((course = queue.shift())) {
        try {
          var url = new URL(course.href, location.origin);
          if (url.origin !== location.origin) continue;
          var r = await get(url.href);
          if (r.ok) course.logs = rows(r.html).map(parseLog).filter(Boolean); else failed++;
        } catch (e) { failed++; }
      }
    }
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
    courses.forEach(function (c) { delete c.href; });
    send({ type: 'done', courses: courses, failed: failed });
  }
  run().catch(function (e) { send({ type: 'error', message: String(e) }); })
       .then(function () { window.__novaSync = false; });
})();
true;
`;