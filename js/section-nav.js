(function(){
  // Scroll-spy for in-page section navigation: highlights whichever section
  // is currently most in view as the page scrolls, rather than relying on an
  // exact scroll-position cutoff (which breaks as section heights change).
  // Supports two link shapes used across the site:
  //   - .section-nav a[data-target]   (welcome.html's sub-nav, explicit target id)
  //   - header .navlinks a[href^="#"] (engineering/career/case-study pages — target
  //                                     id is derived from the href)
  // Falls back silently if IntersectionObserver isn't available, or a page has
  // neither — the links still work as plain anchors either way.
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.section-nav a[data-target], header .navlinks a[href^="#"]')
  );
  if (!navLinks.length || typeof IntersectionObserver === 'undefined') return;

  function targetIdFor(link){
    return link.getAttribute('data-target') || link.getAttribute('href').slice(1);
  }

  var sections = navLinks.map(function(link){
    return document.getElementById(targetIdFor(link));
  }).filter(Boolean);

  function setActive(id){
    navLinks.forEach(function(link){
      link.classList.toggle('is-active', targetIdFor(link) === id);
    });
  }

  var ratios = {};
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      ratios[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
    });
    var bestId = null, bestRatio = 0;
    sections.forEach(function(s){
      var r = ratios[s.id] || 0;
      if (r > bestRatio) { bestRatio = r; bestId = s.id; }
    });
    if (bestId) setActive(bestId);
  }, { threshold: [0, 0.25, 0.5, 0.75, 1] });

  sections.forEach(function(s){ observer.observe(s); });
})();
