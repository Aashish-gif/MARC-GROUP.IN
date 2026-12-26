/**
 * The hero scene: the logo's ring of light on a wet black floor, and a real shoe lit by it.
 * One full-screen shader. Light falls on the shoe through a map of its shape
 * (four grey pictures in one file: slope x, slope y, distance to the outline, depth).
 */
const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes,uC,uPtr;
uniform vec4 uBox;
uniform float uDpr,uR,uFloor,uT,uRing,uPow,uLine,uLineOn,uLit,uHot,uHave;
uniform sampler2D uShoe,uMap;
const float PI=3.14159265;
const vec3 HOT=vec3(1.,.165,.006);
// Centre angle and half width of the logo's two arcs.
const vec2 A1=vec2(-1.403,1.11),A2=vec2(1.379,1.044);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,k=.5;for(int i=0;i<4;i++){s+=k*noise(p);p=p*2.03+7.1;k*=.5;}return s;}
float turn(float a){return mod(a+PI,2.*PI)-PI;}
float arc(vec2 p,vec2 A,float k){
  float l=2.*A.y*k,s=A.x-A.y,a=mod(atan(p.y,p.x)-s,2.*PI);
  if(a<l)return abs(length(p)-1.);
  return min(length(p-vec2(cos(s),sin(s))),length(p-vec2(cos(s+l),sin(s+l))));
}
float ring(vec2 p){return min(arc(p,A1,uRing),arc(p,A2,uRing));}
float hot(float a){float d=turn(a-uHot);return exp(-d*d*5.);}
vec3 tube(vec2 p,float soft){
  float d=ring(p),h=1.+1.1*hot(atan(p.y,p.x));
  float core=smoothstep(.0135+soft,.006,d);
  vec3 c=HOT*(.0125/(d*d*5.+.0035+soft*.12)*.13+.024*exp(-d*3.2)/(d+.07))*h;
  return (c*(1.-core*.4)+vec3(1.,.62,.26)*core*2.8*h*(1.-min(soft*9.,.9)))*uPow;
}
vec4 atlas(vec2 q){
  q=clamp(q,.003,.997)*.5;
  return vec4(texture(uMap,q).r,texture(uMap,q+vec2(.5,0)).r,texture(uMap,q+vec2(0,.5)).r,texture(uMap,q+vec2(.5)).r);
}
vec3 shine(vec2 p,vec3 alb,vec4 m){
  vec3 n=vec3(m.x*2.-1.,m.y*2.-1.,0.);n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));
  vec3 pos=vec3(p,m.w*.34);
  float rim=pow(1.-n.z,1.5);
  vec3 warm=vec3(0);
  for(int i=0;i<12;i++){
    float f=float(i),a=i<7?A1.x+A1.y*(f/3.-1.):A2.x+A2.y*((f-7.)/2.-1.);
    vec3 L=vec3(cos(a),sin(a),-.12)-pos;float r=dot(L,L);L/=sqrt(r);
    float k=max(dot(n,L),0.)/(r+.12)*(1.+2.6*hot(a));
    warm+=HOT*k*(alb*.55+rim*.62+.012);
  }
  vec3 K=vec3(uPtr,1.15)-pos;float kr=dot(K,K);K/=sqrt(kr);
  float key=max(dot(n,K),0.)/(.32+kr*.52);
  vec3 H=normalize(K+vec3(0,0,1));
  float sp=pow(max(dot(n,H),0.),26.)*.10/(.4+kr*.5);
  vec3 c=alb*key*vec3(1.,.93,.86)*2.5+sp*vec3(1.,.9,.8);
  c+=alb*vec3(.10,.085,.08);
  return c*uLit+warm*uPow*(.25+.75*uLit)*.95;
}
// Very bright orange goes towards white, not towards yellow.
vec3 film(vec3 c){float hi=max(c.r-1.,0.);c.g=min(c.g,c.r*.3+c.b*.7+hi*.12+max(c.b*1.2-c.r*.3,0.));return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  vec2 p=(px-uC)/uR;
  float fl=(uFloor-uC.y)/uR,deep=p.y-fl;
  bool wet=deep>0.;
  vec2 q=p;
  if(wet){
    float n=fbm(vec2(p.x*2.2,deep*13.)+vec2(uT*.03,0));
    q=vec2(p.x+(n-.47)*.13*smoothstep(0.,.5,deep),fl-deep*1.06-(n-.47)*.05);
  }
  vec3 c=tube(q,wet?.012+deep*.05:0.);
  // Warm air around the sign.
  float air=fbm(p*1.35+vec2(uT*.022,-uT*.035));
  c+=HOT*uPow*uRing*exp(-dot(p*vec2(.62,.8),p*vec2(.62,.8))*1.7)*(.004+.085*air*air);
  if(wet)c*=mix(.55,.05,smoothstep(0.,.95,deep))*(.65+.7*fbm(p*vec2(3.,9.)));
  float alpha=0.;
  if(uHave>.5){
    vec2 uv=(px-uBox.xy)/uBox.zw;
    if(wet)uv.y=(uFloor-(px.y-uFloor)*1.0+(q.y-(fl-deep*1.06))*uR*.6-uBox.y)/uBox.w,uv.x+=(q.x-p.x)*.35*uR/uBox.z;
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      // Turning the head a little: near parts move more than far parts.
      float d=atlas(uv).w;
      vec2 v=vec2(uPtr.x*.011,uPtr.y*.006)*uLit;
      vec2 st=uv+v*(d-.55);st=uv+v*(atlas(st).w-.55);
      vec4 m=atlas(st);
      vec4 t=wet?textureLod(uShoe,st,2.2+deep*5.):texture(uShoe,st);
      float seen=smoothstep(uLine+.012,uLine-.012,st.x);
      float D=(1.-m.z)*26.;
      float g=(smoothstep(3.1,1.4,D)*2.3+exp(-D*.27)*.62)*seen*uLineOn;
      float tip=exp(-pow((st.x-uLine)*26.,2.))*exp(-D*.2)*uLineOn*5.*step(uLine,1.);
      vec3 neon=HOT*(g*1.5+tip)+vec3(1.,.7,.34)*smoothstep(2.2,.8,D)*seen*uLineOn*1.6;
      float cover=t.a*uLit;
      if(wet){
        float k=.34*exp(-deep*4.2);
        vec3 s=shine(p,pow(t.rgb,vec3(2.2)),m);
        c=mix(c,s*.8,t.a*uLit*k*1.6)+neon*k*.8;
      }else{
        vec3 s=shine(p,pow(t.rgb,vec3(2.2)),m);
        c=mix(c,s,cover)+neon;
        alpha=cover;
      }
    }
    // The shoe blocks the light under it.
    float sx=(px.x-uBox.x)/uBox.z;
    float sh=exp(-abs(px.y-uFloor)/uR*22.)*smoothstep(.03,.2,sx)*smoothstep(.99,.8,sx);
    if(wet)c*=1.-.85*sh*uLit;
  }
  c=pow(film(c*1.05),vec3(1./2.2));
  c+=(hash(px+fract(uT))-.5)/200.;
  // Fade into the page at the edges of the canvas.
  c*=smoothstep(0.,.12,(uRes.y-px.y)/uRes.y);
  o=vec4(max(c,0.),alpha);
}`;

export type Look = {
  c: [number, number];
  r: number;
  floor: number;
  box: [number, number, number, number];
  ptr: [number, number];
  t: number;
  ring: number;
  pow: number;
  line: number;
  lineOn: number;
  lit: number;
  hot: number;
};

const picture = async (src: string) => createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });

export async function lightUp(canvas: HTMLCanvasElement, shoe: string, map: string) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const files = Promise.all([picture(shoe), picture(map)]);
  files.catch(() => {});
  const prog = gl.createProgram()!;
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  // Ask "finished yet?" now and then instead of making the page wait for the compiler.
  const later = gl.getExtension("KHR_parallel_shader_compile");
  while (later && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await new Promise((f) => setTimeout(f, 30));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(
      gl.getProgramInfoLog(prog),
      gl.getAttachedShaders(prog)?.map((s) => gl.getShaderInfoLog(s)),
    );
    return null;
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = new Map<string, WebGLUniformLocation | null>();
  const u = (n: string) => at.get(n) ?? at.set(n, gl.getUniformLocation(prog, n)).get(n)!;

  let have = false;
  let [w, h, dpr] = [1, 1, 1];
  const ready = files.then((list) => {
    list.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
      if (!i) gl.generateMipmap(gl.TEXTURE_2D);
      img.close();
    });
    gl.uniform1i(u("uShoe"), 0);
    gl.uniform1i(u("uMap"), 1);
    have = true;
  });

  return {
    ready,
    size(cw: number, ch: number, density: number) {
      [w, h, dpr] = [cw, ch, density];
      canvas.width = Math.round(cw * density);
      canvas.height = Math.round(ch * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(k: Look) {
      gl.uniform2f(u("uRes"), w, h);
      gl.uniform1f(u("uDpr"), dpr);
      gl.uniform2f(u("uC"), ...k.c);
      gl.uniform2f(u("uPtr"), ...k.ptr);
      gl.uniform4f(u("uBox"), ...k.box);
      gl.uniform1f(u("uR"), k.r);
      gl.uniform1f(u("uFloor"), k.floor);
      gl.uniform1f(u("uT"), k.t);
      gl.uniform1f(u("uRing"), k.ring);
      gl.uniform1f(u("uPow"), k.pow);
      gl.uniform1f(u("uLine"), k.line);
      gl.uniform1f(u("uLineOn"), k.lineOn);
      gl.uniform1f(u("uLit"), k.lit);
      gl.uniform1f(u("uHot"), k.hot);
      gl.uniform1f(u("uHave"), have ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
