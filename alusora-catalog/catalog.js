/* ALUSORA catalog overlay — no dependencies; preserves existing quote handlers. */
(() => {
  'use strict';
  const script = document.currentScript;
  const assetBase = new URL('images/', script.src);
  const cfg = window.ALUSORA_CATALOG_CONFIG || {};
  const removed = ['Organic Garland','Celebration Arch','The Statement Moment','Corporate Pop','Christmas Posada Arch','Corporate Holiday Glow','Winter Wonderland'];
  const products = [
    {title:'Balloon & Bloom', key:'half-arch', price:'Starting at $225 CAD', desc:'Organic half arch with balloons in mixed sizes. Styled décor and floral accents are not included unless specified in your quote.'},
    {title:'Balloon Columns', key:'balloon-columns', price:'Starting at $110 CAD each · $200 CAD per pair', desc:'One balloon column with a star topper. Choose your colours or request a matching pair.'},
    {title:'Holiday Balloon Columns', key:'holiday-balloon-columns', price:'Starting at $110 CAD each · $200 CAD per pair', desc:'One festive balloon column with a star topper in holiday colours. A matching pair is also available.'},
    {title:'3 FT Garland', key:'garland-3ft', price:'Starting at $80 CAD', desc:'A compact three-foot balloon garland in mixed sizes, ideal for a small dessert table or accent display.'},
    {title:'4 FT Garland', key:'garland-4ft', price:'Starting at $100 CAD', desc:'A four-foot balloon garland in mixed sizes, ideal for a dessert table or small backdrop.'},
    {title:'6–8 FT Garland', key:'garland-6-8ft', price:'Starting at $200 CAD', desc:'A six- to eight-foot organic balloon garland in mixed sizes for an entrance, backdrop or larger display.'}
  ];
  const norm = s => s.trim().replace(/\s+/g,' ').replace(/[–—]/g,'-').toLowerCase();
  const known = new Set([...removed,...products.map(p=>p.title)].map(norm));
  const heads = 'h2,h3,h4,h5,[data-package-title]';
  const byName = new Map(products.map(p=>[norm(p.title),p]));
  const dead = new Set(removed.map(norm));
  const url = name => new URL(name+'.webp',assetBase).href;
  const el = (tag, cls, str) => { const e=document.createElement(tag); if(cls)e.className=cls;if(str!==undefined)e.textContent=str;return e; };
  function img(src, alt) { const i=el('img');i.src=src;i.alt=alt;i.loading='lazy';i.decoding='async';return i; }
  function carousel(p, original) {
    const box=el('div','alusora-reel');box.setAttribute('role','group');box.setAttribute('aria-roledescription','carousel');box.setAttribute('aria-label',p.title+' images');
    const stage=el('div','alusora-reel__stage');
    const one=el('div','alusora-reel__slide');
    const two=el('div','alusora-reel__slide');
    if(original && cfg.keepOriginalEventImages === true){const clone=original.cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));one.append(clone);}
    else one.append(img(url(p.key+'-event'),p.title+' — styled event inspiration'));
    two.append(img(url(p.key+'-price'),p.title+' — product only. '+p.price));
    stage.append(one,two);
    const controls=el('div','alusora-reel__controls');
    const prev=el('button','alusora-reel__arrow','‹'),next=el('button','alusora-reel__arrow','›');
    prev.type=next.type='button';prev.setAttribute('aria-label','Previous image');next.setAttribute('aria-label','Next image');
    const label=el('span','alusora-reel__status');label.setAttribute('aria-live','polite');
    const dots=el('div','alusora-reel__dots');
    const dotButtons=[0,1].map((n)=>{const b=el('button','alusora-reel__dot');b.type='button';b.setAttribute('aria-label',n===0?'Show styled example':'Show product and price');dots.append(b);return b;});
    let active=0;
    const show=n=>{active=(n+2)%2;[one,two].forEach((s,i)=>{s.hidden=i!==active;});dotButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));label.textContent=active===0?'1 / 2 · Event inspiration':'2 / 2 · Product & price';};
    prev.addEventListener('click',()=>show(active-1));next.addEventListener('click',()=>show(active+1));dotButtons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
    box.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));}});
    controls.append(prev,label,next);box.append(stage,controls,dots);show(0);return box;
  }
  function cardFor(h){
    if(cfg.cardSelector){const c=h.closest(cfg.cardSelector);if(c)return c;}
    const marked=h.closest('[data-alusora-card]');if(marked)return marked;
    for(let c=h.parentElement;c&&c!==document.body;c=c.parentElement){
      if(c.matches('section,main,header,footer,nav,[data-alusora-catalog-grid]'))break;
      if(c.querySelectorAll(heads).length>1)break;
      if(c.querySelector('img,picture'))return c;
    }
    return null;
  }
  function updatePrice(card,p){
    const nodes=[...card.querySelectorAll('[data-price],.price,.card-price,.package-price,.product-price,span,p,strong,small')].filter(x=>!x.closest('.alusora-reel')&&x.children.length===0&&/^\s*(?:from\s+|starting\s+at\s+)?(?:CAD\s*)?\$\s*\d[\d,.]*(?:\s*(?:CAD|\+|each|per pair|\/\s*[^·]+|–|—|-)\s*)*\s*$/i.test(x.textContent));
    const explicit=[...card.querySelectorAll('[data-price],.price,.card-price,.package-price,.product-price')].find(x=>!x.closest('.alusora-reel'));
    if(explicit)explicit.textContent=p.price;
    else if(nodes.length)nodes[0].textContent=p.price;
    else {const h=card.querySelector(heads);if(h)h.after(el('p','alusora-price',p.price));}
    // Do not change hidden data attributes or quote logic without the source.
  }
  function patchExisting(card,p){
    if(card.dataset.alusoraReel===p.key)return;
    const original=card.querySelector('picture')||card.querySelector('img');
    if(!original)return;
    const mediaLink=original.closest('a,button');
    if(mediaLink&&card.contains(mediaLink)){
      // Keep existing linked media intact; use its image in an adjacent carousel.
      mediaLink.hidden=true;mediaLink.after(carousel(p,original));
    }else original.replaceWith(carousel(p,original));
    updatePrice(card,p);
    const desc=card.querySelector('[data-package-description],.package-description,.card-description,.description');
    if(desc)desc.textContent=p.desc;
    else card.querySelector(heads)?.after(el('p','alusora-package-detail',p.desc));
    card.dataset.alusoraReel=p.key;
  }
  function quoteHref(){
    if(cfg.quoteHref)return cfg.quoteHref;
    for(const id of ['quote','event-quote','event-request','events','contact','custom-request','request-quote'])if(document.getElementById(id))return '#'+id;
    return 'mailto:alusoraflowers@gmail.com';
  }
  function newCard(p){
    const c=el('article','alusora-new-card');c.dataset.alusoraCard='';c.dataset.alusoraReel=p.key;c.dataset.alusoraNew='true';
    c.append(carousel(p),el('h3','alusora-new-title',p.title),el('p','alusora-price',p.price),el('p','alusora-package-detail',p.desc),el('p','alusora-inspiration-note','Illustrative image. Backdrop, furniture and other props not included.'));
    const a=el('a','alusora-quote','Request a quote');const href=quoteHref();a.href=href.startsWith('mailto:')?href+'?subject='+encodeURIComponent('ALUSORA quote – '+p.title):href;c.append(a);return c;
  }
  function gridFor(card){
    if(cfg.gridSelector)return card.closest(cfg.gridSelector);
    const marked=card.closest('[data-alusora-catalog-grid]');if(marked)return marked;
    const parent=card.parentElement;
    if(parent&&parent!==document.body&&parent.children.length>1){
      const siblings=[...parent.children].filter(c=>[...c.querySelectorAll(heads)].some(h=>known.has(norm(h.textContent))));
      if(siblings.length>=2)return parent;
    }
    return null;
  }
  function apply(){
    const cards=[...document.querySelectorAll(heads)].map(h=>({h,key:norm(h.textContent)})).filter(({key})=>known.has(key)).map(x=>({...x,card:cardFor(x.h)})).filter(x=>x.card);
    const grids=new Set();
    for(const item of cards){if(item.key===norm('Organic Garland')||item.key===norm('Balloon & Bloom')){const g=gridFor(item.card);if(g)grids.add(g);}}
    if(cfg.gridSelector)document.querySelectorAll(cfg.gridSelector).forEach(g=>grids.add(g));
    for(const g of grids){
      const titles=new Set([...g.querySelectorAll(heads)].map(h=>norm(h.textContent)));
      for(const p of products.slice(3))if(!titles.has(norm(p.title)))g.append(newCard(p));
    }
    for(const {key,card} of cards){if(dead.has(key))card.remove();else if(byName.has(key))patchExisting(card,byName.get(key));}
    return {matched:cards.length,grids:grids.size,updated:document.querySelectorAll('[data-alusora-reel]').length};
  }
  let queued=false;
  function run(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply();});}
  function init(){const stats=apply();if(!stats.matched)console.warn('ALUSORA catalog: no matching cards. Verify the active website and configure cardSelector/gridSelector.');new MutationObserver(run).observe(document.body,{childList:true,subtree:true});}
  window.AlusoraCatalog={apply};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
