(() => {
  'use strict';

  const phases = ['Chamber', 'Extend', 'Recoil', 'Reset'];
  const cues = ['Knee up!', 'Reach with your foot!', 'Pull it back!', 'Find your stance!'];
  const beatLength = [1550, 1350, 1400, 1600];
  const leadIn = 1100;
  const goal = 5;
  const icons = {
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    play: '<path d="m8 4 12 8-12 8z" fill="currentColor" stroke-linejoin="round"/>',
    camera: '<rect x="2.5" y="5.5" width="13" height="13" rx="3"/><path d="m16 10 5.5-3v10L16 14"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    volume: '<path d="M3 10h4l5-4v12l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
    muted: '<path d="M3 10h4l5-4v12l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    repeat: '<path d="M19 10a7.5 7.5 0 1 0 .1 6M19 4v6h-6"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.5-7 13.5-7 14 0"/>'
  };
  function icon(name) {
    return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
  }

  const template = `
    <div class="kg-shell">
      <header class="kg-top">
        <div class="kg-brand"><img src="brand/dojo-logo.png" alt="The Dojo"></div>
        <span class="kg-top-mark" aria-hidden="true"></span>
        <button class="kg-nav" type="button" data-el="exit">${icon('back')} <span>Back</span></button>
        <button class="kg-audio" type="button" data-el="audio"></button>
      </header>
      <div class="kg-layout">
        <header class="kg-heading">
          <div class="kg-section" data-el="mode"></div>
          <h1 data-el="title" tabindex="-1">Front kick</h1>
        </header>
        <div class="kg-view">
          <div class="kg-screen" data-el="screen">
            <video class="kg-video" muted autoplay playsinline data-el="video" hidden></video>
            <canvas class="kg-canvas" data-el="canvas" role="img" aria-label="An animated student demonstrates a four-part front kick"></canvas>
            <span class="kg-frame-corner kg-frame-tl"></span><span class="kg-frame-corner kg-frame-br"></span>
            <div class="kg-view-mode"><span class="kg-light"></span><span data-el="view"></span></div>
            <div class="kg-rep-flash" data-el="flash" aria-hidden="true"></div>
            <div class="kg-celebration" data-el="burst" aria-hidden="true"></div>
            <div class="kg-success" data-el="success" hidden>
              <div class="kg-emblem">${icon('check')}</div><h2>Five kicks!</h2>
            </div>
          </div>
          <ol class="kg-phases" aria-label="Parts of a front kick">
            ${phases.map((phase, i) => '<li><span class="kg-phase-num">0' + (i+1) + '</span><span>' + phase + '</span></li>').join('')}
          </ol>
        </div>
        <aside class="kg-panel">
          <div class="kg-stats">
            <div class="kg-section" data-el="statLabel">Your kicks</div>
            <div class="kg-total" data-el="total" role="status" aria-live="polite"><span data-el="count">0</span><span class="kg-slash">/</span><span class="kg-goal" data-el="goal">5</span></div>
            <div class="kg-pips" data-el="pips" aria-hidden="true"></div>
          </div>
          <div class="kg-coach">
            <div class="kg-coach-head"><span class="kg-avatar" data-el="avatar"></span><span>Master Kai</span></div>
            <p data-el="message" aria-live="polite"></p>
          </div>
          <div class="kg-actions">
            <button type="button" class="kg-action kg-primary" data-el="primary"></button>
            <button type="button" class="kg-action kg-secondary" data-el="secondary"></button>
            <button type="button" class="kg-action kg-camera-btn" data-el="camera">${icon('camera')} <span data-el="camLabel">Turn camera on</span></button>
            <p data-el="camStatus" role="status" class="kg-status" hidden></p>
          </div>
        </aside>
      </div>
    </div>`;

  let active = null;

  function start(options = {}) {
    if (active) active.stop();
    const root = document.getElementById('training');
    if (!root) return;
    root.innerHTML = template;
    root.hidden = false;
    root.classList.add('kg-training');
    const el = Object.fromEntries(Array.from(root.querySelectorAll('[data-el]'), node => [node.dataset.el, node]));
    const steps = [...root.querySelectorAll('.kg-phases li')];
    const name = String(options.name || 'ninja').trim() || 'ninja';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let mode = options.mode === 'demo' ? 'demo' : 'train';
    let sound = options.sound !== false;
    let count = 0;
    let stage = 'ready';
    let phase = -1;
    let startTime = 0;
    let pauseTime = 0;
    let camera = null;
    let loadingCamera = false;
    let cameraTicket = 0;
    let frame = 0;
    let disposed = false;
    let endAt = Infinity;
    let flashTimer = 0;
    let utterance = null;
    const button = (node, label, symbol) => { node.innerHTML = (symbol ? icon(symbol) : '') + '<span></span>'; node.lastChild.textContent = label; };
    const present = (node, visible) => { node.hidden = !visible; };
    const session = {stop};
    active = session;
    const portrait = options.portrait;
    if (portrait) {
      const pic = new Image();
      pic.alt = '';
      pic.onload = () => { if (!disposed) el.avatar.replaceChildren(pic); };
      pic.src = portrait;
    }
    el.avatar.innerHTML = icon('person');

    function cancelSpeech() {
      if (utterance && 'speechSynthesis' in window) window.speechSynthesis.cancel();
      utterance = null;
    }
    function speakCopy(copy) {
      if (!sound || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
      cancelSpeech();
      utterance = new SpeechSynthesisUtterance(copy);
      utterance.lang = 'en-US';
      utterance.rate = 1.05;
      utterance.pitch = 1.08;
      window.speechSynthesis.speak(utterance);
    }
    function coach(copy, speak = true) {
      el.message.textContent = copy;
      if (speak) speakCopy(copy);
    }
    function audioState() {
      el.audio.innerHTML = icon(sound ? 'volume' : 'muted');
      el.audio.setAttribute('aria-label', sound ? 'Mute coaching' : 'Unmute coaching');
      el.audio.setAttribute('aria-pressed', String(sound));
    }
    function updateSteps(index) {
      phase = index;
      steps.forEach((step, i) => {
        step.classList.toggle('kg-current', index === i);
        step.classList.toggle('kg-past', index > i);
        if (index === i) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
    }
    function stats() {
      const target = mode === 'demo' ? 1 : goal;
      el.statLabel.textContent = mode === 'demo' ? 'Demo kick' : 'Your kicks';
      el.count.textContent = String(count);
      el.goal.textContent = String(target);
      el.total.setAttribute('aria-label', count + ' of ' + target + ' kicks');
      el.pips.innerHTML = Array.from({length:target}, (_, i) => '<i' + (i<count ? ' class="kg-filled"' : '') + '></i>').join('');
    }
    function updateView() {
      const live = !!camera;
      el.view.textContent = live ? 'Your camera' : 'Kick guide';
      present(el.video, live);
      el.canvas.setAttribute('aria-hidden', String(live));
      el.screen.classList.toggle('kg-live', live);
      el.camLabel.textContent = loadingCamera ? 'Opening camera…' : live ? 'Turn camera off' : 'Turn camera on';
      el.camera.disabled = loadingCamera;
    }
    function setStatus(txt) {
      el.camStatus.textContent = txt || '';
      present(el.camStatus, Boolean(txt));
    }
    function buttons() {
      const demo = mode === 'demo';
      const moving = stage === 'moving';
      const paused = stage === 'paused';
      const finished = stage === 'complete';
      el.mode.textContent = demo ? 'Watch the demo' : 'Your training';
      present(el.success, !demo && finished);
      present(el.camera, !demo && !finished);
      present(el.secondary, !demo && !finished && (moving || paused || stage === 'log'));
      if (demo) {
        button(el.primary, paused ? 'Resume demo' : finished ? 'Start training' : 'Pause demo', paused || finished ? 'play' : '');
      } else if (finished) {
        button(el.primary, 'Train again', 'repeat');
      } else if (moving || paused) {
        button(el.primary, paused ? 'Resume' : 'Pause', paused ? 'play' : '');
        button(el.secondary, 'Count my kick', 'check');
      } else if (stage === 'log') {
        button(el.primary, 'Count my kick', 'check');
        button(el.secondary, 'Watch again', 'repeat');
      } else {
        button(el.primary, count ? 'Next kick' : 'Start my kicks', 'play');
      }
      updateView();
    }
    function beginRound() {
      stage = 'moving';
      startTime = performance.now();
      updateSteps(-1);
      endAt = Infinity;
      coach(mode === 'demo' ? 'Watch all four moves!' : 'Hands up. Ready?', true);
      buttons();
    }
    function train() {
      mode = 'train';
      count = 0;
      stage = 'ready';
      endAt = Infinity;
      updateSteps(-1);
      coach('Your turn, ' + name + '! Make room for your kick.');
      stats();
      buttons();
    }
    function finishMotion(now) {
      if (mode === 'demo') {
        stage = 'complete';
        count = 1;
        stats();
        coach('Now it’s your turn, ninja!');
        endAt = now + 2600;
      } else {
        stage = 'log';
        coach('Did you finish your kick? Tap “Count my kick.”');
      }
      buttons();
    }
    function flash() {
      el.flash.textContent = '+1';
      el.flash.classList.remove('kg-pop');
      el.burst.classList.remove('kg-pop');
      void el.flash.offsetWidth;
      el.flash.classList.add('kg-pop');
      el.burst.classList.add('kg-pop');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => { el.flash.classList.remove('kg-pop'); el.burst.classList.remove('kg-pop'); }, 800);
    }
    function logKick() {
      if (mode !== 'train' || !['moving','paused','log'].includes(stage)) return;
      ++count;
      flash();
      stats();
      if (count >= goal) {
        stage = 'complete';
        stopCamera();
        setStatus('');
        coach('Five kicks, ' + name + '! Give yourself a high five!');
      } else {
        stage = 'ready';
        coach(count === 4 ? 'One more, ' + name + '!' : 'Nice work, ' + name + '!');
      }
      updateSteps(-1);
      buttons();
      el.primary.focus({preventScroll:true});
    }
    function togglePause() {
      if (stage === 'paused') {
        startTime += performance.now() - pauseTime;
        stage = 'moving';
      } else if (stage === 'moving') {
        pauseTime = performance.now();
        stage = 'paused';
        cancelSpeech();
      }
      buttons();
    }
    function stopCamera() {
      ++cameraTicket;
      loadingCamera = false;
      if (camera) camera.getTracks().forEach(track => track.stop());
      camera = null;
      el.video.srcObject = null;
      updateView();
    }
    async function toggleCamera() {
      setStatus('');
      if (camera) { stopCamera(); return; }
      if (loadingCamera) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('Camera unavailable here. You can follow the kick guide.');
        return;
      }
      const ticket = ++cameraTicket;
      loadingCamera = true;
      updateView();
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'user', width:{ideal:1280}, height:{ideal:720}},audio:false});
        if (ticket !== cameraTicket || disposed) { stream.getTracks().forEach(track => track.stop()); return; }
        camera = stream;
        el.video.srcObject = stream;
        await el.video.play();
        if (ticket !== cameraTicket || disposed) return;
        stream.getVideoTracks().forEach(track => {track.onended = () => { if (camera === stream && !disposed) { stopCamera(); setStatus('Camera disconnected. Follow the kick guide.'); } };});
        setStatus('Step back until your head and feet fit. Tap to count each kick.');
      } catch (err) {
        if (ticket !== cameraTicket || disposed) return;
        stopCamera();
        const denied = err && ['NotAllowedError', 'SecurityError'].includes(err.name);
        setStatus(denied ? 'Camera permission is off. You can follow the kick guide.' : 'Camera unavailable. You can follow the kick guide.');
      } finally {
        if (ticket === cameraTicket && !disposed) { loadingCamera = false; updateView(); }
      }
    }
    function stop() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      clearTimeout(flashTimer);
      cancelSpeech();
      stopCamera();
      root.hidden = true;
      root.replaceChildren();
      if (active === session) active = null;
    }
    function exit() {
      stop();
      if (typeof options.onExit === 'function') options.onExit();
    }
    function animate(now) {
      if (disposed) return;
      if (now >= endAt) { exit(); return; }
      let progress = 0;
      if (stage === 'moving' || stage === 'paused') {
        let beat = (stage === 'paused' ? pauseTime : now) - startTime - leadIn;
        if (beat >= 0) {
          let i = 0;
          while (i < beatLength.length && beat >= beatLength[i]) { beat -= beatLength[i]; ++i; }
          if (i >= beatLength.length) {
            finishMotion(now);
          } else {
            progress = Math.min(1, beat / beatLength[i]);
            if (i !== phase) { updateSteps(i); coach(cues[i]); }
          }
        }
      }
      const drawPhase = stage === 'moving' || stage === 'paused' ? phase : -1;
      if (window.KaiKickGuide) window.KaiKickGuide.draw(el.canvas, {phase:drawPhase, progress, elapsed: stage === 'paused' ? pauseTime : now, reducedMotion:reduced.matches, cameraLive:!!camera, demo:!camera});
      frame = requestAnimationFrame(animate);
    }

    el.exit.onclick = exit;
    el.audio.onclick = () => {
      sound = !sound;
      audioState();
      if (sound) speakCopy(el.message.textContent);
      else cancelSpeech();
      if (typeof options.onSoundChange === 'function') options.onSoundChange(sound);
    };
    el.camera.onclick = toggleCamera;
    el.primary.onclick = () => {
      if (stage === 'paused' || stage === 'moving') { togglePause(); return; }
      if (mode === 'demo' || stage === 'complete') { train(); return; }
      if (stage === 'log') { logKick(); return; }
      beginRound();
    };
    el.secondary.onclick = () => {
      if (stage === 'log') beginRound();
      else logKick();
    };
    for (let i=0; i<12; i++) {
      const spark = document.createElement('i');
      spark.style.setProperty('--turn', (i*30) + 'deg');
      spark.style.setProperty('--distance', (55+(i%3)*18) + 'px');
      el.burst.appendChild(spark);
    }
    audioState();
    if (mode === 'demo') { stats(); beginRound(); }
    else train();
    el.title.focus({preventScroll:true});
    frame = requestAnimationFrame(animate);
    return {stop, exit};
  }
  window.KaiTraining = {start, stop: () => { if (active) active.stop(); }};
})();
