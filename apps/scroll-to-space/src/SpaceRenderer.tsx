import { useEffect, useRef } from 'react';
import type { CityId } from './story';

const FRAG = `precision highp float;
uniform float u;      // progress 0..1
uniform float city;   // Washington, D.C. is the single launch city.
uniform float time;   // seconds, for motion
uniform vec2 res;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
  float a=hash(i),b=hash(i+vec2(1,0)),c=hash(i+vec2(0,1)),d=hash(i+vec2(1,1));
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.03;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/res;
  float aspect=res.x/res.y;
  float t=clamp(u,0.,1.);

  // ---- camera: stars parallax rises with altitude, slight sway ----
  vec2 sky_uv=uv;
  sky_uv.y+=t*0.35 + sin(time*0.05)*0.004;

  // ---- sky color: 5 clear tonal bands (color layering per chapter) ----
  vec3 c_ground=vec3(.0,.86,1.0);    // S1 electric cyan horizon
  vec3 c_flight=vec3(.05,.42,1.0);   // S2 deep sky blue
  vec3 c_strato=vec3(.09,.16,.62);   // S3 indigo
  vec3 c_meso=vec3(.04,.05,.24);     // S4 near-space navy
  vec3 c_orbit=vec3(.015,.02,.06);   // S5 space ink
  vec3 lo=mix(c_ground,c_flight,smoothstep(.0,.25,t));
  vec3 mi=mix(c_strato,c_meso,smoothstep(.4,.65,t));
  vec3 base=mix(lo,mi,smoothstep(.2,.45,t));
  base=mix(base,c_orbit,smoothstep(.62,.9,t));
  // vertical gradient inside the frame
  vec3 sky=mix(base*1.35, base*.7, smoothstep(.0,.9,uv.y));

  // ---- stars (appear with altitude) ----
  float star=step(mix(1.0,.986,t),hash(floor((gl_FragCoord.xy+vec2(0.,-t*400.))/2.5)));
  sky+=star*smoothstep(.25,1.,t)*vec3(.75,.9,1.);

  // ---- S1-S2 drifting clouds (only low) ----
  float cloudBand=(1.-smoothstep(.0,.36,t));
  vec2 cuv=vec2(uv.x*2.2+time*0.04, uv.y*3.0);
  float clouds=fbm(cuv)*fbm(cuv*.5+3.);
  clouds=smoothstep(.4,.9,clouds)*cloudBand*(1.-smoothstep(.5,.95,uv.y));
  sky=mix(sky,vec3(.95,.98,1.),clouds*.9);

  // ---- S3 stratosphere glow band ----
  float sBand=smoothstep(.22,.35,t)*(1.-smoothstep(.4,.55,t));
  float band=exp(-pow((uv.y-.62)*6.0,2.))*sBand;
  sky+=band*vec3(.2,.5,1.)*.9;

  // ---- S4 meteors (diagonal streaks) ----
  float mBand=smoothstep(.42,.5,t)*(1.-smoothstep(.62,.72,t));
  float md=0.;
  for(int i=0;i<5;i++){
    float fi=float(i);
    float seed=floor(time*0.6+fi*7.0);
    float sx=hash(vec2(seed,fi))* aspect;
    float prog=fract(time*0.6+fi*0.33);
    vec2 mp=vec2(uv.x*aspect,uv.y);
    vec2 head=vec2(sx+prog*1.2, 1.05-prog*1.3);
    vec2 dir=normalize(vec2(1.,-1.1));
    vec2 rel=mp-head;
    float along=dot(rel,dir);
    float perp=abs(dot(rel,vec2(dir.y,-dir.x)));
    float streak=smoothstep(.0,-.16,along)*smoothstep(.006,.0,perp)*smoothstep(0.,.1,along+.16);
    md+=streak;
  }
  sky+=md*mBand*vec3(1.,.95,.8)*2.0;

  // ---- S5 aurora ribbons (upper space) ----
  float aBand=smoothstep(.58,.72,t);
  float aur=sin(uv.x*7.0+time*0.4+fbm(vec2(uv.x*3.,time*.1))*4.0)*.5+.5;
  float aurRibbon=exp(-pow((uv.y-(.5+aur*.24))*5.5,2.))*aBand;
  sky+=aurRibbon*mix(vec3(.1,1.,.6),vec3(.4,.4,1.),uv.x)*1.6;
  float aur2=sin(uv.x*5.0-time*0.3+2.0)*.5+.5;
  sky+=exp(-pow((uv.y-(.62+aur2*.2))*6.0,2.))*aBand*vec3(.5,.2,.9)*.9;

  // ---- Earth body with breathing + limb glow ----
  float breathe=1.0+sin(time*0.15)*0.006;
  float r=mix(2.3,.6,smoothstep(.42,1.,t))*breathe;
  vec2 c=vec2(.5,mix(-1.35,-.4,t));
  float d=length((uv-c)/vec2(1.,1./aspect));
  float earth=1.-smoothstep(r,r+.004,d);
  float limb=smoothstep(r-.03,r,d)*(1.-smoothstep(r,r+.02,d));
  // surface with faint terrain + terminator
  float terr=fbm(uv*vec2(6.,3.)+city*2.0);
  vec3 surf=mix(vec3(.01,.05,.10),vec3(.0,.22,.34),terr);
  surf=mix(surf,vec3(.0,.16,.24),smoothstep(.4,1.,t));
  vec3 color=mix(sky,surf,earth);
  // atmosphere limb: cyan low -> magenta/pink high (high contrast pop)
  color+=limb*mix(vec3(.0,.95,1.),vec3(1.,.22,.5),smoothstep(.3,1.,t))*2.6;
  // altitude atmosphere bloom near the horizon (adds depth per layer)
  float horizon=exp(-pow((uv.y-.34)*3.2,2.));
  color+=horizon*mix(vec3(.0,.55,.9),vec3(.35,.12,.5),smoothstep(.35,.95,t))*(.35+.35*(1.-t));

  // ---- city lights on the night side (low altitude) ----
  float cityNoise=hash(floor(uv*vec2(220.,120.)));
  float lights=step(.987-city*.003,cityNoise)*(1.-smoothstep(.16,.6,t))*earth;
  color+=lights*vec3(.2,.95,1.);

  // subtle vignette for depth
  color*=1.0-0.35*pow(length(uv-.5),2.2);
  gl_FragColor=vec4(color,1.);
}`;

export function SpaceRenderer({ progress, cityId, quality }: { progress: number; cityId: CityId; quality: 'full3d' | 'degraded3d' | 'static' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ratio = quality === 'full3d' ? Math.min(devicePixelRatio, 1.5) : 1;
    const resize = () => { canvas.width = Math.floor(innerWidth * ratio); canvas.height = Math.floor(innerHeight * ratio); };
    resize();

    // ---- Canvas2D fallback (static / no webgl) ----
    const gl = quality === 'static' ? null : canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: quality === 'full3d' ? 'high-performance' : 'low-power' });
    if (!gl) {
      const context = canvas.getContext('2d'); if (!context) return;
      const w = canvas.width, h = canvas.height, p = progressRef.current;
      const g = context.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, p > .65 ? '#04060f' : p > .35 ? '#0b1a52' : '#0a5cff');
      g.addColorStop(1, p > .65 ? '#0b1024' : p > .35 ? '#12235a' : '#00e5ff');
      context.fillStyle = g; context.fillRect(0, 0, w, h);
      context.fillStyle = '#04121c'; context.beginPath();
      context.arc(w * .5, h * (1.56 - p * .3), w * 1.02, Math.PI, Math.PI * 2); context.fill();
      return;
    }

    const compile = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const vertex = compile(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    const fragment = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram()!; gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program); gl.useProgram(program);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uU = gl.getUniformLocation(program, 'u');
    const uCity = gl.getUniformLocation(program, 'city');
    const uTime = gl.getUniformLocation(program, 'time');
    const uRes = gl.getUniformLocation(program, 'res');

    const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const start = performance.now();
    let raf = 0;
    let disp = progressRef.current;   // smoothed progress for silky flow
    let last = start;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const target = progressRef.current;
      if (reduce) { disp = target; }
      else {
        // frame-rate independent critically-damped smoothing
        const k = 1 - Math.exp(-dt * 7.5);
        disp += (target - disp) * k;
        if (Math.abs(target - disp) < 0.0002) disp = target;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uU, disp);
      gl.uniform1f(uCity, 0);
      gl.uniform1f(uTime, reduce ? 0 : (now - start) / 1000);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const onResize = () => { resize(); if (reduce) draw(performance.now()); };
    addEventListener('resize', onResize);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf); removeEventListener('resize', onResize);
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vertex); gl.deleteShader(fragment);
    };
  }, [cityId, quality]);

  return <canvas className="space-canvas" ref={ref} aria-hidden="true" />;
}
