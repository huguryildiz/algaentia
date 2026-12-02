  // Lab band background: signal wavefronts spreading from a source, drawn with WebGL
  (function () {
    const canvas = document.querySelector('[data-lbg]');
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vert = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';
    const frag = [
      'precision mediump float;',
      'uniform float t; uniform vec2 res; uniform vec2 src;',
      // Value noise for a slightly organic wobble on the rings
      'float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
      'float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }',
      'void main() {',
      '  vec2 uv = (gl_FragCoord.xy - src * res) / res.y;',
      '  float r = length(uv); float a = atan(uv.y, uv.x);',
      // Rings: thin bright fronts moving outward, bent a little by noise
      '  float rr = r + 0.004 * sin(a * 7.0 + t * 0.4) + 0.008 * n(uv * 5.0 + vec2(0.0, -t * 0.15));',
      '  float rings = pow(0.5 + 0.5 * cos(rr * 90.0 - t * 1.1), 22.0) * smoothstep(1.9, 0.04, r);',
      '  float soft = pow(0.5 + 0.5 * cos(rr * 16.0 - t * 0.5), 3.0) * smoothstep(1.4, 0.0, r);',
      // Two light beams crossing the source
      '  float beams = pow(max(0.0, cos(a - 0.95)), 120.0) * 0.9 + pow(max(0.0, cos(a + 2.3)), 90.0) * 0.6;',
      '  beams *= smoothstep(1.8, 0.0, r);',
      '  float core = exp(-r * r * 55.0);',
      // Deep water base, teal fronts, mint-white highlights
      '  vec3 col = mix(vec3(0.016, 0.06, 0.07), vec3(0.03, 0.15, 0.16), smoothstep(1.3, 0.0, r));',
      '  vec3 ring = mix(vec3(0.22, 0.88, 0.64), vec3(0.42, 0.72, 0.98), 0.5 + 0.5 * sin(a * 2.0 + r * 3.0));',
      '  col += ring * (rings * 0.6 + soft * 0.12) + vec3(0.7, 1.0, 0.92) * (beams * 0.4 + core);',
      // Darken the top, where the copy sits, so it stays readable
      '  float y = gl_FragCoord.y / res.y;',
      '  col *= mix(1.0, 0.28, smoothstep(0.45, 0.92, y));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n');

    // Compile and link the two shaders
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    // One triangle that covers the screen
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uT = gl.getUniformLocation(prog, 't');
    const uRes = gl.getUniformLocation(prog, 'res');
    const uSrc = gl.getUniformLocation(prog, 'src');

    // Match the drawing buffer to the element; the source sits behind the lab panel
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
    function size() {
      const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(uRes, w, h);
      const wide = canvas.clientWidth > 860;
      gl.uniform2f(uSrc, wide ? 0.72 : 0.5, wide ? 0.38 : 0.3);
    }

    // Draw only while the band is on screen
    let on = false, raf = 0;
    function frame(now) {
      gl.uniform1f(uT, still ? 4.0 : now * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (on && !still) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver((es) => {
      on = es[0].isIntersecting;
      cancelAnimationFrame(raf);
      if (on) { size(); raf = requestAnimationFrame(frame); }
    }).observe(canvas);
    // Re-fit when the band changes size, e.g. after the lab frame sets its height
    const refit = () => { if (on) { size(); if (still) frame(0); } };
    if ('ResizeObserver' in window) new ResizeObserver(refit).observe(canvas); else window.addEventListener('resize', refit);
  })();
