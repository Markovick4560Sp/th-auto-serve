# TH Auto Service · Mecânico Delivery

Site one-page da TH Auto Service, oficina mecânica na Via Expressa, Recanto dos Vinhais, São Luís - MA.

## Publicar (GitHub + Vercel)
1. Descompacte o .zip (GitHub e Vercel não abrem .zip).
2. No GitHub, crie um repositório e clique em "uploading an existing file".
3. Não use o botão "choose your files". Abra a pasta no Explorador de Arquivos, aperte Ctrl+A e arraste tudo para a área de upload.
4. O `index.html` precisa ficar na raiz do repositório.
5. Na Vercel: Add New > Project > importe o repositório > Deploy.
6. Se der 404: Vercel > Settings > Build and Deployment > Root Directory, informe a pasta do `index.html` e faça Redeploy.
7. Envie ao cliente o link oficial (`nome.vercel.app`).

## Domínio próprio
Vercel > Settings > Domains > adicione o domínio e copie os registros DNS para o painel onde ele foi comprado.

## Onde editar
| O que | Arquivo | Procure por |
|---|---|---|
| WhatsApp | index.html e assets/js/main.js | `5598985465072` |
| Título do topo | index.html | `data-blurwords` |
| Palavras que giram no topo | assets/js/main.js | `const rw` |
| Serviços (frente e verso) | index.html | `class="flip` |
| Passos | index.html | `class="step` |
| Horário (tabela) | index.html | `data-hours` |
| Horário (Aberto agora) | assets/js/main.js | `const HRS` |
| Números | index.html | `data-to` |
| Avaliações | index.html | `SUBSTITUIR POR AVALIAÇÃO REAL` |
| Marcas | index.html | `brands-t` |
| Galeria | index.html + assets/img | `class="mi` |
| Fotos do fundo do topo | assets/img/hero-XX.jpg | `data-imgs` |
| Cores | assets/css/style.css | `:root` |

## Receita de estilo
- Direção visual: Liquid glass (re-sorteado; o primeiro sorteio deu tech/retrô, igual ao site anterior da mesma cor)
- Fonte dos títulos: Playfair Display (texto em Inter)
- Preloader: texto embaralhado virando o nome
- Efeito no hero: faíscas de esmerilhadeira que saem do mouse
- Título: palavras com blur indo para nítido (re-sorteado pelo mesmo motivo)
- Entrada das seções: clip-path revelando de baixo para cima
- Cards de serviço: flip 3D com detalhes no verso
- Como funciona: timeline horizontal com scroll fixado (no celular vira lista vertical)
- Galeria: masonry com lightbox FLIP
- Avaliações: grade masonry com entrada em cascata
- Rodapé: nome gigante em contorno se preenchendo
- Ritmo: mola com leve overshoot, cubic-bezier(.34,1.56,.64,1)
- Extras: textura de grão, cursor personalizado, imagens com parallax
- Componente surpresa: Rotating Text (React Bits) em "Especialistas em ..."

Cores da marca: amarelo #EFC70D, cinza #6B6B68 e preto, tiradas da logo TH.
Fontes e ícones servidos localmente (Font Awesome Free em subset, licença em assets/fonts).
