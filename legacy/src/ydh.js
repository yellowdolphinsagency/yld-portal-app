(function(){
// Error text under a field. It goes away as soon as the field changes.
var N=0;
function css(){if(document.getElementById('yh-css'))return;var s=document.createElement('style');s.id='yh-css';
 s.textContent='.ap-fer{display:block;flex-basis:100%;width:100%;margin:6px 0 0;font-size:13px;line-height:1.4;font-weight:600;color:var(--d-err)}.ap-fbad{border-color:var(--d-err)!important}';document.head.appendChild(s)}
function clear(i){var p=i&&i._yh;if(!p)return;i._yh=null;p.remove();i.classList.remove('ap-fbad');i.removeAttribute('aria-invalid');if(i._yhd)i.setAttribute('aria-describedby',i._yhd);else i.removeAttribute('aria-describedby')}
function fe(i,t){if(!i||!i.parentNode)return;css();clear(i);var p=document.createElement('span');p.className='ap-fer';p.id='yh-'+(++N);p.setAttribute('role','alert');p.textContent=t;
 var pr=i.parentNode,fx=0;try{var c=getComputedStyle(pr);fx=/flex/.test(c.display)&&c.flexWrap=='nowrap'&&c.flexDirection.indexOf('row')==0}catch(_){}
 (fx?pr:i).insertAdjacentElement('afterend',p);
 i._yhd=i.getAttribute('aria-describedby')||'';i._yh=p;i.classList.add('ap-fbad');i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',(i._yhd?i._yhd+' ':'')+p.id);
 function off(){i.removeEventListener('input',off);i.removeEventListener('change',off);clear(i)}i.addEventListener('input',off);i.addEventListener('change',off);i.focus()}
// Rows of a table become cards on a phone, with the column name in front of each value.
function rc(t){if(!t)return t;var h=t.querySelector('thead tr'),f=t.querySelector('tr');
 if(!h&&f&&f.querySelector('th')&&!f.querySelector('td')){var H=document.createElement('thead');t.insertBefore(H,t.firstChild);H.appendChild(f);h=f}
 if(!h)return t;var L=Array.prototype.map.call(h.children,function(x){return x.textContent.trim()});
 Array.prototype.forEach.call(t.querySelectorAll('tr'),function(r){if(r===h)return;var one=r.children.length==1&&r.children[0].colSpan>1;Array.prototype.forEach.call(r.children,function(c,i){if(i&&!one&&L[i]&&c.dataset.l==null)c.dataset.l=L[i]})});
 t.classList.add('ap-rc');return t}
window.YDH={fe:fe,clear:clear,rc:rc}})();
