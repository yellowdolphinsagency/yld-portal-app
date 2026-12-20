(function () {
  'use strict';
  var VER = 'v0.1.0';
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

  function frame(inner, who) {
    var brand = logo
      ? '<img class="yp-logo" src="' + esc(logo) + '" alt="YellowDolphins">'
      : '<span class="yp-word">YellowDolphins</span>';
    root.innerHTML =
      '<header class="yp-top"><div class="yp-bar"><a href="' + HOME + '" style="text-decoration:none" aria-label="YellowDolphins portal">' + brand + '</a>' +
      (who ? '<div class="yp-who"><span>' + esc(who) + '</span><button type="button" class="yp-link" data-out>Sign out</button></div>' : '') +
      '</div></header>' +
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

  function home() {
    loading();
    call('me').then(function (r) {
      if (r.status === 401) { location.href = BASE + '/login'; return; }
      if (!r.ok) { frame('<div class="yp-narrow"><div class="yp-card"><div class="yp-err" role="alert">' + esc(msg(r)) + '</div><button class="yp-btn" type="button" onclick="location.reload()">Try again</button></div></div>'); return; }
      var me = r.me || {}, co = r.co || {};
      frame(
        '<p class="yp-kicker">' + esc(co.name) + '</p><h1>Hi ' + esc(me.fn || 'there') + '</h1>' +
        '<p>Welcome to the YellowDolphins portal. This is where your box, sprint plans and documents come together.</p>' +
        '<div class="yp-grid">' +
        '<div class="yp-card"><div class="yp-sec"><h2>Your box</h2><p class="yp-muted">Coming soon.</p></div></div>' +
        '<div class="yp-card"><div class="yp-sec blue"><h2>Sprint plan</h2><p class="yp-muted">Coming soon.</p></div></div>' +
        '</div>',
        [me.fn, me.ln].filter(Boolean).join(' ') || me.email
      );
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
