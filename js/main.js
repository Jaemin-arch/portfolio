/* 김재민 포트폴리오 — 인터랙션
   1) 로딩 인트로  2) 인물을 감싸고 도는 작업물 궤도  3) 커서 점 + 인물 픽셀 효과  4) ZERO GRAVITY
   5) 흑백 작업물 → 마우스·터치할 때만 원래 색
   6) WORK · ARCHIVE · ABOUT · 검색  7) 상세 페이지 (#/work/슬러그) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const WORKS = window.WORKS, FIELDS = window.FIELDS, SITE = window.SITE, CH = window.CHALNA;
  const N = WORKS.length;
  const bySlug = Object.fromEntries(WORKS.map(w => [w.slug, w]));
  const fieldOf = id => FIELDS.find(f => f.id === id);
  const full = n => `assets/img/${n}.webp`;
  const thumb = n => `assets/img/${n}_t.webp`;
  const pad2 = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverNone = matchMedia('(hover: none)');

  const aspectOf = n =>
    n.startsWith('smombie') ? 1.84 : n.startsWith('akui') ? 1.6 : n === 'chal-main' ? 1.5 :
    n.startsWith('slow') ? 0.707 : n === 'exhibit' ? 1.414 : n === 'kimbujang' ? 0.756 : n === 'apoc' ? 2.36 : 1.78;
  const isPoster = n => n.startsWith('slow') || n === 'exhibit' || n === 'kimbujang';

  // 고정 난수 (새로고침해도 같은 배치)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- 작업 카드 (흑백) ---------- */
  function makeCard(name, slug, cls, opt = {}) {
    const w = bySlug[slug];
    const a = document.createElement('a');
    a.className = 'wc ' + cls;
    a.href = '#/work/' + slug;
    a.dataset.slug = slug;
    a.dataset.title = w.shortTitle || w.title;
    a.setAttribute('aria-label', (w.shortTitle || w.title) + ' 상세 보기');
    const tape = opt.tape ? `<span class="tape" style="${opt.tape === 'r' ? 'left:auto;right:16%;transform:rotate(9deg)' : ''}"></span>` : '';
    // 카드 아래 작은 분홍 태그: 작업 번호 + 분야
    const tag = `<span class="wc-tag">${pad2(WORKS.indexOf(w) + 1)} ${fieldOf(w.field).en}</span>`;
    a.innerHTML = `<span class="wc-in" style="display:block;width:100%;height:100%">${tape}<span class="wc-img"><img src="${thumb(name)}" alt="" draggable="false"></span>${tag}</span><span class="tap-tag">TAP AGAIN TO OPEN</span>`;
    return a;
  }

  /* ---------- 터치: 첫 탭 = 원래 색, 두 번째 탭 = 이동 ---------- */
  let lastPointer = 'mouse';
  addEventListener('pointerdown', e => { lastPointer = e.pointerType; }, true);
  const isTouch = () => lastPointer === 'touch' || (hoverNone.matches && lastPointer !== 'mouse');
  const clearActive = except => $$('.wc.is-active').forEach(c => c !== except && c.classList.remove('is-active'));
  document.addEventListener('click', e => {
    const card = e.target.closest('.wc');
    if (!card) { clearActive(); return; }
    if (isTouch() && !card.classList.contains('is-active')) {
      e.preventDefault();
      clearActive(card);
      card.classList.add('is-active');
    }
  }, true);

  /* =====================================================
     표지 — 작업물이 인물을 360° 감싸고, 스크롤하면 회전하며 올라가는 순환
     ===================================================== */
  const fall = $('#fall'), stage = $('#stage'), world = $('#world');
  let jcv = $('#jumper');
  const coverTitle = $('#coverTitle'), scene = $('#scene');
  const canvas = $('#grid'), ctx = canvas.getContext('2d');

  // 10개 작업의 이미지를 번갈아 배치 (나선형 궤도)
  const order = [];
  const maxLen = Math.max(...WORKS.map(w => w.cover.length));
  for (let k = 0; k < maxLen; k++) WORKS.forEach(w => { if (w.cover[k]) order.push({ n: w.cover[k], s: w.slug }); });
  const PER_RING = 6;                       // 한 바퀴에 놓이는 작업 수
  const orbit = order.map((o, i) => {
    const asp = aspectOf(o.n), poster = isPoster(o.n);
    const el = makeCard(o.n, o.s, 'bw' + (poster ? ' torn' : ''), { tape: poster ? (i % 2 ? 'l' : 'r') : null });
    world.appendChild(el);
    const th0 = i * (360 / PER_RING) + (i % 2 ? 17 : -9) + rnd() * 10;   // 각도
    const t0 = i / order.length;                                         // 나선 위 높이(0~1)
    return {
      el, asp, field: bySlug[o.s].field,
      th0, t0, th: th0, t: t0, thT: th0, tT: t0, vis: 1, visT: 1,
      wBase: (asp >= 1 ? 205 : 145) * (0.85 + rnd() * 0.35),
      rz: rnd() * 10 - 5, ph: rnd() * 6.28, tilt: rnd() * 8 - 4
    };
  });

  let vw = innerWidth, vh = innerHeight, K = 1, R = 520, P = 1400, H = 1600, L = 3000, JW = 400, JH = 500;

  /* ---------- 가운데 인물 — 커서를 따라 뭉개지고 연분홍 픽셀로 변함 (WebGL) ---------- */
  // jump-data.js(이미지를 글자로 담은 파일)를 쓰면 index.html을 더블클릭해 열어도 WebGL 효과가 동작함
  const jimg = new Image();
  let JASP = 0.8;                                     // 인물 이미지 가로/세로 비율
  const jumpReady = new Promise(res => { jimg.onload = jimg.onerror = res; });
  jimg.src = window.JUMP_SRC || 'assets/img/jump.webp';

  const FX = { ok: false, mouse: [0.5, 0.5], vel: [0, 0], moved: false, last: null, lastMove: -9999, dirty: true, ping: 0 };
  const gl = jcv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  const jctx2d = gl ? null : jcv.getContext('2d');
  const VS = 'attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*0.5+0.5;gl_Position=vec4(aPos,0.,1.);}';
  // 커서 움직임을 저해상도 '흐름 지도'에 기록하고 서서히 지움
  const FLOW_FS = `precision highp float;varying vec2 vUv;
    uniform sampler2D uPrev;uniform vec2 uTexel;uniform vec2 uMouse;uniform vec2 uVel;uniform float uR;uniform float uAsp;uniform float uDecay;uniform float uOn;
    void main(){
      vec4 c0=texture2D(uPrev,vUv);
      vec2 v0=(c0.rg-0.5)*2.0;
      vec2 uvA=vUv-v0*uTexel*2.5;            // 흐름 방향으로 밀려가며 번짐
      vec4 p=texture2D(uPrev,uvA)*0.52
        +(texture2D(uPrev,uvA+vec2(uTexel.x,0.))+texture2D(uPrev,uvA-vec2(uTexel.x,0.))
         +texture2D(uPrev,uvA+vec2(0.,uTexel.y))+texture2D(uPrev,uvA-vec2(0.,uTexel.y)))*0.12;
      vec2 v=(p.rg-0.5)*2.0; float a=max(c0.b,p.b*0.9);
      vec2 d=vUv-uMouse; d.x*=uAsp;
      float f=smoothstep(uR,0.0,length(d))*uOn;
      v=v*uDecay+uVel*f;
      a=max(a*uDecay,f);
      if(length(v)<0.02) v=vec2(0.0);
      if(a<0.03) a=0.0;
      gl_FragColor=vec4(clamp(v*0.5+0.5,0.0,1.0),clamp(a,0.0,1.0),1.0);
    }`;
  // 흐름 지도대로 그림을 밀어서 뭉개고, 강한 곳은 연분홍 픽셀 블록으로
  const DISP_FS = `precision highp float;varying vec2 vUv;
    uniform sampler2D uImg;uniform sampler2D uFlow;uniform vec2 uGrid;uniform vec3 uPink;uniform float uTime;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec4 fl=texture2D(uFlow,vUv);
      vec2 v=(fl.rg-0.5)*2.0;
      vec2 uv=vUv-v*0.11;
      vec2 cellId=floor(uv*uGrid);
      vec2 cell=(cellId+0.5)/uGrid;
      float a=texture2D(uFlow,cell).b;
      float pix=step(0.38,a);
      vec2 suv=mix(uv,cell,pix);
      vec4 c=texture2D(uImg,suv);
      vec3 base=c.a>0.001?c.rgb/c.a:vec3(0.0);
      float lum=dot(base,vec3(0.299,0.587,0.114));
      float tw=0.85+0.3*hash(cellId+floor(uTime*10.0));
      vec3 pinkC=mix(uPink,vec3(1.0),lum*0.55)*tw;
      vec3 col=mix(base,mix(base,pinkC,0.78),pix);
      vec2 g=fract(uv*uGrid);
      float gap=step(0.1,g.x)*step(0.1,g.y);
      float alpha=c.a*mix(1.0,gap,pix);
      gl_FragColor=vec4(col*alpha,alpha);
    }`;
  let progFlow, progDisp, quad, texImg, flowTex = [], flowFb = [], FW = 96, FH = 120;
  function mkShader(type, src) { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; }
  function mkProg(fs) { const pr = gl.createProgram(); gl.attachShader(pr, mkShader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mkShader(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'aPos'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); return pr; }
  function mkTex(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return t;
  }
  function resetFlow() {
    flowFb.forEach(fb => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, FW, FH); gl.clearColor(0.5, 0.5, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function initFX() {
    if (!gl || !jimg.naturalWidth) return;
    try {
      progFlow = mkProg(FLOW_FS); progDisp = mkProg(DISP_FS);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      texImg = mkTex();
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, jimg);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      FW = 96; FH = Math.round(96 / JASP);
      for (let i = 0; i < 2; i++) {
        flowTex[i] = mkTex(FW, FH);
        flowFb[i] = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, flowFb[i]);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, flowTex[i], 0);
      }
      resetFlow();
      FX.ok = true; FX.dirty = true;
    } catch (err) {
      // 보안 제한 등으로 WebGL을 못 쓰면 그냥 이미지로 보여줌
      console.warn('인물 효과를 끄고 이미지로 표시:', err.message);
      FX.ok = false;
      const im = document.createElement('img');
      im.src = jimg.src; im.alt = ''; im.className = 'jumper';
      jcv.replaceWith(im); jcv = im;
    }
  }
  function drawQuad(pr) {
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const FX_RADIUS_PX = 31;                             // 상호작용 범위 (이전의 절반)
  function renderJumper(now) {
    if (!gl) {                                         // WebGL이 아예 없는 기기
      if (FX.dirty && jimg.naturalWidth) { jctx2d.clearRect(0, 0, jcv.width, jcv.height); jctx2d.drawImage(jimg, 0, 0, jcv.width, jcv.height); FX.dirty = false; }
      return;
    }
    if (!FX.ok) return;
    if (!FX.dirty && now - FX.lastMove > 1600) return;  // 움직임이 없으면 쉼
    FX.dirty = false;
    // 1) 흐름 지도 갱신
    const src = FX.ping, dst = 1 - FX.ping;
    gl.bindFramebuffer(gl.FRAMEBUFFER, flowFb[dst]);
    gl.viewport(0, 0, FW, FH);
    gl.useProgram(progFlow);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, flowTex[src]);
    gl.uniform1i(gl.getUniformLocation(progFlow, 'uPrev'), 0);
    gl.uniform2f(gl.getUniformLocation(progFlow, 'uTexel'), 1 / FW, 1 / FH);
    gl.uniform2f(gl.getUniformLocation(progFlow, 'uMouse'), FX.mouse[0], FX.mouse[1]);
    let vx = FX.vel[0] * 16, vy = FX.vel[1] * 16;
    const vl = Math.hypot(vx, vy); if (vl > 1) { vx /= vl; vy /= vl; }
    gl.uniform2f(gl.getUniformLocation(progFlow, 'uVel'), vx, vy);
    gl.uniform1f(gl.getUniformLocation(progFlow, 'uR'), FX_RADIUS_PX * K / JH);
    gl.uniform1f(gl.getUniformLocation(progFlow, 'uAsp'), JW / JH);
    gl.uniform1f(gl.getUniformLocation(progFlow, 'uDecay'), 0.95);
    gl.uniform1f(gl.getUniformLocation(progFlow, 'uOn'), FX.moved ? 1 : 0);
    drawQuad(progFlow);
    FX.ping = dst; FX.vel = [0, 0]; FX.moved = false;
    // 2) 화면에 그리기
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, jcv.width, jcv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(progDisp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texImg);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, flowTex[dst]);
    gl.uniform1i(gl.getUniformLocation(progDisp, 'uImg'), 0);
    gl.uniform1i(gl.getUniformLocation(progDisp, 'uFlow'), 1);
    const block = 6.5 * K;                           // 픽셀 블록 크기(px)
    gl.uniform2f(gl.getUniformLocation(progDisp, 'uGrid'), JW / block, JH / block);
    gl.uniform3f(gl.getUniformLocation(progDisp, 'uPink'), 1.0, 0.74, 0.86);   // 연분홍 #FFBDDB
    gl.uniform1f(gl.getUniformLocation(progDisp, 'uTime'), now / 1000);
    drawQuad(progDisp);
  }
  function fxPointer(x, y, tap) {
    if (!FX.ok) return;
    const r = jcv.getBoundingClientRect();
    const u = (x - r.left) / r.width, v = 1 - (y - r.top) / r.height;
    if (u < -0.1 || u > 1.1 || v < -0.1 || v > 1.1) { FX.last = null; return; }
    if (FX.last) { FX.vel[0] += u - FX.last[0]; FX.vel[1] += v - FX.last[1]; }
    if (tap) { FX.vel[0] += (Math.random() - 0.5) * 0.08; FX.vel[1] += 0.04; }
    const moved = !FX.last || Math.abs(u - FX.last[0]) + Math.abs(v - FX.last[1]) > 0.0005 || tap;
    FX.last = [u, v]; FX.mouse = [u, v];
    if (moved) { FX.moved = true; FX.lastMove = performance.now(); }
  }
  jumpReady.then(() => {
    if (jimg.naturalWidth) JASP = jimg.naturalWidth / jimg.naturalHeight;
    layout(); initFX();
  });

  /* ---------- 분야 필터 — 누르면 궤도에 그 분야 작업만 남음 ---------- */
  const filterNav = $('#orbitFilter');
  let curFilter = 'all';
  filterNav.innerHTML = [{ id: 'all', en: 'ALL WORK', ko: '전체' }, ...FIELDS].map(f => {
    const n = f.id === 'all' ? N : WORKS.filter(w => w.field === f.id).length;
    return `<button type="button" data-f="${f.id}" aria-pressed="${f.id === 'all'}"><span class="mk" aria-hidden="true">▶</span>${f.en}<sup>${pad2(n)}</sup></button>`;
  }).join('');
  function applyFilter(f) {
    curFilter = f;
    $$('button', filterNav).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
    const list = orbit.filter(c => f === 'all' || c.field === f);
    if (f === 'all') orbit.forEach(c => { c.thT = c.th0; c.tT = c.t0; c.visT = 1; });
    else {
      const per = clamp(list.length, 3, 6);
      orbit.forEach(c => { c.visT = 0; });
      list.forEach((c, k) => { c.visT = 1; c.thT = k * (360 / per) + (k % 2 ? 14 : -6); c.tT = k / Math.max(list.length, 1); });
    }
    // 가장 가까운 쪽으로 돌아가도록 목표 각도 보정
    orbit.forEach(c => { c.thT += 360 * Math.round((c.th - c.thT) / 360); });
    clearActive();
  }
  filterNav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) applyFilter(b.dataset.f); });

  function layout() {
    vw = innerWidth; vh = innerHeight;
    K = clamp(Math.min(vw / 1440, vh / 820), 0.5, 1.3);
    P = 1600 * K; R = 540 * K;
    scene.style.perspective = P + 'px';
    // 가운데 인물 크기
    JH = Math.min(vh * (vw < 700 ? 0.5 : 0.62), (vw < 700 ? 0.82 : 0.5) * vw / JASP);
    JW = JH * JASP;
    if (vw < 700) R = JW * 0.7;
    else if (R < JW * 0.62) R = JW * 0.62;
    jcv.style.width = JW + 'px'; jcv.style.height = JH + 'px';
    jcv.style.left = -JW / 2 + 'px'; jcv.style.top = -JH / 2 - vh * 0.05 + 'px';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    jcv.width = Math.round(JW * dpr); jcv.height = Math.round(JH * dpr);
    FX.dirty = true;
    H = vh * 1.9;                                  // 나선 전체 높이 (이 높이마다 순환)
    orbit.forEach(c => {
      const w = c.wBase * K * (vw < 700 ? 1.25 : 1);
      c.w = w; c.h = w / c.asp;
      c.el.style.width = w + 'px'; c.el.style.height = c.h + 'px';
      c.el.style.left = -w / 2 + 'px'; c.el.style.top = -c.h / 2 + 'px';
    });
    L = vh * 4;
    fall.style.height = (L + vh) + 'px';
    canvas.width = Math.round(vw * Math.min(devicePixelRatio, 2));
    canvas.height = Math.round(vh * Math.min(devicePixelRatio, 2));
  }

  // ZERO GRAVITY — 켜면 스크롤 없이도 저절로 돈다
  let zg = false;
  const zgBtn = $('#zgToggle');
  zgBtn.addEventListener('click', () => { zg = !zg; zgBtn.setAttribute('aria-pressed', String(zg)); });

  let mxN = 0, myN = 0, pmx = 0, pmy = 0;
  addEventListener('pointermove', e => {
    mxN = e.clientX / vw * 2 - 1; myN = e.clientY / vh * 2 - 1;
    if ($('#detail').hidden) fxPointer(e.clientX, e.clientY, false);
  }, { passive: true });
  addEventListener('pointerdown', e => { if ($('#detail').hidden) fxPointer(e.clientX, e.clientY, true); }, { passive: true });

  const ROT_PER_PX = 0.075, RISE_PER_PX = 0.42;
  function drawGrid(rot, rise, t) {
    const dpr = canvas.width / vw;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    ctx.lineWidth = 1;
    // 세로선 = 원통의 기둥선, 작업물과 같이 회전
    const GR = vw * 0.62;
    for (let k = 0; k < 16; k++) {
      const a = (k * 22.5 + rot) * Math.PI / 180;
      const c = Math.cos(a);
      if (c < 0.05) continue;
      const x = vw / 2 + GR * Math.sin(a);
      const bend = Math.sin(a) * vw * 0.06;
      ctx.strokeStyle = `rgba(255,255,255,${(0.04 + c * 0.11).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + bend, vh / 2, x, vh); ctx.stroke();
    }
    // 가로선 = 위로 흘러가는 고리
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    const sp = vh * 0.24;
    const shift = ((rise * 0.6) % sp + sp) % sp;
    for (let i = -1; i < 6; i++) {
      const y = i * sp + sp - shift;
      const bow = (y / vh - 0.5) * vh * 0.16;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(vw / 2, y + bow, vw, y); ctx.stroke();
    }
  }

  let cur = 0, auto = 0, zgAmt = 0, lastT = performance.now();
  function tick(t) {
    const dt = Math.min(64, t - lastT) / 1000; lastT = t;
    const ts = t / 1000;
    if (!$('#home').hidden) {
      const target = clamp(scrollY - fall.offsetTop, 0, L);
      cur += (target - cur) * (reduce ? 1 : 0.1);
      if (Math.abs(target - cur) < 0.05) cur = target;
      // 무중력: 직접 켠 기능이라 '동작 줄이기' 설정과 상관없이 동작
      zgAmt += ((zg ? 1 : 0) - zgAmt) * 0.04;
      auto += dt * 170 * zgAmt;                        // 스크롤 없이도 저절로 회전·상승 (약 13°/초)
      pmx += (mxN - pmx) * 0.06; pmy += (myN - pmy) * 0.06;

      if (scrollY < fall.offsetTop + L + vh) {
        const u = cur + auto;
        const rot = u * ROT_PER_PX, rise = u * RISE_PER_PX;
        const par = 2.5 + zgAmt * 6;
        scene.style.perspectiveOrigin = `${50 + pmx * par}% ${46 + pmy * par}%`;
        world.style.transform = `rotateX(${-6 + pmy * 2}deg) rotateY(${pmx * 4}deg)`;
        drawGrid(rot, rise, ts);

        const tp = clamp(cur / (vh * 0.45), 0, 1);
        coverTitle.style.opacity = String(1 - tp);
        coverTitle.style.transform = `translateY(${cur * 0.3}px)`;

        orbit.forEach(c => {
          c.th += (c.thT - c.th) * 0.07;
          let dtt = c.tT - c.t; dtt -= Math.round(dtt); c.t = ((c.t + dtt * 0.07) % 1 + 1) % 1;
          c.vis += (c.visT - c.vis) * 0.09;
          const th = c.th + rot + zgAmt * Math.sin(ts * 0.35 + c.ph) * 10;
          const rad = th * Math.PI / 180;
          const cz = Math.cos(rad);                        // 1 = 앞, -1 = 인물 뒤
          let y = ((c.t * H - rise) % H + H) % H;           // 아래 → 위로 순환
          y = H / 2 - y;
          y += zgAmt * Math.sin(ts * 0.6 + c.ph) * 60 * K;           // 위아래로 둥둥
          const edge = 1 - clamp((Math.abs(y) - H * 0.36) / (H * 0.12), 0, 1);  // 위아래 끝에서 사라짐
          const depth = (cz + 1) / 2;
          const op = edge * (0.28 + 0.72 * depth) * c.vis;
          const face = cz < 0 ? 180 : 0;                  // 뒤로 가면 뒤집어서 정면을 보게
          const rz = c.rz + zgAmt * Math.sin(ts * 0.45 + c.ph) * 14;           // 빙글빙글
          const rx = c.tilt + zgAmt * Math.cos(ts * 0.5 + c.ph * 1.7) * 18;
          const rr = R * (1 + zgAmt * (0.1 + 0.08 * Math.sin(ts * 0.4 + c.ph))); // 인물에게서 살짝 멀어졌다 가까워짐
          c.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotateY(${th.toFixed(2)}deg) translateZ(${rr.toFixed(1)}px) rotateY(${face}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${(0.55 + 0.45 * c.vis).toFixed(3)})`;
          c.el.style.opacity = op.toFixed(3);
          const hidden = op < 0.02;
          if (c.hid !== hidden) { c.el.style.visibility = hidden ? 'hidden' : 'visible'; c.hid = hidden; }
          c.el.style.pointerEvents = depth < 0.4 || op < 0.3 || c.visT < 1 ? 'none' : 'auto';
        });

        // 가운데 인물 — 떨어지지 않고 제자리에서 살짝 떠 있음
        const bob = Math.sin(ts * 1.1) * 5 * K * (0.4 + zgAmt * 4);
        const jr = pmx * 2.5 + zgAmt * Math.sin(ts * 0.5) * 9;
        jcv.style.transform = `translate3d(${pmx * 6}px, ${bob}px, 0) rotate(${jr}deg)`;
        renderJumper(performance.now());
      }
    }
    tickCursor();
    requestAnimationFrame(tick);
  }

  /* ---------- 커서 따라오는 점 ---------- */
  const cursor = $('#cursor'), cLabel = $('.c-label', cursor);
  let cx = -100, cy = -100, tx = -100, ty = -100, cursorOn = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!cursorOn) { cx = tx; cy = ty; cursorOn = true; }
    const t = e.target;
    const card = t.closest && t.closest('.wc');
    const row = t.closest && t.closest('.work-row a, .arc-col a, .search-results a, .d-pn a');
    const link = t.closest && t.closest('a, button');
    let label = '';
    if (card) label = 'VIEW — ' + card.dataset.title;
    else if (row) label = 'VIEW';
    else if (scrollY < fall.offsetTop + 80 && t.closest && t.closest('#stage') && !link) label = needGesture && bgmOn ? 'CLICK TO ENABLE SOUND' : 'SCROLL';
    cursor.classList.toggle('is-on', !!(card || row || link));
    cursor.classList.toggle('has-label', !!label);
    if (label) cLabel.textContent = label;
  }, { passive: true });
  // 스크롤만 해도 커서 아래 요소 기준으로 라벨 갱신
  let scrollCheck = false;
  addEventListener('scroll', () => {
    if (scrollCheck || !cursorOn) return;
    scrollCheck = true;
    requestAnimationFrame(() => {
      scrollCheck = false;
      const el = document.elementFromPoint(tx, ty);
      if (el) el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: tx, clientY: ty, pointerType: 'mouse' }));
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
  function tickCursor() {
    cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
    cursor.style.transform = `translate3d(${cx}px, ${cy - 5}px, 0)`;
  }

  /* ---------- 시계 ---------- */
  function clock() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: true }).formatToParts(new Date());
    const g = k => (parts.find(p => p.type === k) || {}).value || '';
    $('#clockTime').textContent = `${g('hour')}:${g('minute')}`;
    $('#clockAmPm').textContent = g('dayPeriod').toUpperCase();
  }

  /* =====================================================
     WORK · ARCHIVE · ABOUT
     ===================================================== */
  function renderWork() {
    $('#workCount').textContent = `(${pad2(N)})`;
    $('#workList').innerHTML = WORKS.map((w, i) => {
      const f = fieldOf(w.field);
      return `<li class="work-row reveal"><a href="#/work/${w.slug}" data-preview="${w.cover[0]}">
        <span class="no">${pad2(i + 1)}</span>
        <span class="ttl">${esc(w.shortTitle || w.title)}${w.featured ? '<span class="feat">FEATURED</span>' : ''}<small>${esc(w.en)}</small></span>
        <span class="fld">${f.en}</span>
        <span class="rl">${esc(w.short.form)} · ${esc(w.short.role)}</span>
        <span class="dt">${esc(w.short.date)}</span>
        <span class="ar" aria-hidden="true">→</span>
        <span class="meta-m">${f.ko} · ${esc(w.short.form)} · ${esc(w.short.date)}</span>
      </a></li>`;
    }).join('');

    // 마우스 올리면 따라오는 미리보기
    const pv = $('#rowPreview'), pvImg = $('img', pv);
    let px = 0, py = 0, qx = 0, qy = 0, on = false;
    $$('.work-row a').forEach(a => {
      a.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        pvImg.src = thumb(a.dataset.preview); pv.classList.add('is-on'); on = true;
      });
      a.addEventListener('pointerleave', () => { pv.classList.remove('is-on'); on = false; });
    });
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
    (function loop() {
      qx += (px - qx) * 0.14; qy += (py - qy) * 0.14;
      if (on) pv.style.transform = `translate3d(${qx + 30}px, ${qy - 90}px, 0) rotate(${(px - qx) * 0.04}deg)`;
      requestAnimationFrame(loop);
    })();
  }

  function renderArchive() {
    $('#archiveGrid').innerHTML = FIELDS.map(f => {
      const list = WORKS.filter(w => w.field === f.id);
      return `<div class="arc-col reveal">
        <span class="cnt">${pad2(list.length)}</span>
        <h3>${f.en}</h3><span class="ko">${f.ko}</span>
        <ul>${list.map(w => `<li><a href="#/work/${w.slug}"><b>${esc(w.shortTitle || w.title)}</b><span>${esc(w.short.form)} · ${esc(w.short.role)}</span></a></li>`).join('')}</ul>
      </div>`;
    }).join('');
  }

  function renderAbout() {
    const tools = [...new Set(WORKS.flatMap(w => w.tools))];
    $('#about-body').innerHTML = `
      <div class="reveal">
        <p class="about-name">${SITE.name}<em>${SITE.nameEn}</em></p>
        <p class="about-school">${SITE.school}</p>
      </div>
      <dl class="about-dl reveal">
        <div><dt>희망 분야</dt><dd>${SITE.hope}</dd></div>
        <div><dt>강점</dt><dd>${SITE.strength}</dd></div>
        <div><dt>다음 목표</dt><dd><ol>${SITE.goals.map((g, i) => `<li><i>${'①②③'[i]}</i><span>${g}</span></li>`).join('')}</ol></dd></div>
        <div><dt>사용해 본 툴</dt><dd><div class="tools">${tools.map(t => `<span>${esc(t)}</span>`).join('')}</div></dd></div>
      </dl>`;
  }

  /* ---------- 스크롤 등장 ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const observeReveals = root => $$('.reveal:not(.is-in)', root).forEach(el => io.observe(el));

  /* ---------- 헤더 / 메뉴 ---------- */
  const header = $('.site-header');
  function headerState() {
    const solid = scrollY > fall.offsetTop + L - 10;
    header.classList.toggle('is-solid', solid);
    const ids = ['work', 'archive', 'about'];
    let curId = '';
    ids.forEach(id => { const el = document.getElementById(id); if (el.getBoundingClientRect().top < vh * 0.4) curId = id; });
    $$('.main-nav a').forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + curId));
  }
  addEventListener('scroll', headerState, { passive: true });

  // 페이지 안 이동 (WORK / ARCHIVE / ABOUT / 위로)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#/')) return; // 상세 페이지 링크
    e.preventDefault();
    const go = () => {
      if (href === '#' || a.hasAttribute('data-top') || a.hasAttribute('data-home')) scrollTo({ top: 0, behavior: 'smooth' });
      else { const t = document.getElementById(href.slice(1)); t && t.scrollIntoView({ behavior: 'smooth' }); }
    };
    go();
  });

  /* =====================================================
     상세 페이지
     ===================================================== */
  const detail = $('#detail'), home = $('#home');

  const splitTitle = s => {
    let k = 0;
    return s.split(' ').map(word => `<span class="w">${[...word].map(ch => `<span class="ch" style="animation-delay:${(k++ * 0.028).toFixed(3)}s">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  };
  const cap = (text, source) => `<figcaption class="cap"><span>${esc(text || '')}</span>${source ? `<span class="src">${esc(source)}</span>` : ''}</figcaption>`;
  const sec = (title, inner, extra = '') => `<section class="d-sec reveal ${extra}"><h2>${esc(title)}</h2><div>${inner}</div></section>`;
  const resultOf = w => ((w.sections || []).find(s => s[0] === '결과물') || [])[1] || '';

  function heroHTML(w) {
    const h = w.hero;
    if (h.type === 'video') {
      return `<figure><div class="media-box ratio"><video controls playsinline preload="metadata" poster="${h.poster}" ${h.loop ? 'loop' : ''}><source src="${h.src}" type="video/mp4"></video></div>${cap(w.title + ' — ' + resultOf(w))}</figure>`;
    }
    if (h.type === 'embed') {
      return `<figure>
        <div class="media-box" id="embedBox"><button type="button" class="embed-poster" data-embed="${h.src}" aria-label="웹 전시 여기서 체험하기"><img src="${h.poster}" alt="악의 — 두 개의 기록 웹 전시 첫 화면"><span class="play">▶ 웹 전시 체험하기</span></button></div>
        ${cap('웹 전시 (HTML) — 클릭하면 이 자리에서 바로 체험할 수 있어요')}
        <div class="d-links"><a class="d-link" href="${h.src}" target="_blank" rel="noopener">새 창으로 열기 ↗</a></div>
      </figure>`;
    }
    if (h.type === 'youtube') {
      const shorts = (w.shorts || []).map(s => `<figure><div class="media-box"><iframe src="https://www.youtube-nocookie.com/embed/${s.id}?rel=0" title="${esc(w.title)} ${s.label}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"></iframe></div>${cap(s.label)}</figure>`).join('');
      const links = [h, ...(w.shorts || [])].map(s => `<a class="d-link" href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a>`).join('');
      return `<figure><div class="media-box ratio"><iframe src="https://www.youtube-nocookie.com/embed/${h.id}?rel=0" title="${esc(w.title)} ${h.label}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"></iframe></div>${cap(h.label)}</figure>
        <div class="shorts">${shorts}</div>
        <div class="d-links">${links}</div>`;
    }
    // image
    return `<figure><div class="media-box ${h.tall ? 'tall' : ''}"><img src="${h.src}" alt="${esc(h.cap)}"></div>${cap(h.cap, h.source)}</figure>`;
  }

  function sectionsHTML(w) {
    return (w.sections || []).map(([k, v]) =>
      sec(k, Array.isArray(v) ? v.map(p => `<p class="txt">${esc(p)}</p>`).join('') : `<p class="txt">${esc(v)}</p>`)).join('');
  }
  function galleryHTML(w) {
    if (!w.gallery || !w.gallery.length) return '';
    const items = w.gallery.map(g => `<figure class="d-fig"><img src="${full(g.src)}" alt="${esc(g.cap)}" loading="lazy">${cap(g.cap, g.source)}</figure>`).join('');
    return sec(w.galleryTitle || 'GALLERY', `<div class="gal ${w.galleryCols === 3 ? 'c3' : ''}">${items}</div>`);
  }

  function chalnaHTML() {
    const fig = s => `<figure class="d-fig"><img src="${full(s.src)}" alt="${esc(s.cap)}" loading="lazy">${cap(s.cap, s.source)}</figure>`;
    const slides = CH.slides;
    const steps = CH.process.map((p, i) => `
      <div class="step split" style="margin-top:0">
        <div>
          <div class="step-no">${pad2(i + 1)}</div>
          <h3>${esc(p.step)}</h3>
          ${p.flow ? `<ul class="flow">${p.flow.map((f, j) => (j ? '<li class="arrow" aria-hidden="true">→</li>' : '') + `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
          <p class="txt sm" style="margin:0">${esc(p.text)}</p>
        </div>
        ${fig({ src: p.img, cap: p.step, source: p.imgSource })}
      </div>`).join('');
    const survey = CH.survey.map(([q, a, v]) => `
      <div><span class="pct">${v}%</span><span class="bar"><i style="--v:${v}%"></i></span>
        <p class="q">${esc(q)}</p><p class="a">${esc(a)}</p></div>`).join('');
    const fb = CH.feedback.map(([f, d, r, n]) => `
      <tr><td class="big" data-h="받은 피드백">${esc(f)}<span class="bar"><i style="--v:${(n / 18 * 100).toFixed(1)}%"></i></span></td>
      <td data-h="수정 방향">${esc(d)}</td><td class="fin" data-h="최종 반영">${esc(r)}</td></tr>`).join('');
    return [
      sec('문제 정의', `<p class="quote">${esc(CH.problem)}</p><div class="split">${fig(slides[0])}</div>`),
      sec('최종 목표', `<p class="txt">${esc(CH.goal)}</p><div class="split">${fig(slides[1])}</div>`),
      sec('진행 과정', `<div class="steps">${steps}</div><p class="source-line">${esc(CH.processSource)}</p>`),
      sec('설문 결과', `<div class="survey">${survey}</div><p class="source-line">${esc(CH.surveySource)}</p>`),
      sec('피드백 반영', `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>받은 피드백</th><th>수정 방향</th><th>최종 반영</th></tr></thead><tbody>${fb}</tbody></table></div><p class="source-line">${esc(CH.feedbackSource)}</p>`),
      sec('배운 점', `<p class="quote">${esc(CH.lesson)}</p>`)
    ].join('');
  }

  function detailHTML(w) {
    const i = WORKS.indexOf(w), f = fieldOf(w.field);
    const prev = WORKS[(i - 1 + N) % N], next = WORKS[(i + 1) % N];
    const badges = [`<span class="d-badge">${f.ko}</span>`];
    if (w.featured) badges.unshift('<span class="d-badge fill">대표작</span>');
    return `
      <div class="d-top"><span>${pad2(i + 1)} / ${pad2(N)} · ${f.en}</span></div>
      <header class="d-head">
        <p class="d-en">${esc(w.en)}</p>
        <h1 class="d-title" id="dTitle">${splitTitle(w.title)}</h1>
        <p class="d-sum">${esc(w.summary)}</p>
        <div class="d-badges">${badges.join('')}</div>
      </header>
      <dl class="d-meta reveal">${w.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <div class="d-hero reveal">${heroHTML(w)}</div>
      <div class="d-body">${w.slug === 'chalna' ? chalnaHTML() : sectionsHTML(w) + galleryHTML(w)}</div>
      <nav class="d-pn" aria-label="다른 작업">
        <a href="#/work/${prev.slug}" data-swap="${prev.slug}"><small>← PREV</small><b>${esc(prev.shortTitle || prev.title)}</b></a>
        <a href="#/work/${next.slug}" data-swap="${next.slug}"><small>NEXT →</small><b>${esc(next.shortTitle || next.title)}</b></a>
      </nav>`;
  }

  /* ---------- 상세 = 궤도 위에 뜨는 흐린 배경 팝업 ---------- */
  let openedByClick = false, lastFocusDetail = null, closeTimer = null;
  function openDetail(w) {
    clearTimeout(closeTimer);
    const wasClosed = detail.hidden || !detail.classList.contains('is-open');
    if (wasClosed) lastFocusDetail = document.activeElement;
    detail.innerHTML = `
      <button type="button" class="d-close" data-close aria-label="닫기"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.8"><path d="M2 2l14 14M16 2L2 16"/></svg></button>
      <div class="d-panel" role="document">${detailHTML(w)}</div>`;
    detail.hidden = false;
    detail.setAttribute('aria-labelledby', 'dTitle');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => detail.classList.add('is-open')));
    detail.scrollTop = 0;
    document.title = `${w.shortTitle || w.title} — KIM JAEMIN`;
    observeReveals(detail);
    clearActive();
    $('#rowPreview').classList.remove('is-on');
    const emb = $('[data-embed]', detail);
    if (emb) emb.addEventListener('click', () => {
      $('#embedBox').innerHTML = `<iframe class="embed-frame" src="${emb.dataset.embed}" title="악의 — 두 개의 기록 웹 전시" style="width:100%;height:min(82vh,900px)" allow="autoplay; fullscreen"></iframe>`;
    });
    $('[data-close]', detail).addEventListener('click', requestClose);
    // 이전·다음은 팝업 안에서 내용만 바꿈 (뒤로가기 기록이 쌓이지 않게)
    $$('[data-swap]', detail).forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      history.replaceState(null, '', '#/work/' + a.dataset.swap);
      openDetail(bySlug[a.dataset.swap]);
    }));
    setTimeout(() => { const c = $('[data-close]', detail); c && c.focus({ preventScroll: true }); }, 60);
  }
  function closeDetail() {
    if (detail.hidden) return;
    detail.classList.remove('is-open');
    document.body.style.overflow = '';
    document.title = 'KIM JAEMIN — FIRST Year · A New Media Archive 2026';
    closeTimer = setTimeout(() => { detail.hidden = true; detail.innerHTML = ''; }, 450);
    lastFocusDetail && lastFocusDetail.focus && lastFocusDetail.focus({ preventScroll: true });
  }
  function requestClose() {
    if (openedByClick) { openedByClick = false; history.back(); }
    else { history.replaceState(null, '', location.pathname + location.search); closeDetail(); }
  }
  detail.addEventListener('click', e => { if (e.target === detail) requestClose(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !detail.hidden && $('#search').hidden) requestClose(); });

  function route() {
    const m = location.hash.match(/^#\/work\/([\w-]+)/);
    if (m && bySlug[m[1]]) openDetail(bySlug[m[1]]);
    else { openedByClick = false; closeDetail(); }
  }
  addEventListener('hashchange', () => {
    if (/^#\/work\//.test(location.hash) && detail.hidden) openedByClick = true;
    route();
  });

  /* =====================================================
     검색
     ===================================================== */
  const sBox = $('#search'), sInput = $('#searchInput'), sRes = $('#searchResults');
  let sel = 0, lastFocus = null;
  const hay = w => [w.title, w.en, w.shortTitle || '', w.summary, fieldOf(w.field).ko, fieldOf(w.field).en, ...w.tools, ...w.meta.map(m => m[1])].join(' ').toLowerCase();
  const mark = (s, q) => {
    const t = esc(s);
    if (!q) return t;
    const i = t.toLowerCase().indexOf(esc(q).toLowerCase());
    return i < 0 ? t : t.slice(0, i) + '<mark>' + t.slice(i, i + esc(q).length) + '</mark>' + t.slice(i + esc(q).length);
  };
  function runSearch() {
    const q = sInput.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const list = WORKS.filter(w => terms.every(t => hay(w).includes(t)));
    sel = 0;
    if (!list.length) { sRes.innerHTML = `<li class="search-empty">‘${esc(sInput.value)}’에 맞는 작업이 없어요.</li>`; return; }
    sRes.innerHTML = list.map((w, i) => `<li><a href="#/work/${w.slug}" class="${i === 0 && q ? 'is-sel' : ''}">
      <img src="${thumb(w.cover[0])}" alt="" loading="lazy">
      <div><b>${mark(w.shortTitle || w.title, terms[0])}</b><span>${mark(w.summary, terms[0])} · ${esc(w.tools.join(', '))}</span></div>
      <em>${fieldOf(w.field).en}</em></a></li>`).join('');
  }
  function openSearch() {
    lastFocus = document.activeElement;
    sBox.hidden = false; document.body.style.overflow = 'hidden';
    sInput.value = ''; runSearch(); setTimeout(() => sInput.focus(), 30);
  }
  function closeSearch() {
    sBox.hidden = true; document.body.style.overflow = '';
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  $$('[data-open-search]').forEach(b => b.addEventListener('click', openSearch));
  $('[data-close-search]').addEventListener('click', closeSearch);
  sBox.addEventListener('click', e => {
    if (e.target === sBox) closeSearch();
    if (e.target.closest('.search-results a')) closeSearch();
  });
  sInput.addEventListener('input', runSearch);
  sInput.addEventListener('keydown', e => {
    const items = $$('.search-results a');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sel = clamp(sel + (e.key === 'ArrowDown' ? 1 : -1), 0, items.length - 1);
      items.forEach((a, i) => a.classList.toggle('is-sel', i === sel));
      items[sel] && items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[sel]) {
      e.preventDefault(); closeSearch(); location.hash = items[sel].getAttribute('href');
    }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sBox.hidden) closeSearch(); });
  const chipWords = [...FIELDS.map(f => f.ko), ...new Set(WORKS.flatMap(w => w.tools))];
  $('#searchChips').innerHTML = chipWords.map(c => `<button type="button">${esc(c)}</button>`).join('');
  $('#searchChips').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    sInput.value = b.textContent; runSearch(); sInput.focus();
  });

  /* =====================================================
     시작 — 로딩 인트로
     ===================================================== */
  renderWork(); renderArchive(); renderAbout();
  layout();
  addEventListener('resize', () => { layout(); headerState(); });
  clock(); setInterval(clock, 10000);
  observeReveals(document);
  route();
  requestAnimationFrame(tick);

  /* ---------- 배경음악 (Chiptune Challenge Lofi) ----------
     브라우저는 소리 자동재생을 막기 때문에 SOUND 버튼을 눌러야 켜짐.
     곡 끝이 페이드 없이 끝나서, 끝나기 1.5초 전부터 처음과 겹쳐 넘김(크로스페이드) → 끊김 없이 반복 */
  const BGM_SRC = 'assets/audio/bgm.mp3', BGM_VOL = 0.35, XFADE = 1.5;
  const soundBtn = $('#soundBtn');
  const tracks = [new Audio(BGM_SRC), new Audio(BGM_SRC)];
  tracks.forEach(t => { t.preload = 'none'; t.volume = 0; });
  // 처음 들어오면 SOUND ON. 단, 브라우저가 클릭 전 소리 재생을 막으면 첫 클릭·터치·키 입력 때 바로 시작
  let bgmOn = true, curTrack = 0, duck = 1, bgmLevel = 0, xfading = false, hiddenPaused = false, needGesture = false;
  tracks.forEach(t => { t.preload = 'auto'; });
  function setSoundUI() {
    soundBtn.setAttribute('aria-pressed', String(bgmOn));
    soundBtn.setAttribute('aria-label', bgmOn ? '배경음악 끄기' : '배경음악 켜기');
    $('b', soundBtn).textContent = bgmOn ? 'ON' : 'OFF';
    soundBtn.classList.toggle('is-waiting', bgmOn && needGesture);
  }
  function startBgm() {
    if (!bgmOn) return;
    tracks[curTrack].play().then(() => { needGesture = false; setSoundUI(); }).catch(() => { needGesture = true; setSoundUI(); });
  }
  function onFirstGesture(e) {
    if (!needGesture || !bgmOn) return;
    if (e.target.closest && e.target.closest('#soundBtn')) return;   // 버튼은 자기 클릭에서 처리
    startBgm();
  }
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(ev => addEventListener(ev, onFirstGesture, true));
  soundBtn.addEventListener('click', () => {
    // 브라우저가 막아서 ON인데 소리가 안 나던 상태면 → 끄지 않고 바로 재생
    if (bgmOn && needGesture) { startBgm(); setSoundUI(); return; }
    bgmOn = !bgmOn;
    if (bgmOn) startBgm();
    setSoundUI();
  });
  setSoundUI();
  // 상세 팝업에서 영상을 재생하면 배경음악을 줄였다가, 멈추면 되돌림
  document.addEventListener('play', e => { if (e.target.tagName === 'VIDEO') duck = 0; }, true);
  ['pause', 'ended'].forEach(ev => document.addEventListener(ev, e => { if (e.target.tagName === 'VIDEO') duck = 1; }, true));
  // 다른 탭으로 가면 멈춤
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && bgmOn) { tracks.forEach(t => t.pause()); hiddenPaused = true; }
    else if (!document.hidden && hiddenPaused) { hiddenPaused = false; tracks[curTrack].play().catch(() => {}); }
  });
  (function bgmLoop() {
    const target = bgmOn ? BGM_VOL * duck : 0;
    if (tracks[curTrack].paused && !xfading) bgmLevel = 0;   // 재생 시작 때 서서히 커지도록
    bgmLevel += (target - bgmLevel) * 0.06;
    if (Math.abs(target - bgmLevel) < 0.002) bgmLevel = target;
    const a = tracks[curTrack], b = tracks[1 - curTrack];
    if (!bgmOn && bgmLevel === 0) { tracks.forEach(t => { if (!t.paused) t.pause(); }); xfading = false; }
    if (bgmOn && a.duration && !xfading && a.currentTime > a.duration - XFADE) {
      xfading = true; b.currentTime = 0; b.play().catch(() => {});
    }
    if (xfading) {
      const k = clamp((a.currentTime - (a.duration - XFADE)) / XFADE, 0, 1);
      a.volume = clamp(bgmLevel * (1 - k), 0, 1); b.volume = clamp(bgmLevel * k, 0, 1);
      if (k >= 1 || a.ended) { a.pause(); a.currentTime = 0; curTrack = 1 - curTrack; xfading = false; }
    } else {
      a.volume = clamp(bgmLevel, 0, 1);
    }
    requestAnimationFrame(bgmLoop);
  })();

  /* ---------- 로딩 화면 — 실제로 불러온 만큼 게이지가 차고, 100%가 되면 표지로 ---------- */
  const ldNum = $('#ldNum'), ldBar = $('#ldBar'), enterBtn = $('#enterBtn');
  let entered = false;
  function enterSite() {
    if (entered || !document.body.classList.contains('is-ready')) return;
    entered = true;
    startBgm();                                         // 클릭한 순간 바로 재생 → 표지에서 소리가 남
    document.body.classList.add('is-intro-out');
    setTimeout(() => document.body.classList.remove('is-loading', 'is-ready'), 250);
    setTimeout(() => document.body.classList.add('intro-done'), 1300);
  }
  enterBtn.addEventListener('click', enterSite);
  addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !entered && document.body.classList.contains('is-ready')) { e.preventDefault(); enterSite(); } });
  const waitImg = img => img.complete ? Promise.resolve() : new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
  const tasks = [jumpReady, ...$$('#world img').map(waitImg), document.fonts ? document.fonts.ready : Promise.resolve()];
  const total = tasks.length;
  let done = 0, shown = 0;
  tasks.forEach(t => t.then(() => { done++; }));
  setTimeout(() => { done = total; }, 12000);            // 너무 오래 걸리면 그냥 들어감
  const ldStart = performance.now();
  (function loadLoop(now) {
    const target = done / total * 100;
    const cap = reduce ? 100 : Math.min(100, (now - ldStart) / 12);   // 최소 1.2초 동안 차오름
    shown += (Math.min(target, cap) - shown) * 0.12;
    if (target >= 100 && cap >= 100 && shown > 99.3) shown = 100;
    ldNum.textContent = Math.floor(shown);
    ldBar.style.transform = `scaleX(${(shown / 100).toFixed(4)})`;
    if (shown >= 100) {
      // 100%가 되면 ENTER 버튼 등장 → 누르면 표지로 (이 클릭 덕분에 브라우저가 소리 재생을 허락함)
      document.body.classList.add('is-ready');
      enterBtn.tabIndex = 0;
      setTimeout(() => enterBtn.focus({ preventScroll: true }), 300);
      return;
    }
    requestAnimationFrame(loadLoop);
  })(performance.now());
})();
