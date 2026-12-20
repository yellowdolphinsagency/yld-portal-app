// v0.10.0: one shared bundle on jsDelivr; pages keep meta+css in head and a script tag in the footer
const {minify}=require('terser');const fs=require('fs');const crypto=require('crypto');const P=__dirname+'/src/';
const REPO=process.env.REPO||'Toqello/toqello-app';
const app=fs.readFileSync(P+'app.js','utf8');const VER=(/var VER='(v[\d.]+)'/.exec(app)||[])[1];if(!VER)throw 'no VER';
const css=fs.readFileSync(P+'style.html','utf8').replace(/<style>([\s\S]*?)<\/style>/,(a,c)=>'<style>'+c.replace(/\n+/g,'').replace(/\s*([{};:,>])\s*/g,'$1')+'</style>');
const meta=fs.readFileSync(P+'meta.html','utf8').trim();
const mo={compress:{passes:2},mangle:true,format:{ascii_only:true}};
(async()=>{fs.mkdirSync(__dirname+'/dist',{recursive:true});fs.mkdirSync(__dirname+'/out2',{recursive:true});
 const cfm=fs.readFileSync(__dirname+'/dist/cf.min.js','utf8'),CFV=(/cf-(\d+\.\d+\.\d+)/.exec(cfm)||[])[1];if(!CFV)throw 'no cf version';const CFI='sha384-'+crypto.createHash('sha384').update(cfm).digest('base64');
 let js='';for(const f of ['ydh.js','ydhc.js','yds.js','ydr.js','yda.js','ydu.js','ydc.js','ydo.js','ydm.js','ydkc.js','ydk.js','ydt.js','ydse.js','ydli.js','ydct.js','ydob.js','ydp.js'])js+=(await minify(fs.readFileSync(P+f,'utf8').replace(/__CFV__/g,CFV).replace(/__CFI__/g,CFI),mo)).code;
 js+=(await minify(app,mo)).code;
 const cssTxt=css.replace(/^<style>|<\/style>$/g,'');
 js='(function(){var o=document.getElementById("yd-oops");if(o)o.remove();if(document.getElementById("ap-css"))return;var s=document.createElement("style");s.id="ap-css";s.textContent='+JSON.stringify(cssTxt)+';document.head.appendChild(s)})();'+js;js='/*! Toqello '+VER+' */'+js;
 fs.writeFileSync(__dirname+'/dist/app.min.js',js);
 const sri='sha384-'+crypto.createHash('sha384').update(js).digest('base64');
 const REF=process.env.REF||'';if(REF&&!/^[a-f0-9]{7,40}$/.test(REF))throw 'REF must be a commit hash, never a version tag';
 const src=`https://cdn.jsdelivr.net/gh/${REPO}@${REF||'COMMIT'}/dist/app.min.js`;
const foot=fs.readFileSync(__dirname+'/oops/oops.html','utf8').trim()+'\n'+`<script src="${src}" integrity="${sri}" crossorigin="anonymous"></script>`;
 const head=meta+'\n'+fs.readFileSync(__dirname+'/oops/oops.css','utf8').trim();
 if(REF){for(const pg of ['home','results','regulars','files','assets','from-you','approve','requests','menu','me']){fs.writeFileSync(__dirname+'/out2/'+pg+'.head.html',head);fs.writeFileSync(__dirname+'/out2/'+pg+'.foot.html',foot)}}
 else console.log('No REF: page footers not written. After the push run REF=<commit> node release/release.js');
 console.log('bundle',js.length,'bytes, gzip',require('zlib').gzipSync(js).length,'| head',head.length,'| foot',foot.length,'\n',src,'\n',sri)})();
