/* As seis dores em 3D. Cada cena dura TEMPO segundos: primeiro o problema, depois a bola chega e resolve. */
const TEMPO = 7;

function criaCenas(cv) {
  const {T, rend, cena, cam, luz, frente, mat, sombra, forma, caixa, face, pinta, letra, cheio, pilula} = oficina(cv, {alfa:true, sombra:1024});
  let sem = 23; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const R = .62, grupos = Array.from({length:6}, () => { const g = new T.Group(); g.visible = false; cena.add(g); return g; });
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
  { const s = forma(8.6, 7.4, .7); s.holes.push(new T.Path(forma(7.8, 6.6, .45).getPoints(10).reverse())); const g = new T.ExtrudeGeometry(s, {depth:.5, bevelSize:.06, bevelThickness:.06, bevelSegments:3, curveSegments:10}); g.translate(0, 0, -.25); est.add(sombra(new T.Mesh(g, mat(COR.w)))); }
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

  /* 3. Chega mensagem e eu não dou conta */
  const balao = (t, meu, w, y, em) => { const g = new T.Group(), c = meu ? COR.mar : COR.w, b = caixa(w, 1.42, .55, .7, c); b.add(face(w - .5, 1.1, .3, pinta(w - .5, 1.1, x => { cheio(x, c, w - .5, 1.1); letra(x, t, (w - .5) / 2, .57, .52, meu ? COR.w : COR.mar, 600, 'center'); }), .55)); g.add(b);
    const rab = caixa(.7, .7, .5, .1, c); rab.rotation.z = Math.PI / 4; rab.position.set(meu ? w / 2 - 1 : 1 - w / 2, -.58, 0); g.add(rab); g.userData = {em, meu, X:(meu ? 1 : -1) * (4.7 - w / 2), y}; grupos[2].add(g); return g; };
  const conversa = [['Tem horário hoje?', 0, 5.6, 8.9, .15], ['Quanto custa?', 0, 4.8, 5.6, .65], ['Alguém aí?', 0, 4, 2.3, 1.1], ['Tenho às 14h ou às 16h.', 1, 7.2, 7.3, 2.5], ['Te mandei a tabela!', 1, 6, 4, 3], ['Oi! Como posso ajudar?', 1, 6.9, .95, 3.5]].map(b => balao(...b));
  const c3 = t => { conversa.forEach((g, i) => { const u = g.userData, aflito = u.meu ? 0 : seg(t, 1.2, 1.5) * (1 - seg(t, 2.1 + i * .5, 2.3 + i * .5)); mostra(g, pula(seg(t, u.em, u.em + .34))); g.position.set(u.X, u.y + Math.sin(t * 1.5 + i) * .05, u.meu ? .5 : 0); g.rotation.z = Math.sin(t * 34 + i * 2) * .035 * aflito; });
    anda([[1.75, 6.5, 13, .8, 0], [2.4, 3.6, 8.1 + R, .5, 0], [2.95, 1.6, 4.8 + R, .8, .7], [3.45, 0, 1.75 + R, .9, .7], [4.05, -3.8, R, 1.8, 2], ...quica(4.675, 8, -3.8, R, 1.8, 1.1)], t); };

  /* 4. Vivo copiando dado de um lugar para outro */
  const alt = [3, 5, 8, 11], fichas = [], papel = pinta(2.3, 1.8, x => { cheio(x, COR.w, 2.3, 1.8); pilula(x, .22, .24, 1.1, .2, .1, COR.mar); for (let i = 0; i < 4; i++) pilula(x, .22, .66 + i * .25, i % 2 ? 1.3 : 1.8, .1, .05, '#b9c9ee'); });
  alt.forEach((n, c) => { for (let j = 0; j < n; j++) { const b = caixa(2.3, 1.8, .5, .14, c === 3 ? COR.sol : j % 2 ? COR.w : '#c9d8fb'); if (c < 3) b.add(face(2.2, 1.7, .12, papel, .5)); const a = rnd() * 6.28, r = 1.6 + rnd() * 4.4; b.userData = {fx:(c - 1.5) * 2.75, fy:.27 + j * .52, a, r, y:1.2 + rnd() * 6.6, rx:rnd() * 5, ry:rnd() * 5, rz:rnd() * 5, at:j / 11 * .45 + rnd() * .12}; fichas.push(b); grupos[3].add(b); } });
  const TOPO = .27 + 10 * .52 + .25, XT = 1.5 * 2.75;
  const c4 = t => { const o = seg(t, 2, 3.6); for (const q of fichas) { const u = q.userData, k = 1 - suave(seg(o, u.at, u.at + .42)), a = u.a + Math.min(t, 3) * 1.1; q.position.set(leva(u.fx, Math.cos(a) * u.r, k), leva(u.fy, u.y, k) + 4 * k * (1 - k) * 1.2, Math.sin(a) * u.r * .6 * k); q.rotation.set((u.rx + t) * k - Math.PI / 2 * (1 - k), (u.ry + t * .6) * k, u.rz * k); }
    anda([[1.3, -3, 13, 2.6, 0], [2, -3, R, 2.6, 0], [2.7, 0, R, 3, 2], [3.6, XT, TOPO + R, 0, 4], ...quica(4.225, 8, XT, TOPO + R, 0)], t); };

  /* 5. O cliente compra uma vez e some */
  const app = new T.Group(); app.rotation.y = -.22; grupos[4].add(app);
  { const b = caixa(4.1, 8.1, .5, .62, COR.mar); b.add(face(3.76, 7.74, .5, pinta(3.76, 7.74, x => { cheio(x, COR.w, 3.76, 7.74); pilula(x, 1.28, .16, 1.2, .26, .13, COR.mar); letra(x, 'Seu clube', .3, .98, .5, COR.mar, 800); letra(x, '10 visitas = 1 grátis', .3, 1.44, .25, '#46568a', 500);
      for (let i = 0; i < 10; i++) { x.fillStyle = i < 9 ? COR.azul : COR.gelo; x.beginPath(); x.arc(.68 + i % 4 * .8, 2.2 + (i >> 2) * .82, .3, 0, 7); x.fill(); } pilula(x, .3, 4.62, 3.16, .95, .26, COR.gelo); letra(x, 'Falta só uma visita', 1.88, 5.1, .28, COR.mar, 800, 'center'); pilula(x, .3, 6.25, 3.16, .98, .49, COR.azul); letra(x, 'Marcar', 1.88, 6.76, .4, COR.w, 800, 'center'); }), .5)); app.add(b); }
  const avisos = [['Faz 30 dias!', 'Vamos marcar de novo?', -2.2, 2.9, 1.3, 2.2], ['Horário marcado', 'Sexta, às 14:00', 2.3, .4, 1.6, 4.2], ['Você ganhou 1 grátis', 'Obrigado por voltar', -2.1, -1.5, 1.8, 4.8]].map(([a, b, x, y, z, em], i) => { const c = i === 1 ? COR.sol : COR.w, g = caixa(4.3, 1.15, .24, .34, c); g.add(face(4.2, 1.05, .3, pinta(4.2, 1.05, q => { cheio(q, c, 4.2, 1.05); q.fillStyle = i === 1 ? COR.mar : COR.azul; q.beginPath(); q.arc(.55, .525, .27, 0, 7); q.fill(); letra(q, a, 1.02, .37, .33, COR.mar, 800); letra(q, b, 1.02, .73, .25, COR.mar, 500); }), .24)); g.userData = {x, y, z, em}; app.add(g); return g; });
  const c5 = t => { app.position.y = 4.25 - .15 * baque(t, 3.9); app.rotation.z = Math.sin(t * 40) * .02 * seg(t, 2.1, 2.2) * (1 - seg(t, 2.5, 2.7)); avisos.forEach((g, i) => { const u = g.userData, k = pula(seg(t, u.em, u.em + .36)); mostra(g, k); g.position.set(u.x * (.4 + .6 * k), u.y + Math.sin(t * 1.5 + i * 2) * .07, u.z * k); });
    anda([[0, 1, R, 3, 0], [.45, 3.6, R, 3, 1.2], [.95, 7.4, R, 2, 1.4], [1.5, 13, R, 0, 1.6], [2.7, 13, R, 0, 0], [3.2, 6.6, R, 2.6, 2], [3.9, .35, 1.75, .95, 3.4], ...quica(4.525, 8, .35, 1.75, .95, .5)], t); };

  /* 6. Comecei um sistema com IA e travou */
  const blocos = ['cadastro', 'login', 'pagamento', 'relatório', 'backup'].map((n, i) => { const c = [COR.azul, COR.w, '#9db8f7', COR.w, COR.azul][i], b = caixa(6.4, 1.3, 2.4, .3, c); b.add(face(5.6, 1, .2, pinta(5.6, 1, x => { cheio(x, c, 5.6, 1); letra(x, n, .15, .5, .62, c === COR.azul ? COR.w : COR.mar, 800); }), 2.4));
    const luzinha = new T.Mesh(new T.SphereGeometry(.2, 20, 14), new T.MeshBasicMaterial({color:COR.mar})); luzinha.position.set(2.6, 0, 1.22); b.add(luzinha); b.userData = {i, dx:[.5, -1, 1.15, -.7, 0][i], rz:[.02, -.05, .09, -.13, 0][i], ry:[.15, -.32, .4, -.5, 0][i], luzinha}; grupos[5].add(b); return b; });
  const cOn = new T.Color(COR.sol), cOff = new T.Color('#33457a');
  const c6 = t => { for (const b of blocos) { const u = b.userData, i = u.i, em = 2.05 + i * .13, k = 1 - pula(seg(t, em, em + .42)), treme = Math.sin(t * 46 + i * 1.7) * .03 * seg(t, .8, 1.6) * (t < em ? 1 : 0), fora = i === 4 ? k : 0;
      b.position.set(u.dx * k + treme + fora * 5.4, .68 + i * 1.36 + (i < 4 ? k * i * .07 : 0) - fora * (5.4 - Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - k))) * 3), fora * 1.4); b.rotation.set(0, u.ry * k + fora * .6, u.rz * k + treme * .4 - fora * .2); u.luzinha.material.color.copy(t > em + .3 ? cOn : cOff); if (t < em && Math.sin(t * 13 + i * 2) > .5) u.luzinha.material.color.copy(cOn); }
    anda([[1.3, -.4, 14, 0, 0], [2.05, -.4, 5.9 + R, 0, 0], [2.95, 0, 6.85 + R, 0, 2.6], ...quica(3.575, 8, 0, 6.85 + R, 0)], t); };

  const pulaSuave = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 1.7 * (k - 1) ** 3 + .7 * (k - 1) ** 2;
  /* câmera: [altura do alvo, largura, altura do quadro, giro inicial, giro final, inclinação] */
  const cenas = [c1, c2, c3, c4, c5, c6], VER = [[3.7, 12.6, 12, -.38, .3, .2], [5.3, 10.4, 12, .34, -.24, .07], [5.2, 10.6, 11.4, -.3, .22, .06], [3.9, 12.4, 9.8, .4, -.36, .2], [4.5, 10.4, 10.2, .3, -.2, .1], [4.1, 10, 9.8, -.45, .32, .16]];
  let W = 1, H = 1;
  return {
    medir() { W = cv.clientWidth; H = cv.clientHeight; rend.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); rend.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); },
    desenha(i, t, mx = 0) {
      const [y, w, h, a0, a1, inc] = VER[i], f = 2 * Math.tan(14 * Math.PI / 180), a = leva(a0, a1, 1 - (1 - seg(t, 0, TEMPO)) ** 1.6) + mx * .12, d = Math.max(w / (f * cam.aspect), h * 1.13 / f) * (1.06 - .06 * sai(seg(t, 0, TEMPO)));
      cam.position.set(Math.sin(a) * Math.cos(inc) * d, y + Math.sin(inc) * d, Math.cos(a) * Math.cos(inc) * d); cam.lookAt(0, y, 0); luz.target.position.set(0, 2, 0); luz.position.set(-9, 22, 15); frente.position.set(5, 6, 30);
      grupos.forEach((g, n) => { g.visible = n === i; }); grupos[i].scale.setScalar(Math.max(.01, leva(.55, 1, pula(seg(t, 0, .5))))); bola.material.color.set(i === 2 ? COR.azul : COR.sol); cenas[i](t); rend.render(cena, cam);
    }
  };
}
