/* 3D particle portrait — plain WebGL, no libraries */
(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function start(canvas){
    const gl = canvas.getContext('webgl', {antialias:true, premultipliedAlpha:false, alpha:true});
    if (!gl) return;
    fetch('/data/portrait.bin?v=2').then(r => r.arrayBuffer()).then(buf => {
      const raw = new Int16Array(buf), n = raw.length / 4;
      const pos = new Float32Array(n*3), start = new Float32Array(n*3), br = new Float32Array(n), seed = new Float32Array(n);
      for (let i=0;i<n;i++){
        pos[i*3]=raw[i*4]/32767*1.2; pos[i*3+1]=raw[i*4+1]/32767*1.2; pos[i*3+2]=raw[i*4+2]/32767*1.2;
        br[i]=raw[i*4+3]/32767; seed[i]=Math.random();
        // start on a large swirling sphere
        const u=Math.random()*Math.PI*2, v=Math.acos(2*Math.random()-1), R=2.2+Math.random()*1.5;
        start[i*3]=R*Math.sin(v)*Math.cos(u); start[i*3+1]=R*Math.cos(v); start[i*3+2]=R*Math.sin(v)*Math.sin(u);
      }
      const vs = `
        attribute vec3 aPos; attribute vec3 aStart; attribute float aB; attribute float aSeed;
        uniform float uT, uTime, uRotX, uRotY, uAspect, uDpr, uHover;
        uniform vec2 uMouse;
        varying float vB; varying float vA;
        float ease(float x){ return 1.0 - pow(1.0 - clamp(x,0.0,1.0), 3.0); }
        void main(){
          float t = ease(uT * 1.15 - aSeed * 0.15);
          vec3 p = mix(aStart, aPos, t);
          p += 0.006 * vec3(sin(uTime*1.3 + aSeed*40.0), cos(uTime*1.1 + aSeed*31.0), sin(uTime*0.9 + aSeed*17.0));
          float cy = cos(uRotY), sy = sin(uRotY), cx = cos(uRotX), sx = sin(uRotX);
          p = vec3(cy*p.x + sy*p.z, p.y, -sy*p.x + cy*p.z);
          p = vec3(p.x, cx*p.y - sx*p.z, sx*p.y + cx*p.z);
          float cam = 3.2, f = 2.6;
          float w = cam - p.z;
          vec2 ndc = vec2(p.x * f / uAspect, p.y * f) / w;
          vec2 d = ndc - uMouse; d.x *= uAspect;
          float dist = length(d);
          float push = uHover * smoothstep(0.22, 0.0, dist) * 0.11;
          ndc += normalize(d + 1e-5) * push * vec2(1.0/uAspect, 1.0);
          gl_Position = vec4(ndc, 0.0, 1.0);
          gl_PointSize = (1.3 + aB * 1.9) * uDpr * (3.2 / w);
          vB = aB; vA = 0.35 + 0.65 * t;
        }`;
      const fs = `
        precision mediump float;
        varying float vB; varying float vA;
        void main(){
          vec2 c = gl_PointCoord - 0.5; float r = length(c);
          if (r > 0.5) discard;
          float soft = smoothstep(0.5, 0.15, r);
          vec3 gold = vec3(0.79, 0.64, 0.30), cream = vec3(1.0, 0.96, 0.88);
          vec3 col = mix(gold * 0.8, cream, smoothstep(0.25, 0.9, vB));
          gl_FragColor = vec4(col, soft * vA * (0.35 + 0.65 * vB));
        }`;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const attr = (name, data, size) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
      attr('aPos', pos, 3); attr('aStart', start, 3); attr('aB', br, 1); attr('aSeed', seed, 1);
      const U = n => gl.getUniformLocation(pr, n);
      const uT=U('uT'), uTime=U('uTime'), uRX=U('uRotX'), uRY=U('uRotY'), uAsp=U('uAspect'), uDpr=U('uDpr'), uM=U('uMouse'), uH=U('uHover');
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0,0,0,0);

      let mx=0, my=0, tx=0, ty=0, hover=0, hoverT=0, mouse=[9,9];
      const host = canvas.parentElement;
      addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        tx = ((e.clientX - (r.left + r.width/2)) / innerWidth) * 0.9;
        ty = ((e.clientY - (r.top + r.height/2)) / innerHeight) * 0.5;
        const inside = e.clientX>r.left && e.clientX<r.right && e.clientY>r.top && e.clientY<r.bottom;
        mouse = [((e.clientX - r.left)/r.width)*2-1, -(((e.clientY - r.top)/r.height)*2-1)];
        hoverT = inside ? 1 : 0;
      }, {passive:true});
      host.addEventListener('pointerleave', () => { hoverT = 0; });

      let visible = true;
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold:0}).observe(canvas);

      const dpr = Math.min(devicePixelRatio || 1, 2);
      function size(){ const r = canvas.getBoundingClientRect(); canvas.width = Math.round(r.width*dpr); canvas.height = Math.round(r.height*dpr); gl.viewport(0,0,canvas.width,canvas.height); }
      size(); addEventListener('resize', size);
      host.classList.add('is-3d');
      const t0 = performance.now();
      function frame(now){
        requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const t = (now - t0) / 1000;
        mx += (tx - mx) * 0.05; my += (ty - my) * 0.05; hover += (hoverT - hover) * 0.08;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uT, Math.min(1, t / 2.6));
        gl.uniform1f(uTime, t);
        gl.uniform1f(uRY, mx + Math.sin(t*0.35)*0.12);
        gl.uniform1f(uRX, my + Math.sin(t*0.27)*0.04);
        gl.uniform1f(uAsp, canvas.width / canvas.height);
        gl.uniform1f(uDpr, dpr);
        gl.uniform2f(uM, mouse[0], mouse[1]);
        gl.uniform1f(uH, hover);
        gl.drawArrays(gl.POINTS, 0, n);
      }
      requestAnimationFrame(frame);
    }).catch(() => {});
  }

  function wait(){
    const c = document.getElementById('pp3d');
    if (c) start(c); else setTimeout(wait, 120);
  }
  wait();
})();
