(function () {
  'use strict';
  var VER = 'v0.2.1';
  var API = '/portal/api/';
  var BASE = '/portal';
  var HOME = BASE + '/home';

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, el) { return (el || document).querySelector(sel); }

  function call(path, body) {
    return fetch(API + path, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; });
    }, function () { return { ok: false, status: 0, reason: 'network' }; });
  }

  var MSG = {
    email: 'Please enter a valid email address.',
    code: 'That code does not work. Check it, or ask for a new one.',
    slow: 'Too many tries. Please wait a few minutes and try again.',
    mail: 'We could not send the email just now. Please try again in a minute.',
    config: 'Signing in is not available right now. Please try again later.',
    network: 'No connection. Check your internet and try again.',
    error: 'Something went wrong. Please try again.'
  };
  function msg(r) { return MSG[r && r.reason] || MSG.error; }

  var root, logo;

  var NAV = [['', 'Home'], ['menu', 'Menu']];
  function frame(inner, who, tab) {
    var brand = logo
      ? '<img class="yp-logo" src="' + esc(logo) + '" alt="YellowDolphins">'
      : '<span class="yp-word">YellowDolphins</span>';
    var nav = who ? '<nav class="yp-nav" aria-label="Portal"><div class="yp-navin">' + NAV.map(function (n) {
      return '<a href="' + HOME + (n[0] ? '#/' + n[0] : '#/') + '"' + (tab === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>';
    }).join('') + '</div></nav>' : '';
    root.innerHTML =
      '<header class="yp-top"><div class="yp-bar"><a href="' + HOME + '" style="text-decoration:none" aria-label="YellowDolphins portal">' + brand + '</a>' +
      (who ? '<div class="yp-who"><span>' + esc(who) + '</span><button type="button" class="yp-link" data-out>Sign out</button></div>' : '') +
      '</div></header>' + nav +
      '<main class="yp-main">' + inner + '</main>' +
      '<footer class="yp-foot">YellowDolphins Agency B.V. · <a href="/privacy-policy">Privacy policy</a></footer>';
    var out = $('[data-out]', root);
    if (out) out.addEventListener('click', function () {
      out.disabled = true;
      call('auth/out').then(function () { location.href = BASE + '/login'; });
    });
  }

  function loading() { frame('<div class="yp-load" role="status">Loading…</div>'); }

  function login() {
    var state = { email: '' };
    function stepEmail(err) {
      frame(
        '<div class="yp-narrow"><div class="yp-card"><div class="yp-sec">' +
        '<p class="yp-kicker">Portal</p><h1>Sign in</h1>' +
        '<p>Enter your work email. We will send you a code to sign in.</p>' +
        (err ? '<div class="yp-err" role="alert">' + esc(err) + '</div>' : '') +
        '<form novalidate><div class="yp-field"><label for="yp-em">Work email</label>' +
        '<input id="yp-em" type="email" autocomplete="email" inputmode="email" required value="' + esc(state.email) + '"></div>' +
        '<button class="yp-btn full" type="submit">Send me a code</button></form>' +
        '</div></div></div>'
      );
      var f = $('form', root), em = $('#yp-em', root), b = $('button[type=submit]', root);
      em.focus();
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = em.value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) { state.email = v; return stepEmail(MSG.email); }
        state.email = v; b.disabled = true; b.textContent = 'Sending…';
        call('auth/start', { email: v }).then(function (r) { r.ok ? stepCode() : stepEmail(msg(r)); });
      });
    }
    function stepCode(err) {
      frame(
        '<div class="yp-narrow"><div class="yp-card"><div class="yp-sec blue">' +
        '<p class="yp-kicker">Check your inbox</p><h1>Enter your code</h1>' +
        '<p>If <strong>' + esc(state.email) + '</strong> has access to the portal, a 6-digit code is on its way. It works for ten minutes.</p>' +
        (err ? '<div class="yp-err" role="alert">' + esc(err) + '</div>' : '') +
        '<form novalidate><div class="yp-field"><label for="yp-cd">Code</label>' +
        '<input id="yp-cd" class="yp-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" required></div>' +
        '<button class="yp-btn full" type="submit">Sign in</button></form>' +
        '<div class="yp-row"><button type="button" class="yp-link" data-back>Use another email</button>' +
        '<button type="button" class="yp-link" data-again>Send a new code</button></div>' +
        '</div></div></div>'
      );
      var f = $('form', root), cd = $('#yp-cd', root), b = $('button[type=submit]', root);
      cd.focus();
      cd.addEventListener('input', function () {
        cd.value = cd.value.replace(/\D/g, '').slice(0, 6);
        if (cd.value.length === 6) f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit'));
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (b.disabled) return;
        if (cd.value.length !== 6) return stepCode(MSG.code);
        b.disabled = true; b.textContent = 'Signing in…';
        call('auth/verify', { email: state.email, code: cd.value }).then(function (r) {
          r.ok ? (location.href = HOME) : stepCode(msg(r));
        });
      });
      $('[data-back]', root).addEventListener('click', function () { stepEmail(); });
      $('[data-again]', root).addEventListener('click', function (e) {
        e.target.disabled = true;
        call('auth/start', { email: state.email }).then(function (r) { r.ok ? stepCode() : stepCode(msg(r)); });
      });
    }
    call('me').then(function (r) { r.ok ? (location.href = HOME) : stepEmail(); });
    loading();
  }

  var ME = null, CACHE = {};
  function eur(n) { return '\u20ac' + Number(n || 0).toLocaleString('en-US'); }
  function cr(n) { return (Math.round(n * 10) / 10) + (n === 1 ? ' credit' : ' credits'); }
  function get(key) {
    if (CACHE[key]) return Promise.resolve(CACHE[key]);
    return call(key).then(function (r) { if (r.ok) CACHE[key] = r; return r; });
  }
  function who() { return [ME.me.fn, ME.me.ln].filter(Boolean).join(' ') || ME.me.email; }
  function fail(r, tab) {
    if (r.status === 401) { location.href = BASE + '/login'; return; }
    frame('<div class="yp-narrow"><div class="yp-card"><div class="yp-err" role="alert">' + esc(msg(r)) + '</div><button class="yp-btn" type="button" data-retry>Try again</button></div></div>', ME ? who() : '', tab);
    $('[data-retry]', root).addEventListener('click', function () { location.reload(); });
  }

  function boxCard(b) {
    if (!b) return '<div class="yp-card"><div class="yp-sec"><p class="yp-kicker">Your box</p><h2>No box yet</h2><p class="yp-muted">Once your Marketing in a Box subscription starts, you will see it here.</p><a class="yp-link" href="' + HOME + '#/menu">See the menu</a></div></div>';
    var line = b.custom ? 'Custom box, tailored to your plan.' : cr(b.cpm) + ' a month' + (b.bonus ? ' + ' + cr(b.bonus) + ' bonus' : '');
    return '<div class="yp-card"><div class="yp-sec"><p class="yp-kicker">Your box</p><h2>' + esc(b.name) + '</h2>' +
      '<dl class="yp-dl">' +
      '<div><dt>Credits</dt><dd>' + esc(line) + '</dd></div>' +
      (b.sprint && !b.custom ? '<div><dt>Per 90-day sprint</dt><dd>' + esc(cr(b.sprint)) + '</dd></div>' : '') +
      (b.amount ? '<div><dt>Sprint fee</dt><dd>' + esc(eur(b.amount)) + ' <span class="yp-muted">excl. VAT</span></dd></div>' : '') +
      (b.extra ? '<div><dt>Extra credits</dt><dd>' + esc(cr(b.extra)) + '</dd></div>' : '') +
      (b.setup ? '<div><dt>Engine Setup, one-off</dt><dd>' + esc(eur(b.setup)) + ' <span class="yp-muted">excl. VAT</span></dd></div>' : '') +
      (b.xoff ? '<div><dt>Discount on extra credits</dt><dd>' + b.xoff + '%</dd></div>' : '') +
      '</dl><a class="yp-link" href="' + HOME + '#/menu">See what you can cook with it</a></div></div>';
  }

  function viewHome() {
    get('box').then(function (r) {
      if (!r.ok) return fail(r, '');
      frame(
        '<p class="yp-kicker">' + esc(ME.co.name) + '</p><h1>Hi ' + esc(ME.me.fn || 'there') + '</h1>' +
        '<p>Welcome to the YellowDolphins portal. This is where your box, sprint plans and documents come together.</p>' +
        '<div class="yp-grid">' + boxCard(r.box) +
        '<div class="yp-card"><div class="yp-sec blue"><p class="yp-kicker">This sprint</p><h2>Sprint plan</h2><p class="yp-muted">Coming soon.</p></div></div>' +
        '</div>', who(), '');
    });
  }

  var KIND = { a: 'In every box', m: 'Monthly', p: 'One-off', r: 'On request' };
  function price(x) {
    if (x.t === 'r' || !x.c) return 'On request';
    return cr(x.c) + (x.t === 'p' ? '' : ' a month');
  }
  var GC = ['#1D335B', '#009FE3', '#F19034', '#FEC800', '#1E8A4C'];

  function viewMenu(group) {
    get('menu').then(function (r) {
      if (!r.ok) return fail(r, 'menu');
      var g = group === '' || group == null ? -1 : +group;
      var chips = '<div class="yp-chips" role="group" aria-label="Filter by group"><a href="' + HOME + '#/menu"' + (g < 0 ? ' aria-current="true"' : '') + '>All</a>' +
        r.groups.map(function (n, i) { return '<a href="' + HOME + '#/menu/g' + i + '"' + (g === i ? ' aria-current="true"' : '') + '>' + esc(n) + '</a>'; }).join('') + '</div>';
      var list = r.dishes.filter(function (x) { return g < 0 || x.g === g; });
      var cards = list.map(function (x) {
        return '<a class="yp-card yp-dish" href="' + HOME + '#/menu/' + encodeURIComponent(x.s) + '" style="border-top-color:' + (GC[x.g] || GC[0]) + '">' +
          '<span class="yp-tag">' + esc(KIND[x.t] || '') + '</span><h3>' + esc(x.n) + '</h3><p>' + esc(x.d) + '</p>' +
          '<span class="yp-price">' + esc(price(x)) + '</span></a>';
      }).join('');
      frame('<p class="yp-kicker">The menu</p><h1>What we can cook</h1>' +
        '<p>Every dish runs on your credits. Monthly dishes run all sprint; one-off dishes are cooked once.</p>' + chips +
        '<div class="yp-dishes">' + (cards || '<p class="yp-muted">No dishes in this group.</p>') + '</div>', who(), 'menu');
    });
  }

  function viewDish(slug) {
    get('menu').then(function (r) {
      if (!r.ok) return fail(r, 'menu');
      var by = {}; r.dishes.forEach(function (x) { by[x.s] = x; });
      var x = by[slug];
      if (!x) { location.hash = '#/menu'; return; }
      var heads = ["What's included", 'What you provide', 'Not included', 'Good to know'];
      var link = function (s) { return by[s] ? '<a href="' + HOME + '#/menu/' + encodeURIComponent(s) + '">' + esc(by[s].n) + '</a>' : ''; };
      var fmt = x.fv.length ? '<div class="yp-card"><div class="yp-sec orange"><h2>Options</h2><ul class="yp-opts">' + x.fv.map(function (f) {
        return '<li><strong>' + esc(f.n) + '</strong><span>' + esc(f.c ? cr(f.c) + (x.t === 'p' ? '' : ' a month') : 'On request') + '</span></li>';
      }).join('') + '</ul></div></div>' : '';
      var rel = [x.rq.length ? '<p><strong>Requires</strong> ' + x.rq.map(link).filter(Boolean).join(', ') + '</p>' : '',
        x.pw.length ? '<p><strong>Pairs well with</strong> ' + x.pw.map(link).filter(Boolean).join(', ') + '</p>' : ''].join('');
      frame('<p><a class="yp-link" href="' + HOME + '#/menu">\u2190 Back to the menu</a></p>' +
        '<p class="yp-kicker">' + esc(r.groups[x.g] || '') + '</p><h1>' + esc(x.n) + '</h1>' +
        '<p class="yp-lead">' + esc(x.p || x.d) + '</p>' +
        '<p><span class="yp-tag">' + esc(KIND[x.t] || '') + '</span> <span class="yp-price">' + esc(price(x)) + '</span></p>' +
        '<div class="yp-grid">' + fmt + x.b.map(function (t, i) {
          return t ? '<div class="yp-card"><div class="yp-sec' + (i === 1 ? ' blue' : i === 2 ? ' orange' : '') + '"><h2>' + heads[i] + '</h2><p>' + esc(t) + '</p></div></div>' : '';
        }).join('') + '</div>' + (rel ? '<div class="yp-rel">' + rel + '</div>' : ''), who(), 'menu');
      window.scrollTo(0, 0);
    });
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'menu') {
      if (!h[1]) return viewMenu();
      if (/^g\d$/.test(h[1])) return viewMenu(h[1].slice(1));
      return viewDish(decodeURIComponent(h[1]));
    }
    viewHome();
  }

  function home() {
    loading();
    call('me').then(function (r) {
      if (!r.ok) return fail(r, '');
      ME = r;
      window.addEventListener('hashchange', route);
      route();
    });
  }

  function start() {
    root = document.getElementById('yldp');
    if (!root) { root = document.createElement('div'); root.id = 'yldp'; document.body.appendChild(root); }
    logo = root.getAttribute('data-logo') || '';
    document.documentElement.setAttribute('data-yldp', VER);
    var path = location.pathname.replace(/\/+$/, '');
    if (path === BASE + '/login') login(); else home();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
