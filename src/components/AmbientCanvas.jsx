import React, { useEffect, useRef } from 'react';

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Exact 4-octave quintic 2-stage domain-warped liquid silk shader (from earlier favorite version)
// paired with 0.68x render scale + 36fps background pacing so scrolling stays locked at 60fps.
// Palette: #20212B (obsidian), #2D4354 (slate teal), #534145 (smoked umber),
//          #73766A (sage), #9E6752 (terracotta copper), #FED7A5 (champagne gold).
const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec2 u_mousePrev;
uniform float u_scroll;
uniform float u_loadPhase;

// fp16-safe periodic hash (max intermediate < 400 -> eliminates mobile Mali/Adreno banding & shards)
float hash(vec2 p) {
  p = mod(p, 64.0);
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 3.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.52;
  mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 1.92 + vec2(3.7, 5.3);
    amp *= 0.46;
  }
  return v;
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - ba * h);
}

float silkSurface(vec2 p, float t, out vec2 warpOut) {
  vec2 w1 = vec2(
    fbm(p + vec2(t * 0.65, -t * 0.42)),
    fbm(p + vec2(-t * 0.48 + 3.8, t * 0.55 + 1.6))
  );
  vec2 w2 = vec2(
    fbm(p + 1.35 * w1 + vec2(1.9, 7.4) + t * 0.30),
    fbm(p + 1.35 * w1 + vec2(6.5, 2.3) - t * 0.28)
  );
  warpOut = w2;
  return fbm(p + 1.15 * w2);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 uvScale = aspect < 0.72
    ? vec2(0.72, 0.72 / max(aspect, 0.35))
    : vec2(aspect, 1.0);
  vec2 p = (uv - 0.5) * uvScale;

  vec2 mCurr = (u_mouse - 0.5) * uvScale;
  vec2 mPrev = (u_mousePrev - 0.5) * uvScale;
  float blobDist = sdSegment(p, mPrev, mCurr);
  float cursorBlob = exp(-blobDist * blobDist * 28.0);
  float cursorHalo = exp(-blobDist * 5.2);

  float t = u_time * 0.052;
  vec2 q = p * 0.96 + vec2(0.0, u_scroll * 0.14) + (p - mCurr) * cursorBlob * 0.035;

  vec2 warp;
  float h = silkSurface(q, t, warp);

  vec2 dummy;
  float eps = 0.055;
  float hx = silkSurface(q + vec2(eps, 0.0), t, dummy) - h;
  float hy = silkSurface(q + vec2(0.0, eps), t, dummy) - h;
  vec3 normal = normalize(vec3(-hx * 7.8, -hy * 7.8, 1.0));

  vec3 keyLight = normalize(vec3(0.30, 0.52, 0.80));
  vec3 cursorLight = normalize(vec3(mCurr.x - p.x, mCurr.y - p.y, 0.72));
  float keyDiff = max(dot(normal, keyLight), 0.0);
  float keySpec = pow(max(dot(normal, normalize(keyLight + vec3(0.0, 0.0, 1.0))), 0.0), 4.8);
  float cursorSpec = pow(max(dot(normal, normalize(cursorLight + vec3(0.0, 0.0, 1.0))), 0.0), 3.6);
  float satinCrest = smoothstep(0.36, 0.82, h) * 0.55 + keySpec * 0.45;

  vec3 cDeep     = vec3(0.094, 0.098, 0.132);
  vec3 cObsidian = vec3(0.125, 0.129, 0.169);   // #20212B
  vec3 cSlate    = vec3(0.176, 0.263, 0.329);   // #2D4354
  vec3 cUmber    = vec3(0.325, 0.255, 0.271);   // #534145
  vec3 cSage     = vec3(0.451, 0.463, 0.416);   // #73766A
  vec3 cCopper   = vec3(0.620, 0.404, 0.322);   // #9E6752
  vec3 cGold     = vec3(0.996, 0.843, 0.647);   // #FED7A5

  float contrast = mix(0.84, 1.08, u_loadPhase);

  vec3 col = mix(cDeep, cObsidian, 0.55 + 0.45 * keyDiff);
  col = mix(col, cSlate * 1.06, smoothstep(0.24, 0.74, h) * 0.56 * contrast);
  col = mix(col, cUmber * 1.04, smoothstep(0.34, 0.82, warp.x) * 0.46 * contrast);
  col = mix(col, cSage * 0.56, smoothstep(0.56, 0.92, warp.y) * 0.24 * contrast);

  float ridge = smoothstep(0.46, 0.76, h) * smoothstep(0.94, 0.58, h);
  col += cCopper * ridge * (0.16 + 0.07 * u_loadPhase);
  col += cGold * keySpec * (0.065 + 0.055 * u_loadPhase);

  vec3 blobTint = mix(cCopper * 0.75, cGold * 0.65, 0.5);
  col += blobTint * cursorBlob * (0.085 + 0.06 * satinCrest);
  col += cGold * cursorSpec * cursorHalo * 0.045;

  float vig = 1.0 - smoothstep(0.44, 1.36, length(p * vec2(0.82, 1.0)));
  col *= mix(0.68, 1.0, vig);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.010;

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function AmbientCanvas({ loading = false, paused = false }) {
  const canvasRef = useRef(null);
  const loadingRef = useRef(loading);
  const pausedRef = useRef(paused);

  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });

    const mouse = {
      tx: 0.52,
      ty: 0.48,
      x: 0.52,
      y: 0.48,
      px: 0.52,
      py: 0.48,
    };
    let scrollVal = 0;
    let scrollTarget = 0;
    let loadPhase = loadingRef.current ? 1.0 : 0.0;
    let rafId = 0;

    const onMove = (e) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    const onScroll = () => {
      scrollTarget = window.scrollY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const resize = () => {
      // Preserve true portrait aspect on mobile (floor 220 instead of 480) & 0.68x scale on desktop
      const scale = window.innerWidth < 768 ? 0.55 : 0.68;
      canvas.width = Math.max(220, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(220, Math.floor(window.innerHeight * scale));
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    if (!gl) {
      const ctx = canvas.getContext('2d');
      const start = performance.now();
      const render2D = (now) => {
        if (!ctx) return;
        mouse.x += (mouse.tx - mouse.x) * 0.1;
        mouse.y += (mouse.ty - mouse.y) * 0.1;
        const t = (now - start) * 0.0003;
        const w = canvas.width;
        const h = canvas.height;
        ctx.fillStyle = '#181922';
        ctx.fillRect(0, 0, w, h);

        const g1 = ctx.createRadialGradient(
          w * (0.35 + Math.sin(t) * 0.1),
          h * (0.35 + Math.cos(t * 0.8) * 0.1),
          0,
          w * 0.4,
          h * 0.4,
          w * 0.65
        );
        g1.addColorStop(0, 'rgba(45, 67, 84, 0.55)');
        g1.addColorStop(0.55, 'rgba(83, 65, 69, 0.25)');
        g1.addColorStop(1, 'rgba(24, 25, 34, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const mx = mouse.x * w;
        const my = (1 - mouse.y) * h;
        const blob = ctx.createRadialGradient(mx, my, 0, mx, my, Math.min(w, h) * 0.3);
        blob.addColorStop(0, 'rgba(254, 215, 165, 0.18)');
        blob.addColorStop(0.5, 'rgba(158, 103, 82, 0.10)');
        blob.addColorStop(1, 'rgba(24, 25, 34, 0)');
        ctx.fillStyle = blob;
        ctx.fillRect(0, 0, w, h);

        rafId = requestAnimationFrame(render2D);
      };
      rafId = requestAnimationFrame(render2D);
      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', resize);
      };
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const locPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, 'u_res');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uMousePrev = gl.getUniformLocation(program, 'u_mousePrev');
    const uScroll = gl.getUniformLocation(program, 'u_scroll');
    const uLoadPhase = gl.getUniformLocation(program, 'u_loadPhase');

    const start = performance.now();
    let lastDraw = 0;
    const render = (now) => {
      rafId = requestAnimationFrame(render);
      // Pause WebGL shader redraws during heavy FLIP/Genie transitions so 100% of GPU stays at 60fps
      if (pausedRef.current || document.hidden) return;
      // Pace background silk shader to ~36fps (indistinguishable for slow drift, frees GPU for 60fps scroll)
      if (now - lastDraw < 27) return;
      lastDraw = now;

      mouse.x += (mouse.tx - mouse.x) * 0.22;
      mouse.y += (mouse.ty - mouse.y) * 0.22;
      mouse.px += (mouse.x - mouse.px) * 0.14;
      mouse.py += (mouse.y - mouse.py) * 0.14;

      scrollVal += (scrollTarget - scrollVal) * 0.09;
      const targetPhase = loadingRef.current ? 1.0 : 0.0;
      loadPhase += (targetPhase - loadPhase) * 0.055;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform2f(uMousePrev, mouse.px, mouse.py);
      gl.uniform1f(uScroll, scrollVal);
      gl.uniform1f(uLoadPhase, loadPhase);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
