// Thirteen comic styles, 16 pages each: one small 3D story per page, shot from several angles, inked and coloured by a shader, then laid out with balloons.
import { T, G, O, at, rot, env, rng, box, cyl, cone, sph, tor, block, land, noise, fbm, M, pick, u } from "./things.js";
const gl = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }),
  qs = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
  col = (c) => new T.Color(c);
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
const cv = (w, h, f) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  f(c.getContext("2d"), w, h);
  return c;
};
/* ---------- the inking shader: a = flat colour, l = light, n = normal + depth ---------- */
const FS = `varying vec2 v;uniform sampler2D a,l,n;uniform vec2 r;uniform float s,w,sd,ex;uniform vec3 k0,k1,k2,k3,s0,s1;uniform vec2 bc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*8.7)*.08;}
float lm(vec3 c){return dot(c,vec3(.3,.6,.1));}vec3 g(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
float edge(vec2 p,float t){vec2 q=t/r;float e=0.;vec4 c=texture2D(n,p);for(int i=0;i<8;i++){float A=float(i)*.7854;vec4 o=texture2D(n,p+vec2(cos(A),sin(A))*q);float d=min(c.w,o.w);e=max(e,max(smoothstep(.35,.7,length(c.xyz-o.xyz))*step(d,80.),smoothstep(.035,.09,abs(c.w-o.w)/max(d,.5))));}return e;}
float dots(vec2 p,float z,float A,float t){p=mat2(cos(A),-sin(A),sin(A),cos(A))*p/z;vec2 f=fract(p)-.5;return smoothstep(-.06,.06,sqrt(clamp(t,0.,1.))*.72-length(f));}
float hat(vec2 p,float z,float A,float t){float x=dot(p,vec2(cos(A),sin(A)))/z+ns(p/z*.22)*1.3;return smoothstep(.12,-.12,abs(fract(x)-.5)-t*.5);}
void main(){vec2 p=v,px=v*r;float z=r.y/600.*1.;if(s==7.||s==8.)p+=(vec2(fb(px/(26.*w)),fb(px/(26.*w)+9.))-.5)*(s==8.?11.:7.)*w/r;vec4 N=texture2D(n,p);vec3 A=g(texture2D(a,p).rgb);float L=lm(texture2D(l,p).rgb),D=N.w;bool sky=D>900.;float y=v.y;vec3 S=mix(s1,s0,smoothstep(.05,.95,y)),c=A;float E=edge(p,w);float V=clamp(lm(A)*(.35+L*.95),0.,1.),an=atan(v.y-bc.y,(v.x-bc.x)*r.x/r.y),W=w*1.;
if(s==0.){float q=sky?lm(S)+(fb(px/60./W)-.5)*.35:lm(A)*L*1.25+.02;float t=step(.34,q);c=vec3(t);float m=max(A.r,max(A.g,A.b))-min(A.r,min(A.g,A.b));if(!sky&&m>.45&&A.r>A.b&&A.r>A.g*1.35)c=k2*(L>.4?1.:.55);c=mix(c,vec3(t>.5||L>.4?0.:.92),E*(t>.5?1.:.8));if(!sky&&t<.5&&q>.2)c=max(c,vec3(hat(px,5.*W,.8,.25)*.9));}
else if(s==1.){if(sky){float b=step(.5,fract(an*7.));c=mix(s0,s1,b);c=mix(c,vec3(1.),dots(px,9.*W,.4,smoothstep(.5,.0,distance(v,bc))*.7));}else{float q=L>.62?1.:L>.3?.72:.42;c=pow(A,vec3(.85))*1.12*q;c=mix(c,c*c*1.05,.5);if(L<.62)c=mix(c,c*.62,dots(px,6.*W,.78,.32));}c=mix(c,vec3(.04,.03,.07),E);}
else if(s==2.){float q=sky?lm(S):V;c=vec3(1.);if(q<.2)c=vec3(.03);else if(q<.42)c=mix(vec3(1.),vec3(.06),dots(px,5.*W,.785,.62));else if(q<.64)c=mix(vec3(1.),vec3(.1),dots(px,5.*W,.785,.24));if(sky){float d=distance(v*vec2(r.x/r.y,1.),bc*vec2(r.x/r.y,1.));c=vec3(1.);if(ex>.5){float b=h(vec2(floor(an*54.),3.));c=vec3(1.-smoothstep(.34+b*.3,.36+b*.3,d)*step(.45,b));}else c=mix(vec3(1.),vec3(.1),dots(px,5.*W,.785,smoothstep(.35,1.1,y)*.5));}c=mix(c,vec3(.03),E);}
else if(s==3.){if(sky){float f=fb(vec2(v.x*3.2+sd,y*7.+sd));c=mix(S,vec3(1.,.99,.97),smoothstep(.5,.72,f)*(.35+.65*smoothstep(.2,.8,y)));}else{float q=smoothstep(.32,.52,L);c=mix(A*vec3(.62,.7,.92),A*vec3(1.06,1.03,.95)+.03,q);c+=vec3(.12,.1,.06)*smoothstep(.72,1.,L);c=mix(c,S,smoothstep(12.,60.,D)*.7);}c=mix(c,A*.42,E*.6*step(D,60.));c=pow(c,vec3(.92));}
else if(s==4.){c=sky?mix(s1,s0,step(.55,y+.03*sin(v.x*5.+sd))):A*(L>.42?1.:.8);c=mix(c,vec3(.07,.07,.1),E);}
else if(s==5.){float q=sky?.9:L;vec3 b=sky?s0:A;float d1=distance(b,k0),d2=distance(b,k1),d3=distance(b,k2),d4=distance(b,vec3(1.));vec3 P=d1<d2&&d1<d3&&d1<d4?k0:d2<d3&&d2<d4?k1:d3<d4?k2:vec3(1.);if(sky)P=s0;vec3 lt=mix(P,vec3(1.),.78);float t=sky?.15+.75*smoothstep(1.,.0,y):q>.62?.95:.95;c=q>.62&&!sky?P:mix(lt,P,dots(px,11.*W,.5,t*.62));if(!sky&&q<.36)c=mix(c,vec3(.05,.05,.12),dots(px,11.*W,.5,.2));c=mix(c,vec3(.03,.03,.08),E);}
else if(s==6.){float q=sky?lm(S)*.35+(1.-y)*.4:V*.95+.03;c=q<.26?mix(vec3(.03,.02,.1),k0*.55,q/.26):q<.6?mix(k0*.55,k1,(q-.26)/.34):mix(k1,k2,(q-.6)/.4);if(sky)c=mix(c,k0*.8,dots(px,8.*W,.3,.25*(1.-y)));else if(L<.4)c*=1.-.55*hat(px,6.*W,2.2,.35);float m=max(A.r,max(A.g,A.b));if(!sky&&m>.95&&lm(A)>.55)c=mix(c,k3,.7);c=mix(c,vec3(.02,.01,.06),E);c+=k0*.1*smoothstep(8.,40.,D)*step(D,900.);}
else if(s==7.){float f=fb(px/(70.*W)+sd),e2=edge(p,w*2.6);vec3 b=sky?S:mix(A,vec3(1.),.16)*(L>.42?1.:.78);float t=.55+f*.75;c=1.-(1.-b)*t;c*=1.-e2*.13*(1.-E*.3);c*=1.-smoothstep(.62,.7,fb(px/(30.*W)+3.))*.06;c=mix(c,vec3(.36,.27,.24),E*.55*(.4+.6*ns(px/(4.*W))));c=mix(c,vec3(.99,.975,.94),.08+smoothstep(.62,.9,ns(px/(1.7*W)))*.16);vec2 m=min(v,1.-v)*r/(r.y*.05)+fb(px/(24.*W))*1.6-.9;c=mix(vec3(.99,.975,.94),c,smoothstep(.0,.5,min(m.x,m.y)));}
else if(s==8.){vec3 P=vec3(.955,.935,.885);float f=fb(px/(60.*W)+sd),far=smoothstep(5.,55.,D);float q=sky?1.-smoothstep(.72,1.,f+y*.12)*.35:mix(clamp(lm(A)*.55+L*.45,0.,1.),.92,far);q=q+(f-.5)*.35;q=q<.3?.08:q<.5?.3+f*.12:q<.72?.6+f*.12:.97;if(!sky)q=mix(q,.95,far*.75);c=mix(vec3(.09,.09,.11),P,q);c=mix(c,vec3(.07),E*(1.-far*.85)*(.45+.55*ns(px/(7.*W))));float m=A.r-max(A.g,A.b);if(!sky&&m>.3)c=mix(c,vec3(.72,.16,.12),.85*(1.-far));c*=.965+.05*ns(px/(1.5*W));}
else if(s==9.){vec3 P=vec3(.94,.885,.755);vec3 b=sky?S:A*(L>.42?1.:.74);vec2 o=vec2(1.7,-1.2)*W/r;vec3 b2=sky?S:g(texture2D(a,p+o).rgb)*(L>.42?1.:.74);vec3 C=1.-vec3(b.r,b2.g,b.b);float K=min(C.r,min(C.g,C.b))*.6;C-=K;c=P;c*=mix(vec3(1.),vec3(.25,.62,.78),dots(px,5.5*W,.26,C.r));c*=mix(vec3(1.),vec3(.85,.3,.42),dots(px,5.5*W,1.3,C.g));c*=mix(vec3(1.),vec3(.97,.82,.25),dots(px,5.5*W,.0,C.b));c*=1.-.8*dots(px,5.5*W,.785,K);c=mix(c,vec3(.13,.11,.12),E*(.75+.25*ns(px/(2.*W))));c*=.93+.1*fb(px/(40.*W));}
else if(s==10.){float q=sky?.18+.5*smoothstep(.62,.0,distance(v,bc))+(fb(px/(80.*W)+sd)-.5)*.3:V*.9;vec3 b=sky?mix(s0,s1,q):mix(vec3(lm(A)),A,.55)*(.25+L*.95);c=b;float t=1.-q;if(t>.42)c*=1.-.72*hat(px,5.*W,.7,(t-.42)*.9);if(t>.62)c*=1.-.75*hat(px,5.*W,2.3,(t-.62)*1.2);if(t>.8)c*=.35;c=mix(c,vec3(.02,.015,.02),E);if(!sky&&A.r>.95&&A.g>.6)c=vec3(1.,.72,.3);}
else if(s==11.){float q=lm(A);vec3 b=sky?s0:q>.78?k3:q>.55?k2:q>.33?k1:k0;c=sky?b:(L>.42?b:mix(b,k0,.32));if(sky)c=mix(s0,s1,step(distance(v*vec2(r.x/r.y,1.),vec2(bc.x*r.x/r.y,.66)),.17));c*=.975+.045*h(px);}
else{float q=smoothstep(.2,.75,L),f=fb(px/(34.*W)+sd);if(sky){float o=fb(vec2(v.x*2.6+sd,y*5.));c=mix(S,k3,smoothstep(.48,.78,o)*.75);c+=step(.9975,h(floor(px/(3.*W))))*.8*smoothstep(.4,1.,y);}else{c=mix(A*k0*1.5,A*vec3(1.12,1.04,.92),q);float rm=pow(1.-abs(N.z*2.-1.),2.5);c+=k2*rm*.35;c*=.88+f*.26;c=mix(c,s1,smoothstep(12.,60.,D)*.75);}c=mix(c,vec3(.1,.06,.16),E*.85);}
gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const nd = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader:
      "varying vec3 n;varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;d=-p.z;gl_Position=projectionMatrix*p;}",
    fragmentShader: "varying vec3 n;varying float d;void main(){vec3 q=normalize(n);gl_FragColor=vec4(q*.5+.5,d);}",
  }),
  lam = new T.MeshLambertMaterial({ color: "#ffffff", side: T.DoubleSide });
function panel(s, c, W, H, st, P, o = {}) {
  const q = 1.5,
    w = Math.round(W * q),
    h = Math.round(H * q),
    t = () =>
      new T.WebGLRenderTarget(w, h, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }),
    [a, l, n] = [t(), t(), t()];
  c.aspect = W / H;
  c.updateProjectionMatrix();
  gl.setSize(w, h);
  const go = (r, m, k) => {
    s.overrideMaterial = m;
    gl.setRenderTarget(r);
    gl.setClearColor(k, 1);
    gl.clear();
    gl.render(s, c);
  };
  const ls = s.userData.lights;
  ls.forEach((x) => (x.visible = true));
  go(a, null, "#ffffff");
  go(l, lam, "#ffffff");
  gl.setRenderTarget(n);
  gl.setClearColor("#000", 1000);
  s.overrideMaterial = nd;
  gl.clear();
  n.texture.needsUpdate = false;
  const bg = new T.Mesh(new T.SphereGeometry(180, 8, 6), new T.MeshBasicMaterial());
  gl.render(s, c);
  const m = new T.ShaderMaterial({
      uniforms: {
        a: { value: a.texture },
        l: { value: l.texture },
        n: { value: n.texture },
        r: { value: new T.Vector2(w, h) },
        s: { value: st },
        w: { value: q * (P.lw || 1.4) },
        sd: { value: o.sd || 0 },
        ex: { value: o.ex ? 1 : 0 },
        bc: { value: new T.Vector2(o.bx ?? 0.5, o.by ?? 0.55) },
        ...Object.fromEntries(
          ["k0", "k1", "k2", "k3", "s0", "s1"].map((k, i) => {
            const x = col(P.k[i] || "#ffffff");
            return [k, { value: new T.Vector3(...["r", "g", "b"].map((j) => Math.pow(x[j], 1 / 2.2))) }];
          }),
        ),
      },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: FS,
    }),
    S = new T.Scene();
  S.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
  gl.setRenderTarget(null);
  gl.render(S, qs);
  const z = cv(W, H, (x) => {
    x.imageSmoothingQuality = "high";
    x.drawImage(gl.domElement, 0, 0, W, H);
  });
  a.dispose();
  l.dispose();
  n.dispose();
  m.dispose();
  return z;
}
/* ---------- places. Each returns { set, hero height, night } with the hero at the centre ---------- */
const K = (c, d) => [c, d || c, "#d8402f", "#f4ead6", "#3a3340"],
  gr = (a = "#5f9a4f", b = "#7fb45f") => [a, b, "#d8402f", "#f4ead6", "#6a4a38"];
const HERO = {
  cloak: () => O.cloak(["#c23a2e", "#c23a2e", "#e0a030", "#f0c8a0", "#4a3428"]),
  robot: () => O.robot(["#d9a23a", "#e8e0cc", "#e04a3a", "#5a7a8a", "#4a5560"]),
  cat: () => O.cat(["#e08a3a", "", "#e04a5a", "#fff0dc", ""]),
  bear: () => O.bear(["#a5714a", "", "", "#ecd0a4", ""]),
  bunny: () => O.bunny(["#f2ead8", "", "#e07a8a", "#ffffff", ""]),
  duck: () => O.duck(["#f4cc3a", "", "#e8782a", "", ""]),
  car: () => at(O.car(["#d03a30", "#e8b040", "#ffe9a0", "#cfe4ea", "#26262e"]), 0, 0, 0, 1, -0.5),
  rocket: () => O.rocket(["#d8402f", "#8ac8e0", "#e8b040", "#f4f0e4", "#444"]),
  boat: () => O.boat(["#a8482e", "", "#e8b040", "#f8f2e2", "#5a4030"]),
};
const PL = {
  city: (r) => {
    const g = G(land(60, 60, () => 0, "#8a8f98"));
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const w = u(2, 3),
          h = u(4, 12);
        g.add(
          at(
            block(
              w,
              h,
              2.7,
              pick(["#b9a58c", "#8fa0ae", "#c98a6a", "#6f7f92", "#d8c8a8"]),
              pick(["#ffe9a0", "#e8f2f8"]),
              0.5,
              0,
            ),
            s * (3.4 + w / 2),
            0,
            4 - i * 2.9,
          ),
        );
      }
    for (let i = 0; i < 5; i++) g.add(at(box(0.25, 0.02, 1.4, "#f4f0e0"), 0, 0.01, 3 - i * 3));
    g.add(
      at(O.lamp(K("#444")), -2.6, 0, 1, 1.3),
      at(O.car(["#3a6ea8", "", "#ffe9a0", "#dfe9ee", "#22222a"]), 2.2, 0, -3, 0.9, 1.57),
    );
    return g;
  },
  roof: (r) => {
    const g = G(
      at(box(9, 12, 7, "#a88a72"), 0, -12),
      at(box(9, 0.5, 0.2, "#c8b090"), 0, 0, -3.4),
      at(cyl(0.7, 0.7, 1.5, "#8a6a50"), -2.8, 0.5, -2),
      at(cone(0.85, 0.6, "#6a4a3a"), -2.8, 2, -2),
      at(box(1, 0.8, 0.8, "#b0b6ba"), 2.6, 0, -2),
    );
    for (let i = 0; i < 30; i++) {
      const h = u(6, 17);
      g.add(
        at(
          block(u(2.4, 4), h, u(2.4, 4), pick(["#8fa0ae", "#6f7f92", "#a89a8a", "#59677a"]), "#ffe9a0", 0.5, 0),
          u(-22, 22),
          -12,
          u(-34, -9),
        ),
      );
    }
    return g;
  },
  desert: (r) => {
    const g = G(
      land(
        70,
        60,
        (x, z) =>
          (Math.sin(x * 0.5 + fbm(x * 0.2, z * 0.2) * 5) * 0.18 +
            Math.max(0, fbm(x * 0.13, z * 0.13, 7) - 0.56) * (z < -7 ? 26 : 0)) *
          Math.min(1, Math.hypot(x, z) / 5),
        "#e0a860",
      ),
    );
    for (let i = 0; i < 9; i++) g.add(at(O.cactus(gr()), pick([-1, 1]) * u(1.8, 9), 0, u(-9, 2), u(0.6, 1.2), u(0, 3)));
    return g;
  },
  forest: (r) => {
    const g = G(
      land(60, 50, (x, z) => (fbm(x * 0.2, z * 0.2) - 0.5) * 0.5 * Math.min(1, Math.hypot(x, z) / 4), "#8fb068"),
    );
    for (let i = 0; i < 70; i++) {
      const x = u(-14, 14),
        z = u(-20, 2);
      if (Math.abs(x) < 1.5 && z > -7) continue;
      g.add(
        at(
          O[i % 3 ? "pine" : "tree"](gr(pick(["#3f7a4a", "#2f6a4a", "#5a8a4a"]), "#5f9a55")),
          x,
          -0.1,
          z,
          u(1.2, 2.3),
          u(0, 3),
        ),
      );
    }
    for (let i = 0; i < 7; i++)
      g.add(at(O.mushroom(["#d8402f", "", "", "#f8f0e0", ""]), u(-3, 3), 0, u(-2, 2.5), u(0.2, 0.45)));
    return g;
  },
  sea: (r) => {
    const g = G(
      land(
        90,
        80,
        (x, z) => Math.sin(x * 0.8 + fbm(x * 0.3, z * 0.3) * 6) * 0.12 + Math.sin(z * 1.1 + x * 0.3) * 0.1,
        "#4f8fb0",
      ),
      at(O.tower(["#d8402f", "#f4f0e4", "#d8402f", "#f8f4ea", "#3a4050"]), 5.5, 0.6, -9, 1.7),
      at(sph(2.4, "#8a8a80"), 5.5, -1.2, -9),
      at(sph(1.4, "#8a8a80"), -7, -0.8, -12),
    );
    for (let i = 0; i < 5; i++) g.add(at(O.cloud(K("#fff", "#fff")), u(-12, 12), u(4, 7), u(-24, -14), 1.8));
    return g;
  },
  mount: (r) => {
    const g = G(
      land(
        80,
        60,
        (x, z) => {
          const d = Math.max(0, -z - 6);
          return (
            fbm(x * 0.14, z * 0.14, 3) * Math.min(9, d * 0.75) -
            0.1 +
            (fbm(x * 0.4, z * 0.4) - 0.5) * 0.5 * Math.min(1, Math.hypot(x, z) / 4)
          );
        },
        "#fff",
        { nx: 80, nz: 60, col: (y) => (y > 3.4 ? "#f6f6f4" : y > 1.6 ? "#9a8f88" : "#9ab070") },
      ),
    );
    for (let i = 0; i < 26; i++) {
      const x = u(-12, 12),
        z = u(-9, 1);
      if (Math.abs(x) < 1.4) continue;
      g.add(at(O.pine(gr("#3f7a5a", "#5a9a68")), x, -0.1, z, u(0.7, 1.5)));
    }
    return g;
  },
  castle: (r) =>
    G(
      land(60, 60, (x, z) => (fbm(x * 0.2, z * 0.2) - 0.5) * 0.4 - Math.max(0, Math.abs(x) - 9) * 0.2, "#8aa068"),
      at(O.tower(["#5a5f8a", "#c8beb0", "#d8402f", "#c8beb0", "#3a3440"]), -2.8, 0, -7, 2),
      at(O.tower(["#5a5f8a", "#c8beb0", "#d8402f", "#c8beb0", "#3a3440"]), 2.8, 0, -7, 2.1),
      at(O.tower(["#5a5f8a", "#c8beb0", "#d8402f", "#c8beb0", "#3a3440"]), 0.4, 1.5, -10, 2.7),
      at(box(5, 3, 1, "#b8aea0"), 0, 0, -7.4),
      at(rot(cyl(0.8, 0.8, 0.3, "#4a3830"), 1.571, 0, 0), 0, 1.1, -6.9),
      at(box(1.6, 1.1, 0.3, "#4a3830"), 0, 0, -6.75),
      Array.from({ length: 12 }, () =>
        at(O.cypress(gr("#4a6a4a", "#4a6a4a")), pick([-1, 1]) * u(1.7, 8), 0, u(-5, 1), u(0.7, 1.2)),
      ),
    ),
  room: (r) =>
    G(
      at(box(9, 0.1, 8, "#c89a6a"), 0, -0.1),
      at(box(9, 5, 0.2, "#9ab8b0"), 0, 0, -3.4),
      at(box(0.2, 5, 8, "#b8ccc0"), -4.3),
      at(box(1.8, 1.7, 0.08, "#dff2f8"), 1, 1.9, -3.28),
      at(box(2, 0.1, 0.2, "#f4ead6"), 1, 1.8, -3.2),
      at(O.shelf(["#d8402f", "#8a5a3a", "#e8b040", "#c8a47a", "#3a5a7a"]), -2.8, 0, -3, 1.4),
      at(O.sofa(["#3f7a8a", "#e8b040", "#d8402f", "", ""]), 2.3, 0, -2.4, 1.15),
      at(O.lamp(K("#333")), -1.3, 0, -2.9, 1.35),
      at(O.plant(gr()), 3.7, 0, -0.3, 1.3),
      at(cyl(1.9, 1.9, 0.03, "#d8785a"), 0, 0, 0.1),
    ),
  moon: (r) => {
    const g = G(
      land(
        60,
        60,
        (x, z) => {
          let y = (fbm(x * 0.3, z * 0.3) - 0.5) * 0.3;
          for (const [a, b, q] of [
            [-3, -3, 1.6],
            [4, -6, 2.4],
            [2.6, 0.6, 0.9],
            [-7, -9, 3],
          ]) {
            const d = Math.hypot(x - a, z - b) / q;
            y += d < 1 ? -0.35 * (1 - d * d) : 0.25 * Math.exp(-(d - 1) * 5);
          }
          return y;
        },
        "#c8c4b8",
      ),
      at(sph(3.6, "#4f8fb0"), -5, 7, -24),
      at(tor(5.4, 0.4, "#e0b060"), -5, 7, -24),
    );
    g.children[2].rotation.x = 1.25;
    g.add(
      at(O.rocket(["#d8402f", "#8ac8e0", "#e8b040", "#f4f0e4", ""]), 2.7, 0, -3.4, 1.5),
      at(cyl(0.02, 0.02, 1.5, "#ddd"), -1.6, 0, -0.7),
      at(box(0.8, 0.5, 0.03, "#d8402f"), -1.2, 1, -0.7),
    );
    return g;
  },
  village: (r) => {
    const g = G(
      land(
        60,
        50,
        (x, z) =>
          (fbm(x * 0.15, z * 0.15) - 0.5) * 1.2 * Math.min(1, Math.hypot(x, z) / 6) + Math.max(0, -z - 10) * 0.16,
        "#a8c078",
      ),
    );
    const c = ["#c8553d", "#4f7a8a", "#d8a040", "#7a5a8a", "#5a8a6a"];
    [
      [-3, -3],
      [2.9, -4],
      [-5.8, -7],
      [5.8, -8],
      [0.6, -10],
      [-2.2, -13],
      [4, -14],
    ].forEach(([x, z], i) =>
      g.add(at(O.house([c[i % 5], "#e8f2f4", "#6a4a38", "#f4ead6", "#8a7a70"]), x, 0, z, 1.7, u(-0.5, 0.5))),
    );
    for (let i = 0; i < 16; i++) g.add(at(O.tree(gr()), pick([-1, 1]) * u(2, 10), 0, u(-14, 1.5), u(1, 1.8)));
    return g;
  },
  ruin: (r) =>
    G(
      land(60, 60, (x, z) => (fbm(x * 0.25, z * 0.25) - 0.5) * 0.5 * Math.min(1, Math.hypot(x, z) / 4), "#c8b088"),
      [0, 1, 2, 3, 4].map((i) =>
        [-1, 1].map((s) =>
          at(O.column(["", "", "", "#ddd0b8", ""]), s * 2.4, 0, 1 - i * 2.6, i === 2 && s > 0 ? 0.7 : 1.5),
        ),
      ),
      at(O.arch(["#d0c0a0"]), 0, 0, -11.6, 2.6),
      at(O.stairs(["#c8b898", "", "", "#d8c8a8", ""]), 0, 0, -8.6, 1.4),
      at(rot(cyl(0.4, 0.45, 2.4, "#ddd0b8"), 0, 0.4, 1.5), 3.6, 0.4, 1.4),
      [
        [-4.5, -5],
        [5, -7],
        [-5, 0],
      ].map(([x, z]) => at(O.cypress(gr("#4f7a4a", "#4f7a4a")), x, 0, z, 1.7)),
    ),
};
const LK = {
  // style → line weight, colours [four, sky top, sky bottom] sets, heroes, places
  黑色美漫: {
    s: 0,
    lw: 1.7,
    k: [
      ["#000", "#000", "#c8201c", "#fff", "#111111", "#8a8a8a"],
      ["#000", "#000", "#e0a81c", "#fff", "#0a0a0a", "#5a5a5a"],
    ],
    h: ["cloak", "car", "cat"],
    p: ["city", "roof", "ruin", "city", "room"],
    cap: 1,
  },
  英雄美漫: {
    s: 1,
    lw: 2,
    k: [
      ["", "", "", "", "#ffd23a", "#ff9a2a"],
      ["", "", "", "", "#4ab4f0", "#8ad8ff"],
      ["", "", "", "", "#ff5a4a", "#ffb03a"],
    ],
    h: ["robot", "rocket", "cloak", "car"],
    p: ["roof", "city", "moon", "desert"],
    fx: 1,
    sl: 1,
  },
  黑白日漫: {
    s: 2,
    lw: 1.35,
    k: [["", "", "", "", "#dddddd", "#ffffff"]],
    h: ["cat", "cloak", "robot", "bunny"],
    p: ["village", "city", "forest", "room", "roof", "mount"],
    fx: 1,
    sl: 1,
  },
  治愈动画: {
    s: 3,
    lw: 1,
    k: [
      ["", "", "", "", "#5aa8e0", "#d8eef4"],
      ["", "", "", "", "#f0a080", "#fbe4c0"],
      ["", "", "", "", "#4f8ad0", "#bfe4f0"],
    ],
    h: ["cat", "bunny", "bear", "boat", "duck"],
    p: ["village", "sea", "mount", "forest"],
    one: 1,
  },
  欧漫清线: {
    s: 4,
    lw: 1.25,
    k: [
      ["", "", "", "", "#a8d8ea", "#d4ecf2"],
      ["", "", "", "", "#f4d8a0", "#f8e8c8"],
      ["", "", "", "", "#6a8ab8", "#94b0d0"],
    ],
    h: ["cloak", "car", "boat", "rocket", "duck"],
    p: ["desert", "village", "sea", "moon", "ruin", "city"],
    cap: 1,
  },
  波普半调: {
    s: 5,
    lw: 2.4,
    k: [
      ["#e8282c", "#ffd51f", "#1f8fd8", "", "#ffd51f", ""],
      ["#e8282c", "#ffd51f", "#1f8fd8", "", "#3fc0e8", ""],
      ["#ff4f8a", "#ffe04a", "#2f5fd8", "", "#ff8ab4", ""],
    ],
    h: ["car", "robot", "duck", "rocket", "cat"],
    p: ["city", "room", "desert", "moon"],
    fx: 1,
    big: 1,
  },
  赛博朋克漫画: {
    s: 6,
    lw: 1.5,
    k: [
      ["#d81f8a", "#2fd8e8", "#f8f0a0", "#ffe04a", "#1a1040", "#7a1a8a"],
      ["#6a2fd8", "#ff5a7a", "#ffe8a0", "#4affd8", "#0a1040", "#5a2aa0"],
      ["#0f8a9a", "#ff8a3a", "#fff0c0", "#ff4a8a", "#04202a", "#0f5a6a"],
    ],
    h: ["robot", "cloak", "car", "cat"],
    p: ["city", "roof", "city", "roof", "room"],
    cap: 1,
    sl: 1,
  },
  水彩绘本: {
    s: 7,
    lw: 1.1,
    k: [
      ["", "", "", "", "#a8d0e4", "#f4e8d0"],
      ["", "", "", "", "#f4c8a0", "#fbeed8"],
      ["", "", "", "", "#c8c0e0", "#f4e4e4"],
    ],
    h: ["bear", "bunny", "duck", "cat", "boat"],
    p: ["forest", "village", "sea", "mount", "room"],
    one: 1,
    book: 1,
  },
  水墨国漫: {
    s: 8,
    lw: 1.7,
    k: [["", "", "", "", "", ""]],
    h: ["cloak", "boat", "cat"],
    p: ["mount", "sea", "forest", "ruin", "castle"],
    ink: 1,
  },
  旧报纸连环画: {
    s: 9,
    lw: 1.3,
    k: [
      ["", "", "", "", "#8ac0d0", "#e8dcb0"],
      ["", "", "", "", "#f0c060", "#f4e4b0"],
      ["", "", "", "", "#e89a80", "#f4dcb0"],
    ],
    h: ["duck", "cat", "car", "bear", "robot", "boat"],
    p: ["village", "city", "desert", "room", "sea"],
    strip: 1,
  },
  暗黑奇幻: {
    s: 10,
    lw: 1.6,
    k: [
      ["", "", "", "", "#1a1018", "#a8482a"],
      ["", "", "", "", "#0c1420", "#5a7a90"],
      ["", "", "", "", "#14101f", "#7a4a90"],
    ],
    h: ["cloak", "cat", "cloak"],
    p: ["castle", "ruin", "forest", "mount"],
    cap: 1,
    goth: 1,
  },
  扁平极简漫画: {
    s: 11,
    lw: 1,
    k: [
      ["#1f2f4a", "#e0563f", "#f2b84b", "#f7eeda", "#9fd0c8", "#f7eeda"],
      ["#3a2a4a", "#e8698a", "#f8b8a0", "#fdf0e4", "#f4d468", "#ffffff"],
      ["#17383a", "#2f8a7a", "#f0a050", "#f8f0dc", "#f4c8b0", "#e8604a"],
      ["#22223a", "#5a6ad0", "#a8b8f0", "#ffffff", "#f8d8c8", "#f07a5a"],
    ],
    h: ["cat", "duck", "bear", "car", "boat", "rocket"],
    p: ["desert", "sea", "village", "moon", "mount"],
    flat: 1,
  },
  奇幻彩漫: {
    s: 12,
    lw: 1.2,
    k: [
      ["#6a4ab0", "", "#ffb870", "#ffc8d8", "#3a3a90", "#f08aa0"],
      ["#2f5a9a", "", "#8affe0", "#d8fff0", "#123a6a", "#3fb0a8"],
      ["#8a3a5a", "", "#ffd870", "#ffe8b0", "#7a2a6a", "#ffa060"],
    ],
    h: ["cloak", "bunny", "rocket", "boat", "robot"],
    p: ["castle", "mount", "moon", "forest", "sea"],
    cap: 1,
  },
};
const TX = [
  {
    say: [
      "…",
      "Let's go.",
      "Over there!",
      "Wait—",
      "Did you hear that?",
      "Finally.",
      "Something's off.",
      "Just five more minutes.",
      "It's beautiful.",
      "Not again.",
    ],
    fx: ["BOOM!", "WHOOSH", "KRAK!", "ZAP!", "THUD!", "VROOM"],
    cap: [
      "11 P.M.",
      "The next day.",
      "Long ago...",
      "Meanwhile...",
      "Across the city.",
      "It had been raining for days.",
    ],
    book: [
      "They walked until the path ended.",
      "Nobody else was awake yet.",
      "The wind smelled of rain.",
      "And that was how it began.",
    ],
  },
  {
    say: [
      "……",
      "走吧。",
      "在那边！",
      "等等——",
      "你听见了吗？",
      "终于到了。",
      "有点不对劲。",
      "再睡五分钟。",
      "真好看。",
      "又来了。",
    ],
    fx: ["轰！", "嗖——", "咔嚓！", "砰！", "哗啦", "呼——"],
    cap: ["夜里十一点。", "第二天。", "很久以前……", "与此同时。", "城市的另一头。", "雨下了好几天。"],
    book: ["它们一直走，走到路的尽头。", "这时候别人都还没醒。", "风里有雨的味道。", "故事就是这样开始的。"],
  },
];
const LAY = [
  [
    [0, 0, 1, 0.4],
    [0, 0.4, 0.5, 0.3],
    [0.5, 0.4, 0.5, 0.3],
    [0, 0.7, 1, 0.3],
  ],
  [
    [0, 0, 0.56, 0.62],
    [0.56, 0, 0.44, 0.31],
    [0.56, 0.31, 0.44, 0.31],
    [0, 0.62, 1, 0.38],
  ],
  [
    [0, 0, 1, 0.33],
    [0, 0.33, 1, 0.34],
    [0, 0.67, 1, 0.33],
  ],
  [
    [0, 0, 0.5, 0.3],
    [0.5, 0, 0.5, 0.3],
    [0, 0.3, 1, 0.42],
    [0, 0.72, 0.42, 0.28],
    [0.42, 0.72, 0.58, 0.28],
  ],
  [
    [0, 0, 1, 0.64],
    [0, 0.64, 0.34, 0.36],
    [0.34, 0.64, 0.33, 0.36],
    [0.67, 0.64, 0.33, 0.36],
  ],
  [
    [0, 0, 0.4, 0.36],
    [0.4, 0, 0.6, 0.36],
    [0, 0.36, 0.62, 0.32],
    [0.62, 0.36, 0.38, 0.64],
    [0, 0.68, 0.62, 0.32],
  ],
];
export const NS = Object.keys(LK),
  N16 = 16;
export async function draw(a, k) {
  const P = LK[NS[a]],
    r = (env.r = rng(a * 131 + k * 17 + 5)),
    zh = k % 2,
    X = TX[zh],
    hn = P.h[(k * 3 + (k >> 2)) % P.h.length],
    pn = P.p[(k + (k >> 2)) % P.p.length],
    place =
      hn === "boat"
        ? "sea"
        : hn === "rocket" && pn === "room"
          ? "moon"
          : pn === "sea" && hn !== "duck" && hn !== "boat"
            ? "village"
            : pn,
    kk = P.k[k % P.k.length];
  env.puff = 0.1;
  env.seg = 1;
  env.mat = (c, o) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, vertexColors: !!o.vc });
  const s = new T.Scene(),
    hero = HERO[hn](),
    set = PL[P.s === 4 && place === "city" ? "village" : place](r);
  set.traverse((m) => {
    if (m.isMesh && Array.isArray(m.material))
      m.material = m.material.map((q) => new T.MeshBasicMaterial({ color: q.map ? "#ffffff" : q.color, map: q.map }));
  });
  s.add(set, hero);
  const hh = new T.Box3().setFromObject(hero).getSize(new T.Vector3()).y,
    ls = [new T.AmbientLight("#ffffff", 0.75), new T.DirectionalLight("#ffffff", 2.6)];
  ls[1].position.set(pick([-6, 6]), 9, 6);
  ls[1].castShadow = true;
  Object.assign(ls[1].shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 });
  ls[1].shadow.mapSize.set(2048, 2048);
  ls[1].shadow.normalBias = 0.04;
  ls[1].shadow.bias = -0.0005;
  s.add(...ls);
  s.userData.lights = ls;
  const C = (x, y, z, tx, ty, tz, f = 38) => {
      const c = new T.PerspectiveCamera(f, 1, 0.1, 300);
      c.position.set(x, y, z);
      c.lookAt(tx, ty, tz);
      return c;
    },
    sd = pick([-1, 1]),
    shot = {
      wide: () => C(sd * 2.5, 2.4 + r() * 1.4, 11, 0, 1.9, -3, 40),
      mid: () => C(sd * 1.7, hh * 0.75, hh * 1.75 + 2.6, sd * -0.15, hh * 0.55, 0, 34),
      close: () => C(sd * -0.7, hh * 0.85, hh * 0.9 + 1.15, 0, hh * 0.76, 0, 32),
      low: () => C(sd * -1.3, 0.28, hh * 1.3 + 2.1, 0, hh * 0.72, -0.6, 48),
      back: () => C(sd * 1.1, hh * 1.05, -hh - 3.4, 0, hh * 0.6, 4, 46),
      high: () => C(sd * 2.4, 6.4, 6.4, 0, 0.5, -0.6, 36),
      side: () => C(sd * (hh + 3.4), hh * 0.7, 0.6, 0, hh * 0.55, -0.5, 36),
      far: () => C(-sd * 4.5, 1.1, 8.5, 0, 1.6, -2.5, 44),
    },
    seq = [
      ["wide", "mid", "close", "low", "far"],
      ["low", "close", "side", "wide", "mid"],
      ["far", "close", "mid", "high", "low"],
      ["mid", "wide", "close", "side", "high"],
      ["high", "mid", "low", "close", "wide"],
    ][k % 5];
  const land1 = P.strip || (P.one && k % 2),
    W = P.strip ? 1260 : land1 ? 1200 : 900,
    H = P.strip ? 720 : land1 ? 900 : 1200,
    paper =
      P.s === 8
        ? "#f4efe2"
        : P.s === 9
          ? "#efe2c1"
          : P.s === 0 || P.goth
            ? "#0b0a0b"
            : P.s === 6
              ? "#0a0614"
              : "#fffdf8",
    ink = P.s === 0 || P.goth || P.s === 6 ? "#0b0a0b" : "#121014",
    cs = { k: kk, lw: P.lw },
    out = cv(W, H, (x) => {
      x.fillStyle = paper;
      x.fillRect(0, 0, W, H);
    }),
    x = out.getContext("2d"),
    zf = zh
      ? P.ink
        ? "'Ma Shan Zheng'"
        : "'Noto Sans SC'"
      : P.s === 9
        ? "'Special Elite'"
        : P.goth
          ? "'Noto Serif SC'"
          : "'Comic Neue'";
  const say = (t, X0, Y0, tx, ty, z = 25) => {
      x.font = `700 ${z}px ${zf}`;
      const w = x.measureText(t).width / 2 + z * 1.05,
        h = z * 1.25;
      X0 = Math.max(w + 10, Math.min(W - w - 10, X0));
      Y0 = Math.max(h + 10, Y0);
      const f = P.s === 0 || P.goth ? "#f8f4ea" : "#ffffff";
      x.fillStyle = f;
      x.strokeStyle = ink;
      x.lineWidth = P.flat ? 0 : 3;
      x.beginPath();
      x.ellipse(X0, Y0, w, h, 0, 0, 7);
      if (!P.flat) x.stroke();
      x.beginPath();
      const an = Math.atan2(ty - Y0, tx - X0),
        ln = Math.min(h * 2.3, Math.hypot(tx - X0, ty - Y0));
      x.moveTo(X0 + Math.cos(an - 0.5) * w * 0.55, Y0 + Math.sin(an - 0.5) * h * 0.8);
      x.lineTo(X0 + Math.cos(an) * ln, Y0 + Math.sin(an) * ln);
      x.lineTo(X0 + Math.cos(an + 0.5) * w * 0.55, Y0 + Math.sin(an + 0.5) * h * 0.8);
      if (!P.flat) x.stroke();
      x.fill();
      x.beginPath();
      x.ellipse(X0, Y0, w, h, 0, 0, 7);
      x.fill();
      x.fillStyle = "#141114";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(t, X0, Y0 + 1);
    },
    cap = (t, X0, Y0, z = 21) => {
      x.font = `700 ${z}px ${zf}`;
      x.textAlign = "left";
      x.textBaseline = "middle";
      const w = x.measureText(t).width + z * 1.3;
      x.fillStyle =
        P.s === 0 ? "#f8f4ea" : P.goth ? "#d8c8a0" : P.s === 6 ? "#ffe04a" : P.s === 4 ? "#fff3c4" : "#ffe9a8";
      x.fillRect(X0, Y0, w, z * 1.9);
      x.strokeStyle = ink;
      x.lineWidth = 2.5;
      x.strokeRect(X0, Y0, w, z * 1.9);
      x.fillStyle = "#141114";
      x.fillText(t, X0 + z * 0.65, Y0 + z);
    },
    boom = (t, X0, Y0, z, an) => {
      x.save();
      x.translate(X0, Y0);
      x.rotate(an);
      x.font = zh ? `900 ${z * 0.92}px 'Noto Sans SC'` : `${z * 1.15}px Bangers`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.lineJoin = "round";
      x.strokeStyle = P.s === 2 ? "#fff" : "#141014";
      x.lineWidth = z * 0.26;
      x.strokeText(t, z * 0.05, z * 0.06);
      x.strokeStyle = P.s === 2 ? "#111" : "#fff";
      x.lineWidth = z * 0.1;
      x.strokeText(t, 0, 0);
      x.fillStyle = P.s === 2 ? "#111" : pick(["#ff3b2f", "#ffd51f", "#ffffff"]);
      x.fillText(t, 0, 0);
      x.restore();
    };
  const put = (n, X0, Y0, w, h, o = {}) => {
    const c = shot[n](),
      i = panel(s, c, Math.max(8, Math.round(w)), Math.max(8, Math.round(h)), P.s, cs, {
        sd: k * 3.1 + X0 * 0.01,
        bx: 0.5,
        by: 0.5,
        ...o,
      });
    x.save();
    if (o.clip) {
      x.beginPath();
      o.clip.forEach(([a, b], j) => x[j ? "lineTo" : "moveTo"](a, b));
      x.closePath();
      x.clip();
    }
    x.drawImage(i, X0, Y0);
    x.restore();
    if (o.clip && o.line) {
      x.beginPath();
      o.clip.forEach(([a, b], j) => x[j ? "lineTo" : "moveTo"](a, b));
      x.closePath();
      x.strokeStyle = ink;
      x.lineWidth = o.line;
      x.stroke();
    }
  };
  if (P.big && k % 4 !== 3) {
    put(["low", "mid", "close", "side"][k % 4], 0, 0, W, H, { by: 0.45 });
    boom(X.fx[k % 6], W * 0.5, H * (k % 2 ? 0.16 : 0.86), zh ? 170 : 190, -0.12);
    if (k % 3 === 0) say(X.say[(k * 3 + a) % 10], W * 0.3, H * 0.3, W * 0.5, H * 0.5, 34);
  } else if (P.book) {
    const h = land1 ? H * 0.8 : H * 0.78;
    put(seq[k % 3], 30, 26, W - 60, h - 26);
    x.font = `700 ${zh ? 30 : 32}px ${zh ? "'Noto Serif SC'" : "'Comic Neue'"}`;
    x.fillStyle = "#4a3b34";
    x.textAlign = "center";
    x.fillText(X.book[((k * 3) >> 1) % 4], W / 2, h + (H - h) * 0.5);
  } else if (P.one) {
    if (k % 3 === 2) {
      const h = (H - 36) / 2;
      put(seq[0], 12, 12, W - 24, h);
      put(seq[1], 12, 24 + h, W - 24, h);
    } else put(["wide", "mid", "far", "back", "high"][k % 5], 0, 0, W, H);
  } else {
    const q = P.strip
        ? [
            [
              [0, 0, 0.3, 0.5],
              [0.3, 0, 0.36, 0.5],
              [0.66, 0, 0.34, 0.5],
              [0, 0.5, 0.42, 0.5],
              [0.42, 0.5, 0.25, 0.5],
              [0.67, 0.5, 0.33, 0.5],
            ],
            [
              [0, 0, 0.5, 0.5],
              [0.5, 0, 0.5, 0.5],
              [0, 0.5, 0.33, 0.5],
              [0.33, 0.5, 0.34, 0.5],
              [0.67, 0.5, 0.33, 0.5],
            ],
            [
              [0, 0, 0.33, 1],
              [0.33, 0, 0.34, 1],
              [0.67, 0, 0.33, 1],
            ],
          ][k % 3]
        : P.flat
          ? [
              [
                [0, 0, 0.5, 0.5],
                [0.5, 0, 0.5, 0.5],
                [0, 0.5, 0.5, 0.5],
                [0.5, 0.5, 0.5, 0.5],
              ],
              [
                [0, 0, 1, 0.5],
                [0, 0.5, 0.5, 0.5],
                [0.5, 0.5, 0.5, 0.5],
              ],
              [[0, 0, 1, 1]],
            ][k % 3]
          : P.ink && k % 3 === 0
            ? [[0, 0, 1, 1]]
            : LAY[(k * 5 + a) % 6],
      m = P.flat ? 34 : 26,
      gp = P.flat ? 14 : P.strip ? 10 : 12,
      iw = W - m * 2,
      ih = H - m * 2,
      sk = P.sl ? (k % 2 ? 26 : -22) : 0;
    q.forEach(([a0, b0, w, h], i) => {
      const X0 = m + a0 * iw + (a0 > 0 ? gp / 2 : 0),
        Y0 = m + b0 * ih + (b0 > 0 ? gp / 2 : 0),
        X1 = m + (a0 + w) * iw - (a0 + w < 0.999 ? gp / 2 : 0),
        Y1 = m + (b0 + h) * ih - (b0 + h < 0.999 ? gp / 2 : 0),
        L0 = a0 > 0 ? sk : 0,
        R0 = a0 + w < 0.999 ? sk : 0,
        cl = [
          [X0 + L0, Y0],
          [X1 + R0, Y0],
          [X1 - R0, Y1],
          [X0 - L0, Y1],
        ],
        e = Math.abs(sk);
      put(seq[i % 5], X0 - (L0 ? e : 0), Y0, X1 - X0 + (L0 ? e : 0) + (R0 ? e : 0), Y1 - Y0, {
        clip: cl,
        line: P.flat || P.ink ? 0 : P.strip ? 3 : 4,
        ex: P.fx && i % 3 === 1,
      });
      const cw = X1 - X0,
        ch = Y1 - Y0;
      if (P.cap && i === 0) cap(X.cap[(k * 5 + a) % 6], X0 + 14, Y0 + 14);
      else if (P.fx && i === q.length - 1 - (k % 2))
        boom(
          X.fx[(k * 5 + i + a) % 6],
          X0 + cw * (k % 4 < 2 ? 0.27 : 0.73),
          Y0 + ch * 0.8,
          Math.min(cw * 0.24, ch * 0.34, 118),
          -0.1,
        );
      else if ((i + k) % 2 && cw > 190 && ch > 190 && !(P.ink && k % 3 === 0))
        say(
          X.say[(k * 7 + i * 3 + a) % 10],
          X0 + cw * (0.3 + 0.4 * ((i + k) % 3 === 1)),
          Y0 + ch * 0.15 + 12,
          X0 + cw * 0.5,
          Y0 + ch * 0.55,
          P.strip ? 21 : 23,
        );
    });
    if (P.ink) {
      x.save();
      x.translate(W - 92, H - 118);
      x.fillStyle = "#b8342a";
      x.fillRect(0, 0, 46, 46);
      x.fillStyle = "#f4efe2";
      x.font = "34px 'Ma Shan Zheng'";
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(pick([..."山雨风舟月"]), 23, 25);
      x.restore();
    }
  }
  s.traverse((m) => {
    m.geometry?.dispose();
  });
  return out;
}
