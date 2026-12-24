(()=>{
 const menu=document.querySelector('.tools details'),hero=document.querySelector('.hero');
 const field=document.querySelector('.brief [name=project]');
 // Chromium may request every native lazy image under file://.
 const photos=[...document.querySelectorAll('template[data-photo]')];
 function loadPhoto(host){
  const tpl=host.querySelector('template[data-photo]');
  if(tpl)tpl.replaceWith(tpl.content);
 }
 if('IntersectionObserver' in window){
  const images=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    images.unobserve(entry.target);
    loadPhoto(entry.target);
   }
  },{rootMargin:'240px 0px'});
  photos.forEach(t=>images.observe(t.parentElement));
 }else photos.forEach(t=>loadPhoto(t.parentElement));
 window.addEventListener('beforeprint',()=>photos.forEach(t=>{if(t.isConnected)loadPhoto(t.parentElement)}));
 let chosen=false;
 field.onchange=()=>{chosen=true};
 function sync(){
  const slug=hero.dataset.garden;
  if(!chosen)field.value=slug;
  document.querySelectorAll('.site a:not(.wordmark),.end a:not(.wordmark)').forEach(link=>{
   const path=link.pathname.split('/').pop();
   if(['consultation.html','project.html','gallery.html','showroom.html','visualiser.html'].includes(path))
    link.search='?project='+slug;
  });
 }
 if(hero.dataset.garden)sync();
 new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-garden']});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
 });
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 // Never hide editorial content while waiting for JS or a scroll event.
 if(matchMedia('(prefers-reduced-motion: no-preference)').matches&&'IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return;
   reveal.unobserve(target);
   target.animate([{transform:'translateY(18px)',opacity:.65},{transform:'none',opacity:1}],{duration:620,easing:'cubic-bezier(.25,.7,.35,1)'});
  }),{threshold:.12});
  document.querySelectorAll('.folio-copy,.bench-grid h3,.brief>div').forEach(el=>reveal.observe(el));
 }
})();
