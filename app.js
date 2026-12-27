{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* CONTATO: com um número aqui (país + DDD + número), o botão abre o WhatsApp com a mensagem pronta. */
const WHATSAPP = '5563992411073';

/* ---- filme ---- */
const PARADAS = [2.15, 4.15, 5.85, 7.8], film = $('.film'), topo = $('#topo'), olho = $('#olho'), abas = $$('.abas button'), pino = $('.abas i');
let mundo = null, s = 0, antes = 0, mx = 0, my = 0, ax = 0, ay = 0, ultimo = '';
/* [rolagem em telas, tempo do filme]: devagar onde há texto, rápido nas passagens */
const RITMO = [[0, 0], [.5, .45], [1.2, 1.55], [2.4, 2.6], [2.95, 3.4], [4.25, 4.5], [4.8, 5.3], [6, 6.1], [6.5, 6.66], [8.1, 8.1], [8.7, 8.95], [9.3, 9.6]];
const troca = (v, de, para) => { const i = Math.max(1, RITMO.findIndex(r => v <= r[de])), a = RITMO[v > 9.6 || RITMO.findIndex(r => v <= r[de]) < 0 ? RITMO.length - 2 : i - 1], b = RITMO[RITMO.indexOf(a) + 1]; return a[para] + (b[para] - a[para]) * seg(v, a[de], b[de]); };
const telas = () => film.offsetHeight / innerHeight - 1, meta = () => troca(scrollY / innerHeight * (9.3 / telas()), 0, 1);
const falas = $$('.say').map(el => ({el, t:el.dataset.t.split(',').map(Number), ln:[...el.querySelectorAll('.ln>span')], resto:[...el.children].filter(c => !/^H[12]$/.test(c.tagName))}));

const falar = () => falas.forEach(({el, t:[a, b, c, d], ln, resto}) => {
  const vis = s > a && s < d; el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
  const f = seg(s, c, d), g = (b - a) * .22;
  ln.forEach((l, n) => l.style.transform = `translateY(${((1 - sai(seg(s, a + g * n, b + g * n))) - f * f) * 118}%)`);
  resto.forEach((r, n) => { const k = sai(seg(s, a + g * (n + 1), b + g * (n + 1))); r.style.opacity = k * (1 - f); r.style.transform = `translateY(${(1 - k) * 26}px)`; });
});
const quadro = t => {
  requestAnimationFrame(quadro); const dt = Math.min(60, t - antes); antes = t;
  const m = meta(), perto = scrollY < film.offsetHeight + 40;
  topo.classList.toggle('solto', !perto || scrollY > film.offsetHeight - topo.offsetHeight);
  if (!perto) return;
  const alvo = REDUZ ? [0, ...PARADAS, 9.5].reduce((p, q) => Math.abs(q - m) < Math.abs(p - m) ? q : p) : m;
  s = REDUZ ? alvo : Math.abs(alvo - s) < .0004 ? alvo : s + (alvo - s) * (1 - Math.exp(-dt / 120));
  ax += (mx - ax) * .06; ay += (my - ay) * .06;
  const vivo = !REDUZ && (s > 5.4 && s < 6.6 || s > 6.95 && s < 7.2), chave = [s.toFixed(4), ax.toFixed(3), ay.toFixed(3)].join(); if (!mundo.sujo && chave === ultimo && !vivo) return; ultimo = chave;
  const r = mundo.desenha(s, ax, ay, REDUZ ? 0 : t / 1000);
  olho.style.visibility = r.olho ? 'visible' : 'hidden'; if (r.olho) olho.style.clipPath = `circle(${r.olho[2]}px at ${r.olho[0]}px ${r.olho[1]}px)`;
  topo.classList.toggle('escuro', r.claro); topo.classList.toggle('inverte', r.sol); falar();
  const p = PARADAS.map((q, i) => i ? seg(s, PARADAS[i - 1] + .5, q - .55) : 0).reduce((x, y) => x + y, 0);
  pino.style.opacity = s > 1.2 && s < 8.3 ? 1 : 0; pino.style.transform = `translateX(${p * 100}%)`;
  abas.forEach((b, i) => { const at = s > 1.2 && s < 8.3 && Math.round(p) === i; at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
};
const irPara = i => scrollTo({top:film.offsetTop + troca(PARADAS[i], 1, 0) / 9.3 * telas() * innerHeight, behavior:'instant'});
const liga = async () => {
  try { await Promise.race([Promise.all([document.fonts.load('800 40px "Inter Tight"'), document.fonts.load('600 40px "Inter Tight"'), document.fonts.load('500 40px "Inter Tight"')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  try { document.documentElement.classList.add('on'); mundo = criaMundo($('#cena')); mundo.medir(); } catch (e) { document.documentElement.classList.remove('on'); topo.classList.add('solto'); console.warn('Sem 3D neste aparelho', e); return; }
  let lw = innerWidth; addEventListener('resize', () => { lw = innerWidth; mundo.medir(); });
  if (matchMedia('(hover:hover)').matches && !REDUZ) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });
  if (location.hash === '#servicos') irPara(0); else if (location.hash.length > 1) $(location.hash)?.scrollIntoView();
  s = Math.min(9.6, meta()); requestAnimationFrame(quadro);
};
$$('[data-ir]').forEach(b => b.addEventListener('click', e => { if (mundo) { e.preventDefault(); irPara(+b.dataset.ir); } }));

/* ---- projetos e trilho ---- */
const telasP = $$('.pilha article').map(a => ({a, t:a.querySelector('.tela'), im:a.querySelector('.tela img')})), trilho = $('.trilho'), bolinha = $('.trilho i');
const passeia = () => {
  if (REDUZ) return;
  for (const {a, t, im} of telasP) { const r = a.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const prox = a.nextElementSibling?.getBoundingClientRect().top ?? $('#como').getBoundingClientRect().top, k = seg(innerHeight * 1.02 - prox, 0, innerHeight * .8); im.style.transform = `translateY(${-k * Math.min(im.offsetHeight - t.offsetHeight, im.offsetWidth * 1.25)}px)`; }
  const r = trilho.getBoundingClientRect(), k = seg(innerHeight * .95 - r.top, 0, innerHeight * .75), x = k * (r.width - 52); bolinha.style.transform = `translate(${x}px, ${-Math.abs(Math.sin(k * Math.PI * 4)) * 60 * (1 - k * .5)}px)`;
};
addEventListener('scroll', () => requestAnimationFrame(passeia), {passive:true}); passeia();

/* ---- dores: a cena 3D conta o problema e a solução, depois passa para a próxima ---- */
const dores = $('.dores'), dorB = $$('.lista h3 button'), bola = $('.bola'), ptos = $$('.pts i'), curas = $$('.cura'); let dor = -1, cenas = null, desde = 0, mao = false, naTela = false, mdx = 0;
const estreito = matchMedia('(max-width:820px),(orientation:portrait)');
const ajeita = () => { const b = dorB[Math.max(0, dor)], c = getComputedStyle(b); bola.style.transform = `translateY(${b.offsetTop + parseFloat(c.paddingTop) + parseFloat(c.lineHeight) / 2}px)`; };
dorB.forEach(b => { b.innerHTML = b.textContent.split(' ').map(p => `<span class="pl">${p}</span>`).join(' '); });
const abreDor = i => {
  i = (i + dorB.length) % dorB.length; if (i === dor) { desde = performance.now(); return; } const antesDe = dor; dor = i; desde = performance.now(); dores.dataset.cor = i;
  dorB.forEach((b, n) => { const s = n === i; b.setAttribute('aria-expanded', s); b.closest('li').classList.toggle('on', s); curas[n].classList.toggle('on', s); ptos[n].classList.toggle('on', s); });
  ajeita(); bola.classList.remove('pula'); void bola.offsetWidth; bola.classList.add('pula');
  if (antesDe >= 0 && !REDUZ) dorB[i].querySelectorAll('.pl').forEach((p, n) => p.animate([{transform:'translateY(.7em) rotate(6deg)', opacity:0}, {transform:'translateY(-.08em)', opacity:1, offset:.7}, {transform:'none', opacity:1}], {duration:460, delay:n * 45, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'}));
};
const escolhe = i => { mao = true; abreDor(i); };
dorB.forEach((b, i) => { b.onclick = () => escolhe(i); });
$$('[data-passo]').forEach(b => { b.onclick = () => escolhe(dor + +b.dataset.passo); });
{ let x0 = null, y0 = 0; const p = $('.palco'); p.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true}); p.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y0) * 1.4) escolhe(dor + (dx < 0 ? 1 : -1)); }, {passive:true});
  if (matchMedia('(hover:hover)').matches && !REDUZ) dores.addEventListener('pointermove', e => { mdx = e.clientX / innerWidth * 2 - 1; }); }
abreDor(0); new ResizeObserver(ajeita).observe($('.lista'));
let gx = 0;
const rodaCena = t => {
  if (!naTela) return; requestAnimationFrame(rodaCena); let q = (t - desde) / 1000;
  if (!REDUZ && !mao && q > TEMPO && !dores.contains(document.activeElement)) { abreDor(dor + 1); q = 0; }
  gx += (mdx - gx) * .06; cenas.desenha(dor, REDUZ ? 6.2 : mao || q < TEMPO ? q : TEMPO + (q - TEMPO), gx);
};
const chegou = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) { naTela = false; return; }
  if (!cenas) { try { cenas = criaCenas($('#cenas')); cenas.medir(); addEventListener('resize', () => cenas.medir()); } catch (x) { document.documentElement.classList.add('sem3d'); console.warn('Sem 3D na seção de dores', x); chegou.disconnect(); return; } }
  if (!naTela) { naTela = true; desde = performance.now(); requestAnimationFrame(rodaCena); }
}, {threshold:.12});
document.fonts.ready.then(() => chegou.observe(dores));

/* ---- comercial: toca sem som quando aparece; o botão liga o som desde o começo ---- */
const filme = $('#filme'), som = $('#som'); let pausou = false;
new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!REDUZ && !pausou) filme.play().catch(() => {}); } else filme.pause(); }, {threshold:.35}).observe(filme);
som.onclick = () => { if (filme.muted || filme.paused) { filme.muted = false; filme.currentTime = 0; pausou = false; filme.play(); som.textContent = 'Tirar o som'; } else { filme.muted = true; som.textContent = 'Ouvir com som'; } };
filme.onclick = () => { if (filme.paused) { pausou = false; filme.play(); } else { pausou = true; filme.pause(); } };

/* ---- mensagem ---- */
const OPCOES = [['Site', 'um site'], ['Sistema', 'um sistema'], ['App', 'um app'], ['Automação com IA', 'uma automação com IA'], ['Tráfego pago', 'anúncios para trazer clientes'], ['Vídeo com IA', 'um vídeo comercial com IA'], ['Conserto de sistema', 'ajuda com um sistema que já comecei'], ['Manutenção', 'manutenção mensal'], ['Ainda não sei', '']], quer = new Set(['Site']); let nome = '', mexeu = false;
$('#chips').innerHTML = OPCOES.map(([n]) => `<button type="button" data-n="${n}">${n}</button>`).join('');
const mensagem = () => { const l = OPCOES.filter(o => quer.has(o[0]) && o[1]).map(o => o[1]), q = l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0]; return `Oi, yllu! ${nome ? `Meu negócio é ${nome}. ` : ''}${q ? `Quero ${q}. Podemos conversar?` : 'Quero ajuda para descobrir do que preciso. Podemos conversar?'}`; };
const pinta = () => { $$('#chips button').forEach(b => b.setAttribute('aria-pressed', quer.has(b.dataset.n))); $('#out').textContent = mensagem(); if (WHATSAPP) $('#abre').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem())}`; };
$('#chips').onclick = e => { const n = e.target.dataset.n; if (!n) return; mexeu = true; if (quer.has(n)) quer.delete(n); else { n === 'Ainda não sei' ? quer.clear() : quer.delete('Ainda não sei'); quer.add(n); } pinta(); };
$$('[data-quer]').forEach(a => a.addEventListener('click', () => { if (!mexeu) quer.clear(); mexeu = true; quer.delete('Ainda não sei'); a.dataset.quer.split(',').forEach(q => quer.add(q)); pinta(); }));
$('#nome').oninput = e => { nome = e.target.value.trim(); pinta(); };
$('#copia').onclick = async () => { try { await navigator.clipboard.writeText(mensagem()); $('#tip').textContent = 'Mensagem copiada. Agora abra a conversa e cole.'; } catch { getSelection().selectAllChildren($('#out')); $('#tip').textContent = 'Selecionei o texto. Copie com o teclado ou segurando o dedo.'; } };
if (WHATSAPP) { $('#copia').hidden = true; $('#tip').textContent = 'A mensagem já vai pronta para o (63) 99241‑1073.'; }
pinta(); liga();

/* na prévia: guarda o que foi preenchido quando a página é atualizada */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({nome, quer:[...quer]}));
hot?.ready?.(d => { if (d?.nome) { nome = d.nome; $('#nome').value = nome; } if (d?.quer) { quer.clear(); d.quer.forEach(q => quer.add(q)); } pinta(); });
}
