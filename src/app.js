(function () {
  'use strict';
  var VER = 'v0.4.0';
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

  var NAV = [['', 'Home'], ['sprint', 'Sprint plan'], ['sign', 'Sign'], ['menu', 'Menu']];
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

  var ME = null, CACHE = {}, SPV = {};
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

  var ST = { open: ['Waiting for your approval', 'yp-pill warn'], returned: ['Changes requested', 'yp-pill'], approved: ['Approved', 'yp-pill ok'], msa: ['Approved with your contract', 'yp-pill ok'] };
  var MC = { ct: 'Contacts in your CRM', en: 'Contacts enriched', li: 'People posting on LinkedIn', gsc: 'Clicks from Google (28 days)', ai: 'Website visits from AI assistants', auto: 'Emails sent by your flows (month)', cr: 'Email click rate', ev: 'Event sign-ups', lead: 'New leads (month)', sig: 'ICP accounts showing signals', flw: 'Flows sending email (month)', org: 'Visits from Google search (month)', shw: 'Event show-up rate', cor: 'Campaign open rate', ccr: 'Campaign click rate' };
  var AG = [['Start of sprint', 'Kick-off', 'We lock the goal, the themes and the timing together.'], ['Prerequisite', 'Input and access', 'Access to the tools, data and people we need, from day one.'], ['Decision-making', 'The One Approver', 'One decision-maker, so copy and screens never stall.'], ['Response time', 'Quick alignment', 'Feedback within 2 business days keeps the plan on track.'], ['In between', 'Check-in', '30 minutes every two weeks on progress and priorities.'], ['End of sprint', 'Sprint review', 'We review the results and plan the next sprint together.']];
  function day(iso, opt) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', opt || { day: 'numeric', month: 'long', year: 'numeric' }); }
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function monthName(iso, i) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + i); return d.toLocaleDateString('en-GB', { month: 'long' }); }
  function pill(st) { var x = ST[st] || [st, 'yp-pill']; return '<span class="' + x[1] + '">' + esc(x[0]) + '</span>'; }

  function spCard(sr) {
    var p = sr.plan;
    if (!p) return '<div class="yp-card"><div class="yp-sec blue"><p class="yp-kicker">This sprint</p><h2>Sprint plan</h2><p class="yp-muted">Your next sprint plan will appear here once it is ready.</p></div></div>';
    return '<div class="yp-card"><div class="yp-sec blue"><p class="yp-kicker">Sprint plan</p><h2>' + esc(p.goal.t || p.code) + '</h2>' +
      '<p>' + pill(p.status) + '</p>' +
      (p.start ? '<p class="yp-muted">' + esc(day(p.start)) + ' to ' + esc(day(addDays(p.start, 89))) + '</p>' : '') +
      '<a class="yp-link" href="' + HOME + '#/sprint">' + (sr.canDecide ? 'Read and approve the plan' : 'Open the sprint plan') + '</a></div></div>';
  }

  function viewSprint(sp, flash) {
    call('sprint', sp ? { sp: sp } : {}).then(function (r) {
      if (!r.ok) return fail(r, 'sprint');
      CACHE.sprint = null;
      var p = r.plan;
      if (p) SPV['sp:' + p.sp] = p.v;
      if (!p) { frame('<p class="yp-kicker">Sprint plan</p><h1>No plan yet</h1><p>Your sprint plan will appear here once we have prepared it with you.</p>', who(), 'sprint'); return; }
      var used = 0, inc = 0;
      p.lines.forEach(function (l) { var t = l.c.reduce(function (a, b) { return a + b; }, 0); if (l.k === 'b') used += t; if (l.k === 'd') inc -= t; });
      var other = r.plans.length > 1 ? '<div class="yp-chips" aria-label="Other sprint plans">' + r.plans.map(function (x) {
        return '<a href="' + HOME + '#/sprint/' + esc(x.sp) + '"' + (x.sp === p.sp ? ' aria-current="true"' : '') + '>' + esc(x.sp.slice(0, 4) + ' sprint ' + (+x.sp.slice(4))) + '</a>';
      }).join('') + '</div>' : '';
      var mh = [0, 1, 2].map(function (i) { return p.start ? monthName(p.start, i) : 'Month ' + (i + 1); });
      var rows = p.lines.map(function (l) {
        var tot = l.c.reduce(function (a, b) { return a + b; }, 0);
        var tag = l.k === 'x' ? '<span class="yp-tag x">Extra</span>' : l.k === 'f' ? '<span class="yp-tag">Included</span>' : '';
        return '<tr><th scope="row"><strong>' + esc(l.n) + '</strong> ' + tag + (l.d ? '<span class="yp-muted">' + esc(l.d) + '</span>' : '') + '</th>' +
          l.c.map(function (c, i) { return '<td data-m="' + esc(mh[i]) + '"><b>' + (l.k === 'f' ? 'incl.' : c ? c : '·') + '</b>' + (l.t[i] ? '<span>' + esc(l.t[i]) + '</span>' : '') + '</td>'; }).join('') +
          '<td class="yp-tot">' + (l.k === 'f' ? 'incl.' : tot) + '</td></tr>';
      }).join('');
      var ms = p.ms.filter(function (m) { return MC[m.k]; }).map(function (m) {
        var f = function (v) { return v == null ? '·' : String(v); };
        return '<tr><th scope="row">' + esc(MC[m.k]) + '</th><td>' + f(m.b) + '</td><td>' + f(m.w6) + '</td><td>' + f(m.w13) + '</td></tr>';
      }).join('');
      var ag = AG.map(function (a, i) { var x = p.ag[i] || {}; return '<div class="yp-agr"><span class="yp-tag">' + esc(a[0]) + '</span><strong>' + esc(x.t || a[1]) + '</strong><p>' + esc(x.d || a[2]) + '</p></div>'; }).join('');
      var dec = '';
      if (p.status === 'approved' || p.status === 'msa') dec = '<div class="yp-note">Approved' + (p.decidedAt ? ' on ' + esc(day(p.decidedAt)) : '') + (p.decidedBy ? ' by ' + esc(p.decidedBy) : '') + (p.decidedHow ? ' (' + esc(p.decidedHow.charAt(0).toLowerCase() + p.decidedHow.slice(1)) + ')' : '') + '.</div>';
      else if (p.status === 'returned') dec = '<div class="yp-note">You asked for changes' + (p.decidedAt ? ' on ' + esc(day(p.decidedAt)) : '') + '. We are working on a new version.' + (p.note ? '<br><em>' + esc(p.note) + '</em>' : '') + '</div>';
      var act = '';
      if (p.status === 'open') {
        if (p.extra > 0) act = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Ready to sign</h2><p>This plan includes ' + esc(cr(p.extra)) + ' on top of your box, so your Contract Signer signs it with a code by text message.</p><a class="yp-btn" href="' + HOME + '#/sign/sp:' + encodeURIComponent(p.sp) + '">Open the signing page</a></div></div>';
        else if (!r.canDecide) act = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Waiting for approval</h2><p>The One Approver of your team reviews and approves this plan.</p></div></div>';
        else if (p.extra > 0) act = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Ready to sign</h2><p>This plan includes ' + esc(cr(p.extra)) + ' on top of your box. Because that adds to your fee, your Contract Signer signs it with a code by text message.</p><a class="yp-btn" href="' + HOME + '#/sign/sp:' + encodeURIComponent(p.sp) + '">Open the signing page</a></div></div>';
        else act = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Your decision</h2><p>Happy with the plan? Approve it and we start cooking. Something to change? Tell us what, and we send a new version.</p>' +
          '<div class="yp-row" style="justify-content:flex-start"><button type="button" class="yp-btn" data-ok>Approve the plan</button><button type="button" class="yp-btn ghost" data-ret>Ask for changes</button></div>' +
          '<form class="yp-ret" hidden><div class="yp-field"><label for="yp-note">What should we change?</label><textarea id="yp-note" rows="4" maxlength="1000"></textarea></div><button class="yp-btn" type="submit">Send to YellowDolphins</button></form>' +
          '<div data-err></div></div></div>';
      }
      frame((flash ? '<div class="yp-note" role="status">' + esc(flash) + '</div>' : '') +
        '<p class="yp-kicker">Sprint plan ' + esc(p.code) + '</p><h1>' + esc(p.goal.t || 'Your sprint') + '</h1>' +
        '<p>' + pill(p.status) + (p.start ? ' <span class="yp-muted">' + esc(day(p.start)) + ' to ' + esc(day(addDays(p.start, 89))) + '</span>' : '') + '</p>' + other + dec +
        '<div class="yp-grid">' +
        '<div class="yp-card"><div class="yp-sec"><p class="yp-kicker">The goal</p><h2>' + esc(p.goal.t) + '</h2><p>' + esc(p.goal.d) + '</p></div></div>' +
        '<div class="yp-card"><div class="yp-sec blue"><p class="yp-kicker">The result</p><h2>' + esc(p.result.t) + '</h2><p>' + esc(p.result.d) + '</p></div></div></div>' +
        '<h2 class="yp-h">Three months, three steps</h2><div class="yp-months">' + p.months.map(function (m, i) {
          return '<div class="yp-card"><div class="yp-sec' + (i === 1 ? ' blue' : i === 2 ? ' orange' : '') + '"><p class="yp-kicker">' + esc(mh[i]) + (m.ph ? ' · ' + esc(m.ph) : '') + '</p><h2>' + esc(m.t) + '</h2><p>' + esc(m.d) + '</p></div></div>';
        }).join('') + '</div>' +
        '<h2 class="yp-h">What we cook</h2><div class="yp-card yp-tw"><table class="yp-tb yp-lines"><thead><tr><th scope="col">Dish</th>' + mh.map(function (m) { return '<th scope="col">' + esc(m) + '</th>'; }).join('') + '<th scope="col">Credits</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<dl class="yp-dl yp-sum"><div><dt>From your box</dt><dd>' + esc(cr(used)) + ' of ' + esc(cr(p.boxCr + p.carry)) + '</dd></div>' +
        (p.extra ? '<div><dt>Extra credits</dt><dd>' + esc(cr(p.extra)) + '</dd></div>' : '') +
        (inc ? '<div><dt>Discount</dt><dd>' + esc(cr(inc)) + '</dd></div>' : '') + '</dl>' +
        (ms ? '<h2 class="yp-h">How we measure</h2><div class="yp-card yp-tw"><table class="yp-tb"><thead><tr><th scope="col">Measure</th><th scope="col">Start</th><th scope="col">Week 6</th><th scope="col">Week 13</th></tr></thead><tbody>' + ms + '</tbody></table></div>' : '') +
        '<h2 class="yp-h">What we agree on</h2><div class="yp-agrs">' + ag + '</div>' + act, who(), 'sprint');
      if (!act || !r.canDecide || p.extra > 0) return;
      var err = $('[data-err]', root), okb = $('[data-ok]', root), retb = $('[data-ret]', root), form = $('.yp-ret', root);
      function decide(d, note, btn) {
        btn.disabled = true; err.innerHTML = '';
        call('sprint/decide', { sp: p.sp, v: p.v, d: d, note: note || '' }).then(function (x) {
          if (x.ok) { CACHE.sprint = null; return viewSprint(p.sp, d === 'approve' ? 'Thank you. The plan is approved and we start cooking.' : 'Thank you. We will send you a new version.'); }
          btn.disabled = false;
          var m = x.reason === 'version' || x.reason === 'state' ? 'This plan changed in the meantime. Reload the page to see the latest version.' : x.reason === 'note' ? 'Please tell us briefly what to change.' : msg(x);
          err.innerHTML = '<div class="yp-err" role="alert">' + esc(m) + '</div>';
        });
      }
      okb.addEventListener('click', function () { decide('approve', '', okb); });
      retb.addEventListener('click', function () { form.hidden = false; $('#yp-note', root).focus(); });
      form.addEventListener('submit', function (e) { e.preventDefault(); decide('return', $('#yp-note', root).value, $('button[type=submit]', form)); });
    });
  }

  function fingerprint() {
    var parts = [navigator.userAgent, navigator.language, (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), screen.width + 'x' + screen.height + 'x' + (window.devicePixelRatio || 1), navigator.platform || '', navigator.hardwareConcurrency || ''].join('|');
    if (!window.crypto || !crypto.subtle) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(parts)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }, function () { return ''; });
  }

  function viewSignList() {
    call('sign/list').then(function (r) {
      if (!r.ok) return fail(r, 'sign');
      var open = r.items.filter(function (x) { return x.status === 'open'; }), done = r.items.filter(function (x) { return x.status === 'signed'; });
      var row = function (x) {
        return '<a class="yp-card yp-doc" href="' + HOME + '#/sign/' + encodeURIComponent(x.id) + '"><span class="yp-tag' + (x.status === 'open' ? ' x' : '') + '">' + (x.status === 'open' ? 'To sign' : 'Signed') + '</span>' + (x.test ? ' <span class="yp-tag">Test</span>' : '') +
          '<strong>' + esc(x.title) + '</strong><span class="yp-muted">' + esc(day(x.at)) + '</span></a>';
      };
      frame('<p class="yp-kicker">Sign</p><h1>Documents to sign</h1>' +
        '<p>' + (r.canSign ? 'As Contract Signer you sign agreements, box changes, extra credits and sprint plans with extra credits here, with a code by text message.' : 'Agreements and orders are signed here by the Contract Signer of your team. You can read them.') + '</p>' +
        (open.length ? '<div class="yp-docs">' + open.map(row).join('') + '</div>' : '<div class="yp-note">Nothing to sign right now.</div>') +
        (done.length ? '<h2 class="yp-h">Signed</h2><div class="yp-docs">' + done.map(row).join('') + '</div>' : ''), who(), 'sign');
    });
  }

  function viewSign(id) {
    call('sign/get', { id: id }).then(function (r) {
      if (r.status === 404) { location.hash = '#/sign'; return; }
      if (!r.ok) return fail(r, 'sign');
      var it = r.item;
      if (it.status === 'signed' && it.kh) return viewSigned(it.kh);
      var termsLink = r.terms ? '<p class="yp-muted">This document falls under our Terms &amp; Conditions, version ' + r.terms.v + '. <button type="button" class="yp-link" data-terms>Read the Terms &amp; Conditions</button></p><div class="yp-terms" hidden></div>' : '';
      var box;
      if (!r.canSign) box = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Signed by your Contract Signer</h2><p>Only the Contract Signer of your team can sign this document.</p></div></div>';
      else if (!r.hasMobile) box = '<div class="yp-card yp-act"><div class="yp-sec"><h2>We need your mobile number</h2><p>To sign, we send a code to your mobile phone. We do not have your mobile number yet. Please ask us on your Slack channel to add it.</p></div></div>';
      else box = '<div class="yp-card yp-act"><div class="yp-sec"><h2>Sign with a code</h2>' +
        '<p>We send a 6-digit code by text message to <strong>' + esc(r.mobile) + '</strong>. Entering it signs this document electronically, as a legally binding signature.</p>' +
        '<label class="yp-check"><input type="checkbox" data-agree> I have read this document and the Terms &amp; Conditions, and I am authorized to sign for ' + esc(ME.co.name) + (/\.$/.test(ME.co.name) ? '' : '.') + '</label>' +
        '<button type="button" class="yp-btn" data-send disabled>Send me a code</button>' +
        '<form class="yp-code-f" hidden novalidate><div class="yp-field"><label for="yp-sc">Code from the text message</label><input id="yp-sc" class="yp-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div>' +
        '<div class="yp-row" style="justify-content:flex-start"><button class="yp-btn" type="submit">Sign</button><button type="button" class="yp-link" data-again>Send a new code</button></div></form>' +
        '<div data-err></div></div></div>';
      frame('<p><a class="yp-link" href="' + HOME + '#/sign">\u2190 All documents</a></p><p class="yp-kicker">' + esc(it.kindName) + (it.test ? ' · Test' : '') + '</p><h1>' + esc(it.title) + '</h1>' +
        '<div class="yp-card yp-paper"><pre>' + esc(it.body) + '</pre></div>' + termsLink + box, who(), 'sign');
      var tb = $('[data-terms]', root);
      if (tb) tb.addEventListener('click', function () {
        var el = $('.yp-terms', root); el.hidden = !el.hidden;
        if (!el.hidden && !el.textContent) { el.innerHTML = '<div class="yp-load">Loading…</div>'; call('terms').then(function (t) { el.innerHTML = t.ok ? '<div class="yp-card yp-paper"><pre>' + esc(t.terms.body) + '</pre></div>' : '<div class="yp-err">' + esc(msg(t)) + '</div>'; }); }
      });
      if (!r.canSign || !r.hasMobile) return;
      var agree = $('[data-agree]', root), send = $('[data-send]', root), form = $('.yp-code-f', root), err = $('[data-err]', root), sc = $('#yp-sc', root);
      var M2 = { code: 'That code does not work. Check it, or ask for a new one.', slow: 'Too many tries. Please wait a few minutes and try again.', sms: 'We could not send the text message just now. Please try again in a minute.', version: 'This plan changed in the meantime. Reload the page to see the latest version.', state: 'This document can no longer be signed. Reload the page.', mobile: 'We do not have your mobile number yet.' };
      function show(x) { err.innerHTML = '<div class="yp-err" role="alert">' + esc(M2[x.reason] || msg(x)) + '</div>'; }
      agree.addEventListener('change', function () { send.disabled = !agree.checked; });
      function sendCode(btn) {
        btn.disabled = true; err.innerHTML = '';
        call('sign/code', { id: it.id }).then(function (x) {
          btn.disabled = false;
          if (!x.ok) return show(x);
          send.hidden = true; agree.disabled = true; form.hidden = false; sc.value = ''; sc.focus();
          err.innerHTML = '<div class="yp-note" role="status">Code sent to ' + esc(x.mobile) + '. It works for ten minutes.</div>';
        });
      }
      send.addEventListener('click', function () { sendCode(send); });
      $('[data-again]', root).addEventListener('click', function (e) { sendCode(e.target); });
      sc.addEventListener('input', function () { sc.value = sc.value.replace(/\D/g, '').slice(0, 6); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var b = $('button[type=submit]', form); if (b.disabled) return;
        if (sc.value.length !== 6) return show({ reason: 'code' });
        b.disabled = true; b.textContent = 'Signing…'; err.innerHTML = '';
        fingerprint().then(function (fp) {
          return call('sign/verify', { id: it.id, code: sc.value, fp: fp, v: r.item.v || '' });
        }).then(function (x) {
          if (x.ok) { CACHE.sprint = null; CACHE.box = null; return viewSigned(x.kh, 'Signed. Thank you. Your signed copy and signing record are below.'); }
          b.disabled = false; b.textContent = 'Sign'; show(x);
        });
      });
    });
  }

  function viewSigned(kh, flash) {
    call('signed', { kh: kh }).then(function (r) {
      if (!r.ok) return fail(r, 'sign');
      var d = r.doc;
      frame((flash ? '<div class="yp-note" role="status">' + esc(flash) + '</div>' : '') +
        '<p><a class="yp-link" href="' + HOME + '#/sign">\u2190 All documents</a></p><p class="yp-kicker">' + esc(d.kindName) + (d.test ? ' · Test' : '') + '</p><h1>' + esc(d.kindName + ' ' + d.ref) + '</h1>' +
        '<p><span class="yp-pill ok">Signed</span> <span class="yp-muted">' + esc(day(d.signedAt)) + ' by ' + esc(d.signer) + '</span></p>' +
        (d.body ? '<div class="yp-card yp-paper"><pre>' + esc(d.body) + '</pre></div>' : '') +
        '<h2 class="yp-h">Signing record</h2><div class="yp-card yp-paper"><pre>' + esc(d.rec) + '</pre></div>' +
        '<p class="yp-muted">Record key (SHA-256): <code>' + esc(d.kh) + '</code></p>', who(), 'sign');
      window.scrollTo(0, 0);
    });
  }

  function viewHome() {
    Promise.all([get('box'), get('sprint')]).then(function (rs) {
      var r = rs[0], sr = rs[1];
      if (!r.ok) return fail(r, '');
      if (!sr.ok) return fail(sr, '');
      frame(
        '<p class="yp-kicker">' + esc(ME.co.name) + '</p><h1>Hi ' + esc(ME.me.fn || 'there') + '</h1>' +
        '<p>Welcome to the YellowDolphins portal. This is where your box, sprint plans and documents come together.</p>' +
        '<div class="yp-grid">' + boxCard(r.box) +
        spCard(sr) +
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
    if (h[0] === 'sprint') return viewSprint(h[1] ? decodeURIComponent(h[1]) : '');
    if (h[0] === 'sign') return h[1] ? viewSign(decodeURIComponent(h[1])) : viewSignList();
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
