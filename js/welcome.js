(function(){
  // Hero scene for clothing.html: a real extruded 3D "E-MOTION" wordmark
  // (traced from EJ's own hand-drawn art). No idle spin: the wordmark sits
  // still until scrolled, then tilts a bounded amount as a direct function
  // of scroll progress *through the hero section itself* — so the lettering
  // never flips unreadable the way a full 360° spin would, and the tilt
  // settles once you've scrolled past the hero into the next section rather
  // than continuing to react to scroll happening elsewhere on the page.
  // (Exception, 104th change: about.html's small instance, which has no
  // #welcome-hero, spins a continuous 360° at EJ's request.)
  var canvas = document.getElementById('welcome-canvas');
  var heroSection = document.getElementById('welcome-hero');
  if(!canvas || typeof THREE === 'undefined') return;

  var width = canvas.clientWidth || 860;
  var height = canvas.clientHeight || 430;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

  // The hero's own camera distance (5.8) was tuned for its wide, short box.
  // Dropped into a smaller, non-hero box (about.html's inline showcase, no
  // #welcome-hero on the page) that same distance leaves a lot of unused
  // margin around the letters. Here -- and only here -- fit the camera to
  // this box's own aspect ratio using the wordmark's real baked dimensions
  // (window.EMOTION_GEO_DATA.worldWidth/worldHeight), so it actually fills
  // the space already set aside for it. The hero keeps its original,
  // already-approved framing untouched.
  camera.position.z = 5.8;
  if (!heroSection && window.EMOTION_GEO_DATA && window.EMOTION_GEO_DATA.worldWidth) {
    var gd = window.EMOTION_GEO_DATA;
    // Narrow FOV + extra headroom: the About-page wordmark now spins a full
    // 360°, so its near end swings toward the camera mid-turn and must not clip.
    camera.fov = 20;
    camera.updateProjectionMatrix();
    var vFovRad = camera.fov * Math.PI / 180;
    var fill = 0.62;
    var zForWidth = (gd.worldWidth / 2) / (fill * Math.tan(vFovRad / 2) * camera.aspect);
    var zForHeight = (gd.worldHeight / 2) / (fill * Math.tan(vFovRad / 2));
    camera.position.z = Math.max(zForWidth, zForHeight);
  }

  scene.add(new THREE.AmbientLight(0x8892aa, 0.6));
  var keyLight = new THREE.DirectionalLight(0xfff3e6, 1.15);
  keyLight.position.set(2.4, 3.1, 4.2);
  scene.add(keyLight);
  var rimLight = new THREE.DirectionalLight(0x5fe0d0, 0.55);
  rimLight.position.set(-3.2, -1.1, -2.4);
  scene.add(rimLight);

  var wordmarkGroup = new THREE.Group();
  scene.add(wordmarkGroup);

  function base64ToBytes(b64){
    var binary = atob(b64);
    var len = binary.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  // The letters (and the dash) are one connected blob in this artwork --
  // every other blob is a small doodle mark drawn inside a letter's hollow
  // interior. Coloring by that role (not by alternating array index) keeps
  // the lettering reading as one coherent shape, with the doodles popping
  // as a single consistent accent instead of a scattered patchwork.
  var LETTER_COLOR = 0xF4F1EA;
  var DOODLE_COLOR = 0xE07A9B;

  if (window.EMOTION_GEO_DATA) {
    var geoData = window.EMOTION_GEO_DATA;
    geoData.blobs.forEach(function(blob){
      var posBytes = base64ToBytes(blob.position);
      var normBytes = base64ToBytes(blob.normal);
      var position = new Float32Array(posBytes.buffer);
      var normal = new Float32Array(normBytes.buffer);

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(position, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
      if (blob.index) {
        var idxBytes = base64ToBytes(blob.index);
        var index = blob.indexType === 'Uint32' ? new Uint32Array(idxBytes.buffer) : new Uint16Array(idxBytes.buffer);
        geo.setIndex(new THREE.BufferAttribute(index, 1));
      }

      var isLetters = blob.role === 'letters';
      var mat = new THREE.MeshStandardMaterial({
        color: isLetters ? LETTER_COLOR : DOODLE_COLOR,
        metalness: isLetters ? 0.15 : 0.35,
        roughness: 0.4
      });
      var mesh = new THREE.Mesh(geo, mat);
      wordmarkGroup.add(mesh);
    });
  }

  // ---- scroll-bound tilt, scoped to the hero section's own scroll range ----
  var tiltRange = 1;
  function computeTiltRange(){
    if (!heroSection) { tiltRange = 1; return; }
    // Tilt reaches its full bound by the time the hero has scrolled about
    // half a viewport past the top — well before the next section takes
    // over — then holds steady for the rest of the page.
    tiltRange = Math.max(1, heroSection.offsetHeight - window.innerHeight * 0.5);
  }
  var tiltProgress = 0;
  function onScroll(){
    tiltProgress = tiltRange > 0 ? Math.min(1, Math.max(0, window.scrollY / tiltRange)) : 0;
  }
  computeTiltRange();
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var SPIN_SECONDS = 9;
  var spinStart = performance.now();
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function animate(){
    requestAnimationFrame(animate);

    // no idle motion, no full spin (would flip the lettering backwards) —
    // a small bounded tilt driven directly by scroll progress instead
    if (!heroSection && !reduceMotion) {
      // About-page instance: full 360° twirl around the vertical axis, with a
      // gentle nod on X so it reads as tumbling in space, not a flat turntable.
      var sec = (performance.now() - spinStart) / 1000;
      wordmarkGroup.rotation.y = (sec / SPIN_SECONDS) * Math.PI * 2;
      wordmarkGroup.rotation.x = Math.sin(sec * 0.9) * 0.22;
    } else {
      var t = tiltProgress - 0.5;
      wordmarkGroup.rotation.y = t * (Math.PI / 6);  // +/-15 deg
      wordmarkGroup.rotation.x = t * (Math.PI / 18); // +/-10 deg
    }

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', function(){
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    computeTiltRange();
    onScroll();
  });

  // Debug hook for automated QA (read-only, no effect on page behavior).
  window.__WELCOME_DEBUG__ = {
    canvas: canvas,
    camera: camera,
    get tiltProgress(){ return tiltProgress; }
  };
})();
