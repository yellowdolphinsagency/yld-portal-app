// Builds dist/portal.min.js (script plus inlined styles) and prints the page footer code.
// Usage: node build.js            -> bundle only
//        REF=<commit> node build.js -> bundle plus footer code pinned to that commit
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const { minify } = require('terser');
const REPO = 'yellowdolphinsagency/yld-portal-app';
const S = path.join(__dirname, 'src');

(async () => {
  const app = fs.readFileSync(path.join(S, 'app.js'), 'utf8');
  const ver = (/var VER = '(v[\d.]+)'/.exec(app) || [])[1];
  if (!ver) throw new Error('no VER in src/app.js');
  const css = fs.readFileSync(path.join(S, 'style.css'), 'utf8').replace(/\s*\n\s*/g, '').replace(/\s*([{};:,>])\s*/g, '$1');
  const inject = '(function(){if(document.getElementById("yldp-css"))return;var s=document.createElement("style");s.id="yldp-css";s.textContent=' + JSON.stringify(css) + ';document.head.appendChild(s)})();';
  const out = await minify(inject + app, { compress: { passes: 2 }, mangle: true, format: { ascii_only: true } });
  const js = '/*! YellowDolphins portal ' + ver + ' */' + out.code;
  fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'dist', 'portal.min.js'), js);
  const sri = 'sha384-' + crypto.createHash('sha384').update(js).digest('base64');
  fs.writeFileSync(path.join(__dirname, 'dist', 'portal.min.js.sri'), sri + '\n');
  console.log('portal ' + ver + ': ' + js.length + ' bytes, gzip ' + require('zlib').gzipSync(js).length);
  console.log(sri);
  const ref = process.env.REF || '';
  if (!ref) return console.log('No REF: commit dist/, then run REF=<commit> node build.js for the footer code.');
  if (!/^[a-f0-9]{7,40}$/.test(ref)) throw new Error('REF must be a commit hash');
  const head = '<meta name="robots" content="noindex,nofollow">\n<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Open+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">\n<style>body{margin:0;background:#F2F3F5}</style>';
  const foot = '<div id="yldp"></div>\n<script src="https://cdn.jsdelivr.net/gh/' + REPO + '@' + ref + '/dist/portal.min.js" integrity="' + sri + '" crossorigin="anonymous"></script>';
  fs.writeFileSync(path.join(__dirname, 'dist', 'page.head.html'), head + '\n');
  fs.writeFileSync(path.join(__dirname, 'dist', 'page.foot.html'), foot + '\n');
  console.log('\n--- head ---\n' + head + '\n--- footer ---\n' + foot);
})().catch(e => { console.error(e.message || e); process.exit(1); });
