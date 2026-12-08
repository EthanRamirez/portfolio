// Résumé "Quick look" lightbox — career.html / engineering-career.html.
// Standalone (not a page that loads js/side-quest.js), so this is its own
// small copy of the same generic open/close lightbox pattern used there.
(function(){

  function openLightbox(el){
    if(!el) return;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox(el){
    if(!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  var lightbox = document.getElementById('resume-lightbox');
  var trigger = document.getElementById('resume-quicklook-trigger');
  if(!lightbox || !trigger) return;

  trigger.addEventListener('click', function(){ openLightbox(lightbox); });

  lightbox.querySelectorAll('[data-close]').forEach(function(btn){
    btn.addEventListener('click', function(){ closeLightbox(lightbox); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && lightbox.classList.contains('is-open')){
      closeLightbox(lightbox);
    }
  });

})();
