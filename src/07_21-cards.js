/* LF Impoorts | módulo 21-cards */
(function(){

/* Start featured photos before their cards enter the viewport. Keep the
   secondary hover photo and the Nuvemshop purchase controls untouched. */
LF.prepareCardImage=function(card){
var im=card.querySelector('img.item-image-featured');if(!im||im.dataset.lfPhoto)return;
var ss=im.getAttribute('data-srcset');if(!ss)return;im.dataset.lfPhoto='1';
var reveal=function(){
 var seen={},set=ss.split(',').map(function(x){return x.trim()}).filter(function(x){var u=x.split(/\s+/)[0];if(!u||seen[u])return false;seen[u]=1;return true}).join(', ');
 var width=im.clientWidth||(card.clientWidth)|| (LF.mobile()?180:280);
 im.setAttribute('sizes',Math.ceil(width)+'px');im.decoding='async';im.loading='eager';
 im.setAttribute('srcset',set);var u=LF.imgOf(im,'480');if(u)im.setAttribute('src',u);
 im.classList.remove('lazyload','lazyloading','lazyautosizes');im.classList.add('lazyloaded');
};
if(!window.IntersectionObserver){reveal();return}
var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();reveal()}},{rootMargin:'600px'});io.observe(im);
};

/* Mobile rows scroll natively; keep the theme Swiper from consuming the gesture.
   The saved settings are restored when the desktop breakpoint is reached. */
var mobileRows=window.matchMedia('(max-width:767px)'),rowSettings=new WeakMap(),rowGestures=new WeakSet();
LF.syncMobileRows=function(){
 LF.$$('.swiper-wrapper.swiper-mobile-only').forEach(function(row){
  if(!rowGestures.has(row)){rowGestures.add(row);var start=0,dragged=false;
   row.addEventListener('touchstart',function(){start=row.scrollLeft;dragged=false},{passive:true});
   row.addEventListener('scroll',function(){if(Math.abs(row.scrollLeft-start)>6)dragged=true},{passive:true});
   row.addEventListener('click',function(e){if(mobileRows.matches&&dragged&&e.detail){e.preventDefault();e.stopPropagation();dragged=false}},true);
  }
  var sw=row.parentElement&&row.parentElement.swiper;if(!sw||sw.destroyed||!sw.params)return;
  if(mobileRows.matches){
   if(!rowSettings.has(sw))rowSettings.set(sw,{move:sw.allowTouchMove,prevent:sw.params.touchStartPreventDefault});
   sw.allowTouchMove=false;sw.params.touchStartPreventDefault=false;
  }else if(rowSettings.has(sw)){var saved=rowSettings.get(sw);sw.allowTouchMove=saved.move;sw.params.touchStartPreventDefault=saved.prevent;rowSettings.delete(sw)}
 });
};
if(mobileRows.addEventListener)mobileRows.addEventListener('change',LF.syncMobileRows);else mobileRows.addListener(LF.syncMobileRows);
window.addEventListener('load',LF.syncMobileRows);

LF.cardify=function(root){LF.$$('.js-item-product',root||document).forEach(function(c){LF.prepareCardImage(c);if(c.dataset.lfc)return;var item=c.querySelector('.item')||c;var desc=c.querySelector('.item-description');if(!desc)return;c.dataset.lfc=1;c.classList.add('lf-card');
 var nm=c.querySelector('.js-item-name');if(nm){var r=LF.cleanName(nm.textContent);nm.innerHTML=(r.tags[0]?'<small class="lf-tag">'+r.tags[0]+'</small>':'')+'<span class="lf-nm">'+LF.esc(r.name)+'</span>';var imc=c.querySelector('.js-product-item-image-container-private, .item-image');if(imc&&r.badges.length&&!imc.querySelector('.lf-badge'))imc.insertAdjacentHTML('beforeend','<span class="lf-badge">'+r.badges[0]+'</span>')}
 var pd=c.querySelector('.js-payment-discount-price-product-container');
 if(pd&&!/display:\s*none/.test(pd.getAttribute('style')||'')&&pd.textContent.trim()){c.classList.add('lf-haspix');LF.$$('span',pd).forEach(function(s){var t=s.textContent.trim().toLowerCase();if(t==='com')s.classList.add('lf-com');if(t==='pix'){s.classList.add('lf-pixw');s.textContent='no Pix'}})}
 var pr=c.querySelector('.js-price-display');if(pr&&c.classList.contains('lf-haspix')&&!c.querySelector('.lf-nc'))pr.insertAdjacentHTML('afterend','<em class="lf-nc">no cartão</em>');
 var st=c.querySelector('.js-stock-label');var out=st&&/esgotad/i.test(st.textContent)&&!/display:\s*none/.test(st.getAttribute('style')||'');
 LF.$$('.item-actions, .js-quickshop-modal-open, .js-addtocart',c).forEach(function(b){b.classList.add('lf-hid')});
 var bw=document.createElement('div');bw.className='lf-buyw';
 var link=(c.querySelector('a.item-link')||c.querySelector('a[href*="/produtos/"]'));
 if(out){c.classList.add('lf-out');var n=(nm&&nm.querySelector('.lf-nm'))?nm.querySelector('.lf-nm').textContent:'';var im=c.querySelector('.js-product-item-image-container-private, .item-image');if(im&&!im.querySelector('.lf-veil'))im.insertAdjacentHTML('beforeend','<div class="lf-veil"><span class="a">Esgotado</span><span class="b">Te avisamos quando voltar</span></div>');var wl=LF.waLink('Olá! Quero ser avisada quando o '+n+' voltar ao estoque 🤍');bw.innerHTML='<a class="lf-buy lf-notify" href="'+(wl||(link?link.getAttribute('href'):'#'))+'" target="_blank" rel="noopener">'+LF.ico.bell+'<span>Avise-me quando chegar</span></a>'}
 else{bw.innerHTML='<button type="button" class="lf-buy">'+LF.ico.bag+'<span>'+(pr&&pr.textContent.trim()?'Comprar':'Ver detalhes')+'</span></button>'}
 desc.appendChild(bw)});LF.syncMobileRows()};
/* Read current variants from the product page, then submit the store's own
   purchase form. Never choose a decant size on the customer's behalf. */
var cardBuyBusy=false;
LF.buyFromCard=function(button,card,link){
 if(cardBuyBusy||!link)return;
 var url=new URL(link.getAttribute('href'),location.href);
 if(url.origin!==location.origin||/^Ver detalhes$/i.test(button.textContent.trim())){location.href=url.href;return}
 cardBuyBusy=true;
 var label=button.querySelector('span'),oldLabel=label&&label.textContent;
 button.disabled=true;button.setAttribute('aria-busy','true');if(label)label.textContent='Carregando…';
 var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},12000),dialog=null,submitting=false,purchaseForm=null;
 function resume(e){if(!e.persisted)return;submitting=false;if(purchaseForm)purchaseForm.remove();if(dialog&&dialog.open)dialog.close();else unlock()}
 window.addEventListener('pageshow',resume);
 function unlock(){window.removeEventListener('pageshow',resume);cardBuyBusy=false;button.disabled=false;button.removeAttribute('aria-busy');if(label)label.textContent=oldLabel}
 function modal(title){
  if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.className='lf-card-purchase';dialog.setAttribute('aria-labelledby','lf-card-purchase-title');
  dialog.innerHTML='<div class="lf-cp-head"><h2 id="lf-card-purchase-title">'+LF.esc(title)+'</h2><button type="button" class="lf-cp-close" aria-label="Fechar escolha do produto">'+LF.ico.x+'</button></div><div class="lf-cp-content"></div>';
  document.body.appendChild(dialog);
  var overflow=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.querySelector('.lf-cp-close').onclick=function(){if(!submitting)dialog.close()};
  dialog.addEventListener('cancel',function(e){if(submitting)e.preventDefault()});
  dialog.addEventListener('click',function(e){if(e.target===dialog&&!submitting){var r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  dialog.addEventListener('close',function(){document.body.style.overflow=overflow;dialog.remove();unlock();if(button.isConnected)button.focus()},{once:true});
  dialog.showModal();return dialog;
 }
 function fail(){
  var d=modal('Não foi possível carregar este produto');
  d.querySelector('.lf-cp-content').innerHTML='<p role="alert">Tente novamente ou veja as opções na página do produto.</p><a class="lf-cp-details" href="'+LF.esc(url.href)+'">Ver produto</a>';
  submitting=false;
 }
 fetch(url.href,{credentials:'same-origin',cache:'no-store',signal:controller.signal}).then(function(response){
  if(!response.ok)throw new Error('product');return response.text();
 }).then(function(html){
  clearTimeout(timer);
  var doc=new DOMParser().parseFromString(html,'text/html'),nativeForm=doc.querySelector('form.js-product-form'),carrier=doc.querySelector('.js-product-detail [data-variants],.js-product-detail[data-variants]');
  var product=nativeForm&&nativeForm.querySelector('[name="add_to_cart"]');
  if(!product||!/^\d+$/.test(product.value)||!carrier||nativeForm.querySelector('[name*="captcha"],.g-recaptcha,.cf-turnstile'))throw new Error('product');
  var action=new URL(nativeForm.getAttribute('action')||'/comprar/',url.href);
  if(action.origin!==location.origin)throw new Error('action');
  var variants=JSON.parse(carrier.getAttribute('data-variants')||'[]').filter(function(v){return v.is_visible!==false}).sort(function(a,b){return LF.volumeSort(a.option0,b.option0)});
  if(!variants.length)throw new Error('variants');
  var title=(doc.querySelector('.js-product-name,h1')||{}).textContent||card.textContent;
  var decant=/\bdecants?\b/i.test(title+' '+decodeURIComponent(url.pathname).replace(/[-_/]/g,' '));
  var available=function(v){return String(v.product_id)===product.value&&!!v.available&&(v.stock==null||Number(v.stock)>0)&&!v.contact&&v.price_number!=null};
  var variantLabel=function(v){return [v.option0,v.option1,v.option2].filter(function(x){return x!=null&&String(x).trim()}).join(' / ')||'Única opção'};
  function submit(variant){
   if(submitting||!available(variant))return;
   submitting=true;
   var form=purchaseForm=document.createElement('form');form.method='post';form.action=action.href;form.hidden=true;
   function field(name,value){var input=document.createElement('input');input.type='hidden';input.name=name;input.value=value;form.appendChild(input)}
   /* Preserve native hidden fields (including platform tokens), without
      duplicate option or quantity values. Do not import scripts or handlers. */
   Array.prototype.forEach.call(nativeForm.querySelectorAll('input[type="hidden"][name]'),function(input){if(!/^(?:quantity|variation\[\d+\]|variant_id)$/.test(input.name))field(input.name,input.value)});
   [0,1,2].forEach(function(i){if(variant['option'+i]!=null)field('variation['+i+']',variant['option'+i])});
   field('variant_id',variant.id);field('quantity','1');
   var submitter=document.createElement('button');submitter.type='submit';form.appendChild(submitter);document.body.appendChild(form);
   if(dialog){dialog.querySelectorAll('button').forEach(function(b){b.disabled=true});dialog.querySelector('.lf-cp-add').textContent='Adicionando…'}
   if(label)label.textContent='Adicionando…';
   /* A normal native POST opens the real cart and keeps server-side stock
      validation, discounts and the platform's submit hooks. */
   form.requestSubmit(submitter);
  }
  if(!decant&&variants.length===1&&available(variants[0])){submit(variants[0]);return}
  var d=modal(LF.cleanName(title).name),content=d.querySelector('.lf-cp-content'),selected=null;
  content.innerHTML='<p class="lf-cp-prompt">'+(decant?'Escolha o volume':'Escolha uma opção')+'</p><div class="lf-cp-options" role="group" aria-label="'+(decant?'Volume':'Opções do produto')+'"></div><p class="lf-cp-price" aria-live="polite">Selecione uma opção para continuar.</p><button type="button" class="lf-cp-add" disabled>Adicionar à sacola</button><a class="lf-cp-details" href="'+LF.esc(url.href)+'">Ver detalhes do produto</a>';
  var options=content.querySelector('.lf-cp-options'),price=content.querySelector('.lf-cp-price'),add=content.querySelector('.lf-cp-add');
  variants.forEach(function(v){
   var b=document.createElement('button');b.type='button';b.disabled=!available(v);b.setAttribute('aria-pressed','false');
   b.innerHTML='<b>'+LF.esc(variantLabel(v))+'</b><small>'+LF.esc(available(v)?v.price_long||v.price_short||LF.brl(v.price_number):(v.contact?'Consulte no produto':'Esgotado'))+'</small>';
   b.onclick=function(){selected=v;options.querySelectorAll('button').forEach(function(other){other.setAttribute('aria-pressed',String(other===b))});price.textContent=(v.price_long||v.price_short||LF.brl(v.price_number))+' no cartão'+(v.price_with_payment_discount_short?' · '+v.price_with_payment_discount_short+' no Pix':'');add.disabled=false};
   options.appendChild(b);
  });
  add.onclick=function(){if(selected)submit(selected)};
  var first=options.querySelector('button:not(:disabled)');if(first)first.focus();
 }).catch(fail).finally(function(){clearTimeout(timer)});
};
LF.add('card-purchase-style',function(){LF.css('lf-card-purchase-css',
 '.lf-card-purchase{box-sizing:border-box;width:calc(100% - 32px);max-width:520px;max-height:85vh;max-height:85dvh;padding:24px;border:0;border-radius:24px;background:#fff;color:#141210;font-family:'+LF.BF+';box-shadow:0 20px 70px #0004;overflow:auto}'+
 '.lf-card-purchase::backdrop{background:#0008}.lf-card-purchase *{box-sizing:border-box}.lf-cp-head{display:flex;gap:16px;align-items:flex-start;justify-content:space-between}.lf-cp-head h2{font-family:'+LF.HF+';font-size:25px;font-weight:400;line-height:1.25;margin:0;overflow-wrap:anywhere}.lf-cp-close{flex:0 0 36px;width:36px;height:36px;border:1px solid #ddd;border-radius:50%;background:#fff;padding:9px}.lf-cp-close svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.5}.lf-cp-prompt{font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin:24px 0 12px}.lf-cp-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}.lf-cp-options button{min-width:0;min-height:60px;border:1px solid #d9d5cf;border-radius:18px;padding:10px;background:#fff;color:#141210;text-align:center;font:inherit}.lf-cp-options b,.lf-cp-options small{display:block;white-space:normal;overflow-wrap:anywhere}.lf-cp-options b{font-size:13px;font-weight:600}.lf-cp-options small{font-size:11px;margin-top:4px}.lf-cp-options [aria-pressed="true"]{background:#141210;border-color:#141210;color:#e6cf98}.lf-cp-options :disabled{background:#f5f2ee;color:#9e978d;border-style:dashed}.lf-cp-price{font-size:13px;line-height:1.6;min-height:42px;margin:18px 0}.lf-cp-add{width:100%;min-height:52px;padding:12px;border:0;border-radius:30px;background:#141210;color:#f5f0e7;font:inherit;font-size:12px;letter-spacing:.12em;text-transform:uppercase}.lf-cp-add:disabled{opacity:.45}.lf-cp-details{display:block;margin-top:16px;text-align:center;text-decoration:underline;font-size:12px;color:#746c60}.lf-card-purchase button:focus-visible,.lf-cp-details:focus-visible{outline:2px solid #a8843f;outline-offset:3px}'+
 '@media(max-width:560px){.lf-card-purchase{position:fixed;top:auto;bottom:0;left:0;right:0;width:100%;max-width:none;margin:0;max-height:90vh;max-height:90dvh;border-radius:24px 24px 0 0;padding:22px 16px max(24px,env(safe-area-inset-bottom))}.lf-cp-head h2{font-size:23px}}');});

/* Swiper duplicates cards without copying their event listeners. Resolve the
   clicked card at event time so originals, duplicates and new cards all work. */
LF.add('card-buy',function(){document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button.lf-buy');if(!b||e.defaultPrevented)return;
 var c=b.closest('.js-item-product');if(!c)return;e.preventDefault();e.stopPropagation();
 var q=c.querySelector('.js-quickshop-modal-open'),a=c.querySelector('a.item-link')||c.querySelector('a[href*="/produtos/"]');
 if(a)LF.buyFromCard(b,c,a);else if(q)q.click();
})});
LF.add('cards',function(){LF.cardify();[300,1200,3500].forEach(function(ms){setTimeout(LF.syncMobileRows,ms)});var tm;new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(function(){LF.cardify()},120)}).observe(document.body,{childList:true,subtree:true});
LF.css('lf-cards-css',
'.lf-card{font-family:'+LF.BF+'}'+
'@media(min-width:768px){html body .swiper-wrapper.swiper-mobile-only{transform:none!important}html body .swiper-wrapper.swiper-mobile-only>.js-item-product{margin-right:0!important}}'+
'.lf-card>.item{position:relative;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 14px -10px rgba(40,30,15,.18),0 0 0 1px rgba(20,18,16,.035);transition:transform .45s cubic-bezier(.2,.8,.2,1),box-shadow .45s;height:100%;display:flex;flex-direction:column;margin:0!important}'+
'.lf-card:hover>.item{transform:translateY(-2px);box-shadow:0 7px 18px -12px rgba(40,30,15,.22),0 0 0 1px rgba(201,169,97,.18)}'+
'.lf-card .js-product-container{display:flex;flex-direction:column;flex:1}'+
'.lf-card .item-image{background:#fff}'+
'.lf-card .item-description{flex:1;display:flex!important;flex-direction:column;text-align:center;padding:14px 14px 0!important;margin:0!important}'+
'.lf-card .item-description>a.item-link{display:flex;flex-direction:column;flex:1;text-decoration:none!important;color:inherit}'+
'.lf-card .js-item-name{margin:0 0 8px!important;text-transform:none!important}'+
'.lf-card .lf-tag{display:block;font-size:9.5px;letter-spacing:.3em;text-transform:uppercase;color:#b8924a;font-weight:500;margin-bottom:6px}'+
'.lf-card .lf-nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.35;color:#141210;min-height:38px}'+
'.lf-card .item-price-container{display:flex;flex-direction:column;align-items:center;margin:auto 0 12px!important;gap:2px}'+
'.lf-card .item-price-container>*{margin:0!important}'+
'.lf-card .js-price-display{font-size:16px!important;font-weight:700!important;color:#141210!important}'+
'.lf-card.lf-haspix .js-price-display{font-size:12.5px!important;font-weight:400!important;color:#7a736a!important}'+
'.lf-card .lf-nc{font-style:normal;font-size:11.5px;color:#9a9288;margin-left:4px!important}'+
'.lf-card .price-compare{font-size:11.5px!important;color:#aaa29a!important}'+
'.lf-card .js-payment-discount-price-product-container{display:flex!important;align-items:center;justify-content:center;gap:8px;font-size:17px!important;font-weight:700!important;color:#141210!important;order:3}'+
'.lf-card .js-payment-discount-price-product-container[style*="none"]{display:none!important}'+
'.lf-card .lf-com{display:none!important}'+
'.lf-card .lf-pixw{display:inline-flex;align-items:center;height:20px;padding:0 9px;border-radius:12px;background:linear-gradient(120deg,#b8924a,#e6cf98 50%,#b8924a);color:#fff!important;font-size:9.5px!important;font-weight:700;letter-spacing:.16em;text-transform:uppercase;text-shadow:0 1px 1px rgba(120,90,30,.35)}'+
'.lf-card .js-max-installments-container,.lf-card .item-installments{order:4;font-size:11.5px!important;color:#8a837a!important}'+
'.lf-card .js-offer-label{background:transparent!important;border:1px solid #c9a961!important;color:#a8843f!important;border-radius:12px!important;font-size:10px!important;padding:2px 7px!important}'+
'.lf-card .labels-absolute .label:not(.js-offer-label),.lf-card .js-stock-label{display:none!important}'+
'.lf-card .lf-badge{position:absolute;top:12px;left:12px;z-index:3;height:24px;display:inline-flex;align-items:center;padding:0 11px;border-radius:14px;background:#141210;color:#e6cf98;font-size:9px;letter-spacing:.2em;text-transform:uppercase}'+
'.lf-card .lf-hid{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}'+
'.lf-card .lf-buyw{margin:0 -14px;margin-top:auto}'+
'.lf-card .lf-buy{width:100%;height:40px;display:flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:0;background:#141210;color:#f5f0e7!important;font-family:'+LF.BF+';font-size:10.5px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;cursor:pointer;text-decoration:none!important;transition:background .35s,color .35s}'+
'.lf-card .lf-buy svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}'+
'.lf-card .lf-buy:hover{background:#2a241c;color:#e6cf98!important}'+
'.lf-card.lf-out .lf-notify{background:#fff;color:#141210!important;border-top:1px solid rgba(20,18,16,.08);letter-spacing:.16em;font-size:9.5px}'+
'.lf-card.lf-out .lf-notify:hover{background:#faf7f2;color:#a8843f!important}'+
'.lf-card .lf-veil{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(255,255,255,.55);backdrop-filter:grayscale(1);-webkit-backdrop-filter:grayscale(1);pointer-events:none}'+
'.lf-card .lf-veil .a{font-family:'+LF.HF+';font-size:20px;color:#141210;padding:6px 18px;border-top:1px solid #c9a961;border-bottom:1px solid #c9a961;background:rgba(255,255,255,.7)}'+
'.lf-card .lf-veil .b{font-size:11px;color:#7c6440;opacity:0;transform:translateY(4px);transition:all .4s}'+
'.lf-card.lf-out:hover .lf-veil .b{opacity:1;transform:none}'+
'.lf-card .item-image img{transition:opacity .5s}'+
'@media(max-width:767px){'+
'html body .swiper-wrapper.swiper-mobile-only{display:flex!important;transform:none!important;overflow-x:auto;overflow-y:visible;scroll-snap-type:x mandatory;touch-action:pan-x pan-y;overscroll-behavior-x:contain;gap:12px;padding:6px 16px 22px!important;margin:0!important;scrollbar-width:none;-webkit-overflow-scrolling:touch;width:auto!important;box-sizing:border-box}'+
'html body .swiper-wrapper.swiper-mobile-only{height:auto!important;align-items:stretch!important}'+
'html body .swiper-wrapper.swiper-mobile-only>.js-item-product{height:auto!important}'+
'.lf-card{display:flex!important;flex-direction:column!important;align-items:stretch!important}'+
'.lf-card>.item{height:auto!important;width:100%;flex:1 1 auto!important;box-shadow:0 3px 10px -8px rgba(40,30,15,.14),0 0 0 1px rgba(20,18,16,.035)!important}'+
'.lf-card:hover>.item{transform:none!important}'+
'.lf-card .js-product-container,.lf-card .item-description,.lf-card .item-description>a.item-link{flex:1 1 auto!important}'+
'.lf-card .item-description{min-height:184px!important;box-sizing:border-box!important}'+
'.lf-card .lf-buyw{margin-top:0!important;flex-shrink:0!important}'+
'.lf-card .js-item-name{margin:0!important;min-height:51px!important}'+
'.lf-card .item-price-container{position:relative;min-height:60px!important;justify-content:flex-end!important;margin:auto 0 10px!important;line-height:1.35!important}'+
'.lf-card .item-price-container .labels{position:absolute!important;right:0;top:19px}'+
'.lf-card .item-price-container .js-offer-label{font-size:9px!important;padding:1px 4px!important}'+
'.lf-card .item-price-container .price-compare{align-self:flex-start}'+
'.lf-card .item-price-container>*,.lf-card .item-price-container .d-block{line-height:1.35!important}'+
'.lf-card .js-item-image-padding:has(.product-item-slider-slide:nth-child(2)){margin-bottom:24px!important}'+
'.lf-card .product-item-slider-container:has(.product-item-slider-slide:nth-child(2)){overflow:visible!important;clip-path:inset(0 0 -24px 0)}'+
'.lf-card .product-item-slider-container:has(.product-item-slider-slide:nth-child(2)) .product-item-slider-pagination-container{bottom:-20px!important}'+
'html body .swiper-wrapper.swiper-mobile-only::-webkit-scrollbar{display:none}'+
'html body .swiper-wrapper.swiper-mobile-only>.js-item-product{flex:0 0 calc((100% - 44px)/2.15)!important;width:calc((100% - 44px)/2.15)!important;max-width:none!important;margin:0!important;scroll-snap-align:start;scroll-margin-left:16px}'+
'html body .swiper-container:has(> .swiper-mobile-only){overflow:visible!important;margin:0 -15px!important}'+
'.lf-card .lf-nm{font-size:13px;min-height:35px}.lf-card .js-payment-discount-price-product-container{font-size:15px!important;gap:6px}.lf-card .lf-pixw{font-size:8.5px!important;padding:0 7px;height:18px}.lf-card .lf-buy{height:38px;font-size:9.5px;letter-spacing:.16em}'+
'}');
});
})();
