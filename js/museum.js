// The private museum: a chain of connected rooms hung with what you kept. Light is painted into the wall textures, so phones can run it.
// After the last seal, ceiling height, doorways, wall colour, brightness and spacing follow your data.
window.Museum = {
  open(box, o) {
    "use strict";
    const R3 = THREE,
      { h, t } = o,
      mix = (a, b, k) => a + (b - a) * k,
      clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
      hex = (c) => [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)),
      rgb = (c, k = 1) => `rgb(${c.map((v) => clamp(v * k, 0, 255) | 0).join(",")})`;
    const tall = mix(4.4, 7.4, clamp((t.grand - 0.3) / 0.4, 0, 1)),
      wide = mix(9, 12.5, clamp((t.space - 0.3) / 0.4, 0, 1)),
      long = mix(10.5, 15, clamp((t.space - 0.3) / 0.4, 0, 1)),
      arch = t.geo < 0.5 || !o.mine,
      bright = mix(0.7, 1.1, clamp((t.light - 0.25) / 0.5, 0, 1)),
      T = 0.6,
      DW = 3.2,
      DH = Math.min(tall - 1, 3.5);
    // Wall colour: starts at a neutral white, tinted by your palette and how much saturation you like
    const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11,
      tint =
        o.mine && o.pal.length
          ? hex(o.pal.slice().sort((a, b) => Math.abs(lum(hex(a)) - 150) - Math.abs(lum(hex(b)) - 150))[0])
          : [232, 230, 226],
      kt = o.mine ? clamp(0.1 + (t.sat - 0.35) * 0.9, 0.08, 0.5) : 0,
      wall = [236, 234, 230].map((v, i) => mix(v, tint[i], kt) + (o.mine ? (t.warm - 0.5) * [22, 4, -26][i] : 0));
    const sky =
      o.pal.length > 2 ? o.pal.slice().sort((a, b) => lum(hex(b)) - lum(hex(a))) : ["f4efe6", "c9d3da", "8c9aa3"];

    const W0 = () => box.clientWidth,
      H0 = () => box.clientHeight,
      ren = new R3.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    ren.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    ren.outputEncoding = R3.sRGBEncoding;
    ren.setClearColor(0x0c0c0c);
    const cv = ren.domElement;
    cv.setAttribute("role", "img");
    cv.setAttribute(
      "aria-label",
      o._("3D rooms. Drag to look around, tap a picture to walk up to it", "三维展厅，拖动转头，点作品走近"),
    );
    const scene = new R3.Scene(),
      cam = new R3.PerspectiveCamera(62, 1, 0.12, 120),
      g = new R3.Group();
    const tex = (w, hh, f) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = hh;
      f(c.getContext("2d"), w, hh);
      const x = new R3.CanvasTexture(c);
      x.encoding = R3.sRGBEncoding;
      x.anisotropy = 4;
      return x;
    };
    const grain = (x, w, hh, a) => {
      const d = x.getImageData(0, 0, w, hh),
        p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const n = (Math.random() - 0.5) * a;
        p[i] += n;
        p[i + 1] += n;
        p[i + 2] += n;
      }
      x.putImageData(d, 0, 0);
    };
    const flat = (m, extra) => new R3.MeshBasicMaterial({ map: m, ...extra });

    /* 一面墙的贴图：顶光洗墙、墙角变暗、每件作品一束光和一道影子 */
    function wallTex(w, hh, arts, lit = 1) {
      return tex(1024, Math.round((1024 * hh) / w), (x, W, H) => {
        const s = W / w;
        let q = x.createLinearGradient(0, 0, 0, H);
        q.addColorStop(0, rgb(wall, bright * lit * 0.9));
        q.addColorStop(0.16, rgb(wall, bright * lit * 0.98));
        q.addColorStop(0.7, rgb(wall, bright * lit * 0.82));
        q.addColorStop(1, rgb(wall, bright * lit * 0.6));
        x.fillStyle = q;
        x.fillRect(0, 0, W, H);
        for (const a of arts) {
          const cx = (a.u + w / 2) * s,
            cy = H - a.y * s,
            r = Math.max(a.w, a.h) * s * 1.15;
          x.save();
          x.translate(cx, cy - a.h * s * 0.12);
          x.scale(1, 1.18);
          q = x.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
          q.addColorStop(0, "rgba(255,250,240,.5)");
          q.addColorStop(0.6, "rgba(255,250,240,.2)");
          q.addColorStop(1, "rgba(255,250,240,0)");
          x.fillStyle = q;
          x.fillRect(-r, -r, 2 * r, 2 * r);
          x.restore();
          x.save();
          x.shadowColor = "rgba(20,16,12,.6)";
          x.shadowBlur = 0.28 * s;
          x.shadowOffsetY = 0.14 * s;
          x.fillStyle = "#222";
          x.fillRect(cx - (a.w * s) / 2, cy - (a.h * s) / 2, a.w * s, a.h * s);
          x.restore();
        }
        for (const [x0, x1] of [
          [0, W * 0.09],
          [W, W * 0.91],
        ]) {
          q = x.createLinearGradient(x0, 0, x1, 0);
          q.addColorStop(0, "rgba(18,14,10,.28)");
          q.addColorStop(1, "rgba(18,14,10,0)");
          x.fillStyle = q;
          x.fillRect(0, 0, W, H);
        }
        q = x.createLinearGradient(0, H, 0, H * 0.9);
        q.addColorStop(0, "rgba(18,14,10,.3)");
        q.addColorStop(1, "rgba(18,14,10,0)");
        x.fillStyle = q;
        x.fillRect(0, 0, W, H);
        grain(x, W, H, 5);
      });
    }

    /* 布展：每厅六件，左右各二，门洞两侧各一；最后一厅的尽头是一扇看得见远处的大窗 */
    const art = o.ids.map((i) => {
        const [w, hh] = o.size(i),
          a = w / hh,
          A = 2.5,
          H = clamp(Math.sqrt(A / a), 0.8, Math.min(2.2, tall - 2.1));
        let W = H * a;
        const m = 2.7;
        return W > m ? { i, w: m, h: m / a } : { i, w: W, h: H };
      }),
      nR = Math.max(1, Math.ceil(art.length / 6)),
      Z = (k) => -k * (long + T),
      jit = (k) => (t.sym < 0.47 ? (((k * 37) % 11) / 11 - 0.5) * 0.35 : 0);
    const sideM = new R3.MeshBasicMaterial({ color: new R3.Color(rgb(wall, bright * 0.7)).convertSRGBToLinear() }),
      frameM = new R3.MeshBasicMaterial({
        color: new R3.Color(t.warm > 0.52 ? 0x3a2616 : 0x161616).convertSRGBToLinear(),
      });
    function hang(a, x, y, z, ry) {
      a.x = x;
      a.yy = y;
      a.z = z;
      a.ry = ry;
      const p = new R3.Group(),
        f = new R3.Mesh(new R3.BoxGeometry(a.w + 0.08, a.h + 0.08, 0.06), frameM),
        c = new R3.Mesh(new R3.PlaneGeometry(a.w, a.h), new R3.MeshBasicMaterial({ color: 0x777777 }));
      f.position.z = 0.03;
      c.position.z = 0.066;
      p.add(f, c);
      p.position.set(x, y, z);
      p.rotation.y = ry;
      g.add(p);
      a.mesh = c;
      c.userData.k = art.indexOf(a) + 1;
    }
    function portal(z, arts, open) {
      const s = new R3.Shape();
      s.moveTo(-wide / 2, 0);
      s.lineTo(-wide / 2, tall);
      s.lineTo(wide / 2, tall);
      s.lineTo(wide / 2, 0);
      if (open) {
        const w = open / 2;
        s.lineTo(w, 0);
        if (arch) {
          const top = DH - w * 0.55;
          s.lineTo(w, top);
          s.absellipse(0, top, w, Math.max(0.6, DH - top), 0, Math.PI, false);
          s.lineTo(-w, 0);
        } else {
          s.lineTo(w, DH);
          s.lineTo(-w, DH);
          s.lineTo(-w, 0);
        }
      }
      s.closePath();
      const G = new R3.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 28 }),
        m = wallTex(wide, tall, arts);
      m.repeat.set(1 / wide, 1 / tall);
      m.offset.set(0.5, 0);
      const e = new R3.Mesh(G, [flat(m), sideM]);
      e.position.z = z - T;
      g.add(e);
    }
    const topY = arch ? tall : tall;
    let n = 0;
    const floorT = tex(1024, 1024, (x, W, H) => {
      const wood = t.patina > 0.53 || !o.mine,
        b = wood ? [150, 122, 94] : [176, 174, 170];
      x.fillStyle = rgb(b, bright * 0.82);
      x.fillRect(0, 0, W, H);
      if (wood) {
        const N = 22;
        for (let k = 0; k < N; k++) {
          const y = (k * W) / N;
          x.fillStyle = `rgba(${k % 2 ? "0,0,0" : "255,240,220"},${0.03 + ((k * 7) % 5) * 0.012})`;
          x.fillRect(y, 0, W / N, H);
          x.fillStyle = "rgba(20,10,0,.35)";
          x.fillRect(y, 0, 1.4, H);
          x.fillRect(y, (k * 379) % H, W / N, 1.6);
        }
      } else {
        let q = 7;
        const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
        for (let k = 0; k < 15000; k++) {
          x.fillStyle = ["rgba(255,255,255,.13)", "rgba(40,40,40,.1)", "rgba(120,96,80,.12)"][k % 3];
          x.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
        }
      }
      let q = x.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.72);
      q.addColorStop(0, `rgba(255,248,236,${0.42 * bright})`);
      q.addColorStop(0.45, "rgba(255,248,236,.08)");
      q.addColorStop(1, "rgba(14,10,6,.55)");
      x.fillStyle = q;
      x.fillRect(0, 0, W, H);
    });
    const floorM = flat(floorT, { transparent: true, opacity: 0.84 }),
      floors = [];
    const ceilT = tex(512, 512, (x, W, H) => {
      x.fillStyle = rgb(wall, bright * 0.72);
      x.fillRect(0, 0, W, H);
      const q = x.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.7);
      q.addColorStop(0, "rgba(255,252,246,.55)");
      q.addColorStop(1, "rgba(20,16,12,.35)");
      x.fillStyle = q;
      x.fillRect(0, 0, W, H);
    });
    const glowT = tex(256, 512, (x, W, H) => {
      x.fillStyle = "#fffdf8";
      x.fillRect(0, 0, W, H);
      const q = x.createLinearGradient(0, 0, W, 0);
      q.addColorStop(0, "rgba(210,222,235,.55)");
      q.addColorStop(0.5, "rgba(255,255,255,0)");
      q.addColorStop(1, "rgba(210,222,235,.55)");
      x.fillStyle = q;
      x.fillRect(0, 0, W, H);
      x.fillStyle = "rgba(60,60,60,.55)";
      for (let k = 1; k < 6; k++) x.fillRect(0, (k * H) / 6 - 2, W, 4);
      x.fillRect(W / 2 - 2, 0, 4, H);
    });
    for (let r = 0; r < nR; r++) {
      const z0 = Z(r),
        mid = z0 - long / 2,
        last = r === nR - 1,
        y = 1.62,
        take = () => art[n++],
        L = [take(), take()].filter(Boolean),
        Q = [take(), take()].filter(Boolean),
        E = [take(), take()].filter(Boolean),
        d = long / 4 + 0.15;
      for (const [side, S] of [
        [-1, L],
        [1, Q],
      ]) {
        const pts = S.map((a, k) => {
          const v = S.length === 1 ? 0 : (k ? 1 : -1) * d,
            yy = y + jit(a.i) * 0.6 + (a.h > 1.9 ? 0.12 : 0);
          hang(a, side * (wide / 2 - 0.001), yy, mid - v * 1, side < 0 ? Math.PI / 2 : -Math.PI / 2);
          return { u: side < 0 ? v : -v, y: yy, w: a.w, h: a.h };
        });
        const m = new R3.Mesh(new R3.PlaneGeometry(long, tall), flat(wallTex(long, tall, pts)));
        m.position.set((side * wide) / 2, tall / 2, mid);
        m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(m);
      }
      const ex = (wide / 2 + DW / 2) / 2 + 0.1,
        ew = wide / 2 - DW / 2 - 0.7,
        ep = E.map((a, k) => {
          const f = Math.min(1, ew / a.w);
          a.w *= f;
          a.h *= f;
          const x = (k ? 1 : -1) * ex;
          hang(a, x, y, z0 - long + 0.001, 0);
          return { u: x, y, w: a.w, h: a.h };
        });
      portal(z0 - long, ep, last ? DW : DW);
      const c = new R3.Mesh(new R3.PlaneGeometry(wide, long), flat(ceilT));
      c.rotation.x = Math.PI / 2;
      c.position.set(0, tall, mid);
      g.add(c);
      const sw = wide * 0.42,
        sl = long * 0.62,
        gl = new R3.Mesh(new R3.PlaneGeometry(sw, sl), flat(glowT));
      gl.rotation.x = Math.PI / 2;
      gl.position.set(0, tall + 0.5, mid);
      const hole = new R3.Mesh(new R3.PlaneGeometry(sw, sl), new R3.MeshBasicMaterial({ color: 0xfffcf4 }));
      hole.rotation.x = Math.PI / 2;
      hole.position.set(0, tall - 0.01, mid);
      hole.material.map = glowT;
      hole.material.needsUpdate = true;
      g.add(hole);
      for (const [w, l, x, z] of [
        [sw + 0.3, 0.16, 0, sl / 2 + 0.07],
        [sw + 0.3, 0.16, 0, -sl / 2 - 0.07],
        [0.16, sl, sw / 2 + 0.07, 0],
        [0.16, sl, -sw / 2 - 0.07, 0],
      ]) {
        const b = new R3.Mesh(new R3.BoxGeometry(w, 0.22, l), sideM);
        b.position.set(x, tall - 0.1, mid + z);
        g.add(b);
      }
      const f = new R3.Mesh(new R3.PlaneGeometry(wide, long + T), floorM);
      f.rotation.x = -Math.PI / 2;
      f.position.set(0, 0, mid - T / 2);
      f.renderOrder = 2;
      scene.add(f);
      floors.push(f);
      const bench = new R3.Group(),
        bc = (c) => new R3.MeshBasicMaterial({ color: new R3.Color(c).convertSRGBToLinear() }),
        bm = bc(t.warm > 0.5 ? 0x4a3524 : 0x3a3a38),
        bt = bc(t.warm > 0.5 ? 0x7a5a3e : 0x5c5b58),
        seat = new R3.Mesh(new R3.BoxGeometry(0.6, 0.09, 2.3), [bm, bm, bt, bm, bm, bm]);
      seat.position.y = 0.43;
      bench.add(seat);
      for (const s of [-0.85, 0.85]) {
        const q = new R3.Mesh(new R3.BoxGeometry(0.5, 0.39, 0.07), bm);
        q.position.set(0, 0.195, s);
        bench.add(q);
      }
      bench.position.set(0, 0, mid);
      g.add(bench);
    }
    {
      // 入口墙与尽头的远景
      portal(T + 0.001, [], 0);
      let land = [120, 120, 110];
      const zE = Z(nR - 1) - long - T,
        S = tex(1024, 640, (x, W, H) => {
          const q = x.createLinearGradient(0, 0, 0, H);
          const c = sky.slice(0, 4).map(hex);
          q.addColorStop(0, rgb(c[2] || c[1] || c[0]));
          q.addColorStop(0.45, rgb(c[1] || c[0]));
          q.addColorStop(0.78, rgb(c[0]));
          x.fillStyle = q;
          x.fillRect(0, 0, W, H);
          const sun = x.createRadialGradient(W * 0.5, H * 0.74, 5, W * 0.5, H * 0.74, W * 0.4);
          sun.addColorStop(0, "rgba(255,250,235,.95)");
          sun.addColorStop(0.2, "rgba(255,244,220,.45)");
          sun.addColorStop(1, "rgba(255,244,220,0)");
          x.fillStyle = sun;
          x.fillRect(0, 0, W, H);
          const dk = sky.slice().reverse().map(hex);
          for (let l = 0; l < 4; l++) {
            const base = H * (0.79 + l * 0.045);
            x.beginPath();
            x.moveTo(0, H);
            for (let k = 0; k <= W; k += 6)
              x.lineTo(
                k,
                base + Math.sin(k * (0.004 + l * 0.003) + l * 2.1) * (20 - l * 4) + Math.sin(k * 0.019 + l * 5) * 4,
              );
            x.lineTo(W, H);
            const cc = dk[Math.min(1, dk.length - 1)],
              hz = c[0];
            land = cc.map((v, i) => mix(hz[i], v, 0.28 + l * 0.2));
            x.fillStyle = rgb(land);
            x.fill();
          }
        });
      const v = new R3.Mesh(new R3.PlaneGeometry(26, 9.4), flat(S));
      v.position.set(0, 4.7, zE - 9);
      g.add(v);
      const tr = new R3.Mesh(
        new R3.PlaneGeometry(26, 9),
        new R3.MeshBasicMaterial({ color: new R3.Color(rgb(land)).convertSRGBToLinear() }),
      );
      tr.rotation.x = -Math.PI / 2;
      tr.position.set(0, -0.02, zE - 4.5);
      scene.add(tr);
    }
    scene.add(g);
    const mir = g.clone();
    mir.scale.y = -1;
    scene.add(mir);
    const twin = [];
    {
      const a = [],
        b = [];
      g.traverse((m) => m.userData.k && a.push(m));
      mir.traverse((m) => m.userData.k && b.push(m));
      a.forEach((m, k) => twin.push([m, b[k]]));
    }

    /* 作品按离你远近依次挂上 */
    (async () => {
      for (const a of art) {
        if (!o.alive()) return;
        const c = await o.load(a.i);
        if (!c || !o.alive()) continue;
        const x = new R3.CanvasTexture(c);
        x.encoding = R3.sRGBEncoding;
        x.anisotropy = 8;
        x.generateMipmaps = true;
        x.minFilter = R3.LinearMipmapLinearFilter;
        const m = new R3.MeshBasicMaterial({ map: x });
        a.mesh.material = m;
        const w = twin.find((q) => q[0] === a.mesh);
        if (w && w[1]) w[1].material = m;
      }
    })();

    /* 走动 */
    const eye = 1.62,
      me = { x: 0, z: -1.1, ry: 0, rx: 0 },
      zEnd = Z(nR - 1) - long;
    let path = [],
      want = null,
      at = -1;
    const lim = 0.75;
    const inside = (x, z) => {
      const s = long + T,
        k = Math.floor(-z / s),
        l = -z - k * s;
      if (z > -0.6 || z < zEnd + 0.6) return false;
      if (Math.abs(x) < DW / 2 - 0.35) return true;
      return l > lim - 0.2 && l < long - lim + 0.2 && Math.abs(x) < wide / 2 - lim;
    };
    const stand = (a) => {
      const d = clamp(Math.max(a.h * 1.35, (a.w * 1.35) / Math.min(1.5, cam.aspect)), 1.7, wide / 2 + 1.3),
        n = [Math.sin(a.ry), Math.cos(a.ry)];
      return { x: clamp(a.x + n[0] * d, -wide / 2 + lim, wide / 2 - lim), z: a.z + n[1] * d, ry: a.ry };
    };
    const rm = (z) => Math.floor(-z / (long + T));
    function goTo(p) {
      path = [];
      const a = rm(me.z),
        b = rm(p.z);
      if (a !== b) {
        const s = b > a ? 1 : -1;
        for (let k = a; k !== b; k += s) {
          const zd = Z(s > 0 ? k + 1 : k) + T / 2;
          path.push([0, zd + s * 1.4], [0, zd - s * 1.4]);
        }
      }
      path.push([p.x, p.z]);
      want = p.ry ?? null;
    }
    const cap = h(
      "div",
      { class: "hud tl st", style: "gap:6px" },
      h("h2", {}, o._("Your private museum", "你的私人美术馆")),
      h(
        "p",
        {},
        o.mine
          ? o._(
              `${o.total} pieces in the collection, showing the ${art.length} most like you. Ceiling height, doorways, wall colour and the sky outside all come from your picks.`,
              `已入藏 ${o.total} 件，正在展出最像你的 ${art.length} 件。层高、门洞、墙色和窗外的天，都来自你的选择。`,
            )
          : o._(
              `${o.total} pieces in the collection, ${art.length} on show. The building is still bare; once you open the third seal it is rebuilt to your taste.`,
              `已入藏 ${o.total} 件，展出 ${art.length} 件。现在的建筑还是毛坯，拆开第三道封条后，它会按你的口味重建。`,
            ),
      ),
    );
    const visit = (k) => {
        at = (k + art.length) % art.length;
        const a = art[at];
        goTo(stand(a));
        cap.replaceChildren(h("div", { style: "font-size:15px;line-height:1.6" }, o.info(a.i)));
      },
      bar = h(
        "div",
        { class: "hud bl" },
        h(
          "button",
          { class: "chip", onclick: () => visit(at < 0 ? art.length - 1 : at - 1) },
          o._("Previous", "上一件"),
        ),
        h("button", { class: "chip", onclick: () => visit(at + 1) }, o._("Next", "下一件")),
        h(
          "span",
          { style: "align-self:center;font-size:14px;margin-left:8px" },
          o._("Drag to look around. Tap a picture or the floor to walk there.", "拖动转头，点作品或地面走过去"),
        ),
      );
    box.replaceChildren(cv, cap, bar);
    const ray = new R3.Raycaster();
    let dn = null;
    cv.addEventListener("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId);
      dn = [e.clientX, e.clientY, 0];
    });
    cv.addEventListener("pointermove", (e) => {
      if (!dn) return;
      const dx = e.clientX - dn[0],
        dy = e.clientY - dn[1];
      dn[0] = e.clientX;
      dn[1] = e.clientY;
      dn[2] += Math.abs(dx) + Math.abs(dy);
      if (dn[2] > 5) {
        me.ry += dx * 0.0034;
        me.rx = clamp(me.rx + dy * 0.0028, -0.7, 0.7);
        want = null;
      }
    });
    cv.addEventListener("pointercancel", () => (dn = null));
    cv.addEventListener("pointerup", (e) => {
      const d = dn;
      dn = null;
      if (!d || d[2] > 5) return;
      const b = cv.getBoundingClientRect();
      ray.setFromCamera(
        new R3.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2),
        cam,
      );
      const q = ray
        .intersectObjects(g.children, true)
        .concat(ray.intersectObjects(floors))
        .sort((a, b) => a.distance - b.distance)[0];
      if (!q) return;
      const k = q.object.userData.k || q.object.parent?.children.map((c) => c.userData.k).find(Boolean);
      if (k) return visit(k - 1);
      if (floors.includes(q.object)) {
        let { x, z } = q.point;
        x = clamp(x, -wide / 2 + lim, wide / 2 - lim);
        z = clamp(z, zEnd + 0.8, -0.8);
        if (inside(x, z)) goTo({ x, z });
      }
    });
    cv.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        step(-e.deltaY * 0.006);
      },
      { passive: false },
    );
    const step = (f, s = 0) => {
      path = [];
      const x = me.x - Math.sin(me.ry) * f + Math.cos(me.ry) * s,
        z = me.z - Math.cos(me.ry) * f - Math.sin(me.ry) * s;
      if (inside(x, z)) {
        me.x = x;
        me.z = z;
      } else if (inside(me.x, z)) me.z = z;
      else if (inside(x, me.z)) me.x = x;
    };
    const held = new Set(),
      K = { w: 1, ArrowUp: 1, s: 1, ArrowDown: 1, a: 1, d: 1, ArrowLeft: 1, ArrowRight: 1 },
      kd = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (K[k]) {
          held.add(k);
          e.preventDefault();
        }
      },
      ku = (e) => held.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    addEventListener("keydown", kd);
    addEventListener("keyup", ku);
    const size = () => {
      const w = W0(),
        H = H0();
      if (!w) return;
      ren.setSize(w, H, false);
      cam.aspect = w / H;
      cam.fov = w < H ? 76 : 60;
      cam.updateProjectionMatrix();
    };
    new ResizeObserver(size).observe(box);
    size();
    let was = performance.now();
    (function loop(now) {
      if (!o.alive()) {
        removeEventListener("keydown", kd);
        removeEventListener("keyup", ku);
        ren.dispose();
        ren.forceContextLoss?.();
        return;
      }
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - was) / 1000 || 0);
      was = now;
      const f = (held.has("w") || held.has("ArrowUp") ? 1 : 0) - (held.has("s") || held.has("ArrowDown") ? 1 : 0),
        s = (held.has("d") ? 1 : 0) - (held.has("a") ? 1 : 0),
        q = (held.has("ArrowLeft") ? 1 : 0) - (held.has("ArrowRight") ? 1 : 0);
      if (f || s) step(f * dt * 3.4, s * dt * 2.6);
      if (q) {
        me.ry += q * dt * 1.5;
        want = null;
      }
      if (path.length) {
        const [x, z] = path[0],
          dx = x - me.x,
          dz = z - me.z,
          d = Math.hypot(dx, dz),
          v = Math.min(d, dt * Math.min(5, 1.4 + d * 1.5 + path.length));
        if (d < 0.05) path.shift();
        else {
          me.x += (dx / d) * v;
          me.z += (dz / d) * v;
          if (path.length > 1 || want == null) {
            const y = Math.atan2(-dx, -dz);
            if (d > 0.6) me.ry += Math.atan2(Math.sin(y - me.ry), Math.cos(y - me.ry)) * Math.min(1, dt * 2.6);
          }
        }
      }
      if (want != null && path.length < 2) {
        const e = Math.atan2(Math.sin(want - me.ry), Math.cos(want - me.ry));
        me.ry += e * Math.min(1, dt * 3);
        me.rx *= 1 - Math.min(1, dt * 3);
        if (!path.length && Math.abs(e) < 0.002) want = null;
      }
      cam.position.set(me.x, eye, me.z);
      cam.rotation.set(me.rx, me.ry, 0, "YXZ");
      ren.render(scene, cam);
    })(was);
    window.Museum.me = me;
    window.Museum.dim = { nR, long, wide, tall };
    window.Museum.visit = visit;
  },
};
