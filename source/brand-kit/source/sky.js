(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const welcome = byId('welcome');
  const stage = welcome.querySelector('.gym');
  const canvas = byId('wind');
  const context = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const trails = Array.from({length: 18}, (_, index) => ({
    offset: (index * .38197) % 1,
    height: .14 + (index * .277) % .76,
    length: .018 + (index % 5) * .009,
    speed: .075 + (index % 6) * .012,
    color: index % 4 === 0 ? '#d40000' : '#fff'
  }));

  let motion = !reducedMotion.matches;
  let sound = false;
  let leaving = false;
  let width = 0;
  let height = 0;
  let frame = 0;
  let previous = 0;
  let clock = 1;
  let entranceBurst = 0;
  let pointerX = 0;
  let pointerY = 0;
  let sceneX = 0;
  let sceneY = 0;
  let audioContext;
  let bubbleTimer;
  let entranceTimer;
  let travelTimer;

  function resize() {
    if (!context || welcome.hidden) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    const resolution = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);
  }

  function render(now) {
    frame = 0;
    if (!motion || welcome.hidden || document.hidden || !context) return;
    const elapsed = previous ? Math.min(.05, (now - previous) / 1000) : 0;
    previous = now;
    clock += elapsed * (1 + entranceBurst * 2.3);
    entranceBurst = Math.max(0, entranceBurst - elapsed * .85);
    context.clearRect(0, 0, width, height);
    sceneX += (pointerX - sceneX) * .07;
    sceneY += (pointerY - sceneY) * .07;
    stage.style.setProperty('--px', sceneX.toFixed(2) + 'px');
    stage.style.setProperty('--py', sceneY.toFixed(2) + 'px');

    // A short pass of speed lines echoes the angle of the mat stripes.
    // Each pass fades away to leave the controls and coach easy to read.
    for (const trail of trails) {
      const phase = (clock * trail.speed + trail.offset) % 1;
      const alpha = Math.sin(Math.PI * phase) ** 6 * (.09 + Math.min(entranceBurst, 1) * .3);
      if (alpha < .024) continue;
      const x = width * (phase * 1.26 - .16);
      const y = height * (trail.height + .17 * (1 - phase));
      const tail = width * trail.length * (1 + entranceBurst * .65);
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - tail, y + tail * .24);
      context.lineTo(x - tail * .48, y + tail * .11 - 1.2);
      context.closePath();
      context.fillStyle = trail.color;
      context.globalAlpha = alpha;
      context.fill();
    }
    context.globalAlpha = 1;
    frame = requestAnimationFrame(render);
  }

  function refreshScene() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (motion && !welcome.hidden && !document.hidden && context) {
      resize();
      frame = requestAnimationFrame(render);
    }
  }

  function setMotion(enabled) {
    motion = enabled;
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
    const toggle = byId('motion');
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Pause movement' : 'Play movement';
    toggle.setAttribute('aria-label', toggle.title);
    document.dispatchEvent(new CustomEvent('kai:pause', {detail: !enabled}));
    if (!enabled) {
      context?.clearRect(0, 0, width, height);
      stage.style.setProperty('--px', '0px');
      stage.style.setProperty('--py', '0px');
    }
    refreshScene();
  }

  function chime() {
    if (!sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      audioContext ||= new Audio();
      audioContext.resume().catch(() => {});
      [440, 659.25, 880].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime + index * .075;
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.045, start + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .34);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + .35);
      });
    } catch {}
  }

  function say(line) {
    if (!sound || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.rate = 1.04;
      utterance.pitch = 1.12;
      speechSynthesis.speak(utterance);
    } catch {}
  }

  function showBubble(line, voice = false) {
    clearTimeout(bubbleTimer);
    const bubble = byId('speech');
    bubble.textContent = line;
    bubble.hidden = false;
    if (voice) say(line);
    bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 3300);
  }

  function entrance() {
    clearTimeout(entranceTimer);
    clearTimeout(bubbleTimer);
    byId('speech').hidden = true;
    welcome.classList.remove('arrival');
    void welcome.offsetWidth;
    welcome.classList.add('arrival');
    entranceBurst = 1.9;
    chime();
    entranceTimer = setTimeout(() => {
      if (!welcome.hidden && !leaving) {
        window.waveKai?.();
        showBubble('Psst! Over here, ninja!', true);
      }
    }, motion ? 1060 : 0);
  }

  function setSound(enabled) {
    sound = enabled;
    const toggle = byId('sound');
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.title = enabled ? 'Turn sound off' : 'Turn sound on';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
    toggle.querySelector('use').setAttribute('href', enabled ? '#ico-sound' : '#ico-mute');
    if (!enabled) window.speechSynthesis?.cancel();
  }

  function returnToWelcome() {
    leaving = false;
    welcome.hidden = false;
    welcome.classList.remove('leaving', 'arrival');
    byId('wave').disabled = false;
    refreshScene();
    byId('enter').querySelector('button').focus({preventScroll: true});
  }

  function start(mode) {
    if (leaving) return;
    if (!window.KaiTraining?.start) {
      showBubble('Training is loading. Try again in a moment.');
      return;
    }
    leaving = true;
    byId('wave').disabled = true;
    clearTimeout(entranceTimer);
    clearTimeout(bubbleTimer);
    byId('speech').hidden = true;
    window.speechSynthesis?.cancel();
    entranceBurst = 2;
    chime();
    welcome.classList.add('leaving');
    travelTimer = setTimeout(() => {
      welcome.hidden = true;
      cancelAnimationFrame(frame);
      window.KaiTraining.start({
        mode,
        name: byId('name').value.trim() || 'ninja',
        sound,
        portrait: 'art/kai-face.webp',
        onSoundChange: setSound,
        onExit: returnToWelcome
      });
    }, motion ? 365 : 0);
  }

  byId('enter').addEventListener('submit', event => { event.preventDefault(); start('train'); });
  byId('demo').addEventListener('click', () => start('demo'));
  byId('motion').addEventListener('click', () => setMotion(!motion));
  byId('sound').addEventListener('click', () => {
    setSound(!sound);
    if (sound) { chime(); say('Psst! Over here, ninja!'); }
  });
  byId('wave').addEventListener('click', () => {
    if (leaving) return;
    const name = byId('name').value.trim();
    window.waveKai?.();
    entranceBurst = 1.1;
    showBubble(name ? 'Hi, ' + name + '!' : 'Hi, ninja!', true);
  });
  byId('replay').addEventListener('click', entrance);
  stage.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !width || !motion) return;
    const rect = stage.getBoundingClientRect();
    pointerX = (.5 - (event.clientX - rect.left) / width) * 12;
    pointerY = (.5 - (event.clientY - rect.top) / height) * 9;
  }, {passive: true});
  stage.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', refreshScene);
  reducedMotion.addEventListener?.('change', event => setMotion(!event.matches));
  window.addEventListener('pagehide', () => {
    if (welcome.hidden) { window.KaiTraining?.stop(); welcome.hidden = false; }
    clearTimeout(entranceTimer);
    clearTimeout(bubbleTimer);
    clearTimeout(travelTimer);
    window.speechSynthesis?.cancel();
    cancelAnimationFrame(frame);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (!welcome.hidden) {
      leaving = false;
      byId('wave').disabled = false;
      welcome.classList.remove('leaving');
    }
    refreshScene();
  });

  setMotion(!reducedMotion.matches);
  entrance();
})();
