// Vue 3D d'un vêtement, fabriquée dans le navigateur à partir des photos de l'article (face, dos, profil).
// Rien n'est inventé : le contour vient de la photo de face, l'épaisseur de la photo de profil, et chaque point affiché
// reprend la couleur d'une de ces trois photos. L'article lui-même n'est pas modifié.
// shortcut: volume « gonflé » entre la face et le dos (pas un vrai patron 3D) ; à remplacer par 36 photos sur plateau
// tournant quand les échantillons seront là.
(function () {
  "use strict";
  var G = 224, T = 1024;   // grille du volume, taille des textures

  function charger(src) {
    return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ko; i.src = src; });
  }
  // Détoure la pièce : le fond blanc est rempli depuis les bords de l'image ; ce qui reste est la pièce.
  // Renvoie la toile (fond rendu transparent) et le masque à la taille n.
  function pixels(img, n) {
    var c = document.createElement("canvas"); c.width = c.height = n;
    var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, n, n); return x.getImageData(0, 0, n, n).data;
  }
  // gab : photo de la même pièce dans un coloris foncé, qui donne le contour quand la pièce est blanche sur fond blanc.
  function detourer(img, n, gab) {
    var p = pixels(img, n), g0 = gab ? pixels(gab, n) : p, fond = new Uint8Array(n * n), pile = [], i, k;
    function clair(j) { var r = g0[j * 4], g = g0[j * 4 + 1], b = g0[j * 4 + 2]; return r > 243 && g > 243 && b > 243; }
    function pousser(j) { if (!fond[j] && clair(j)) { fond[j] = 1; pile.push(j); } }
    for (i = 0; i < n; i++) { pousser(i); pousser(n * (n - 1) + i); pousser(i * n); pousser(i * n + n - 1); }
    while (pile.length) {
      k = pile.pop(); var cx = k % n, cy = (k - cx) / n;
      if (cx > 0) pousser(k - 1); if (cx < n - 1) pousser(k + 1); if (cy > 0) pousser(k - n); if (cy < n - 1) pousser(k + n);
    }
    var aire = 0, x0 = n, x1 = -1, y0 = n, y1 = -1;
    for (k = 0; k < n * n; k++) {
      if (fond[k]) { p[k * 4 + 3] = 0; continue; }
      p[k * 4 + 3] = 255;
      aire++; var px = k % n, py = (k - px) / n; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    // liseré clair laissé par la photo au bord de la pièce : les 3 pixels du bord reprennent la couleur de l'intérieur (le contour ne bouge pas)
    var rang = new Uint8Array(n * n), bord = [], suiv, v4 = [-1, 1, -n, n], q, w;
    for (k = 0; k < n * n; k++) if (!fond[k]) { var kx = k % n; if ((kx > 0 && fond[k - 1]) || (kx < n - 1 && fond[k + 1]) || (k >= n && fond[k - n]) || (k < n * (n - 1) && fond[k + n])) { rang[k] = 1; bord.push(k); } }
    var rangs = [bord];
    for (i = 2; i <= 4; i++) { suiv = []; rangs[i - 2].forEach(function (k0) { for (q = 0; q < 4; q++) { w = k0 + v4[q]; if (w < 0 || w >= n * n || fond[w] || rang[w]) continue; if ((q === 0 && k0 % n === 0) || (q === 1 && k0 % n === n - 1)) continue; rang[w] = i; suiv.push(w); } }); rangs.push(suiv); }
    for (i = 3; i >= 1; i--) rangs[i - 1].forEach(function (k0) {
      var r = 0, g = 0, b = 0, c2 = 0; for (q = 0; q < 4; q++) { w = k0 + v4[q]; if (w < 0 || w >= n * n || fond[w] || (rang[w] && rang[w] <= i)) continue; r += p[w * 4]; g += p[w * 4 + 1]; b += p[w * 4 + 2]; c2++; }
      if (c2) { p[k0 * 4] = r / c2; p[k0 * 4 + 1] = g / c2; p[k0 * 4 + 2] = b / c2; }
    });
    // et la couleur déborde de 8 pixels sur le fond (resté transparent) : face et dos ne se recouvrent jamais au pixel près
    var fait = new Uint8Array(n * n), front = bord;
    for (k = 0; k < n * n; k++) if (!fond[k]) fait[k] = 1;
    for (i = 0; i < 8; i++) { suiv = []; front.forEach(function (k0) { for (q = 0; q < 4; q++) { w = k0 + v4[q]; if (w < 0 || w >= n * n || fait[w]) continue; if ((q === 0 && k0 % n === 0) || (q === 1 && k0 % n === n - 1)) continue;
      fait[w] = 1; p[w * 4] = p[k0 * 4]; p[w * 4 + 1] = p[k0 * 4 + 1]; p[w * 4 + 2] = p[k0 * 4 + 2]; suiv.push(w); } }); front = suiv; }
    return { pix: new Uint8Array(p.buffer), fond: fond, n: n, aire: aire / (n * n), x0: x0, x1: x1, y0: y0, y1: y1 };
  }
  function lisser(t, r) {
    var o = new Float32Array(t.length), i, j, s, c;
    for (i = 0; i < t.length; i++) { s = 0; c = 0; for (j = Math.max(0, i - r); j <= Math.min(t.length - 1, i + r); j++) { s += t[j]; c++; } o[i] = s / c; }
    return o;
  }
  // Le volume : deux nappes (devant, derrière) posées sur le contour de la face, épaisses comme le profil le montre.
  function volume(F, P) {
    var n = G, m = new Uint8Array(n * n), d = new Float32Array(n * n), k, x, y, e = F.n / n;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) m[y * n + x] = F.fond[Math.min(F.n - 1, Math.round((y + .5) * e)) * F.n + Math.min(F.n - 1, Math.round((x + .5) * e))] ? 0 : 1;
    // distance au bord (deux passes), 0 sur le fond
    var INF = 1e6, a = 1, b = 1.4142;
    for (k = 0; k < n * n; k++) d[k] = m[k] ? INF : 0;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { k = y * n + x; if (!m[k]) continue;
      if (x > 0) d[k] = Math.min(d[k], d[k - 1] + a); if (y > 0) { d[k] = Math.min(d[k], d[k - n] + a); if (x > 0) d[k] = Math.min(d[k], d[k - n - 1] + b); if (x < n - 1) d[k] = Math.min(d[k], d[k - n + 1] + b); } }
    for (y = n - 1; y >= 0; y--) for (x = n - 1; x >= 0; x--) { k = y * n + x; if (!m[k]) continue;
      if (x < n - 1) d[k] = Math.min(d[k], d[k + 1] + a); if (y < n - 1) { d[k] = Math.min(d[k], d[k + n] + a); if (x < n - 1) d[k] = Math.min(d[k], d[k + n + 1] + b); if (x > 0) d[k] = Math.min(d[k], d[k + n - 1] + b); } }
    var fy0 = F.y0 / e, fy1 = F.y1 / e, fH = Math.max(1, fy1 - fy0), fx = (F.x0 + F.x1) / 2 / e, fcy = (fy0 + fy1) / 2;
    // épaisseur et décalage avant/arrière de chaque ligne, lus sur le profil (même cadrage vertical que la face)
    var ep = new Float32Array(n), dec = new Float32Array(n), ech = 1, c0 = 0;
    if (P) {
      var pe = P.n, pH = Math.max(1, P.y1 - P.y0); ech = pH / fH; var sc = 0, sp = 0, mn = new Float32Array(n), mx = new Float32Array(n);
      for (y = 0; y < n; y++) {
        var yp = Math.round(P.y0 + (y - fy0) * ech), g = -1, h = -1;
        if (yp >= 0 && yp < pe) for (x = 0; x < pe; x++) if (!P.fond[yp * pe + x]) { if (g < 0) g = x; h = x; }
        mn[y] = g; mx[y] = h; if (g >= 0) { sc += (g + h) / 2 * (h - g + 1); sp += h - g + 1; }
      }
      c0 = sp ? sc / sp : pe / 2;
      for (y = 0; y < n; y++) { if (mn[y] < 0) { ep[y] = 0; dec[y] = 0; } else { ep[y] = (mx[y] - mn[y] + 1) / 2 / ech; dec[y] = ((mx[y] + mn[y]) / 2 - c0) / ech; } }
    } else {
      for (y = 0; y < n; y++) { var l = 0; for (x = 0; x < n; x++) if (m[y * n + x]) l++; ep[y] = l * .16; }
    }
    ep = lisser(ep, 3); dec = lisser(dec, 4);
    // hauteur de la nappe : bord arrondi, plat au milieu
    var z = new Float32Array(n * n);
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { k = y * n + x; if (!m[k]) continue;
      var r = Math.max(ep[y], 2), t = Math.min(Math.max(d[k] - 1, 0) / r, 1); z[k] = ep[y] * Math.sqrt(1 - (1 - t) * (1 - t)); }
    for (var tour = 0; tour < 3; tour++) {   // nappe lissée : plus de marches le long du bord
      var z2 = new Float32Array(n * n);
      for (y = 1; y < n - 1; y++) for (x = 1; x < n - 1; x++) { k = y * n + x; if (!m[k]) continue;
        z2[k] = (z[k] * 4 + (z[k - 1] + z[k + 1] + z[k - n] + z[k + n]) * 2 + z[k - n - 1] + z[k - n + 1] + z[k + n - 1] + z[k + n + 1]) / 16; }
      z = z2;
    }
    for (k = 0; k < n * n; k++) if (m[k] && d[k] <= 1) z[k] = 0;   // le bord reste fermé : devant et derrière s'y rejoignent
    // sommets : toutes les cases de la pièce, plus un rang autour (le bord net vient de la photo, pas du maillage)
    var id = new Int32Array(n * n).fill(-1), pos = [], nor = [], uv = [], cote = [], nb = 0;
    function dedans(xx, yy) { return xx >= 0 && yy >= 0 && xx < n && yy < n && m[yy * n + xx]; }
    function zz(xx, yy) { return dedans(xx, yy) ? z[yy * n + xx] : 0; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var pres = false; for (var dy = -1; dy <= 1 && !pres; dy++) for (var dx = -1; dx <= 1; dx++) if (dedans(x + dx, y + dy)) { pres = true; break; }
      if (!pres) continue; id[y * n + x] = nb++;
      var zx = (zz(x + 1, y) - zz(x - 1, y)) / 2, zy = (zz(x, y + 1) - zz(x, y - 1)) / 2, cy = (dec[Math.min(n - 1, y + 1)] - dec[Math.max(0, y - 1)]) / 2;
      var X = (x + .5 - fx) / fH, Y = -(y + .5 - fcy) / fH, h0 = zz(x, y), u = (x + .5) / n, v = (y + .5) / n;
      // devant
      var l1 = Math.hypot(zx, cy + zy, 1); pos.push(X, Y, (dec[y] + h0) / fH); nor.push(-zx / l1, (cy + zy) / l1, 1 / l1); uv.push(u, v, dec[y] + h0); cote.push(1);
      // derrière
      var l2 = Math.hypot(zx, cy - zy, 1); pos.push(X, Y, (dec[y] - h0) / fH); nor.push(-zx / l2, -(cy - zy) / l2, -1 / l2); uv.push(u, v, dec[y] - h0); cote.push(-1);
    }
    var tri = [];
    for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) {
      var A = id[y * n + x], B = id[y * n + x + 1], C = id[(y + 1) * n + x], D = id[(y + 1) * n + x + 1];
      if (A < 0 || B < 0 || C < 0 || D < 0) continue;
      tri.push(A * 2, C * 2, B * 2, B * 2, C * 2, D * 2, A * 2 + 1, B * 2 + 1, C * 2 + 1, B * 2 + 1, D * 2 + 1, C * 2 + 1);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), cote: new Float32Array(cote), tri: nb * 2 > 65535 ? new Uint32Array(tri) : new Uint16Array(tri),
      fx: fx, fy0: fy0, fH: fH, ech: ech, c0: c0, ep: Math.max.apply(null, ep) / fH };
  }

  var VS = "attribute vec3 p;attribute vec3 n;attribute vec3 t;attribute float c;uniform mat4 M;uniform mat4 R;varying vec3 vt;varying vec3 vn;varying vec3 vo;varying float vc;" +
    "void main(){vt=t;vc=c;vo=n;vn=(R*vec4(n,0.)).xyz;gl_Position=M*vec4(p,1.);}";
  // Chaque point prend la couleur de la photo qui le regarde : face devant, dos derrière, profil sur les flancs.
  var FS = "precision mediump float;uniform sampler2D F;uniform sampler2D D;uniform sampler2D P;uniform vec4 d;uniform vec4 q;uniform float aP;uniform float vC;uniform float ps;varying vec3 vt;varying vec3 vn;varying vec3 vo;varying float vc;" +
    "void main(){vec4 k=texture2D(F,vt.xy);float al=smoothstep(.3,.7,k.a);if(ps<.5){if(al<.5)discard;al=1.;}else{if(al>=.5||al<.02)discard;al*=2.;}if(vc<0.){k=texture2D(D,vec2(d.x-vt.x*d.y,d.z+vt.y*d.w));}" +
    "if(aP>.5){vec4 s=texture2D(P,vec2(q.x+vt.z*q.y,q.z+vt.y*q.w));float w=max(smoothstep(.4,.78,abs(vo.x)),vC)*step(.5,s.a);k=mix(k,s,w);}" +
    "float l=.8+.2*abs(normalize(vn).z);gl_FragColor=vec4(k.rgb*l,al);}";

  function mat(a, b) { var o = new Float32Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function rot(ax, ay) {
    var cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
    var rx = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]), ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
    return mat(rx, ry);
  }

  // creer(toile, { face, dos, profil }) → promesse d'un objet { detruire } ; rejette si la 3D n'est pas possible (on garde alors les photos).
  function creer(toile, src) {
    var gl = toile.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) return Promise.reject(new Error("webgl"));
    function lot(s) { return Promise.all([charger(s.face), charger(s.dos), s.profil ? charger(s.profil).catch(function () { return null; }) : null]); }
    function bon(F, D) { return F.aire > .08 && F.aire < .8 && D.aire > .08 && D.aire < .8 && Math.abs(F.aire - D.aire) < .12; }
    return lot(src).then(function (im) {
      var F = detourer(im[0], T), D = detourer(im[1], T);
      if (bon(F, D) || !src.gabarit) return [im, null];
      return lot(src.gabarit).then(function (g) { return [im, g]; });   // pièce claire : le contour est lu sur le coloris foncé
    }).then(function (r) {
      var im = r[0], g = r[1] || [], F = detourer(im[0], T, g[0]), D = detourer(im[1], T, g[1]), P = im[2] ? detourer(im[2], T, g[2]) : null;
      // détourage raté (photo mal cadrée, pas de coloris foncé) : on ne montre pas un volume faux
      if (!bon(F, D)) throw new Error("detourage");
      if (P && (P.aire < .03 || P.aire > .7)) P = null;
      var V = volume(F, P), u32 = V.tri instanceof Uint32Array;
      if (u32 && !gl.getExtension("OES_element_index_uint")) throw new Error("maillage");
      function shader(type, txt) { var s = gl.createShader(type); gl.shaderSource(s, txt); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
      var pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("programme"); gl.useProgram(pr);
      function tampon(nom, don, taille) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, don, gl.STATIC_DRAW); var l = gl.getAttribLocation(pr, nom); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, taille, gl.FLOAT, false, 0, 0); }
      tampon("p", V.pos, 3); tampon("n", V.nor, 3); tampon("t", V.uv, 3); tampon("c", V.cote, 1);
      var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, V.tri, gl.STATIC_DRAW);
      function texture(unite, nom, toileT) {
        var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unite); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, T, T, 0, gl.RGBA, gl.UNSIGNED_BYTE, toileT);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(pr, nom), unite);
      }
      texture(0, "F", F.pix); texture(1, "D", D.pix); texture(2, "P", (P || F).pix);
      // le dos est la même pièce vue de derrière : on recale sa photo sur le contour de la face, en miroir
      var fw = F.x1 - F.x0, fh = F.y1 - F.y0, dw = D.x1 - D.x0, dh = D.y1 - D.y0;
      gl.uniform4f(gl.getUniformLocation(pr, "d"), (D.x1 + F.x0 * dw / fw) / T, dw / fw, (D.y0 - F.y0 * dh / fh) / T, dh / fh);
      // profil : la profondeur (en cases) donne la colonne, la hauteur donne la ligne
      if (P) gl.uniform4f(gl.getUniformLocation(pr, "q"), V.c0 / T, V.ech / T, (P.y0 - V.fy0 * V.ech) / T, G * V.ech / T);
      gl.uniform1f(gl.getUniformLocation(pr, "aP"), P ? 1 : 0);
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      var uM = gl.getUniformLocation(pr, "M"), uR = gl.getUniformLocation(pr, "R"), uC = gl.getUniformLocation(pr, "vC"), uP = gl.getUniformLocation(pr, "ps");
      var E = { ax: 0, ay: 0, zoom: 1, demande: 0, mort: false };
      function dessiner() {
        E.demande = 0; if (E.mort) return;
        var r = toile.getBoundingClientRect(), dp = Math.min(window.devicePixelRatio || 1, 2) * 1.5, w = Math.max(2, Math.round(r.width * dp)), h = Math.max(2, Math.round(r.height * dp));
        if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
        gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        var f = 1 / Math.tan(.21), asp = w / h, pres = .1, loin = 10, dist = 2.95 / E.zoom;
        var pj = new Float32Array([asp >= 1 ? f / asp : f, 0, 0, 0, 0, asp >= 1 ? f : f * asp, 0, 0, 0, 0, (loin + pres) / (pres - loin), -1, 0, 0, 2 * loin * pres / (pres - loin), 0]);
        var R = rot(E.ax, E.ay), vue = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]);
        gl.uniformMatrix4fv(uM, false, mat(pj, mat(vue, R))); gl.uniformMatrix4fv(uR, false, R);
        var cote = Math.abs(Math.sin(E.ay)) * Math.cos(E.ax), pc = Math.min(1, Math.max(0, (cote - .8) / .17)); gl.uniform1f(uC, pc * pc * (3 - 2 * pc));   // vu de côté, c'est la photo de profil qui fait foi
        // deux passes : la pièce en plein, puis son contour adouci par-dessus (sans trouer la jointure entre le devant et le dos)
        var ty = u32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
        gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(uP, 0); gl.drawElements(gl.TRIANGLES, V.tri.length, ty, 0);
        gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(uP, 1); gl.drawElements(gl.TRIANGLES, V.tri.length, ty, 0); gl.depthMask(true);
      }
      function redessiner() { if (!E.demande) E.demande = requestAnimationFrame(dessiner); }
      // souris : on tourne dans tous les sens ; doigt : de gauche à droite (la page continue de défiler de haut en bas)
      var G0 = null;
      function bas(e) { G0 = { x: e.clientX, y: e.clientY, souris: e.pointerType === "mouse" }; try { toile.setPointerCapture(e.pointerId); } catch (x) {} toile.classList.add("prise"); }
      function bouge(e) {
        if (!G0) return; E.ay += (e.clientX - G0.x) * .011;
        if (G0.souris) E.ax = Math.max(-.75, Math.min(.75, E.ax + (e.clientY - G0.y) * .008));
        G0.x = e.clientX; G0.y = e.clientY; toile.dispatchEvent(new CustomEvent("rt3d-tourne")); redessiner();
      }
      function haut() { G0 = null; toile.classList.remove("prise"); }
      function molette(e) { e.preventDefault(); E.zoom = Math.max(1, Math.min(2.6, E.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); redessiner(); }
      function remise() { E.ax = 0; E.ay = 0; E.zoom = 1; redessiner(); }
      function touche(e) {
        var p = { ArrowLeft: [0, -.26], ArrowRight: [0, .26], ArrowUp: [-.15, 0], ArrowDown: [.15, 0] }[e.key]; if (!p) return;
        e.preventDefault(); e.stopPropagation(); E.ax = Math.max(-.75, Math.min(.75, E.ax + p[0])); E.ay += p[1]; redessiner();
      }
      toile.addEventListener("pointerdown", bas); toile.addEventListener("pointermove", bouge); toile.addEventListener("pointerup", haut); toile.addEventListener("pointercancel", haut);
      toile.addEventListener("wheel", molette, { passive: false }); toile.addEventListener("dblclick", remise); toile.addEventListener("keydown", touche);
      var obs = window.ResizeObserver ? new ResizeObserver(redessiner) : null; if (obs) obs.observe(toile);
      dessiner();
      return {
        tourner: function (ax, ay) { E.ax = ax; E.ay = ay; redessiner(); },
        detruire: function () {
          E.mort = true; if (obs) obs.disconnect();
          toile.removeEventListener("pointerdown", bas); toile.removeEventListener("pointermove", bouge); toile.removeEventListener("pointerup", haut); toile.removeEventListener("pointercancel", haut);
          toile.removeEventListener("wheel", molette); toile.removeEventListener("dblclick", remise); toile.removeEventListener("keydown", touche);
          var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext();
        }
      };
    });
  }
  window.RT3D = { creer: creer };
})();
