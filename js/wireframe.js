(function(){
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('three-canvas');
  if(!canvas || typeof THREE === 'undefined') return;

  var width = canvas.clientWidth || 260;
  var height = canvas.clientHeight || 260;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.z = 6;

  // outer shell — cyan, echoes the scope trace
  var outerGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.8, 1));
  var outerMat = new THREE.LineBasicMaterial({ color: 0x5FE0D0, transparent: true, opacity: 0.55 });
  var outer = new THREE.LineSegments(outerGeo, outerMat);
  scene.add(outer);

  // inner core — copper, echoes the PCB accent
  var innerGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.05, 0));
  var innerMat = new THREE.LineBasicMaterial({ color: 0xE39A4B, transparent: true, opacity: 0.6 });
  var inner = new THREE.LineSegments(innerGeo, innerMat);
  scene.add(inner);

  // Brand badges + scattered icon doodles used to orbit the sphere here —
  // moved out per EJ's artifact-comment feedback (felt out of place circling
  // a small corner widget): the icon doodles are now a full-page scrolling
  // background instead (see css/style.css .symbol-bg + js/symbol-bg.js).
  // The wordmark badge texture (js/emotion-badge-data.js) is no longer
  // loaded on this page at all; the geometric shape itself is just the two
  // plain wireframe shells below, same as it always was.

  var scrollFrac = 0;
  function onScroll(){
    var h = document.documentElement.scrollHeight - window.innerHeight;
    scrollFrac = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function animate(){
    requestAnimationFrame(animate);
    var idle = reduceMotion ? 0 : 0.003;
    outer.rotation.y += idle + scrollFrac * 0.012;
    outer.rotation.x = scrollFrac * Math.PI * 0.7;
    inner.rotation.y -= idle * 1.6 + scrollFrac * 0.018;
    inner.rotation.z = scrollFrac * Math.PI * 0.5;
    camera.position.y = -scrollFrac * 1.4;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', function(){
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
})();
