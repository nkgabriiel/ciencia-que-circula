# Contexto e registro de mudanças

Log de todas as alterações feitas no projeto **Ciência que Circula**, com os erros encontrados, as correções e como cada mudança foi verificada. Serve para revisões futuras e para entender por que o código está como está.

- **Repositório:** `nkgabriiel/ciencia-que-circula` (branch `master`)
- **Prazo:** Feira de Ciências, sábado, 5 de dezembro de 2026
- **Stack:** HTML, CSS e JavaScript puros, sem build e sem dependências. Servido como site estático.
- **Rodar localmente:** `py -m http.server 8765` na raiz e abrir `http://localhost:8765`

## Como registrar

Cada entrada tem data, tipo (**Estrutura**, **Correção**, **Melhoria** ou **Novo**), arquivos afetados, o problema ou motivo, o que foi feito e como foi verificado. As entradas mais recentes ficam no topo do log.

---

## Pendências conhecidas

Itens identificados na análise inicial (2026-12-01) e ainda não resolvidos:

- [ ] Botão "novo visitante" para limpar o `localStorage` entre visitantes em tablet compartilhado na feira.
- [ ] Mensagem mais clara quando o `localStorage` enche por causa das imagens base64 (ensaios e fichas da galeria).
- [ ] Modo offline (service worker) ou plano B local para a feira.
- [ ] Declarar a licença do conjunto: recortes e simulações derivam de fotos CC BY-SA 4.0.
- [ ] Depois da feira: dividir `js/rooms.js` (museu, observatório, galeria), separar as imagens em subpastas e migrar para ES modules nativos.

---

## Log

### 2026-12-01 · Correção · Expedição ignorava a folha escolhida
**Arquivos:** `js/lab.js`, `js/game.js`

**Problema:** na estação 1 da expedição, o jogador anota uma folha de **goiabeira** ou de **costela-de-adão**. Mas a prensa (estação 2), o visor antes/depois (estação 3) e a mesa de luz (estação 4) usavam sempre imagens fixas da **jiboia** (`leaf-pothos-cut.webp`, `fitotipia-example.webp`, `fitotipia-shade.webp`), com textos alternativos e créditos da jiboia. A história se contradizia.

**Correção:**
- `js/lab.js` expõe o motor de simulação que o laboratório já usava, como `window.Fitotipia.print(config)`. Ele devolve uma Promise com a imagem (data URL webp) e guarda um cache por combinação de folha, máscara, luz, tempo e posição.
- `js/game.js`:
  - A prensa usa a **última folha anotada** no herbário (`pressLeaf()`), e o texto da estação 2 diz qual é.
  - As imagens de resultado são geradas na hora com a máscara de mariposa e o tempo 76/100. As luzes são 0 (antes), 86 (sol) e 14 (sombra), os mesmos valores do ensaio guiado do laboratório.
  - Como "antes" e "depois" saem do mesmo canvas (720×464), o visor de revelação fica alinhado pixel a pixel.
  - O crédito da foto e os textos alternativos mostram a folha correta.
  - Se a simulação falhar ou `window.Fitotipia` não existir, o jogo volta às imagens fixas da jiboia (`PRINT_FALLBACK`).

**Verificação no navegador:**
- Estação 2 com goiabeira: a prensa mostra `leaf-guava-cut.webp` e o texto cita a goiabeira.
- Estação 3 com goiabeira: o visor tem as duas imagens geradas (720 px), e a 50% a metade exposta mostra a mariposa e a outra metade a folha original. O crédito é de PumpkinSky.
- Estação 4 com goiabeira e costela-de-adão anotadas: usa a costela-de-adão. A mariposa fica nítida em "Mais luz" e discreta em "Menos luz". O crédito é de Anne Jea.
- Nenhum erro novo no console.

**Observação:** os arquivos `fitotipia-example.webp` e `fitotipia-shade.webp` continuam em uso no portal, no museu, na galeria e como reserva do jogo.

### 2026-12-01 · Correção · id `journal-title` duplicado
**Arquivos:** `js/rooms.js`

**Problema:** o `<h2 id="journal-title">` do caderno de campo (`index.html`, dentro do `<dialog>`) e o título "Que pergunta você levaria ao campo?" do Observatório usavam o mesmo id. Com o Observatório aberto havia dois elementos com esse id, e os dois `aria-labelledby` ficavam ambíguos para leitores de tela.

**Correção:** no Observatório, o id e o `aria-labelledby` passaram a ser `field-note-title`. Nenhum CSS ou JS dependia do id antigo.

**Verificação:** com o Observatório aberto, a lista de ids da página não tem duplicatas.

### 2026-12-01 · Correção · Ícone do sol inexistente
**Arquivos:** `js/app.js`

**Problema:** `icon('sun')` é usado em 9 lugares (botões "Simular exposição" do laboratório, estação "Luz" e diagrama do museu, estação "Clareira", opções "Sol direto" e "Céu aberto" da expedição). Esse ícone não existia no dicionário `paths`, então a função caía no fallback e desenhava uma **folha** no lugar do sol.

**Correção:** adicionado o ícone `sun` a `paths` em `js/app.js`, no mesmo estilo de traço dos outros ícones. Ele é um pouco diferente do ícone do Observatório (raio maior e um arco interno) para não confundir os dois na navegação.

**Verificação:** levantei todos os nomes passados a `icon()` no código. `sun` era o único ausente. No navegador, o SVG do sol aparece no botão do laboratório, na estação "Luz" e no diagrama do museu.

### 2026-12-01 · Estrutura · Reorganização de pastas
**Commit:** `7abe72a`

**Motivo:** havia 12 arquivos soltos na raiz e 40 em `assets/`, misturando fontes e imagens.

**O que foi feito:**
- `*.css` foram para `css/`, e `*.js` para `js/`, usando `git mv` para preservar o histórico.
- As fontes `.woff2` e as licenças foram para `assets/fonts/` (antes `assets/font-licenses/`).
- Os 11 `url()` nos CSS passaram de `assets/...` para `../assets/...`, porque são relativos ao arquivo CSS.
- As 10 tags `<link>` e `<script>` do `index.html` apontam para `css/` e `js/`.
- O README ganhou a nova árvore, e o projeto ganhou um `.gitignore` (ignora `.claude/`, `Thumbs.db`, `.DS_Store` e `.vscode/`).

**Decisão:** as imagens continuam soltas em `assets/`. Há cerca de 30 caminhos montados como string no JS (por exemplo `'assets/lab-mask-' + id`), e mover tudo às vésperas da feira tinha risco alto de imagem quebrada.

**Regra de caminhos:** no JS, os caminhos são relativos ao `index.html` (`assets/...`). No CSS, são relativos a `css/` (`../assets/...`).

**Verificação:** subi o servidor local e passei pelos 6 ambientes. Todos os CSS, JS, fontes, imagens e sprites de fundo retornaram 200. O único 404 é `/favicon.ico`, que o navegador pede por conta própria e já faltava antes; o site declara `assets/mark.svg` como ícone.

### 2026-12-01 · Análise inicial
**Commit base:** `19dd078`

Leitura completa do projeto. Os bugs encontrados estão nas entradas de correção acima, à medida que forem resolvidos.
