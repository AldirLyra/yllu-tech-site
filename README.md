# Site da yllu tech

Landing page publicada em https://tech.yllustreagencia.com.br

HTML, CSS e JavaScript puros, com cenas 3D em three.js. Não tem etapa de build: o que está na branch `main` é o que vai ao ar, pelo GitHub Pages, cerca de um minuto depois do push.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Textos, seções e ordem da página |
| `style.css` | Cores, letras e adaptação para celular |
| `app.js` | Rolagem, troca das dores, vídeos e mensagem do WhatsApp |
| `mundo.js` | Luz, sombra e peças em comum (`oficina`), e a cena principal que acompanha a rolagem (`criaMundo`) |
| `cenas.js` | As quatro cenas da seção "O que está travando o seu negócio?" |
| `three.lean.js` | three.js r160 só com as partes que o site usa |
| `font/`, `img/`, `video/` | Fonte Inter Tight, telas dos projetos, o comercial e o vídeo de projetos em 3D |
| `CNAME` | Endereço do site. Não apagar |

`three.min.js` e as versões `.jpg` das telas dos projetos são de antes e não são mais carregadas. A `img/og.jpg` continua em uso: é a imagem que aparece quando alguém compartilha o link.

## Mudanças comuns

- **Texto:** edite `index.html`.
- **Cores:** estão no começo de `style.css` (`--mar`, `--sol`, `--azul`, `--gelo`) e na constante `COR`, em `mundo.js`. Mude nos dois.
- **Número do WhatsApp:** constante `WHATSAPP` em `app.js`, mais os links e o texto do número em `index.html` e `app.js`.
- **Opções de serviço do contato:** lista `OPCOES` em `app.js`.
- **Depois de mexer em `.css` ou `.js`:** aumente o `?v=` dos arquivos no `index.html`, para o navegador buscar a versão nova.

## Ver no computador

```
python3 -m http.server 8000
```

Depois abra http://localhost:8000

## Sem 3D

Em aparelhos sem WebGL, a página mostra uma versão simples, com as mesmas seções e textos.

## Refazer o three.lean.js

Instale `three@0.160.0` e `esbuild`, crie um `e.js` que exporta de `three` só as classes usadas em `mundo.js` e `cenas.js`, e rode:

```
npx esbuild e.js --bundle --minify --format=iife --global-name=THREE --target=es2020 --outfile=three.lean.js
```
