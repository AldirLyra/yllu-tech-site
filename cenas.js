/* As quatro dores em 3D. Cada cena dura TEMPO segundos: primeiro o problema, depois a bola chega e resolve. */
const TEMPO = 7;

function criaCenas(cv) {
  const {T, rend, cena, cam, ilumina, mat, sombra, forma, caixa, face, pinta, letra, cheio, pilula} = oficina(cv, {alfa:true, sombra:1024});
  let sem = 23; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const R = .62, grupos = Array.from({length:4}, () => { const g = new T.Group(); g.visible = false; cena.add(g); return g; });
  const mostra = (g, k) => { g.visible = k > .01; g.scale.setScalar(Math.max(.01, k)); };
  const baque = (t, em) => Math.max(0, 1 - Math.abs(t - em) / .13), leva = (a, b, k) => a + (b - a) * k;
  const bola = sombra(new T.Mesh(new T.SphereGeometry(R, 40, 28), mat(COR.sol, .3).clone())); cena.add(bola);
  /* caminho da bola: [tempo, x, y, z, altura do pulo até aqui] */
  const anda = (P, t) => { const ult = P.at(-1)[0]; if (t > ult) t = ult - .625 + (t - ult) % .625; /* depois do fim, segue quicando no lugar */ let i = P.findIndex(k => t < k[0]); bola.visible = t >= P[0][0]; if (i < 0) i = P.length - 1; const a = P[Math.max(0, i - 1)], b = P[i], u = seg(t, a[0], b[0]), perto = Math.min(Math.abs(t - a[0]), Math.abs(b[0] - t)), q = 1 - .22 * Math.max(0, 1 - perto / .08) * (b[4] || a[4] ? 1 : 0);
    bola.position.set(leva(a[1], b[1], u), leva(a[2], b[2], u) + b[4] * 4 * u * (1 - u) - R * (1 - q), leva(a[3], b[3], u)); bola.scale.set(2 - q, q, 2 - q); };
  const quica = (de, ate, x, y, z, h = .7) => { const p = []; for (let t = de; t <= ate; t += .625) p.push([t, x, y, z, h]); return p; };

  /* 1. Quase ninguém me encontra */
  const ad = new T.Group(); grupos[0].add(ad);
  { const b = caixa(6.2, 7.2, .5, .5, COR.mar); b.add(face(5.9, 6.9, .4, pinta(5.9, 6.9, x => { cheio(x, COR.w, 5.9, 6.9); x.fillStyle = COR.sol; x.beginPath(); x.arc(.7, .68, .38, 0, 7); x.fill(); letra(x, 'Seu negócio', 1.3, .5, .4, COR.mar, 800); letra(x, 'Patrocinado', 1.3, .9, .28, '#46568a', 500);
      x.fillStyle = COR.azul; x.fillRect(0, 1.35, 5.9, 4.1); letra(x, 'Tem vaga', .4, 2.6, 1.06, COR.w, 800); letra(x, 'hoje.', .4, 3.7, 1.06, COR.sol, 800); letra(x, 'Perto de você', .4, 4.8, .4, COR.w, 600); pilula(x, .3, 5.72, 5.3, .88, .44, COR.sol); letra(x, 'Chamar agora', 2.95, 6.18, .42, COR.mar, 800, 'center'); }), .5)); ad.add(b); }
  const gente = [[2.7, 6], [3.85, 8], [5, 11]].flatMap(([d, n], f) => Array.from({length:n}, (_, j) => { const r = .34 + rnd() * .13, a = ((j + .5) / n - .5) * 2.2, m = sombra(new T.Mesh(new T.SphereGeometry(r, 20, 14), mat([COR.azul, COR.mar, COR.sol, '#9db8f7'][rnd() * 4 | 0], .36))), l = j % 2 ? 1 : -1;
    m.userData = {r, l, x:Math.sin(a) * d, z:-.9 + Math.cos(a) * d * .9, x0:-l * (3 + rnd() * 8), z0:1.6 + rnd() * 4, em:rnd() * .5 + f * .28, v:2.4 + rnd() * 1.6}; grupos[0].add(m); return m; }));
  const c1 = t => {
    const giro = pulaSuave(seg(t, 2, 2.9)); ad.position.set(0, 3.95 - .2 * baque(t, 2), -1.2); ad.rotation.set(0, leva(-.5, Math.PI * 2, giro), leva(.09, 0, giro)); ad.scale.setScalar(leva(.72, 1, giro));
    for (const m of gente) { const u = m.userData, k = seg(t, 2.35 + u.em, 3.5 + u.em), e = 1 - (1 - k) ** 1.6, px = u.x0 + u.l * u.v * Math.min(t, 2.35 + u.em), p = Math.abs(Math.sin(k * Math.PI * 3)); m.position.set(leva(px, u.x, e), u.r + p * 1.5 * (1 - k * .5) + (k >= 1 ? Math.abs(Math.sin((t - 3.5 - u.em) * 5)) * .3 : 0), leva(u.z0, u.z, e)); }
    anda([[1.3, 0, 13, -1.2, 0], [2, 0, 7.55 + R, -1.2, 0], ...quica(2.625, 8, 0, 7.55 + R, -1.2)], t); };

  /* 2. Meu anúncio passa batido */
  const est = new T.Group(); est.position.set(0, 5.45, 0); grupos[1].add(est);
  { const s = forma(8.6, 7.4, .7); s.holes.push(new T.Path(forma(7.8, 6.6, .45).getPoints(10).reverse())); const g = new T.ExtrudeGeometry(s, {depth:.5, bevelSize:.06, bevelThickness:.06, bevelSegments:3, curveSegments:10}); g.translate(0, 0, -.25); est.add(sombra(new T.Mesh(alisa(g), mat(COR.w)))); }
  const ceu = face(8, 6.8, .5, pinta(8, 6.8, x => { const g = x.createLinearGradient(0, 0, 0, 6.8); g.addColorStop(0, COR.fundo); g.addColorStop(1, COR.azul); x.fillStyle = g; x.fillRect(0, 0, 8, 6.8); x.fillStyle = COR.w; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(rnd() * 8, rnd() * 6.8, .014 + rnd() * .03, 0, 7); x.fill(); } }), 0); ceu.position.z = -.4; est.add(ceu);
  const lua = sombra(new T.Mesh(new T.SphereGeometry(1.7, 40, 28), mat('#a9bdf0', .95))); est.add(lua);
  [[.5, 1, 1.25, .34], [-.7, .75, 1.4, .24], [.05, .1, 1.72, .3], [-1.1, -.1, 1.33, .2], [1.15, .1, 1.3, .22]].forEach(([x, y, z, r]) => { const c = new T.Mesh(new T.SphereGeometry(r, 18, 12), mat('#6f8bd8', 1)); c.position.set(x, y, z).setLength(1.7 - r * .55); lua.add(c); });
  const lata = new T.Group(); est.add(lata);
  { const corpo = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 3, 48, 1, true), new T.MeshStandardMaterial({map:pinta(6.9, 3, x => { cheio(x, COR.sol, 6.9, 3); for (let i = 0; i < 2; i++) { letra(x, 'sua', 1.72 + i * 3.45, 1.1, .84, COR.mar, 800, 'center'); letra(x, 'marca', 1.72 + i * 3.45, 1.86, .84, COR.mar, 800, 'center'); } }), roughness:.28, metalness:.15, envMapIntensity:.8})); lata.add(sombra(corpo));
    const pr = new T.MeshStandardMaterial({color:'#dfe6f5', roughness:.22, metalness:.75, envMapIntensity:1.1}); for (const k of [1, -1]) { const c = sombra(new T.Mesh(new T.CylinderGeometry(k > 0 ? .9 : 1.1, k > 0 ? 1.1 : .9, .24, 48), pr)); c.position.y = k * 1.62; lata.add(c); } }
  const planeta = new T.Group(); planeta.add(sombra(new T.Mesh(new T.SphereGeometry(.72, 32, 22), mat(COR.azul, .4)))); { const a = sombra(new T.Mesh(new T.TorusGeometry(1.12, .1, 12, 50), mat(COR.sol, .4))); a.rotation.x = 1.25; a.scale.z = .4; planeta.add(a); } est.add(planeta);
  const FRASE = 'Meu refrigerante na lua', cvF = document.createElement('canvas'); cvF.width = 880; cvF.height = 130; const txF = new T.CanvasTexture(cvF); txF.colorSpace = T.SRGBColorSpace; let nF = -1;
  const digita = n => { if (n === nF) return; nF = n; const x = cvF.getContext('2d'), s = FRASE.slice(0, n); x.setTransform(110, 0, 0, 110, 0, 0); x.textBaseline = 'middle'; cheio(x, COR.w, 8, 1.2); letra(x, s, .15, .61, .62, COR.mar, 600); if (n < FRASE.length) pilula(x, .22 + x.measureText(s).width, .22, .07, .76, .03, COR.azul); txF.needsUpdate = true; };
  const campo = caixa(8.6, 1.5, .45, .74, COR.w); campo.add(face(7.9, 1.18, .3, txF, .45)); campo.position.set(0, .95, 1.1); grupos[1].add(campo);
  const c2 = t => { const g = 2.1, tb = t - g; digita(Math.floor(seg(t, .5, 1.9) * FRASE.length)); ceu.material.color.setScalar(leva(.22, 1, suave(seg(t, g, g + .4)))); campo.scale.setScalar(1 + .06 * baque(t, g));
    mostra(lua, pula(seg(t, g, g + .45))); lua.position.set(-.3, -2.3, .9); lua.rotation.set(.35, tb * .4 - .5, 0);
    const kc = seg(t, g + .15, g + .7); mostra(lata, kc > 0 ? pula(kc) : 0); lata.position.set(-.3, .95 + 5 * (1 - sai(kc)) + Math.sin(t * 2.2) * .08, 1.5); lata.rotation.set(.1, 1.45 + 3 * (1 - sai(seg(t, g + .15, g + 1.2))) + (t > 4.4 ? Math.PI * 2 * suave(seg(t, 4.4, 5.6)) : 0), -.12);
    mostra(planeta, pula(seg(t, g + .35, g + .8))); planeta.position.set(2.5, 1.7, .6); planeta.rotation.z = -.35 + tb * .12; est.position.y = 5.45 - .15 * baque(t, 2.1);
    anda([[1.45, -2.4, 15, 0, 0], [2.1, -2.4, 9.2 + R, 0, 0], ...quica(2.725, 8, -2.4, 9.2 + R, 0)], t); };

  /* 4. Comecei um sistema com IA e travou */
  const blocos = ['cadastro', 'login', 'pagamento', 'relatório', 'backup'].map((n, i) => { const c = [COR.azul, COR.w, '#9db8f7', COR.w, COR.azul][i], b = caixa(6.4, 1.3, 2.4, .3, c); b.add(face(5.6, 1, .2, pinta(5.6, 1, x => { cheio(x, c, 5.6, 1); letra(x, n, .15, .5, .62, c === COR.azul ? COR.w : COR.mar, 800); }), 2.4));
    const luzinha = new T.Mesh(new T.SphereGeometry(.2, 20, 14), new T.MeshBasicMaterial({color:COR.mar})); luzinha.position.set(2.6, 0, 1.22); b.add(luzinha); b.userData = {i, dx:[.5, -1, 1.15, -.7, 0][i], rz:[.02, -.05, .09, -.13, 0][i], ry:[.15, -.32, .4, -.5, 0][i], luzinha}; grupos[3].add(b); return b; });
  const cOn = new T.Color(COR.sol), cOff = new T.Color('#33457a');
  const c4 = t => { for (const b of blocos) { const u = b.userData, i = u.i, em = 2.05 + i * .13, k = 1 - pula(seg(t, em, em + .42)), treme = Math.sin(t * 46 + i * 1.7) * .03 * seg(t, .8, 1.6) * (t < em ? 1 : 0), fora = i === 4 ? k : 0;
      b.position.set(u.dx * k + treme + fora * 5.4, .68 + i * 1.36 + (i < 4 ? k * i * .07 : 0) - fora * (5.4 - Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - k))) * 3), fora * 1.4); b.rotation.set(0, u.ry * k + fora * .6, u.rz * k + treme * .4 - fora * .2); u.luzinha.material.color.copy(t > em + .3 ? cOn : cOff); if (t < em && Math.sin(t * 13 + i * 2) > .5) u.luzinha.material.color.copy(cOn); }
    anda([[1.3, -.4, 14, 0, 0], [2.05, -.4, 5.9 + R, 0, 0], [2.95, 0, 6.85 + R, 0, 2.6], ...quica(3.575, 8, 0, 6.85 + R, 0)], t); };

  /* 3. Meu evento ainda está só na planta */
  const maq = new T.Group(); grupos[2].add(maq); const LW = 10.6, LD = 8.2, ergue = [];
  const ESTANDES = [[-3.9, -.5], [-3.9, 1.1], [-3.9, 2.7], [3.9, -.5], [3.9, 1.1], [3.9, 2.7]];
  { const p = caixa(LW, LD, .3, .5, COR.w); p.add(face(LW - .2, LD - .2, .42, pinta(LW - .2, LD - .2, x => { cheio(x, COR.w, LW, LD); x.translate(LW / 2 - .1, LD / 2 - .1); x.strokeStyle = '#d3dffb'; x.lineWidth = .02; for (let i = -10; i <= 10; i++) { x.beginPath(); x.moveTo(i * .6, -5); x.lineTo(i * .6, 5); x.moveTo(-6, i * .6); x.lineTo(6, i * .6); x.stroke(); }
      x.strokeStyle = COR.azul; x.lineWidth = .06; const q = (a, b, w, h, t) => { x.strokeRect(a - w / 2, b - h / 2, w, h); if (t) letra(x, t, a, b + .02, .36, COR.azul, 600, 'center'); }; q(0, -2.75, 5.2, 1.7, 'palco'); ESTANDES.forEach(([a, b], i) => q(a, b, 1.7, 1.2, String(i + 1))); q(0, .75, 3.6, 2.6, 'plateia'); q(0, 3.25, 2.6, .5, 'entrada');
      x.setLineDash([.16, .14]); x.beginPath(); x.moveTo(0, 3); x.lineTo(-2.5, 2.4); x.lineTo(-2.5, -1.3); x.lineTo(0, -1.8); x.stroke(); }), .3)); p.rotation.x = -Math.PI / 2; p.position.y = .15; maq.add(p); }
  const poe = (m, x, y, z, em) => { const g = new T.Group(); g.add(m); m.position.y = y; g.position.set(x, .3, z); g.userData = {em}; ergue.push(g); maq.add(g); return g; };
  poe(caixa(5.2, .5, 1.7, .08, COR.mar), 0, .25, -2.75, 0); { const b = caixa(4.7, 2.5, .22, .12, COR.mar); b.add(face(4.5, 2.3, .08, pinta(4.5, 2.3, x => { cheio(x, COR.azul, 4.5, 2.3); letra(x, 'Seu evento', 2.25, .82, .82, COR.w, 800, 'center'); }), .22)); poe(b, 0, 1.85, -3.4, .12); }
  for (const l of [-1, 1]) { poe(caixa(.24, 3.7, .24, .05, '#9db8f7'), l * 2.75, 1.85, -3.35, .05); }
  poe(caixa(5.74, .24, .24, .05, '#9db8f7'), 0, 3.6, -3.35, .3);
  ESTANDES.forEach(([x, z], i) => { const g = new T.Group(), c = [COR.azul, COR.sol, '#9db8f7'][i % 3], b = caixa(1.5, .62, .8, .08, c), f = caixa(1.6, 1.4, .12, .05, COR.w); b.position.set(0, .31, .1); f.position.set(0, .7, -.5); g.add(b, f); for (const l of [-1, 1]) { const h = caixa(.09, 1.4, .09, .03, COR.mar); h.position.set(l * .72, .7, .42); g.add(h); } const t = caixa(1.75, .24, 1.25, .08, c); t.position.y = 1.5; g.add(t); poe(g, x, 0, z, .35 + i * .09); });
  for (let f = 0; f < 4; f++) for (let c = 0; c < 6; c++) poe(sombra(new T.Mesh(new T.SphereGeometry(.17, 16, 12), mat((f * 5 + c * 3) % 4 ? COR.azul : COR.sol, .4))), (c - 2.5) * .56, .17, -.15 + f * .62, .8 + rnd() * .5);
  for (const l of [-1, 1]) poe(caixa(.3, 1.7, .3, .06, COR.sol), l * 1.2, .85, 3.25, .55); { const b = caixa(2.7, .6, .34, .1, COR.sol); b.add(face(2.5, .5, .05, pinta(2.5, .5, x => { cheio(x, COR.sol, 2.5, .5); letra(x, 'entrada', 1.25, .27, .36, COR.mar, 800, 'center'); }), .34)); poe(b, 0, 1.95, 3.25, .65); }
  const c3 = t => { maq.rotation.y = .25 * Math.sin(t * .5); for (const g of ergue) { const k = pula(seg(t, 2.05 + g.userData.em, 2.45 + g.userData.em)); g.visible = k > .01; g.scale.set(.6 + .4 * Math.min(1, k), Math.max(.01, k), .6 + .4 * Math.min(1, k)); }
    maq.position.y = -.14 * baque(t, 2); anda([[1.35, 0, 12, 4.6, 0], [2, 0, .3 + R, 4.6, 0], [2.7, -2.4, .3 + R, 2, 1.4], [3.3, -2.4, .3 + R, -.6, 1.2], [4.1, 0, .8 + R, -2.3, 2.2], ...quica(4.725, 8, 0, .8 + R, -2.3, .6)], t); bola.position.y -= R * .4; bola.position.applyAxisAngle(EIXO, maq.rotation.y); bola.scale.multiplyScalar(.6); /* na maquete, a bola é visitante */ };
  const EIXO = new T.Vector3(0, 1, 0);

  const pulaSuave = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 1.7 * (k - 1) ** 3 + .7 * (k - 1) ** 2;
  /* câmera: [altura do alvo, largura, altura do quadro, giro inicial, giro final, inclinação, inclinação antes de resolver] */
  const cenas = [c1, c2, c3, c4], VER = [[3.7, 12.6, 12, -.38, .3, .2], [5.3, 10.4, 12, .34, -.24, .07], [1.7, 13.4, 9.6, -.25, .2, .5, .95], [4.1, 10, 9.8, -.45, .32, .16]];
  const FUNDOS = [COR.gelo, COR.mar, COR.azul, COR.sol].map(c => new T.Color(c)); let W = 1, H = 1;
  return {
    medir() { W = cv.clientWidth; H = cv.clientHeight; rend.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); rend.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    desenha(i, t, mx = 0) {
      const [y, w, h, a0, a1, inc1, inc0 = inc1] = VER[i], inc = leva(inc0, inc1, suave(seg(t, 1.8, 3.2))), f = 2 * Math.tan(14 * Math.PI / 180), a = leva(a0, a1, 1 - (1 - seg(t, 0, TEMPO)) ** 1.6) + mx * .12, d = Math.max(w / (f * cam.aspect), h * 1.13 / f) * (1.06 - .06 * sai(seg(t, 0, TEMPO)));
      cam.position.set(Math.sin(a) * Math.cos(inc) * d, y + Math.sin(inc) * d, Math.cos(a) * Math.cos(inc) * d); cam.lookAt(0, y, 0); ilumina(0, FUNDOS[i], d, Math.min(17, f * d * cam.aspect * .94)); /* a mancha cabe inteira no quadro, que é transparente */
      grupos.forEach((g, n) => { g.visible = n === i; }); grupos[i].scale.setScalar(Math.max(.01, leva(.55, 1, pula(seg(t, 0, .5))))); bola.material.color.set(i === 3 ? COR.azul : COR.sol); cenas[i](t); rend.render(cena, cam);
    }
  };
}
