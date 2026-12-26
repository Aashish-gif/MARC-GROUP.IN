import { DOOR, FACE_FLOATS, LINE_FLOATS, type V3, world } from "./world";

/** Small WebGL2 renderer for the night ride: neon tubes, dark surfaces, photos and a wet floor. */

export type View = {
  eye: V3;
  look: V3;
  /** Vertical field of view, in degrees. */
  fov: number;
  /** Moves the picture on screen, so words have room. 1 is half the screen. */
  shift: [number, number];
  /** How far the sign has drawn itself (0 to 1), and how far along the road the line has reached. */
  sign: number;
  tip: number;
  /** Brightness of the sign, for the flicker when it is switched on. */
  power: number;
  /** Soft light behind the thing the camera is looking at. */
  halo: { at: V3; size: number; power: number };
  /** 1 on the road, falling to 0 as the camera walks into daylight. */
  night: number;
  time: number;
};

const COMMON = `#version 300 es
precision highp float;
uniform mat4 uView; uniform vec4 uLens; uniform vec2 uRes; uniform float uMirror, uTime, uWide;
vec4 project(vec3 v, float bias){ float w=-v.z; float n=.05, f=90.; float b=w-bias; float z=(f+n)/(f-n)-2.*f*n/((f-n)*max(b,n)); return vec4(v.x*uLens.x+uLens.z*w, v.y*uLens.y+uLens.w*w, z*w, w); }
float fog(float w){ return exp(-max(w-5.,0.)*.06); }
`;

const LINE_VS = `${COMMON}
layout(location=0) in vec2 q; layout(location=1) in vec3 a; layout(location=2) in vec3 b; layout(location=3) in vec2 at; layout(location=4) in vec3 s;
uniform float uSign, uTip, uPower;
flat out vec4 vEnds; flat out vec2 vRad; flat out float vLight;
void main(){
  float tip = s.z<.5 ? uSign : uTip;
  float k = clamp((tip-at.x)/max(at.y-at.x,1e-4),0.,1.);
  gl_Position = vec4(2.,2.,2.,1.);
  if(k<=0.) return;
  vec3 A=a, B=mix(a,b,k);
  if(uMirror>.5){ A.y=-A.y; B.y=-B.y; }
  vec3 va=(uView*vec4(A,1.)).xyz, vb=(uView*vec4(B,1.)).xyz;
  float n=-.07;
  if(va.z>n && vb.z>n) return;
  if(va.z>n) va=mix(va,vb,(va.z-n)/(va.z-vb.z));
  if(vb.z>n) vb=mix(vb,va,(vb.z-n)/(vb.z-va.z));
  float wa=-va.z, wb=-vb.z;
  vec2 pa=(vec2(va.x*uLens.x,va.y*uLens.y)/wa+uLens.zw)*.5*uRes+.5*uRes;
  vec2 pb=(vec2(vb.x*uLens.x,vb.y*uLens.y)/wb+uLens.zw)*.5*uRes+.5*uRes;
  float px=uLens.y*.5*uRes.y;
  vRad=min(vec2(s.x*px/wa,s.x*px/wb),vec2(uRes.y*.03));
  float grow = uWide;
  float R=max(max(vRad.x,vRad.y)*grow,4.);
  vec2 d=pb-pa; float L=length(d); vec2 dir=L>1e-3?d/L:vec2(1.,0.); vec2 nr=vec2(-dir.y,dir.x);
  vec2 p=(q.x<0.?pa:pb)+dir*q.x*R+nr*q.y*R;
  float w=q.x<0.?wa:wb;
  vec4 c=project(vec3(0.,0.,-w),.012+w*.006);
  gl_Position=vec4(p/uRes*2.-1.,c.z/c.w,1.);
  vEnds=vec4(pa,pb);
  // A pulse of light runs along the road; the tip is hottest while it draws.
  float beat = s.x>.0185 ? .5*exp(-pow((mix(A.x,B.x,.5)-mod(uTime*5.,52.)+6.)*.9,2.)) : 0.;
  float hot = k<1. ? .5 : 0.;
  float base = s.z<.5 ? uPower : 1.;
  vLight = s.y*base*fog(.5*(wa+wb))*(1.+beat+hot);
  if(uMirror>.5) vLight *= .74*exp(-.5*max(-.5*(A.y+B.y),0.));
}`;

const LINE_FS = `${COMMON}
flat in vec4 vEnds; flat in vec2 vRad; flat in float vLight; out vec4 o;
void main(){
  vec2 P=gl_FragCoord.xy;
  if(uMirror>.5) P.x += (sin(P.y*900./uRes.y*.055+uTime*1.1)+.6*sin(P.y*900./uRes.y*.13-uTime*1.7))*uRes.y*.0016;
  vec2 ba=vEnds.zw-vEnds.xy; float t=clamp(dot(P-vEnds.xy,ba)/max(dot(ba,ba),1e-4),0.,1.);
  float r=max(mix(vRad.x,vRad.y,t),.55);
  float x=length(P-vEnds.xy-ba*t)/r;
  float cut=uWide;
  float edge=max(1.2/r,.12);
  float tube=1.-smoothstep(1.-edge*.5,1.+edge,x);
  float wire=1.-smoothstep(.12,.62+edge*.3,x);
  vec3 glow=(vec3(1.,.36,.03)*.62*exp(-x*.6)+vec3(1.,.25,.01)*.2*exp(-x*.2))*smoothstep(cut,cut*.4,x);
  vec3 body=mix(vec3(1.,.5,.05),vec3(1.,.93,.7),wire);
  if(uMirror>.5){ tube=1.-smoothstep(.2,2.4,x); body=vec3(1.,.42,.03); }
  o=vec4(max(glow,body*tube)*vLight,1.);
}`;

const FACE_VS = `${COMMON}
layout(location=0) in vec3 p; layout(location=1) in vec4 uv; layout(location=2) in vec3 s;
uniform float uTip; out vec4 vUv; out float vW, vH; flat out vec2 vS;
void main(){ gl_Position=vec4(2.,2.,2.,1.); if(uTip<s.x) return; vec3 q=p; if(uMirror>.5) q.y=-q.y; vec3 v=(uView*vec4(q,1.)).xyz; gl_Position=project(v,0.); vUv=uv; vW=-v.z; vH=p.y; vS=s.yz; }`;

const FACE_FS = `${COMMON}
in vec4 vUv; in float vW, vH; flat in vec2 vS; out vec4 o;
void main(){
  vec2 m=min(vUv.xy,vUv.zw-vUv.xy); float d=min(m.x,m.y);
  vec3 c=vec3(.085,.022,.006)*vS.x + vec3(.42,.12,.008)*exp(-d/.07)*.34 + vec3(.2,.05,.0)*exp(-d/.3)*.3;
  c=mix(vec3(.105,.028,.008),c,fog(vW));
  if(vS.y>.99) c=mix(vec3(1.,.90,.76),vec3(1.,.973,.945),smoothstep(5.,1.2,vW));
  else if(vS.y>0.) c=vec3(1.,.55,.2)*vS.y*(.7+.9*exp(-d/.3))*fog(vW);
  if(uMirror>.5) c=mix(vec3(.05,.012,.003),c,.5*exp(-.7*vH));
  o=vec4(c,1.);
}`;

const CARD_VS = `${COMMON}
layout(location=0) in vec3 p; layout(location=1) in vec2 uv; out vec2 vUv; out float vW, vH;
void main(){ vec3 q=p; if(uMirror>.5) q.y=-q.y; vec3 v=(uView*vec4(q,1.)).xyz; gl_Position=project(v,.02); vUv=uv; vW=-v.z; vH=p.y; }`;

const CARD_FS = `${COMMON}
in vec2 vUv; in float vW, vH; uniform sampler2D uTex; uniform float uCut; uniform float uLight; out vec4 o;
void main(){
  vec2 u=vUv; if(uMirror>.5) u.x+=sin(gl_FragCoord.y*900./uRes.y*.07+uTime)*.004;
  vec4 c=texture(uTex,u); if(c.a<uCut) discard; float l=uLight*mix(.35,1.,fog(vW)); if(uMirror>.5) l*=.34*exp(-1.6*vH);
  o=vec4(c.rgb*vec3(1.,.93,.86)*l, uMirror>.5 ? c.a*.8 : c.a);
}`;

const SKY_VS = `#version 300 es
layout(location=0) in vec2 q; void main(){ gl_Position=vec4(q,0.,1.); }`;

const SKY_FS = `#version 300 es
precision highp float; uniform vec2 uRes; uniform vec4 uGlow; uniform vec3 uTint; uniform float uHorizon, uFloor; out vec4 o;
float grain(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 n=gl_FragCoord.xy/uRes*2.-1.; vec2 d=(n-uGlow.xy)*vec2(uRes.x/uRes.y,1.);
  float g=exp(-dot(d,d)/(uGlow.z*uGlow.z));
  vec3 c=uTint*g*uGlow.w;
  if(uFloor>.5){
    float under=smoothstep(.012,-.012,n.y-uHorizon);
    c += mix(vec3(.105,.028,.008),vec3(.062,.015,.004),under);
    c += vec3(.16,.045,.006)*exp(-abs(n.y-uHorizon)*7.)*.5;
  }
  o=vec4(c+(grain(gl_FragCoord.xy)-.5)/255.*1.6,1.);
}`;

export type Stage = {
  /** Fetches the photos and words shown in the scene. Safe to call often. */
  load(): void;
  /** Resolves once the shaders have compiled in the background. */
  ready(): Promise<void>;
  draw(v: View): void;
  resize(w: number, h: number): void;
  destroy(): void;
};

export function createStage(canvas: HTMLCanvasElement, displayFont: string, wide: number): Stage | null {
  const got = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!got) return null;
  const gl = got;

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    const at = new Map<string, WebGLUniformLocation | null>();
    return {
      done: (flag: number) => gl.getProgramParameter(p, flag) as boolean,
      /** Throws when the graphics chip refused the shader. */
      check: () => {
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Night ride shader: ${gl.getProgramInfoLog(p)}`);
      },
      use: () => gl.useProgram(p),
      u: (n: string) => {
        if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n));
        return at.get(n)!;
      },
    };
  };

  const pLine = program(LINE_VS, LINE_FS);
  const pFace = program(FACE_VS, FACE_FS);
  const pCard = program(CARD_VS, CARD_FS);
  const pSky = program(SKY_VS, SKY_FS);

  const buffer = (data: Float32Array) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  };
  const layout = (parts: [loc: number, size: number][], stride: number, step = 0) => {
    let off = 0;
    for (const [loc, size] of parts) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, off * 4);
      gl.vertexAttribDivisor(loc, step);
      off += size;
    }
  };

  const quad = buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  const vSky = gl.createVertexArray();
  gl.bindVertexArray(vSky);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  layout([[0, 2]], 2);

  const vLine = gl.createVertexArray();
  gl.bindVertexArray(vLine);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  layout([[0, 2]], 2);
  buffer(world.lines);
  layout(
    [
      [1, 3],
      [2, 3],
      [3, 2],
      [4, 3],
    ],
    LINE_FLOATS,
    1,
  );

  const vFace = gl.createVertexArray();
  gl.bindVertexArray(vFace);
  buffer(world.faces);
  layout(
    [
      [0, 3],
      [1, 4],
      [2, 3],
    ],
    FACE_FLOATS,
  );

  const cardData: number[] = [];
  for (const { corners: c } of world.cards)
    [
      [0, 0, 1],
      [1, 1, 1],
      [3, 0, 0],
      [2, 1, 0],
    ].forEach(([i, u, v]) => cardData.push(...c[i], u, v));
  const vCard = gl.createVertexArray();
  gl.bindVertexArray(vCard);
  buffer(new Float32Array(cardData));
  layout(
    [
      [0, 3],
      [1, 2],
    ],
    5,
  );
  gl.bindVertexArray(null);

  // A card stays dark until its picture is ready.
  let alive = true;
  const textures = new Map<string, WebGLTexture>();
  const upload = (src: string, pic: TexImageSource) => {
    if (!alive) return;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(src, t);
  };
  const words = (src: string) => {
    const text = src.slice(5);
    const c = document.createElement("canvas");
    const small = text.length < 3;
    c.width = small ? 128 : 1024;
    c.height = small ? 128 : 212;
    const x = c.getContext("2d")!;
    x.font = `${small ? 104 : 158}px ${displayFont}`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.shadowColor = "#ff6000";
    x.shadowBlur = small ? 12 : 30;
    x.fillStyle = "#ffcf7a";
    x.lineWidth = small ? 2 : 4;
    x.strokeStyle = "#ffb04a";
    x.strokeText(text, c.width / 2, c.height / 2);
    x.fillText(text, c.width / 2, c.height / 2);
    upload(src, c);
  };
  let asked = false;
  const load = () => {
    if (asked) return;
    asked = true;
    const all = [...new Set(world.cards.map((c) => c.src))];
    document.fonts.load(`100px ${displayFont}`).then(() => all.filter((s) => s.startsWith("text:")).forEach(words));
    for (const src of all)
      if (!src.startsWith("text:")) {
        const img = new Image();
        img.src = src;
        img.decode().then(
          () => upload(src, img),
          () => {},
        );
      }
  };

  let W = 1;
  let H = 1;
  const view = new Float32Array(16);

  /** Where a point lands on screen, from -1 to 1. */
  const spot = (p: V3, lens: number[]): [number, number, number] => {
    const [x, y, z] = [0, 1, 2].map((r) => view[r] * p[0] + view[4 + r] * p[1] + view[8 + r] * p[2] + view[12 + r]);
    const w = Math.max(-z, 0.2);
    return [(x * lens[0]) / w + lens[2], (y * lens[1]) / w + lens[3], w];
  };

  const all = [pLine, pFace, pCard, pSky];
  return {
    async ready() {
      // Ask "finished yet?" now and then instead of making the page wait for the compiler.
      const later = gl.getExtension("KHR_parallel_shader_compile");
      while (later && !all.every((p) => p.done(later.COMPLETION_STATUS_KHR))) {
        if (!alive) return;
        await new Promise((f) => setTimeout(f, 30));
      }
      all.forEach((p) => p.check());
    },
    load,
    resize(w, h) {
      W = canvas.width = w;
      H = canvas.height = h;
    },
    draw(v) {
      const f: V3 = [v.look[0] - v.eye[0], v.look[1] - v.eye[1], v.look[2] - v.eye[2]];
      const fl = Math.hypot(...f);
      const [fx, fy, fz] = f.map((n) => n / fl);
      const rl = Math.hypot(fx, fz);
      const r: V3 = [-fz / rl, 0, fx / rl];
      const u: V3 = [r[1] * fz - r[2] * fy, r[2] * fx - r[0] * fz, r[0] * fy - r[1] * fx];
      const e = v.eye;
      const dot = (a: V3) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
      view.set([r[0], u[0], -fx, 0, r[1], u[1], -fy, 0, r[2], u[2], -fz, 0, dot(r), dot(u), fx * e[0] + fy * e[1] + fz * e[2], 1]);
      const k = 1 / Math.tan((v.fov * Math.PI) / 360);
      const lens = [(k * H) / W, k, v.shift[0], v.shift[1]];
      const horizon = (-fy / rl) * k + v.shift[1];

      gl.viewport(0, 0, W, H);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clearColor(0.1, 0.03, 0.01, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const glow = (p: V3, size: number, power: number, tint: V3, floor: boolean) => {
        const [x, y, w] = spot(p, lens);
        pSky.use();
        gl.uniform2f(pSky.u("uRes"), W, H);
        gl.uniform4f(pSky.u("uGlow"), x, y, (size * k) / w, power);
        gl.uniform3f(pSky.u("uTint"), ...tint);
        gl.uniform1f(pSky.u("uHorizon"), horizon);
        gl.uniform1f(pSky.u("uFloor"), floor ? 1 : 0);
        gl.bindVertexArray(vSky);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      glow(v.halo.at, v.halo.size, v.halo.power, [1, 0.27, 0.02], true);

      const set = (p: ReturnType<typeof program>, mirror: number) => {
        p.use();
        gl.uniformMatrix4fv(p.u("uView"), false, view);
        gl.uniform4f(p.u("uLens"), lens[0], lens[1], lens[2], lens[3]);
        gl.uniform2f(p.u("uRes"), W, H);
        gl.uniform1f(p.u("uMirror"), mirror);
        gl.uniform1f(p.u("uTime"), v.time);
        gl.uniform1f(p.u("uWide"), wide);
      };

      for (const mirror of [1, 0]) {
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);

        set(pFace, mirror);
        gl.uniform1f(pFace.u("uTip"), v.tip);
        gl.bindVertexArray(vFace);
        gl.drawArrays(gl.TRIANGLES, 0, world.faces.length / FACE_FLOATS);

        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        set(pCard, mirror);
        gl.bindVertexArray(vCard);
        world.cards.forEach((c, i) => {
          const t = textures.get(c.src);
          const on = Math.min(1, Math.max(0, (v.tip - c.at) / 1.2));
          if (!t || !on) return;
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.uniform1f(pCard.u("uLight"), c.light * on);
          gl.uniform1f(pCard.u("uCut"), c.src.startsWith("text:") ? 0.02 : 0.4);
          gl.drawArrays(gl.TRIANGLE_STRIP, i * 4, 4);
        });

        gl.depthMask(false);
        gl.blendEquation(gl.MAX);
        set(pLine, mirror);
        gl.uniform1f(pLine.u("uSign"), v.sign);
        gl.uniform1f(pLine.u("uTip"), v.tip);
        gl.uniform1f(pLine.u("uPower"), v.power);
        gl.bindVertexArray(vLine);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, world.lines.length / LINE_FLOATS);
        gl.blendEquation(gl.FUNC_ADD);
      }

      // Daylight spills out of the shop's open door.
      const open = Math.min(1, Math.max(0, (v.tip - 36) / 3)) * v.night;
      if (open > 0) {
        gl.disable(gl.DEPTH_TEST);
        gl.blendFunc(gl.ONE, gl.ONE);
        glow([DOOR - 0.05, 1.05, 0], 1.7, 0.42 * open, [1, 0.62, 0.3], false);
      }
    },
    destroy() {
      alive = false;
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
