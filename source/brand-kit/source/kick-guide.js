(() => {
  "use strict";

  const backgrounds = new WeakMap();
  const ink = "#1e1e1e";
  const skin = "#eaa376";
  const pale = "#fafafa";
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const point = (a, b, t) => a.map((v, index) => mix(v, b[index], t));

  function path(c, data, fill, stroke, weight = 2) {
    const p = new Path2D(data);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(p);
    }
  }

  function ellipse(c, x, y, w, h, fill) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }

  function ribbon(c, a, b, wa, wb, color, edge = ink) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (a[1] - b[1]) / length;
    const ny = (b[0] - a[0]) / length;
    c.beginPath();
    c.moveTo(a[0] + nx * wa, a[1] + ny * wa);
    c.lineTo(b[0] + nx * wb, b[1] + ny * wb);
    c.quadraticCurveTo(b[0] + (b[0] - a[0]) / length * wb * .8, b[1] + (b[1] - a[1]) / length * wb * .8, b[0] - nx * wb, b[1] - ny * wb);
    c.lineTo(a[0] - nx * wa, a[1] - ny * wa);
    c.quadraticCurveTo(a[0] - (b[0] - a[0]) / length * wa * .8, a[1] - (b[1] - a[1]) / length * wa * .8, a[0] + nx * wa, a[1] + ny * wa);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.8; c.stroke(); }
  }

  function makeBackground(w, h, dpr) {
    const buffer = document.createElement("canvas");
    buffer.width = Math.round(w * dpr);
    buffer.height = Math.round(h * dpr);
    const c = buffer.getContext("2d");
    const unit = h / 520;
    const span = w / unit;
    c.scale(dpr * unit, dpr * unit);

    // The exposed concrete sits above a continuous row of black vinyl wall pads.
    const wall = c.createLinearGradient(0, 34, 0, 331);
    wall.addColorStop(0, "#a7a7a7");
    wall.addColorStop(.32, "#dedede");
    wall.addColorStop(1, "#bdbdbd");
    c.fillStyle = wall;
    c.fillRect(0, 0, span, 354);
    for (let left = span * .5 - 4 * 122; left < span + 122; left += 122) {
      c.fillStyle = "#6969692e";
      c.fillRect(left, 39, 1, 158);
      c.fillStyle = "#ffffff50";
      c.fillRect(left + 1, 39, 1.5, 158);
      for (const y of [58,166]) {
        ellipse(c,left + 9,y,1.65,1.65,"#85858588");
        ellipse(c,left + 9,y + .5,.6,.6,"#ddd");
      }
    }
    // Ceiling baffles, painted steel joists and diffused LED fixtures.
    c.fillStyle = "#242424";
    c.fillRect(0, 0, span, 31);
    for (let j = -3; j < 4; j++) {
      const x = span * .5 + j * 150;
      path(c,`M${x} 33 l-43 -36 h21 l34 36z`,"#3e3e3e");
    }
    c.fillStyle = "#101010"; c.fillRect(0, 30, span, 9);
    c.fillStyle = "#4e4e4e"; c.fillRect(0, 39, span, 3);
    for (let x = span * .5 - 635; x < span + 160; x += 210) {
      c.fillStyle = "#191919"; c.fillRect(x, 45, 129, 6);
      c.fillStyle = "#fdfdfd"; c.fillRect(x + 2, 48, 125, 2.4);
    }
    // A gathered gray divider hangs from a steel track along the far side.
    const dividerStart = span * .85;
    c.fillStyle = "#232323"; c.fillRect(dividerStart, 46, span - dividerStart, 4);
    for (let x = dividerStart; x < span; x += 14) {
      const fold = c.createLinearGradient(x, 0, x + 14, 0);
      fold.addColorStop(0,"#777"); fold.addColorStop(.28,"#9c9c9c");
      fold.addColorStop(.59,"#a2a2a2"); fold.addColorStop(1,"#656565");
      c.fillStyle = fold; c.fillRect(x,53,14,136);
      c.fillStyle="#515151"; c.fillRect(x+5,49,2,5);
    }
    // Red painted wall graphics match the vinyl wall pad edge and the mat lane.
    const graphicOrigin = span * .79;
    path(c,`M${graphicOrigin - 62} 42 h34 l-114 149 h-34z M${graphicOrigin - 18} 42 h10 l-114 149 h-10z`,"#d40000");
    path(c,`M${graphicOrigin + 3} 42 h7 l-114 149 h-7z`,"#343434");
    c.fillStyle = "#252525"; c.fillRect(0, 191, span, 162);
    const padWidth = 85;
    for (let left = (span * .5) % padWidth - padWidth; left < span; left += padWidth) {
      const vinyl = c.createLinearGradient(left, 0, left + padWidth, 11);
      vinyl.addColorStop(0, "#080808"); vinyl.addColorStop(.04,"#444");
      vinyl.addColorStop(.14, "#494949"); vinyl.addColorStop(.60, "#363636");
      vinyl.addColorStop(.93, "#313131"); vinyl.addColorStop(1,"#191919");
      c.fillStyle = vinyl; c.fillRect(left, 194, padWidth - .6,155);
      c.strokeStyle = "#aaa5"; c.lineWidth = .75;
      c.setLineDash([1.5,2.3]); c.strokeRect(left + 3.5,198,padWidth - 7,147); c.setLineDash([]);
    }
    c.fillStyle = "#111"; c.fillRect(0,188,span,5);
    c.fillStyle = "#d40000"; c.fillRect(0,189,span,2);
    c.fillStyle = "#0c0c0c"; c.fillRect(0,348,span,6);
    const floor = c.createLinearGradient(0,353,0,520);
    floor.addColorStop(0,"#858585"); floor.addColorStop(.52,"#a1a1a1"); floor.addColorStop(1,"#bababa");
    c.fillStyle = floor; c.fillRect(0,354,span,167);
    const cx = span * .5;
    // Seams in the foam panels share the same vanishing point as the edge stripes.
    for (let lane = -8; lane <= 8; lane++) {
      const a = cx + lane * 52, b = cx + lane * 148;
      c.beginPath(); c.moveTo(a,354); c.lineTo(b,521);
      c.strokeStyle = "#44444470"; c.lineWidth=1.35; c.stroke();
    }
    for (const y of [368,389,421,470]) {
      const tooth = 1 + (y - 354) / 48;
      const pitch = 8 + (y - 354) / 7;
      c.beginPath(); c.moveTo(0,y);
      for (let x=0; x<span+pitch; x+=pitch) {
        c.lineTo(x+pitch*.30,y); c.lineTo(x+pitch*.30,y-tooth);
        c.lineTo(x+pitch*.60,y-tooth); c.lineTo(x+pitch*.60,y);
        c.lineTo(x+pitch,y);
      }
      c.strokeStyle="#60606074"; c.lineWidth=1; c.stroke();
    }
    for (const dir of [-1,1]) {
      const a=cx+dir*112, b=cx+dir*295;
      path(c,`M${a} 354 l${dir*7} 0 L${b+dir*19} 520 h${-dir*19}z`,"#c00000");
      path(c,`M${a+dir*10} 354 h${dir*2} L${b+dir*32} 520 h${-dir*4}z`,"#ededed");
    }
    // Low-profile weighted bases and stitched vinyl on the two freestanding bags.
    for (const [fraction, scale] of [[.10,.84],[.89,.74]]) {
      c.save(); c.translate(span * fraction,363); c.scale(scale,scale);
      ellipse(c,3,0,36,5,"#0003");
      const base = c.createLinearGradient(-32,0,32,0);
      base.addColorStop(0,"#161616"); base.addColorStop(.37,"#4b4b4b"); base.addColorStop(1,"#171717");
      path(c,"M-17 -30 Q-24 -29 -28 -18 L-32 -4 Q-31 2 0 3 Q30 3 32 -4 L27 -22 Q25 -28 16 -30 Z",base);
      ellipse(c,0,-26,20,5,"#242424");
      c.fillStyle="#191919";c.fillRect(-7,-56,14,30);
      const sleeve = c.createLinearGradient(-22,0,22,0);
      sleeve.addColorStop(0,"#0c0c0c");sleeve.addColorStop(.2,"#323232");sleeve.addColorStop(.38,"#444");sleeve.addColorStop(.76,"#242424");sleeve.addColorStop(1,"#101010");
      path(c,"M-19 -55 Q-22 -59 -22 -66 L-22 -141 Q-22 -150 -17 -154 Q0 -160 17 -154 Q22 -151 22 -142 L22 -64 Q22 -57 17 -54 Q0 -50 -19 -55 Z",sleeve,"#111",1.4);
      c.strokeStyle="#79797999";c.lineWidth=.7;c.setLineDash([2,2]);
      c.beginPath();c.moveTo(-13,-151);c.lineTo(-13,-59);c.stroke();c.setLineDash([]);
      c.restore();
    }
    // Fine speckle and alternating ribs suggest sealed concrete, vinyl and EVA foam.
    let seed = 5551;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i=0; i < span*4; i++) {
      const x=random()*span, y=41+random()*479;
      c.fillStyle=i%2?"#ffffff24":"#15151513";
      c.fillRect(x,y,y>354?2.7:1.2,.65);
    }
    const vignette = c.createRadialGradient(span*.52,235,80,span*.50,230,Math.max(310,span*.65));
    vignette.addColorStop(0,"rgba(0,0,0,0)"); vignette.addColorStop(1,"rgba(0,0,0,.28)");
    c.fillStyle = vignette; c.fillRect(0,0,span,520);
    return buffer;
  }

  const standing = { hip: [-8, -89], knee: [-36, -44], ankle: [-53, -6], shoulder: [-8, -150], rearElbow: [-42, -115], rearHand: [-21, -138], frontElbow: [14, -115], frontHand: [36, -141], footAngle: 0 };
  const chamber = { hip: [-6, -94], knee: [35, -128], ankle: [42, -85], shoulder: [-19, -160], rearElbow: [-28, -126], rearHand: [-7, -148], frontElbow: [10, -128], frontHand: [29, -151], footAngle: -.18 };
  const extended = { hip: [-8, -95], knee: [37, -115], ankle: [87, -126], shoulder: [-27, -159], rearElbow: [-28, -126], rearHand: [-3, -147], frontElbow: [3, -130], frontHand: [27, -151], footAngle: -1.12 };

  function foot(c, ankle, angle, rear = false) {
    c.save();
    c.translate(ankle[0], ankle[1]);
    c.rotate(angle);
    path(c, "M-6 -8 Q-1 -13 6 -6 L7 -1 Q14 1 19 3 Q23 5 19 7 Q7 9 -8 7 Q-11 5 -9 1 Z", rear ? "#242424" : "#272727", ink, 1.7);
    path(c, "M-8 5 Q4 7 21 4 L20 7 Q4 10 -9 7 Z", "#a6a6a6");
    path(c, "M-6 -5 L5 -7 M-4 -2 L7 -4", null, "#cbcbcb", 1.5);
    c.restore();
  }

  function hand(c, p, back) {
    c.save();
    c.translate(...p);
    c.rotate(-.19);
    path(c, "M-8 2 Q-11 -2 -7 -7 Q-6 -11 -3 -10 Q1 -13 4 -10 Q8 -11 11 -7 Q14 -3 12 1 L7 6 Q1 8 -5 5 Z", back ? "#d59472" : skin, ink, 1.6);
    path(c, "M0 -7 L2 -4 M5 -8 L7 -5 M-7 2 Q-4 0 0 0", null, "#b77867", 1.1);
    c.restore();
  }

  function arm(c, shoulder, elbow, wrist, back) {
    ribbon(c, shoulder, elbow, 10, 7.5, back ? "#c0bfbe" : "#f2f2f0");
    ribbon(c, elbow, wrist, 7, 5.9, back ? "#cc8d71" : skin);
    const cuff1 = point(elbow, wrist, .40), cuff2 = point(elbow, wrist, .88);
    ribbon(c, cuff1, cuff2, 6.7, 5.8, back ? "#383838" : "#c90000");
    const stripe1 = point(elbow, wrist, .59), stripe2 = point(elbow, wrist, .65);
    ribbon(c, stripe1, stripe2, 6.6, 6.5, "#f6f6f6", null);
    hand(c, wrist, back);
  }

  function head(c, shoulder, time) {
    c.save();
    c.translate(shoulder[0] + 6, shoulder[1] - 25);
    const flutter = Math.sin(time * 4) * 2;
    path(c, `M-19 -17 Q-30 ${-26 + flutter} -43 ${-19 - flutter} Q-38 ${-14 - flutter} -46 ${-12 + flutter} Q-32 ${-19 + flutter} -19 -12 Z M-17 -14 Q-31 -8 -42 -9 Q-34 -2 -25 -7 L-16 -10 Z`, "#c90000", ink, 1.5);
    path(c, "M-7 13 L-9 26 L7 31 L11 16 Z", "#c28768", ink, 1.7);
    path(c, "M-24 -15 Q-29 -29 -12 -39 Q3 -46 20 -33 Q28 -29 25 -14 L24 -1 Q26 11 14 18 Q5 23 -7 18 L-14 12 Q-23 12 -25 4 Z", skin, ink, 2);
    path(c, "M-13 11 Q-4 19 7 19 Q-2 24 -12 17 Z", "#cf8e74");
    path(c, "M-22 -7 Q-28 -14 -30 -23 L-25 -22 L-33 -31 Q-29 -34 -20 -33 Q-24 -38 -20 -43 Q-14 -44 -9 -39 Q-3 -51 8 -47 L6 -42 Q18 -46 24 -40 L21 -37 Q32 -36 31 -29 Q29 -22 23 -19 Q10 -17 4 -22 Q1 -15 -6 -13 L-6 -20 Q-13 -12 -16 -1 L-21 -2 Z", "#262626", ink, 1.8);
    path(c, "M-20 -33 Q-9 -42 1 -40 M4 -34 Q16 -40 23 -36", null, "#5f5f5f", 2.1);
    path(c, "M-25 -22 Q-10 -29 6 -29 Q16 -28 26 -30 L25 -23 Q10 -21 1 -22 Q-10 -23 -22 -16 Z", "#d40000", ink, 1.3);
    path(c, "M-24 -20 Q-9 -27 4 -26", null, "#ed4848", 1.6);
    ellipse(c, -19, 1, 5.7, 7, skin);
    path(c, "M-21 0 Q-18 -2 -16 2 M1 -8 Q6 -11 10 -8 M17 -10 Q21 -12 24 -10", null, ink, 1.9);
    ellipse(c, 7.7, -2.7, 4.4, 5.2, "#fff2d8");
    ellipse(c, 20.6, -4, 3.5, 4.2, "#fff2d8");
    ellipse(c, 9, -2.4, 2.7, 4.2, ink);
    ellipse(c, 22, -3.7, 2.1, 3.3, ink);
    ellipse(c, 9.6, -4.1, .9, 1.2, "white");
    ellipse(c, 22.4, -5, .7, 1, "white");
    path(c, "M15 0 Q16 3 17 3 Q16 5 14 5", null, "#b57565", 1.3);
    path(c, "M5 8 Q11 11 18 7 Q16 13 10 13 Q7 13 5 8 Z", "#924f52");
    path(c, "M7 9 Q11 10 16 8 L15 10 Q12 12 9 11 Z", pale);
    c.restore();
  }

  function jointOverlay(c, p, supportKnee, supportAnkle) {
    const sh = p.shoulder, pelvis = p.hip;
    const backShoulder = [sh[0] - 12, sh[1] + 3], foreShoulder = [sh[0] + 9, sh[1] + 4];
    const chains = [[p.rearHand, p.rearElbow, backShoulder, foreShoulder, p.frontElbow, p.frontHand], [sh, pelvis, supportKnee, supportAnkle], [pelvis, p.knee, p.ankle]];
    c.save();
    c.lineCap = "round";
    c.lineWidth = 1;
    c.strokeStyle = "rgba(255,255,255,.97)";
    c.setLineDash([2, 2.5]);
    for (const chain of chains) {
      c.beginPath();
      c.moveTo(...chain[0]);
      for (const node of chain.slice(1)) c.lineTo(...node);
      c.stroke();
    }
    c.setLineDash([]);
    for (const node of [backShoulder, foreShoulder, p.frontElbow, p.frontHand, p.rearElbow, p.rearHand, pelvis, p.knee, p.ankle, supportKnee, supportAnkle]) {
      ellipse(c, ...node, 2.75, 2.75, "#202020");
      ellipse(c, ...node, 1.8, 1.8, "#fff");
    }
    c.restore();
  }

  function figure(c, p, time, demo) {
    const hip = p.hip, sh = p.shoulder;
    const supportKnee = [12, -48], supportAnkle = [6, -6];
    c.lineCap = "round"; c.lineJoin = "round";
    ribbon(c, [hip[0] + 6, hip[1]], supportKnee, 16, 11.5, "#373737");
    ribbon(c, supportKnee, supportAnkle, 12, 7, "#3e3e3e");
    foot(c, supportAnkle, 0, true);
    ribbon(c, [hip[0] - 4, hip[1] - 4], p.knee, 17.5, 13.5, "#363636");
    ribbon(c, p.knee, p.ankle, 13, 6.7, "#424242");
    const shinHighlightA = point(p.knee, p.ankle, .18), shinHighlightB = point(p.knee, p.ankle, .72);
    c.beginPath(); c.moveTo(shinHighlightA[0] - 5, shinHighlightA[1]); c.lineTo(shinHighlightB[0] - 3, shinHighlightB[1]); c.strokeStyle = "#636363"; c.lineWidth = 2.3; c.stroke();
    foot(c, p.ankle, p.footAngle);
    const twist = Math.atan2(sh[0] - hip[0], hip[1] - sh[1]);
    c.save();
    c.translate(...hip); c.rotate(twist);
    path(c, "M-22 -57 Q-18 -66 -5 -66 L7 -66 Q20 -62 24 -54 L23 -42 L14 -37 L15 -15 L22 0 Q12 6 2 4 L-3 -1 L-8 5 Q-19 5 -26 0 L-19 -19 L-18 -38 L-26 -44 Z", "#eeeeed", ink, 2.3);
    path(c, "M-19 -41 L-11 -32 L-17 -16 L-21 -2 L-25 0 L-19 -19 Z M15 -36 L12 -18 L17 -6 L22 0 L15 2 L8 -15 Z", "#c0c0bd");
    path(c, "M-17 -61 L-8 -66 L10 -45 L5 -38 Z", "#fff", ink, 1.4);
    path(c, "M13 -63 L20 -58 L-6 -12 L-13 -17 Z", pale, ink, 1.4);
    path(c, "M-17 -20 Q-4 -16 15 -22 L18 -12 Q0 -7 -19 -11 Z", "#ba0000", ink, 1.5);
    const sw = Math.sin(time * 4.4) * 2.7;
    path(c, `M-13 -16 Q-25 -21 -35 ${-16 + sw} L-43 ${-18 + sw} L-40 ${-13 + sw} L-45 ${-11 + sw} Q-32 -9 -16 -12 Z M-15 -16 Q-20 -8 -30 ${-3 + sw} L-27 ${-1 + sw} Q-16 -4 -11 -13 Z`, "#d40000", ink, 1.3);
    ellipse(c, -14, -15, 4.2, 4.5, "#ef3838");
    c.restore();
    arm(c, [sh[0] - 12, sh[1] + 3], p.rearElbow, p.rearHand, true);
    head(c, sh, time);
    arm(c, [sh[0] + 9, sh[1] + 4], p.frontElbow, p.frontHand, false);
    if (demo) jointOverlay(c, p, supportKnee, supportAnkle);
  }

  function draw(canvas, state = {}) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pxWidth = Math.round(w * dpr), pxHeight = Math.round(h * dpr);
    if (canvas.width !== pxWidth || canvas.height !== pxHeight) {
      canvas.width = pxWidth; canvas.height = pxHeight;
    }
    const c = canvas.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (state.cameraLive) { c.clearRect(0, 0, pxWidth, pxHeight); return; }
    let bg = backgrounds.get(canvas);
    if (!bg || bg.width !== pxWidth || bg.height !== pxHeight) {
      bg = makeBackground(w, h, dpr); backgrounds.set(canvas, bg);
    }
    c.drawImage(bg, 0, 0);
    const unit = h / 520;
    const span = w / unit;
    c.setTransform(dpr * unit, 0, 0, dpr * unit, 0, 0);
    const time = state.reducedMotion ? 0 : (state.elapsed || 0) / 1000;
    const phase = Number.isInteger(state.phase) ? state.phase : -1;
    const progress = clamp(state.progress || 0);
    const phases = [standing, chamber, extended, chamber, standing];
    const move = Math.min(1, progress / (phase === 1 ? .59 : .8));
    const t = move * move * (3 - 2 * move);
    const from = phases[phase] || standing, to = phases[phase + 1] || standing;
    const p = {};
    for (const key of Object.keys(standing)) {
      p[key] = Array.isArray(from[key]) ? point(from[key], to[key], t) : mix(from[key], to[key], t);
    }
    if (phase === -1) p.shoulder[1] += Math.sin(time * 2.5) * 1.1;
    const characterScale = Math.min(1.40, span / 218);
    const center = span * .48;
    const floor = 437;
    c.save();
    ellipse(c, center, floor + 3, 69 * characterScale, 5.8 * characterScale, "rgba(0,0,0,.29)");
    c.translate(center, floor); c.scale(characterScale, characterScale);
    if (phase === 1 && t > .35 && !state.reducedMotion) {
      c.save(); c.globalAlpha = Math.max(0, Math.sin(progress * Math.PI)) * .9;
      path(c, "M27 -100 Q54 -104 82 -121 M35 -94 Q62 -99 77 -111 M45 -112 Q61 -115 72 -120", null, "#fff", 1.9);
      c.restore();
    }
    figure(c, p, time, state.demo === true);
    c.restore();
  }

  window.KaiKickGuide = { draw };
})();
