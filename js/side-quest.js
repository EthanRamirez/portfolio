// Home-page "side quest" interactions: the EECS click-to-play clip,
// and the "While I seek employment" random-fact survey + 10k PR reveal.
(function(){

  // ---------- generic lightbox open/close ----------
  function openLightbox(id){
    var el = document.getElementById(id);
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
    var video = el.querySelector('video');
    if(video){ video.pause(); try{ video.currentTime = 0; }catch(e){} }
  }
  function closeAllLightboxes(){
    document.querySelectorAll('.lightbox.is-open').forEach(closeLightbox);
  }

  document.querySelectorAll('.lightbox').forEach(function(lb){
    lb.querySelectorAll('[data-close]').forEach(function(btn){
      btn.addEventListener('click', function(){ closeLightbox(lb); });
    });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape') closeAllLightboxes();
  });

  function wireTrigger(id, onOpen){
    var el = document.getElementById(id);
    if(!el) return;
    el.addEventListener('click', onOpen);
    el.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        onOpen();
      }
    });
  }

  // ---------- EECS: click to play ----------
  wireTrigger('eecs-trigger', function(){
    openLightbox('eecs-lightbox');
    var v = document.getElementById('eecs-video');
    if(v){ v.currentTime = 0; v.play().catch(function(){}); }
  });

  // ---------- "While I seek employment": random-fact side quest ----------
  var FACTS = [
    "honey found in sealed ancient Egyptian tombs is still edible today",
    "octopuses have three hearts, and two of them stop beating when they swim",
    "a single bolt of lightning is about five times hotter than the surface of the sun",
    "bananas are berries, but strawberries aren't",
    "the Eiffel Tower grows about 6 inches taller in summer from heat expansion",
    "sea otters hold hands while sleeping so they don't drift apart",
    "a group of flamingos is called a 'flamboyance'",
    "the shortest war in recorded history lasted about 38 minutes",
    "wombat poop is cube-shaped",
    "there are more possible chess games than atoms in the observable universe",
    "cows have best friends and get stressed when separated from them",
    "the Great Wall of China is not actually visible from space with the naked eye",
    "a day on Venus is longer than a year on Venus",
    "sharks existed before trees did"
  ];

  var YES_REACTIONS = [
    "called it.",
    "correct-answer energy. respect.",
    "good — now you know something today.",
    "knew you had it in you."
  ];
  var NO_REACTIONS = [
    "skeptical. I'd double check too, but it's true.",
    "fair reaction, wrong answer.",
    "bold of you to doubt the random fact generator.",
    "no worries — look it up, I'll wait."
  ];

  var lastFactIdx = -1;
  function pickFact(){
    var i;
    do { i = Math.floor(Math.random() * FACTS.length); } while(FACTS.length > 1 && i === lastFactIdx);
    lastFactIdx = i;
    return FACTS[i];
  }
  function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

  function renderFactQuestion(){
    var body = document.getElementById('survey-body');
    if(!body) return;
    var fact = pickFact();
    body.innerHTML =
      '<div class="survey-eyebrow">// random fact generator</div>' +
      '<div class="survey-fact">Did you know that <span class="fact-text">' + fact + '</span>?</div>' +
      '<div class="survey-tagline">ain\'t that random??</div>' +
      '<div class="survey-options">' +
        '<button class="survey-btn" data-ans="yes">yes</button>' +
        '<button class="survey-btn" data-ans="no">no</button>' +
        '<button class="survey-btn btn-pr" data-ans="pr">yes — but click this and I will show you my 10k PR</button>' +
      '</div>' +
      '<div class="survey-reaction" id="survey-reaction" hidden></div>';

    body.querySelectorAll('.survey-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        var ans = btn.getAttribute('data-ans');
        if(ans === 'pr'){ renderPrReveal(); return; }
        var reaction = document.getElementById('survey-reaction');
        var line = ans === 'yes' ? pick(YES_REACTIONS) : pick(NO_REACTIONS);
        reaction.innerHTML =
          '<div class="reaction-line">' + line + '</div>' +
          '<button class="survey-again" id="survey-again-btn">give me another fact →</button>';
        reaction.hidden = false;
        document.getElementById('survey-again-btn').addEventListener('click', renderFactQuestion);
      });
    });
  }

  function spawnConfetti(container, count){
    var colors = ['#E39A4B', '#5FE0D0', '#F4F1EA', '#E07A9B'];
    for(var i = 0; i < count; i++){
      var piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = (Math.random() * 100) + '%';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = (1.1 + Math.random() * 1.1) + 's';
      piece.style.animationDelay = (Math.random() * 0.3) + 's';
      piece.style.transform = 'rotate(' + Math.floor(Math.random() * 360) + 'deg)';
      container.appendChild(piece);
      (function(p){
        setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); }, 2600);
      })(piece);
    }
  }

  function renderPrReveal(){
    var body = document.getElementById('survey-body');
    if(!body) return;
    body.innerHTML =
      '<div class="pr-reveal">' +
        '<span class="pr-medal">🏅</span>' +
        '<div class="pr-title">Ethan Finished The Race</div>' +
        '<div class="pr-sub">10K · chip time · real stats, not a bit</div>' +
        '<div class="pr-stats">' +
          '<div class="pr-stat"><span class="pr-stat-num">43:45</span><span class="pr-stat-label">Chip time</span></div>' +
          '<div class="pr-stat"><span class="pr-stat-num">7:02</span><span class="pr-stat-label">Pace / mi</span></div>' +
          '<div class="pr-stat"><span class="pr-stat-num">44:32</span><span class="pr-stat-label">Gun time</span></div>' +
        '</div>' +
        '<div class="pr-placements">' +
          '<div class="pr-place-row">' +
            '<div class="pr-place-label"><span>Overall</span><strong>62 / 2035</strong></div>' +
            '<div class="pr-bar-track"><div class="pr-bar-fill" data-fill="97"></div></div>' +
          '</div>' +
          '<div class="pr-place-row">' +
            '<div class="pr-place-label"><span>Men\'s division</span><strong>51 / 964</strong></div>' +
            '<div class="pr-bar-track"><div class="pr-bar-fill" data-fill="94.7"></div></div>' +
          '</div>' +
        '</div>' +
        '<p class="pr-note">top ~3% overall, top ~5% in the men\'s division. no, I will not shut up about it.</p>' +
        '<button class="survey-again" id="pr-back-btn">← back to the random facts</button>' +
      '</div>';

    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        body.querySelectorAll('.pr-bar-fill').forEach(function(bar){
          bar.style.width = bar.getAttribute('data-fill') + '%';
        });
      });
    });

    var panel = body.closest('.lightbox-panel');
    if(panel) spawnConfetti(panel, 28);

    document.getElementById('pr-back-btn').addEventListener('click', renderFactQuestion);
  }

  wireTrigger('job-trigger', function(){
    openLightbox('survey-lightbox');
    renderFactQuestion();
  });

  // ---------- "Unreleased Leak": hidden looping audio easter egg ----------
  // No visual or cursor change on hover by design — this one stays a secret
  // for whoever happens to click (or tab-focus + Enter) it.
  (function(){
    var trigger = document.getElementById('unreleased-trigger');
    var audio = document.getElementById('unreleased-audio');
    if(!trigger || !audio) return;
    function toggle(){
      if(audio.paused){ audio.play().catch(function(){}); }
      else { audio.pause(); }
    }
    trigger.addEventListener('click', toggle);
    trigger.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); }
    });
  })();

})();
