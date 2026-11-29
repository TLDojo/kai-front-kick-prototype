/* A continuous textured mesh keeps the original ink lines intact as Kai waves. */
(() => {
  "use strict";

  function mountKai() {
    const puppet = document.getElementById("kai-puppet");
    const photo = puppet?.querySelector("img");
    if (!photo) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;display:none";
    canvas.style.objectPosition = getComputedStyle(photo).objectPosition;
    if (getComputedStyle(puppet).position === "static") puppet.style.position = "relative";
    puppet.appendChild(canvas);

    const vertex = `
      attribute vec2 sourcePoint;
      varying vec2 texCoord;
      uniform float wave;
      uniform float breeze;
      vec2 turn(vec2 pt, vec2 pivot, float angle) {
        vec2 offset = pt - pivot;
        offset.x *= 0.55;
        float c = cos(angle), s = sin(angle);
        vec2 result = vec2(c * offset.x - s * offset.y, s * offset.x + c * offset.y);
        return pivot + vec2(result.x / 0.55, result.y);
      }
      void main() {
        vec2 uv = sourcePoint;
        texCoord = uv;
        float armEdge = 0.30 + 0.17 * (uv.y - 0.24);
        float arm = (1.0 - smoothstep(armEdge - 0.019, armEdge + 0.037, uv.x))
                  * (1.0 - smoothstep(0.39, 0.445, uv.y))
                  * smoothstep(0.16, 0.205, uv.y);
        float wrist = 1.0 - smoothstep(0.295, 0.346, uv.y);
        vec2 hand = turn(uv, vec2(0.173, 0.328), wave * 0.082 * wrist);
        vec2 moved = mix(uv, turn(hand, vec2(0.216, 0.409), wave * 0.144), arm);
        float ribbon = smoothstep(0.605, 0.82, uv.x)
                     * smoothstep(0.225, 0.257, uv.y)
                     * (1.0 - smoothstep(0.323, 0.347, uv.y));
        moved.y += ribbon * (0.0045 * sin(breeze - uv.x * 5.0) + 0.0034 * sin(1.6 * breeze - uv.x * 11.0));
        moved.x += ribbon * 0.0028 * sin(breeze + uv.y * 6.0);
        gl_Position = vec4(moved.x * 2.0 - 1.0, 1.0 - moved.y * 2.0, 0.0, 1.0);
      }`;
    const fragment = `
      precision mediump float;
      varying vec2 texCoord;
      uniform sampler2D illustration;
      void main() { gl_FragColor = texture2D(illustration, texCoord); }`;

    let gl;
    let program;
    let indexCount;
    let waveUniform;
    let breezeUniform;
    let frame = 0;
    let lastFrame = 0;
    let activeTime = 0;
    let waveAt = 0.25;
    let waveAgain = 7;
    let visible = true;
    let pausedByEvent = false;
    let failed = false;
    const originalOpacity = photo.style.opacity;

    function setup() {
      gl = canvas.getContext("webgl", { alpha: true, antialias: true, depth: false, stencil: false, powerPreference: "low-power" });
      if (!gl) return false;
      program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      waveUniform = gl.getUniformLocation(program, "wave");
      breezeUniform = gl.getUniformLocation(program, "breeze");

      const cols = 48, rows = 82;
      const vertices = [], indices = [];
      for (let y = 0; y <= rows; y++) {
        for (let x = 0; x <= cols; x++) {
          vertices.push(x / cols, y / rows);
          if (y < rows && x < cols) {
            const a = y * (cols + 1) + x, b = a + cols + 1;
            indices.push(a, b, a + 1, a + 1, b, b + 1);
          }
        }
      }
      indexCount = indices.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      const attribute = gl.getAttribLocation(program, "sourcePoint");
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.clearColor(0, 0, 0, 0);
      return true;
    }

    function resize() {
      const fitWidth = Math.min(photo.clientWidth, photo.clientHeight * photo.naturalWidth / photo.naturalHeight);
      if (!fitWidth || !photo.naturalWidth) return;
      const width = Math.min(photo.naturalWidth, Math.max(1, Math.round(fitWidth * (window.devicePixelRatio || 1))));
      if (canvas.width === width && canvas.height === Math.round(width * photo.naturalHeight / photo.naturalWidth)) return;
      canvas.width = width;
      canvas.height = Math.round(width * photo.naturalHeight / photo.naturalWidth);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function wantsMotion() {
      return !failed && !pausedByEvent && visible && !document.hidden && !motionPreference.matches &&
        document.documentElement.dataset.motion !== "off" && photo.complete && photo.naturalWidth > 0;
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      canvas.style.display = "none";
      photo.style.opacity = originalOpacity;
    }
    function tick(now) {
      frame = 0;
      if (!wantsMotion()) { stop(); return; }
      if (!lastFrame || now - lastFrame >= 1000 / 32) {
        activeTime += lastFrame ? Math.min((now - lastFrame) / 1000, 0.10) : 0;
        lastFrame = now;
        if (activeTime > waveAgain) { waveAt = activeTime; waveAgain = activeTime + 8.5; }
        const p = Math.min(1, Math.max(0, (activeTime - waveAt) / 2.1));
        const wave = Math.sin(p * Math.PI) ** 1.15 * Math.sin(p * Math.PI * 4);
        gl.uniform1f(waveUniform, wave);
        gl.uniform1f(breezeUniform, activeTime * 1.9);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
        canvas.style.display = "block";
        photo.style.opacity = "0";
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (!wantsMotion()) { stop(); return; }
      if (!gl) {
        try { if (!setup()) throw new Error("Renderer unavailable"); }
        catch { failed = true; stop(); return; }
      }
      resize();
      if (!frame) frame = requestAnimationFrame(tick);
    }

    window.waveKai = () => { waveAt = activeTime; waveAgain = activeTime + 8.5; sync(); };
    canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); failed = true; stop(); });
    canvas.addEventListener("webglcontextrestored", () => { failed = false; gl = null; sync(); });
    photo.addEventListener("load", sync);
    motionPreference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("kai:pause", event => { pausedByEvent = event.detail !== false; sync(); });
    document.addEventListener("kai:resume", () => { pausedByEvent = false; sync(); });
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(photo);
    if ("IntersectionObserver" in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(puppet);
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountKai, { once: true });
  else mountKai();
})();
