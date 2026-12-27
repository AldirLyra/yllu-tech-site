/* O filme 3D. Um único valor, s (rolagem medida em telas), decide câmera, bola, peças e cor de fundo. */
const seg = (s, a, b) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const suave = k => k * k * (3 - 2 * k);
const sai = k => 1 - (1 - k) ** 3;
const pula = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const COR = {mar:'#091b47', sol:'#fed502', azul:'#2456e6', gelo:'#e4edff', fundo:'#12349b', w:'#ffffff'};

/* sombra que nasce nítida no contato e abre conforme se afasta da peça. Entra no lugar do filtro padrão do three.js */
{ const [BUSCA, LUZ] = Math.min(innerWidth, innerHeight) < 821 && innerWidth < 1100 ? [6, 11] : [10, 18]; /* menos amostras no celular */
  const C = THREE.ShaderChunk, p = C.shadowmap_pars_fragment, a = p.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = p.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
  if (a > 0 && b > a) C.shadowmap_pars_fragment = p.slice(0, a).replace('float getShadow(', `
    float sombraMacia( sampler2D mapa, vec3 c, vec2 inclina ) {
      float giro = 6.2832 * fract( 52.9829 * fract( dot( gl_FragCoord.xy, vec2( .06711, .00584 ) ) ) ), soma = 0., n = 0.;
      for ( int i = 0; i < ${BUSCA}; i ++ ) { float f = float( i ), a = f * 2.4 + giro; vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( ( f + .5 ) / ${BUSCA}. ) * .034;
        float z = unpackRGBAToDepth( texture2D( mapa, c.xy + o ) ); if ( z < c.z + dot( o, inclina ) - .0006 ) { soma += z; n += 1.; } }
      if ( n < .5 ) return 1.;
      float raio = clamp( ( c.z - soma / n ) * .3, .0014, .034 ), luz = 0.;
      for ( int i = 0; i < ${LUZ}; i ++ ) { float f = float( i ), a = f * 2.4 + giro; vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( ( f + .5 ) / ${LUZ}. ) * raio;
        luz += step( c.z + dot( o, inclina ) - .0006, unpackRGBAToDepth( texture2D( mapa, c.xy + o ) ) ); }
      return luz / ${LUZ}.;
    }
    float getShadow(`).replace('bool inFrustum', `vec3 dx = dFdx( shadowCoord.xyz ), dy = dFdy( shadowCoord.xyz ); float det = dx.x * dy.y - dx.y * dy.x;
      vec2 inclina = abs( det ) < 1e-12 ? vec2( 0. ) : clamp( vec2( dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z ) / det, -1.2, 1.2 );
      bool inFrustum`) + '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n shadow = sombraMacia( shadowMap, shadowCoord.xyz, inclina );\n' + p.slice(b); }

/* arredonda a luz nas quinas: junta as normais vizinhas e mantém vivas as arestas acima de ~40 graus */
const alisa = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, mapa = new Map(), N = n.array.slice(), ids = [];
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 1e3)},${Math.round(p.getY(i) * 1e3)},${Math.round(p.getZ(i) * 1e3)}`; let l = mapa.get(k); if (!l) mapa.set(k, l = []); l.push(i); ids.push(l); }
  for (let i = 0; i < p.count; i++) { const a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2]; let x = 0, y = 0, z = 0; for (const j of ids[i]) { const u = N[j * 3], v = N[j * 3 + 1], w = N[j * 3 + 2]; if (a * u + b * v + c * w > .76) { x += u; y += v; z += w; } } const m = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / m, y / m, z / m); }
  return g; };

/* estúdio e ferramentas de modelagem, usados pelo filme e pelas cenas das dores */
function oficina(cv, {alfa = false, sombra:sombraPx = 2048, carregou = () => {}} = {}) {
  const T = THREE, rend = new T.WebGLRenderer({canvas:cv, antialias:true, alpha:alfa, powerPreference:'high-performance'});
  rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .5, 400); if (!alfa) cena.background = new T.Color(COR.mar);

  /* estúdio: um céu claro com duas luzes grandes, para o plástico ter brilho */
  { const e = new T.Scene(), g = new T.SphereGeometry(20, 32, 24), p = g.attributes.position, tons = [], baixo = new T.Color(0x2b3766), cima = new T.Color(0xc9d4f2), c = new T.Color();
    for (let i = 0; i < p.count; i++) { c.lerpColors(baixo, cima, suave(seg(p.getY(i) / 20, -.55, .75))); tons.push(c.r, c.g, c.b); } g.setAttribute('color', new T.Float32BufferAttribute(tons, 3)); e.add(new T.Mesh(g, new T.MeshBasicMaterial({vertexColors:true, side:T.BackSide})));
    for (const [x, y, z, w, h, f] of [[-7, 9, 8, 9, 5, 5.5], [9, 6, 5, 3, 9, 4], [3, 7, -12, 14, 3, 5]]) { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:0xffffff, side:T.DoubleSide})); q.material.color.multiplyScalar(f); q.position.set(x, y, z); q.lookAt(0, 0, 0); e.add(q); }
    cena.environment = new T.PMREMGenerator(rend).fromScene(e, .03).texture; }
  /* principal quente, preenchimento de frente, contorno frio por trás e o rebote da cor do chão */
  const luz = new T.DirectionalLight(0xfff6e6, 2.3); luz.castShadow = true; luz.shadow.mapSize.set(sombraPx, sombraPx); luz.shadow.bias = -.0004; luz.shadow.normalBias = .055;
  Object.assign(luz.shadow.camera, {left:-15, right:15, top:15, bottom:-15, near:1, far:70}); const frente = new T.DirectionalLight(0xffffff, .85), contorno = new T.DirectionalLight(0xcfdcff, 1.5), rebote = new T.HemisphereLight(0xffffff, 0xffffff, .3); cena.add(luz, luz.target, frente, frente.target, contorno, contorno.target, rebote);
  const plano = (w, h, m, y) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.rotation.x = -Math.PI / 2; p.position.y = y; cena.add(p); return p; };
  const chao = plano(700, 160, new T.ShadowMaterial({opacity:.5}), 0); chao.receiveShadow = true; chao.renderOrder = -1;
  /* mancha de luz no chão, para a peça não flutuar em cor chapada */
  const cl = document.createElement('canvas'); cl.width = cl.height = 256; { const x = cl.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(1 - suave(i / 10)).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const claro = plano(40, 26, new T.MeshBasicMaterial({map:new T.CanvasTexture(cl), transparent:true, depthWrite:false, dithering:true, fog:false}), -.01); claro.renderOrder = -2;
  const branco = new T.Color(COR.w), anil = new T.Color(COR.azul), hsl = {}; cena.fog = new T.Fog(0, 1, 400);
  /* posiciona as luzes em volta do assunto e tinge sombra, rebote e distância com a cor do fundo */
  const ilumina = (x, fundo, d, larg = 40) => { claro.scale.set(larg / 40, larg / 40, 1); luz.target.position.set(x, 2, 0); luz.position.set(x - 9, 22, 15); frente.target.position.set(x, 2, 0); frente.position.set(x + 5, 6, 30); contorno.target.position.set(x, 2, 0); contorno.position.set(x + 12, 9, -16);
    fundo.getHSL(hsl); const escuro = hsl.l < .22; chao.material.color.setHSL(hsl.h + (hsl.h < .2 ? -.025 : .012), hsl.l > .8 ? .55 : hsl.s, hsl.l * (escuro ? .18 : .3)); chao.material.opacity = escuro ? .75 : hsl.l > .8 ? .34 : .5; rebote.groundColor.copy(fundo);
    claro.position.x = x; claro.material.color.copy(escuro ? anil : fundo).lerp(branco, escuro ? .08 : hsl.l > .8 ? 1 : .55); claro.material.opacity = escuro ? .3 : hsl.l > .8 ? .8 : .34; cena.fog.color.copy(fundo); cena.fog.near = d - 1; cena.fog.far = d + 34; };

  const mats = {}, mat = (c, r = .42) => mats[c + r] ||= new T.MeshStandardMaterial({color:c, roughness:r, envMapIntensity:c === COR.w ? 1.05 : .7});
  const sombra = m => { m.castShadow = m.receiveShadow = true; return m; };
  const forma = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const formas = {}, caixa = (w, h, d, r, c) => sombra(new T.Mesh(formas[[w, h, d, r]] ||= solido(w, h, d, r), mat(c)));
  const solido = (w, h, d, r) => { const b = Math.min(.07, d / 3), g = new T.ExtrudeGeometry(forma(w - 2 * b, h - 2 * b, r), {depth:d - 2 * b, bevelSize:b, bevelThickness:b, bevelSegments:3, curveSegments:r > 1 ? 16 : 7}); g.translate(0, 0, b - d / 2); return alisa(g); };
  /* face desenhada em canvas 2D, colada na frente de uma peça */
  const face = (w, h, r, tex, d) => { const g = new T.ShapeGeometry(forma(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); const m = new T.Mesh(g, new T.MeshBasicMaterial({map:tex})); m.position.z = d / 2 + .015; return m; };
  const pinta = (w, h, fn) => { const c = document.createElement('canvas'), e = 110; c.width = w * e; c.height = h * e; const x = c.getContext('2d'); x.scale(e, e); x.textBaseline = 'middle'; fn(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const letra = (x, t, px, py, tam, cor, peso = 600, al = 'left') => { x.font = `${peso} ${tam}px "Inter Tight",Inter,Arial,sans-serif`; x.fillStyle = cor; x.textAlign = al; x.fillText(t, px, py); };
  const cheio = (x, cor, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); };
  const pilula = (x, a, b, w, h, r, cor) => { x.fillStyle = cor; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const foto = (u, pronta) => { const t = new T.TextureLoader().load(u, () => { pronta(); carregou(); }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  return {T, rend, cena, cam, ilumina, mat, sombra, forma, caixa, face, pinta, letra, cheio, pilula, foto};
}

function criaMundo(cv) {
  let sujo = true;
  const {T, rend, cena, cam, ilumina, mat, sombra, forma, caixa, face, pinta, letra, cheio, pilula, foto} = oficina(cv, {carregou:() => { sujo = true; }});

  /* ---- letras do logo, a partir do mesmo SVG do cabeçalho ---- */
  const K = .022, lx = x => (x - 278) * K, ly = y => (229 - y) * K + 1.12;
  const letras = x0 => { const g = new T.Group(); g.position.x = x0;
    document.querySelectorAll('#marca path').forEach(p => { const sh = new T.Shape(), n = p.getAttribute('d').match(/[MHVLCZ]|-?[\d.]+/g); let i = 0, X, Y, c; const N = () => +n[i++];
      while (i < n.length) { if (/[A-Z]/.test(n[i])) c = n[i++]; if (c === 'Z') break; if (c === 'C') { const a = [N(), N(), N(), N(), N(), N()]; X = a[4]; Y = a[5]; sh.bezierCurveTo(lx(a[0]), ly(a[1]), lx(a[2]), ly(a[3]), lx(X), ly(Y)); } else { if (c === 'H') X = N(); else if (c === 'V') Y = N(); else { X = N(); Y = N(); } c === 'M' ? sh.moveTo(lx(X), ly(Y)) : sh.lineTo(lx(X), ly(Y)); } }
      const m = sombra(new T.Mesh(alisa(new T.ExtrudeGeometry(sh, {depth:1.15, bevelSize:.035, bevelThickness:.05, bevelSegments:3, curveSegments:18})), mat(COR.w, .38))); m.position.z = -.62; g.add(m); });
    cena.add(g); return g; };
  const L1 = letras(0), L2 = L1.clone(), R = 28.5 * K, PX = lx(507.5), PY = ly(202.5);

  L2.position.x = 200; cena.add(L2);
  const bola = sombra(new T.Mesh(new T.SphereGeometry(R, 48, 32), mat(COR.sol, .3))); bola.receiveShadow = false; cena.add(bola);
  const bola2 = bola.clone(); bola2.position.set(200 + PX, PY, 0); cena.add(bola2);

  /* o que aparece mais adiante na rolagem é montado em etapas, depois do primeiro quadro */
  const site = new T.Group(), app = new T.Group(), pontos = new T.Group(), pecas = [], fichas = [], avisos = [], baloes = [], etapas = [];
  site.position.set(40, 3.75, 0); site.rotation.y = -.3; app.position.set(120, 4.35, 0); app.rotation.y = -.26; pontos.position.set(163, 6.35, 0); pontos.visible = false; cena.add(site, app, pontos);

  /* ---- site: peças soltas que se encaixam ---- */
  const peca = (m, x, y, z, ex, ey, ez, rz, ord) => { m.userData = {x, y, z, ex, ey, ez, rz, ord}; pecas.push(m); site.add(m); return m; };
  etapas.push(() => {
  peca(caixa(10.4, 7, .4, .35, COR.w), 0, 0, 0, 0, 0, -2.4, 0, 0);
  { const b = caixa(10.4, .72, .3, .3, COR.mar); for (let i = 0; i < 3; i++) { const d = new T.Mesh(new T.SphereGeometry(.11, 16, 12), mat(i ? COR.w : COR.sol)); d.position.set(-4.75 + i * .36, 0, .17); b.add(d); } peca(b, 0, 3.14, .22, 1, 2.6, 1.4, .06, 1); }
  { const b = caixa(4.5, 2.1, .16, .16, COR.gelo); b.add(face(4.5, 2.1, .16, pinta(4.5, 2.1, x => { cheio(x, COR.gelo, 4.5, 2.1); letra(x, 'Seu negócio', .28, .68, .72, COR.mar, 800); letra(x, 'aberto 24h', .28, 1.42, .72, COR.mar, 800); }), .16)); peca(b, -2.55, 1.35, .3, -2.4, 1.6, 3.4, .16, 2); }
  { const b = caixa(2.5, .74, .26, .37, COR.sol); b.add(face(2.4, .6, .3, pinta(2.4, .6, x => { cheio(x, COR.sol, 2.4, .6); letra(x, 'Agendar', 1.2, .32, .36, COR.mar, 800, 'center'); }), .26)); peca(b, -3.55, -.32, .36, -3.2, -1.2, 5, -.3, 3); }
  const quadro = (w, h, u) => { const b = caixa(w, h, .18, .16, COR.mar); const f = face(w - .06, h - .06, .15, foto(u, () => { f.visible = true; }), .18); f.visible = false; b.add(f); return b; };
  peca(quadro(4.6, 2.88, 'img/yllustre-capa.webp'), 2.6, 1.05, .3, 3.2, .8, 2.6, -.12, 4);
  ['alspider', 'vivence', 'catalogo'].forEach((n, i) => peca(quadro(3.02, 1.89, `img/${n}-capa.webp`), -3.3 + i * 3.3, -2.12, .3, (i - 1) * 2.4, -1 + i * .7, 2 + i * 1.3, (i - 1) * .25, 5 + i));
  });

  /* ---- sistema: fichas espalhadas que viram um gráfico ---- */
  const alt = [4, 7, 10, 14]; let sem = 7; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  etapas.push(() => {
  const papel = pinta(2.3, 1.8, x => { cheio(x, COR.w, 2.3, 1.8); pilula(x, .22, .24, 1.1, .2, .1, COR.mar); for (let i = 0; i < 4; i++) pilula(x, .22, .66 + i * .25, i % 2 ? 1.3 : 1.8, .1, .05, '#b9c9ee'); });
  alt.forEach((n, c) => { for (let j = 0; j < n; j++) { const topo = j === n - 1, b = caixa(2.3, 1.8, .4, .14, c === 3 ? COR.azul : j % 2 ? COR.w : '#c9d8fb'); if (c < 3 || topo) { const f = face(2.2, 1.7, .12, papel, .4); b.add(f); }
    const a = rnd() * 6.28, r = 1.5 + rnd() * 5.6; b.userData = {fx:80 + (c - 1.5) * 2.85, fy:.22 + j * .42, x:80 + Math.cos(a) * r * 1.15, y:.4 + rnd() * 6.4, z:Math.sin(a) * r * .55, rx:rnd() * 5, ry:rnd() * 5, rz:rnd() * 5, at:(j / 14) * .45 + rnd() * .12}; fichas.push(b); cena.add(b); } });
  });
  const TOPO = .22 + 13 * .42 + .2;

  /* ---- app ---- */
  etapas.push(() => {
  { const b = caixa(4.1, 8.3, .5, .62, COR.mar); b.add(face(3.76, 7.94, .5, pinta(3.76, 7.94, x => { cheio(x, COR.w, 3.76, 7.94); pilula(x, 1.28, .16, 1.2, .26, .13, COR.mar); letra(x, 'Sexta-feira', .3, .95, .5, COR.mar, 800); letra(x, 'Escolha seu horário', .3, 1.42, .25, '#46568a', 500);
      ['09:00', '10:30', '14:00', '15:30', '17:00', '18:30'].forEach((h, i) => { const s = i === 2, X = .3 + i % 2 * 1.62, Y = 1.85 + (i / 2 | 0) * .92; pilula(x, X, Y, 1.52, .78, .22, s ? COR.azul : COR.gelo); letra(x, h, X + .76, Y + .41, .34, s ? COR.w : COR.mar, 800, 'center'); });
      pilula(x, .3, 4.78, 3.16, 1.05, .26, COR.gelo); pilula(x, .48, 4.96, .7, .7, .35, COR.azul); letra(x, 'Corte e barba', 1.36, 5.15, .29, COR.mar, 800); letra(x, '50 minutos', 1.36, 5.5, .24, '#46568a', 500);
      letra(x, 'Toque para confirmar', 1.88, 7.52, .24, '#46568a', 600, 'center'); }), .5)); app.add(b); }
  });
  etapas.push(() => { avisos.push(...[['Horário confirmado', 'Sexta, às 14:00', -3.3, 3.1, 1.3], ['Falta 1 hora', 'Já estamos te esperando', 3.35, -.15, 1.5], ['Você ganhou 1 corte', '10 visitas no clube', -3.35, -1.6, 1.7]].map(([a, b, x, y, z], i) => { const g = caixa(4.2, 1.15, .24, .34, i === 1 ? COR.sol : COR.w); const cf = i === 1 ? COR.sol : COR.w; g.add(face(4.1, 1.05, .3, pinta(4.1, 1.05, q => { cheio(q, cf, 4.1, 1.05); q.fillStyle = i === 1 ? COR.mar : COR.azul; q.beginPath(); q.arc(.55, .525, .27, 0, 7); q.fill(); letra(q, a, 1.02, .37, .31, COR.mar, 800); letra(q, b, 1.02, .73, .24, COR.mar, 500); }), .24)); g.userData = {x, y, z}; app.add(g); return g; })); });

  /* ---- conversa ---- */
  etapas.push(() => { baloes.push(...[['Vocês abrem sábado?', 0, 6.2, 6.8], ['Abrimos, das 8h às 12h.', 1, 6.8, 7.2], ['Quero às 9h!', 0, 4.1, 7.4], ['Marcado. Te lembro na sexta.', 1, 7.9, 7.6]].map(([t, meu, w, em], i) => { const g = new T.Group(), c = meu ? COR.mar : COR.w, b = caixa(w, 1.62, .55, .8, c); b.add(face(w - .5, 1.3, .3, pinta(w - .5, 1.3, x => { cheio(x, c, w - .5, 1.3); letra(x, t, (w - .5) / 2, .67, .5, meu ? COR.w : COR.mar, 600, 'center'); }), .55));
    g.add(b); const rab = caixa(.8, .8, .5, .1, c); rab.rotation.z = Math.PI / 4; rab.position.set(meu ? w / 2 - 1 : 1 - w / 2, -.66, 0); g.add(rab); g.position.set(160 + (meu ? 1 : -1) * (4.6 - w / 2), 8.6 - i * 2.25, 0); g.userData = {em}; g.visible = false; cena.add(g); return g; }));
  { const b = caixa(3, 1.4, .5, .7, COR.mar); pontos.add(b); for (let i = 0; i < 3; i++) { const d = sombra(new T.Mesh(new T.SphereGeometry(.24, 24, 16), mat(COR.sol, .3))); d.position.set((i - 1) * .72, 0, .42); pontos.add(d); } } });

  /* ---- trajetos ---- */
  /* bola: [s, x, y, z, altura do pulo até aqui] */
  const Z = 1.2, CAM = [[.4, PX, PY, 0, 0], [.58, PX + 1.4, R, .4, .5], [.82, 13, .9 + R, Z, 3.4], [1.06, 21, 1.9 + R, Z, 3], [1.3, 30, 1.1 + R, Z, 3.4], [1.62, 41.6, 7.25 + R, 0, 4.6], [2.62, 41.6, 7.25 + R, 0, 0], [2.86, 51, 1.1 + R, Z, 3], [3.08, 61, 2 + R, Z, 3], [3.3, 70, .9 + R, 2.6, 3], [3.72, 74.6, R, 2.9, 1.2], [4.02, 80 + 1.5 * 2.85, TOPO + R, 0, 4], [4.5, 80 + 1.5 * 2.85, TOPO + R, 0, 0], [4.72, 95, 1.1 + R, Z, 3], [4.94, 104, 2 + R, Z, 3], [5.16, 112, .9 + R, 2.4, 3], [5.5, 119.75, 1.78, .95, 3.4]];
  /* pilares: afundam um pouco quando a bola pisa */
  rend.localClippingEnabled = true; const corte = [new T.Plane(new T.Vector3(0, 1, 0), 0)], mp = {}, matP = m => { const c = m.material.color.getHexString(); m.material = mp[c] ||= Object.assign(m.material.clone(), {clippingPlanes:corte}); return m; }, GIZ = '#e9effc';
  const pilares = [];
  CAM.forEach(([em, x, y, z]) => { const h = y - R; if (z < 1 || h < .5 || h > 3) return; const larg = 3 + h * .35, m = caixa(larg, larg, h, larg / 2, x < 40 ? COR.azul : x < 80 ? GIZ : COR.azul); matP(m); m.rotation.x = -Math.PI / 2; m.position.set(x, h / 2, z); m.userData = {em, h}; pilares.push(m); cena.add(m); });
  [[17, .5, -4, 2.2, COR.fundo], [25.5, 1.2, -5, 3, COR.fundo], [9, .4, -5, 1.8, COR.fundo], [56, .6, -4.5, 2.6, '#c9d8fb'], [65.5, 1.3, -5, 2, COR.azul], [99.5, .6, -4.5, 2.4, GIZ], [108.5, 1.2, -5, 2, '#c9d8fb']].forEach(([x, h, z, l, c]) => { const m = matP(caixa(l, l, h, l / 2, c)); m.rotation.x = -Math.PI / 2; m.position.set(x, h / 2, z); m.userData = {em:-9, h}; pilares.push(m); cena.add(m); });
  const levaBola = s => { let i = CAM.findIndex(k => s < k[0]); if (i < 0) i = CAM.length; const a = CAM[Math.max(0, i - 1)], b = CAM[Math.min(CAM.length - 1, i)], u = a === b ? 1 : seg(s, a[0], b[0]);
    const y = a[2] + (b[2] - a[2]) * u + b[4] * 4 * u * (1 - u), toca = b[4] || a[4] ? Math.max(0, 1 - Math.min(u, 1 - u) * 14) : 0, q = 1 - .16 * toca * (b[4] ? 1 : 0);
    bola.position.set(a[1] + (b[1] - a[1]) * u, y - R * (1 - q), a[3] + (b[3] - a[3]) * u); bola.scale.set(2 - q, q, 2 - q); };
  /* câmera: [s, x, y, largura, altura do quadro, giro, inclinação, lado do assunto] */
  const VER = [[0, .15, 2.7, 13.6, 7.4, .0, .05, 0], [.5, .6, 2.6, 13.6, 7.4, .14, .06, 0], [1.05, 21, 3, 15, 9, .1, .16, 0], [1.6, 40, 3.7, 15, 9, .16, .1, 1], [2.6, 40, 3.8, 12.2, 8.6, -.16, .08, 1], [3.05, 60, 3, 15, 9, -.1, .18, 0], [3.45, 80, 3.4, 15, 9, .1, .2, -1], [4.45, 80, 3.6, 12.6, 8.8, -.22, .2, -1], [4.9, 100, 3, 15, 9, -.1, .18, 0], [5.4, 120, 4.3, 12.4, 10, .12, .08, 1], [6.1, 120, 4.3, 11.6, 9.6, -.16, .05, 1]];
  const IA = [[6.7, 160, 5, 11.4, 11, -.26, .1, -1], [8.2, 160, 4.9, 10.8, 10.4, .2, .04, -1]], FIM = [[8.2, 200.15, 2.7, 13.6, 7.4, 0, .05, 0], [9.6, 200.15, 2.7, 13.6, 7.4, 0, .05, 0]];
  const ler = (tab, s) => { let i = tab.findIndex(k => s < k[0]); if (i < 0) return tab.at(-1); if (!i) return tab[0]; const a = tab[i - 1], b = tab[i], u = suave(seg(s, a[0], b[0])); return a.map((v, j) => v + (b[j] - v) * u); };
  const FUNDO = [[0, COR.mar], [.75, COR.mar], [1.45, COR.azul], [2.7, COR.azul], [3.3, COR.gelo], [4.55, COR.gelo], [4.85, COR.azul], [5.2, COR.fundo], [6.6, COR.fundo]].map(([s, c]) => [s, new T.Color(c)]);
  const cSol = new T.Color(COR.sol), cMar = new T.Color(COR.mar), v = new T.Vector3(); let W = 1, H = 1, retrato = false;

  return {
    medir() { W = cv.clientWidth; H = cv.clientHeight; retrato = W < 821 || W < H; rend.setPixelRatio(Math.min(devicePixelRatio || 1, retrato ? 1.75 : 1.6)); rend.setSize(W, H, false); cam.aspect = W / H; sujo = true; },
    /* monta a próxima etapa; devolve false quando acabou */
    monta() { const e = etapas.shift(); if (e) { e(); sujo = true; } return !!etapas.length; },
    get sujo() { const x = sujo; sujo = false; return x; },
    /* devolve o tom do fundo e o círculo amarelo [x, y, raio] quando ele está em cena */
    desenha(s, mx, my, t) {
      const ato = s < 6.66 ? 0 : s < 8.2 ? 1 : 2, [, x, y, w, h, giro, inc, lado] = ler([VER, IA, FIM][ato], s);
      const f = 2 * Math.tan(14 * Math.PI / 180), centro = ato === 2 || s < .7;
      const pw = retrato ? (centro ? .9 : 1.02) : centro ? .72 : .94 - .4 * Math.abs(lado), ph = retrato ? (centro ? .4 : H < 780 ? (ato ? .37 : .41) : ato ? .43 : .46) : centro ? .56 : .82, d = Math.max(w / (f * cam.aspect * pw), h / (f * ph));
      const a = giro + mx * .07, b = Math.max(.015, inc + my * .04); cam.position.set(x + Math.sin(a) * Math.cos(b) * d, y + Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d); cam.lookAt(x, y, 0);
      const ox = retrato ? 0 : lado * .225, oy = retrato ? (centro ? (ato ? -.08 : .1) : H < 780 ? .165 : .12) : centro ? -.13 : -.01; cam.setViewOffset(W, H, -ox * W, -oy * H, W, H); cam.updateMatrixWorld();
      if (ato === 1) cena.background.copy(cSol); else if (ato === 2) cena.background.copy(cMar); else { let i = FUNDO.findIndex(k => s < k[0]); if (i < 1) i = i < 0 ? FUNDO.length - 1 : 1; cena.background.lerpColors(FUNDO[i - 1][1], FUNDO[i][1], suave(seg(s, FUNDO[i - 1][0], FUNDO[i][0]))); }
      ilumina(x, cena.background, d);

      L1.visible = s < 1.6; levaBola(s); for (const p of pilares) { const k = Math.max(0, 1 - Math.abs(s - p.userData.em) / .07); const px = p.position.x, fora = px < 40 ? suave(seg(s, 1.4, 1.75)) : px < 80 ? 1 - suave(seg(s, 2.5, 2.8)) * (1 - suave(seg(s, 3.31, 3.5))) : 1 - suave(seg(s, 4.4, 4.68)) * (1 - suave(seg(s, 5.18, 5.45))); p.visible = fora < .99 && ato === 0; p.position.y = p.userData.h / 2 - k * .3 - fora * (p.userData.h + .3); p.userData.k = k; } { const p = pilares.find(q => q.userData.k > 0); if (p) bola.position.y -= p.userData.k * .3; } bola.visible = ato === 0; L2.visible = bola2.visible = ato === 2;
      site.visible = s > .7 && s < 3.4; const m = seg(s, 1.5, 2.12);
      for (const p of pecas) { const u = p.userData, k = 1 - pula(seg(m, u.ord * .07, u.ord * .07 + .5)); p.position.set(u.x + u.ex * k, u.y + u.ey * k, u.z + u.ez * k); p.rotation.set(k * .3 * (u.ord % 2 ? 1 : -1), k * .35, u.rz * k); }
      const c = s > 2.6 && s < 5.3, o = seg(s, 3.42, 4); for (const q of fichas) { q.visible = c; if (!c) continue; const u = q.userData, k = 1 - suave(seg(o, u.at, u.at + .42)), arco = 4 * k * (1 - k); q.position.set(u.fx + (u.x - u.fx) * k, u.fy + (u.y - u.fy) * k + arco * 1.4, u.z * k); q.rotation.set((u.rx + s * .8) * k - Math.PI / 2 * (1 - k) * 0, u.ry * k, u.rz * k); q.rotation.x += -Math.PI / 2 * (1 - k); }
      app.visible = s > 4.4 && ato === 0; avisos.forEach((g, i) => { const u = g.userData, k = pula(seg(s, 5.42 + i * .13, 5.66 + i * .13)); g.visible = k > .01; g.scale.setScalar(Math.max(.01, k)); g.position.set(u.x * (.5 + .5 * k), u.y + Math.sin(t * 1.1 + i * 2) * .07, u.z * k); });
      baloes.forEach(g => { const k = pula(seg(s, g.userData.em, g.userData.em + .13)) * (1 - seg(s, 8.08, 8.19)); g.visible = ato === 1 && k > .01; g.scale.setScalar(Math.max(.01, k)); });
      const kp = seg(s, 6.98, 7.06) * (1 - seg(s, 7.16, 7.2)); pontos.visible = ato === 1 && kp > .01; pontos.scale.setScalar(Math.max(.01, kp)); pontos.children.forEach((d, i) => { if (i) d.position.y = Math.max(0, Math.sin(t * 6 - i * .8)) * .22; });
      rend.render(cena, cam);

      const maior = Math.hypot(W, H), alvo = ato === 0 ? bola : bola2; let olho = null;
      if (s > 6.22 && s < 6.66 || s >= 8.2 && s < 9) { v.copy(alvo.position).project(cam); const px = (v.x + 1) / 2 * W, py = (1 - v.y) / 2 * H, r0 = R / (f * cam.position.distanceTo(alvo.position)) * H * 1.02, k = ato === 0 ? seg(s, 6.24, 6.6) ** 2 : 1 - sai(seg(s, 8.24, 8.92)); olho = [px, py, r0 + (maior - r0) * k]; }
      return {olho, claro:ato === 1 || ato === 0 && s > 3 && s < 4.7, sol:ato === 1};
    }
  };
}
