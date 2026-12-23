import type { Grade } from './scenery.ts';
import type { Shake } from './fx.ts';

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const BRIGHT = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=texture2D(t,v+(vec2(float(x),float(y))-.5)*px*2.).rgb;c*=.25;float m=max(c.r,max(c.g,c.b))*.45+dot(c,vec3(.3,.5,.2))*.55;gl_FragColor=vec4(c*smoothstep(.7,.98,m),1.);}';
const BLUR = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+d*1.41).rgb+texture2D(t,v-d*1.41).rgb)*.2969;c+=(texture2D(t,v+d*3.29).rgb+texture2D(t,v-d*3.29).rgb)*.0945;c+=(texture2D(t,v+d*5.18).rgb+texture2D(t,v-d*5.18).rgb)*.0104;gl_FragColor=vec4(c,1.);}';
const FINAL = `precision mediump float;varying vec2 v;uniform sampler2D t,b1,b2;uniform vec3 tint,lift,flash;uniform float sat,vig,bloom,fa,inv,aber,zoom,desat;uniform vec2 c;
void main(){vec2 d=v-c;vec3 s=vec3(0.);
 if(zoom>.004){for(int i=0;i<8;i++){s+=texture2D(t,v-d*zoom*float(i)*.16).rgb;}s*=.125;s=mix(texture2D(t,v).rgb,s,.75);}else s=texture2D(t,v).rgb;
 if(aber>.02){vec2 o=d*aber*.012;s.r=mix(s.r,texture2D(t,v+o).r,.9);s.b=mix(s.b,texture2D(t,v-o).b,.9);}
 vec3 g=texture2D(b1,v).rgb*.8+texture2D(b2,v).rgb*1.1;g=g/(1.+g*.9);s=s+g*bloom*(1.-min(s,1.)*.82);
 s=s*tint+lift;float l=dot(s,vec3(.299,.587,.114));s=mix(vec3(l),s,sat*(1.-desat));s=mix(s,vec3(l*.72,l*.92,l*1.12),desat*.6);
 vec2 q=(v-.5)*vec2(1.,.86);s*=1.-vig*smoothstep(.3,.82,length(q));
 s=mix(s,flash,fa);if(inv>.5){float k=step(.46,l);s=mix(vec3(.98,.96,.9),vec3(.07,.02,.09),k);}
 gl_FragColor=vec4(s,1.);}`;

interface Target { fb: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number }

/** Bloom, gradasi warna, dan efek hantaman. Kembali ke kanvas 2D biasa bila WebGL tidak ada. */
export class Post {
  readonly out: HTMLCanvasElement; private gl: WebGLRenderingContext | null; private c2: CanvasRenderingContext2D | null = null;
  private progs: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> = {}; private src!: WebGLTexture; private a!: Target[]; private b!: Target[]; private w = 0; private h = 0;
  constructor(out: HTMLCanvasElement) {
    this.out = out; this.gl = out.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false });
    if (!this.gl) { this.c2 = out.getContext('2d'); return; }
    this.setup(); out.addEventListener('webglcontextlost', (e) => e.preventDefault()); out.addEventListener('webglcontextrestored', () => { this.setup(); this.w = 0; });
  }
  private setup() {
    const gl = this.gl!; const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o) ?? 'shader'); return o; };
    for (const [k, f, us] of [['bright', BRIGHT, 't px'], ['blur', BLUR, 't d'], ['final', FINAL, 't b1 b2 tint lift flash sat vig bloom fa inv aber zoom desat c']] as const) { const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); this.progs[k] = { p, u: Object.fromEntries(us.split(' ').map((n) => [n, gl.getUniformLocation(p, n)])) }; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); this.src = this.tex();
  }
  private tex() { const gl = this.gl!, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  private target(w: number, h: number): Target { const gl = this.gl!, tex = this.tex(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const fb = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return { fb, tex, w, h }; }
  private size(w: number, h: number) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.out.width = w; this.out.height = h; if (this.gl) { this.a = [0, 1].map(() => this.target(w >> 2, h >> 2)); this.b = [0, 1].map(() => this.target(w >> 3, h >> 3)); } }

  render(scene: HTMLCanvasElement, g: Grade, s: Shake, cx: number, cy: number, desat: number) {
    this.size(scene.width, scene.height);
    if (this.c2) { this.c2.drawImage(scene, 0, 0); return; }
    const gl = this.gl!; if (gl.isContextLost()) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.src); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    const pass = (k: string, to: Target | null, tex: WebGLTexture, set: (u: Record<string, WebGLUniformLocation | null>) => void) => { const q = this.progs[k]!; gl.useProgram(q.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to?.fb ?? null); gl.viewport(0, 0, to?.w ?? this.w, to?.h ?? this.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(q.u.t!, 0); set(q.u); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const [a0, a1] = this.a as [Target, Target], [b0, b1] = this.b as [Target, Target];
    pass('bright', a0, this.src, (u) => gl.uniform2f(u.px!, 1 / this.w, 1 / this.h));
    pass('blur', a1, a0.tex, (u) => gl.uniform2f(u.d!, 1 / a0.w, 0)); pass('blur', a0, a1.tex, (u) => gl.uniform2f(u.d!, 0, 1 / a0.h));
    pass('blur', b1, a0.tex, (u) => gl.uniform2f(u.d!, 1.4 / b0.w, 0)); pass('blur', b0, b1.tex, (u) => gl.uniform2f(u.d!, 0, 1.4 / b0.h)); pass('blur', b1, b0.tex, (u) => gl.uniform2f(u.d!, 2.4 / b0.w, 0)); pass('blur', b0, b1.tex, (u) => gl.uniform2f(u.d!, 0, 2.4 / b0.h));
    const n = parseInt(s.flashColor.slice(1).padEnd(6, s.flashColor.slice(1)), 16);
    pass('final', null, this.src, (u) => {
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a0.tex); gl.uniform1i(u.b1!, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, b0.tex); gl.uniform1i(u.b2!, 2);
      gl.uniform3fv(u.tint!, g.tint); gl.uniform3fv(u.lift!, g.lift); gl.uniform1f(u.sat!, g.sat); gl.uniform1f(u.vig!, g.vig); gl.uniform1f(u.bloom!, g.bloom); gl.uniform3f(u.flash!, (n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); gl.uniform1f(u.fa!, Math.min(0.75, s.flash)); gl.uniform1f(u.inv!, s.invert > 0 ? 1 : 0); gl.uniform1f(u.aber!, s.aber); gl.uniform1f(u.zoom!, s.zoom); gl.uniform1f(u.desat!, desat); gl.uniform2f(u.c!, cx, cy);
    });
  }
}
