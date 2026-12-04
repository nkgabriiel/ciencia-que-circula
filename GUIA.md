# Guia de passagem

Para quem vai cuidar do site depois da feira. O [README](README.md) explica o que o site faz e onde fica cada arquivo. Este guia explica **como mexer nele sem quebrar nada**. O histórico de cada decisão está no [context.md](context.md) e, para o período mais antigo, no [context-arquivo.md](context-arquivo.md).

## Em cinco minutos

- **O que é:** um site estático em HTML, CSS e JavaScript, sem etapa de build, sem servidor próprio e sem banco de dados. Os jogos em mapa (Museu, Expedição e Galeria) têm as regras escritas em Lua, executadas no navegador pelo Fengari (`vendor/fengari-web.js`).
- **Onde está no ar:** https://nkgabriiel.github.io/ciencia-que-circula/, pelo GitHub Pages, a partir da branch `master`.
- **Rodar no computador:** dentro da pasta, `py -m http.server 8765` (ou `python -m http.server 8765`) e abrir http://localhost:8765. Abrir o `index.html` com dois cliques não basta: fora de um servidor, o navegador bloqueia a leitura da regra em Lua e os jogos em mapa não carregam.
- **Publicar:** todo push na `master` vai ao ar em um ou dois minutos. Não existe ambiente de teste no meio do caminho.

## Como fazer uma mudança

1. Atualize a cópia local: `git fetch` e `git checkout master` seguido de `git pull`.
2. Crie uma branch para a mudança: `git checkout -b nome-da-mudanca`.
3. Edite e teste no computador (ver "Como testar", abaixo).
4. Se criou um arquivo que o site carrega (JS, CSS, imagem), inclua-o na lista `FILES` do `sw.js`. Se mudou qualquer arquivo do site, aumente a `VERSION` no `sw.js` (por exemplo, de `v22` para `v23`). Sem isso, quem já visitou continua vendo a versão antiga quando estiver sem internet. Mudanças só em `.md` não precisam disso.
5. Registre a mudança no topo do `## Log` do `context.md`: data, tipo, arquivos, motivo, o que foi feito e como foi conferido. Faça isso no mesmo commit da mudança.
6. Faça o commit na branch. Para publicar, volte à `master`, junte a branch (`git merge --ff-only nome-da-mudanca`) e dê `git push`.
7. Espere dois minutos e abra o site publicado com **Ctrl+Shift+R**. Confira a mudança e o rodapé.

### Como voltar atrás

- **Uma publicação deu problema:** `git revert <commit>` na `master` e um novo push. O revert cria um commit que desfaz o anterior, sem apagar o histórico. Se o commit desfeito mudava a `VERSION` do `sw.js`, o revert a devolve ao número antigo. Mesmo assim, os aparelhos recebem a correção, porque o arquivo mudou.
- **Nunca use `git push --force` na `master`.** Ele reescreve o que outras pessoas já baixaram.
- Para ver o que mudou numa versão: `git log --oneline` e `git show <commit>`.

## Como o código se organiza

- **`index.html`** tem o cabeçalho, a navegação, o caderno de campo e uma área vazia (`#room`) onde cada ambiente se desenha.
- **`js/app.js`** é o centro. Ele lista os ambientes (`rooms`, no início do arquivo), lê o endereço depois do `#` e chama a função do ambiente correspondente. Cada ambiente se registra assim:

  ```js
  window.Rooms.lab = (root, api) => {
    // desenha dentro de root e devolve, se quiser, uma função de limpeza
  };
  ```

  O `api` traz `store` (guardar e ler dados), `go(id)` (trocar de ambiente), `icon(nome)`, `escape(texto)`, `openJournal()` e `openQuick(id)`.
- **Endereços:** `#portal`, `#museu`, `#laboratorio`, `#desafio`, `#expedicao`, `#observatorio` e `#galeria`. Também há `#marca` (desenho na folha), `#relampago` (jogos de 30 segundos) e `#caderno=…` (caderno vindo pelo QR code).
- **Jogos em mapa:** `js/game.js` desenha e controla a tela. `rules/expedition.lua` decide o que acontece: terreno, colisões, diálogos, missões e as vitrines do Museu. O JavaScript manda eventos para o Lua com `send('nome-do-evento', ...)`, e o Lua responde com `say(texto, painel, efeito)`. Para mudar um diálogo ou uma regra, mexa no `.lua`. Para mudar a aparência, mexa no `game.js` e no `css/game.css`.
- **Imagens em pixel art:** saem dos scripts em `art/` (Python com Pillow, e `art/game-cover.ps1` para a capa da Expedição). Edite o script e gere a imagem de novo, em vez de editar o PNG à mão, para não perder a fonte.
- **`vendor/`** guarda código de terceiros (o Fengari, com a licença ao lado). Não edite.

## O que o site guarda no navegador

Tudo fica no `localStorage` do aparelho, com o prefixo `ciencia-circula:`. O botão "Começar do zero", no fim do caderno, apaga todas essas chaves. O modo estande faz o mesmo sozinho.

| Ambiente | Chaves |
|---|---|
| Geral | `visited` (ambientes visitados), `album` (figurinhas ganhas), `sound` (som ligado) |
| Museu | `museum-observed`, `museum-fossil-observations`, `museum-sky-observed`, `museum-walk` |
| Laboratório | `lab-history-photo` (ensaios), `lab-settings-photo`, `museumLeaf` e `leafOrigin` (folha trazida de outro ambiente), `observatoryLight` |
| Desafio | `challenge` (nível Normal), `challenge-junior`, `challenge-mestre`, `challenge-level` (nível escolhido) |
| Expedição | `expedition-lua`, `gameCompleted`, `gameDiscoveries`, `gameScore` |
| Observatório | `fieldNote` |
| Galeria | `galleryEntries`, `draft`, `gallery-mini-exhibit`, `gallery-walk` |
| Outros | `mark` (desenho na folha), `quick` (recordes dos jogos de 30 segundos) |

Ao **mudar o formato** de uma chave, lembre que aparelhos que já visitaram o site ainda têm o formato antigo. Leia sempre com um valor padrão (`store.get('chave', padrão)`) e confira o tipo antes de usar.

## Como testar

- Teste no computador com o servidor local e recarregue com **Ctrl+Shift+R**. Se ainda assim aparecer a versão antiga, abra as ferramentas do navegador (F12), em **Application**, e clique em **Clear site data**. Isso remove o service worker e o cache.
- Abra o console (F12) e confira se não há erros em vermelho.
- Passe pelos sete ambientes, abra o caderno e use "Começar do zero" no fim.
- Teste numa largura de celular (F12 e o ícone de celular) e com o teclado: Tab, Enter, setas, E e Esc.
- Quando a mudança mexer em toque, câmera, QR code, som ou impressão, confira também num celular de verdade.

## Cuidados

- **Caminhos de arquivo** são sempre relativos (`assets/...`, `../assets/...` no CSS). O site roda em `/ciencia-que-circula/`, então um caminho começando com `/` quebra no ar, embora funcione no computador.
- **Animações** ficam dentro de `@media (prefers-reduced-motion: no-preference)`, para respeitar quem desliga animações no aparelho.
- **Créditos e licenças:** as fotos das folhas são CC BY-SA 4.0, e o que deriva delas segue a mesma licença. Ao trocar ou incluir imagens, atualize "Referências e créditos" no rodapé (`index.html`) e o `js/botany.js`.
- **Dados pessoais:** o site não coleta nada e não deve passar a coletar. O QR code do caderno leva as anotações no próprio link, sem servidor.
- **Textos científicos:** as pendências de revisão estão no `context.md`, em "Pendências conhecidas".

## O que ficou para depois

As pendências abertas (testes em aparelhos reais, revisões de texto e ideias como dividir o `js/rooms.js` em arquivos menores) estão no início do [context.md](context.md), em "Pendências conhecidas".
