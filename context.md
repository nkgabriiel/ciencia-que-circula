# Contexto e registro de mudanças

Log de todas as alterações feitas no projeto **Ciência que Circula**, com os erros encontrados, as correções e como cada mudança foi verificada. Serve para revisões futuras e para entender por que o código está como está.

- **Repositório:** `nkgabriiel/ciencia-que-circula` (branch `master`)
- **Prazo:** Feira de Ciências, sábado, 5 de dezembro de 2026
- **Stack:** HTML, CSS e JavaScript puros, sem build. As regras dos jogos são em Lua, executadas pelo Fengari, que fica em `vendor/`. Servido como site estático.
- **Rodar localmente:** `py -m http.server 8765` na raiz e abrir `http://localhost:8765`
- **Site publicado:** https://nkgabriiel.github.io/ciencia-que-circula/ (GitHub Pages, branch `master`, pasta raiz). Cada push na `master` publica a nova versão em 1 ou 2 minutos.

## Como registrar

Cada entrada tem data, tipo (**Estrutura**, **Correção**, **Melhoria** ou **Novo**), arquivos afetados, o problema ou motivo, o que foi feito e como foi verificado. As entradas mais recentes ficam no topo do log.

---

## Pendências conhecidas

Itens identificados na análise inicial (2026-12-01) e ainda não resolvidos:

- [x] Botão "novo visitante" para limpar o `localStorage` entre visitantes em tablet compartilhado na feira.
- [x] Mensagem mais clara quando o `localStorage` enche por causa das imagens base64 (ensaios e fichas da galeria).
- [x] Modo offline (service worker) ou plano B local para a feira.
- [x] Declarar a licença do conjunto: recortes e simulações derivam de fotos CC BY-SA 4.0.
- [x] Deploy no GitHub Pages: https://nkgabriiel.github.io/ciencia-que-circula/
- [ ] QR code para o estande apontando para o endereço publicado.
- [ ] Antes da feira: abrir o site uma vez, com internet, em cada aparelho que for usado, para ativar o modo offline.
- [x] "Novo visitante" não apagava tudo em alguns casos. Causa encontrada e corrigida em 2026-12-02 (ver o log).
- [ ] **Antes da feira:** ler o QR "Levar no celular" com Android e iPhone reais, no aparelho do estande.
- [ ] **Antes da feira, depois de publicar:** ler o QR do desenho com Android e iPhone reais e salvar a imagem nos dois. O código aponta para o site publicado, então só funciona depois da publicação.
- [x] PDF do caderno com todas as descobertas e ensaios (antes, só os mais recentes).
- [ ] Salvar o PDF do caderno num Android e num iPhone reais.
- [x] Volta automática ao início (modo estande, `?estande`).
- [ ] Revisão, por alguém da equipe, do texto de "Educação ambiental" no Observatório.
- [ ] UI/UX, itens médios: Laboratório longo, ícones de sol repetidos, contraste das estrelas vazias e cadeados em emoji no Desafio.
- [x] Animações para dar mais vida ao site: primeiro conjunto em 2026-12-02.
- [ ] Ver as animações num tablet e num celular reais (fluidez e gosto).
- [ ] Expedição mais desafiadora, itens baratos se houver tempo: sorteio de perguntas a partir de um banco maior (precisa de revisão da equipe) e prensa com ordem correta das camadas (a prensa por camadas veio com a líder em 2026-12-03).
- [ ] Revisão dos textos das fases do Desafio por alguém da equipe (`PHASES` em `js/challenge.js`).
- [ ] Revisão científica dos textos novos dos jogos (fósseis, astronomia e atividade do Observatório) por alguém da equipe.
- [ ] Testar os três jogos num celular e num tablet reais: direcional, diagonal e fluidez.
- [ ] Testar "Sua marca na folha" e a tela de chamada no aparelho do estande: traço com o dedo, teclado na tela e se a tela fica acesa.
- [ ] Depois da feira: dividir `js/rooms.js` (museu, observatório, galeria), separar as imagens em subpastas e migrar para ES modules nativos.
- [ ] Ideia: mural coletivo da feira, com as descobertas de vários visitantes no mesmo aparelho, separando o caderno de cada um por um identificador de visitante.

---

## Log

### 2026-12-04 · Publicação · Vitrine com interação, folha da trilha e som opcional
**O que foi feito:** com o ok do responsável pelo site, a `ajustes-finais` entrou na `master` (avanço direto, a partir de `b55b3e2`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v22.

**Para voltar à versão anterior:** restaurar os arquivos de `b55b3e2` num commit novo (e apagar `js/sound.js`) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** os 15 arquivos alterados idênticos aos do repositório. No Museu, a vitrine Luz abriu com o aviso para experimentar e passou a 1/8 depois de mexer na barra. O botão de som aparece desligado no cabeçalho. Nenhum erro no console.

**Não testado:** o som em aparelho real.

### 2026-12-04 · Melhoria · Vitrine conta só com interação, folha da trilha nas outras salas e som opcional (branch `ajustes-finais`)
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `js/lab.js`, `js/challenge.js`, `js/rooms.js`, `js/quick.js`, `js/app.js`, `js/sound.js` (novo), `css/game.css`, `css/challenge.css`, `css/style.css`, `index.html`, `sw.js`, `README.md` (tabela de arquivos)

**Origem:** itens que restavam da análise geral, aprovados pelo responsável pelo site.

**O que foi feito:**
- **Museu:** abrir uma vitrine não conta mais como visita. Ela entra no caderno quando a pessoa mexe em algo dentro dela (botão, barra, detalhe, pincel dos fósseis ou telescópio), pelo evento novo `case-done` da regra Lua. Na visita guiada, "Próxima vitrine →" também registra, para o Delton não voltar à mesma vitrine. O painel mostra se a vitrine já está no caderno. A Galeria continua contando o quadro ao abrir.
- **Folha da trilha:** a folha coletada na Expedição vai para a bancada do Laboratório (mesma passagem `museumLeaf` usada pelo Museu, com a origem em `leafOrigin`), que avisa "Folha coletada na trilha da Expedição.". O fim da Expedição ganhou o link "Usar a folha no Laboratório". No Desafio (Júnior e Normal), quando o alvo usa a folha coletada, a fase avisa; no Mestre não, porque lá não há dicas.
- **Som:** o site não tinha som. Agora há efeitos curtos gerados pelo navegador (acerto, erro, estrelas, figurinha nova, fim da Expedição), sem arquivos de áudio, **desligados por padrão**. O botão fica ao lado do caderno no computador e no menu no celular. A escolha fica em `ciencia-circula:sound`, sai com o "Novo visitante" e não conta como uso no modo estande.
- Entre 891 e 1050 px, os links do menu ficaram mais justos para o botão de som caber no cabeçalho.
- `sw.js` na v22, com `js/sound.js` em `FILES`.

**Verificação (servidor local):** Museu: abrir a vitrine Luz deixou 0/8; mexer na barra passou a 1/8, com o aviso no painel e sem perder o valor da barra; na visita guiada, "Próxima vitrine" registrou a vitrine e seguiu para a próxima. Trilha: coletar a costela-de-adão levou a folha ao Laboratório, com o aviso; o Desafio mostrou o aviso na fase 3. Som: o botão liga e desliga; desligado não cria nenhum oscilador, ligado cria os do efeito. Cabeçalho sem rolagem lateral a 375, 900 e 1060 px. Nenhum erro no console.

**Não testado:** o som de verdade em aparelho real (aqui só contei os osciladores).

### 2026-12-04 · Publicação · Capa nova da Expedição
**O que foi feito:** com o ok do responsável pelo site, a `capa-expedicao` entrou na `master` (avanço direto, a partir de `70d4ebf`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v21.

**Para voltar à versão anterior:** restaurar os arquivos de `70d4ebf` num commit novo (inclusive `assets/game-cover.webp`) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `js/app.js`, `context.md` e `assets/game-cover.png` idênticos aos do repositório; a capa antiga (`game-cover.webp`) responde 404, como esperado. O card da Expedição no Portal mostra a capa nova. Nenhum erro no console.

### 2026-12-04 · Melhoria · Capa nova da Expedição no Portal (branch `capa-expedicao`)
**Arquivos:** `assets/game-cover.png` (novo, substitui `assets/game-cover.webp`), `art/game-cover.ps1` (novo), `js/app.js`, `sw.js`

**O que foi feito:** a capa do card da Expedição ainda mostrava o mapa antigo, com uma ponte só. A nova é montada a partir das peças do próprio jogo: `trail-map.png` (duas pontes), a cabana vista de fora na mesma posição do jogo e os quadros parados de Íris e da exploradora, uma de frente para a outra. O script `art/game-cover.ps1` (Windows PowerShell, System.Drawing) refaz a imagem se o mapa mudar. `sw.js` na v21, com o arquivo novo em `FILES`.

**Verificação (servidor local):** o card mostra a capa nova e os personagens não ficam sob o ícone; o script refaz um arquivo idêntico. Nenhum erro no console.

### 2026-12-04 · Publicação · Álbum de achados
**O que foi feito:** com o ok do responsável pelo site, a `album` entrou na `master` (avanço direto, a partir de `27d1506`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v20.

**Para voltar à versão anterior:** restaurar os arquivos de `27d1506` num commit novo (e apagar `js/album.js`) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `index.html`, `js/album.js`, `js/app.js`, `css/style.css`, `context.md` e `README.md` idênticos aos do repositório. O caderno mostra "Álbum de achados · 0 de 16", e o aviso do site está como popover. Nenhum erro no console.

**Não testado:** aparelhos reais e impressão.

### 2026-12-04 · Melhoria · Álbum de achados no caderno (branch `album`)
**Arquivos:** `js/album.js` (novo), `js/app.js`, `css/style.css`, `index.html`, `sw.js`, `README.md` (tabela de arquivos)

**Origem:** ideia 1 da lista para o público mais jovem, aprovada pelo responsável pelo site. Foi escolhida a opção (a): só imagens que já estavam no site, sem baixar nada.

**O que foi feito:**
- Seção "Álbum de achados" no topo do Caderno de campo, com 16 figurinhas: as três folhas, os três fósseis, a Lua, as Três Marias, as três máscaras reveladas, a Expedição concluída, a fase 5 do Desafio (qualquer nível), 5 pontos na rodada relâmpago, a marca na folha e a nota do Observatório.
- Tocar numa figurinha ganha mostra o que ela ensina. Tocar numa vazia mostra onde encontrá-la, com link para o ambiente (o caderno fecha).
- Os ambientes não mudaram: o álbum lê o que cada um já guarda (lista `KEYS` em `js/album.js`). Quando uma dessas chaves muda, `checkAlbum` em `js/app.js` guarda as figurinhas novas na chave `album` (para não sumirem se o registro for trocado) e avisa "Figurinha nova: …". Ao abrir o site com registros antigos, guarda sem aviso. O "Novo visitante" apaga o álbum.
- O aviso do site (`#app-toast`) virou popover: agora aparece também por cima de janelas abertas (jogos, desenho, caderno). Antes ficava escondido atrás delas. Em navegador sem popover, continua como era.
- Na impressão do caderno, o álbum sai sem o texto de detalhe.
- `sw.js` na v20, com `js/album.js` em `FILES`.

**Verificação (servidor local, computador e celular 375×812):** registros antigos entram no álbum sem aviso; 5 pontos na prensa e um ensaio no Laboratório dão figurinhas com aviso visível por cima da janela; a grade mostra 8 de 16 com registros de teste; o detalhe e o link levam ao Desafio e fecham o caderno; o "Novo visitante" volta a 0 de 16. Nenhum erro no console.

**Não testado:** aparelhos reais, leitor de tela e impressão.

### 2026-12-04 · Publicação · Rodada relâmpago
**O que foi feito:** com o ok do responsável pelo site, a `minijogos` entrou na `master` (avanço direto, a partir de `e107abf`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v19.

**Para voltar à versão anterior:** restaurar os arquivos de `e107abf` num commit novo (e apagar `js/quick.js` e `css/quick.css`) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `index.html`, `js/quick.js`, `css/quick.css`, `js/app.js`, `js/challenge.js`, `context.md` e `README.md` idênticos aos do repositório. O endereço `#relampago-prensa` abre o jogo da prensa e a partida começa; a faixa aparece no topo do Desafio. Nenhum erro no console.

**Não testado:** aparelhos reais.

### 2026-12-04 · Melhoria · Rodada relâmpago: três jogos de 30 segundos (branch `minijogos`)
**Arquivos:** `js/quick.js` (novo), `css/quick.css` (novo), `js/app.js`, `js/challenge.js`, `index.html`, `sw.js`, `README.md` (tabela de arquivos)

**Origem:** ideia 2 da lista para o público mais jovem, aprovada pelo responsável pelo site.

**O que foi feito:**
- Janela por cima da página, no mesmo esquema de "Desenhar na folha". Abre pela faixa "Só tem 30 segundos?" no topo do Desafio, pelo botão "Jogo de 30 segundos" da tela de chamada do modo estande e pelo endereço `#relampago` (`#relampago-folha`, `#relampago-prensa` ou `#relampago-sol` abre direto num jogo, útil para um QR no estande).
- **Que folha é essa?** Mostra a silhueta girada e espelhada de uma das três folhas. Depois de 3 acertos, aparece só um pedaço perto da borda; depois de 6, também a textura em cinza ampliada. Errar tira 2 s e mostra como reconhecer a folha certa.
- **Monte a prensa:** um pedido sorteia folha e máscara. As peças embaralham a cada rodada, e a prensa precisa sair na ordem vidro de baixo, folha, máscara e vidro de cima (a mesma da Expedição). Errar tira 1 s e explica o passo.
- **Onde bate sol?** Grade vista de cima com árvores e a cabana, e o sol num dos oito lados. A sombra só aparece depois da resposta. A folha ao sol fica perto de um obstáculo, do lado do sol, para a escolha não ser óbvia. A partir de 4 acertos há três folhas e só uma ao sol. Errar tira 2 s.
- O relógio para com a aba escondida. O recorde de cada jogo fica na chave `quick` e sai com o "Novo visitante". O fim de cada partida traz a explicação científica.
- `sw.js` na v19, com os dois arquivos novos em `FILES`.

**Verificação (servidor local, computador e celular 375×812):** os três jogos do início ao fim, com acertos, erros, desconto de tempo, troca de fase da folha, montagem da prensa, sombra revelada e recorde salvo. A faixa do Desafio, o endereço `#relampago-sol` e o botão da tela de chamada abrem a janela. Nenhum erro no console. Correções feitas durante o teste: a folha da goiabeira saía da prensa, o pedaço da silhueta às vezes era só uma mancha preta (agora cai perto da borda) e a janela reaberta logo depois de fechada ficava vazia.

**Não testado:** aparelhos reais e leitor de tela.

### 2026-12-04 · Publicação · Folha queimada e níveis do Desafio
**O que foi feito:** com o ok do responsável pelo site, a `folha-e-desafio` entrou na `master` (avanço direto, a partir de `bdf7058`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v18.

**Para voltar à versão anterior:** restaurar os arquivos de `bdf7058` num commit novo e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `js/lab.js`, `js/challenge.js`, `css/challenge.css` e `context.md` idênticos aos do repositório. O Desafio mostra os três níveis, e o Júnior abre a fase 1. Nenhum erro no console. A primeira abertura mostrou a versão antiga guardada no navegador; depois de recarregar, a nova.

**Não testado:** aparelhos reais.

### 2026-12-04 · Melhoria · Folha queimada e níveis do Desafio (branch `folha-e-desafio`)
**Arquivos:** `js/lab.js`, `js/challenge.js`, `css/challenge.css`, `sw.js`

**Origem:** ideias 3 e 4 da lista para deixar o site mais desafiador para o público mais jovem, aprovadas pelo responsável pelo site. O site deve ficar parado depois da feira, então nada fica "para depois".

**1. Folha queimada (motor da simulação, `js/lab.js`):** quando luz × tempo passa de 0,82 (por exemplo, luz e tempo perto de 100), a folha inteira puxa para um marrom seco, inclusive sob a máscara, e o desenho some. Quanto mais exagero, mais queima (`Fitotipia.scorch`). O limite fica acima de todos os ensaios fixos do site (Expedição 91×78, desenho na folha 92×86), que continuam iguais.
- Laboratório: o ensaio queimado mostra "A folha queimou! …", com a explicação e a sugestão de usar menos luz ou menos tempo. A descrição da imagem também avisa.
- Desafio: a primeira dica passa a ser "A folha queimou: …". Nas fases 1, 3 e 4 o tempo é fixo e não dá para queimar; nas fases 2 e 5, dá.

**2. Níveis do Desafio:** três botões acima das fases: Júnior, Normal e Mestre. As cinco fases são as mesmas, e cada nível guarda as próprias estrelas (`challenge-junior`, `challenge` e `challenge-mestre`). O último nível escolhido fica salvo (`challenge-level`). O Caderno e o QR continuam lendo só o Normal.
- **Júnior:** mais tolerante (escala 1,5×, estrelas a partir de 60, 75 e 88%), controles de 10 em 10, resultado só com estrelas e uma frase ("Igualzinho ao alvo", "Muito parecido", "Parecido", "Ainda diferente"), sem porcentagem. Na fase 5, o tempo e a posição já vêm certos.
- **Normal:** como antes.
- **Mestre:** alvo sorteado a cada fase (luz e tempo de 25 a 85, posição, folha e transparência, conforme a fase), controles sem números, sem dicas (só o aviso de folha queimada) e mais exigente (80, 90 e 97%). Ao passar, mostra o gabarito: "O alvo era: …".

`sw.js` foi para a v18.

**Verificação (local):** Júnior, fase 1 com a luz certa: "Perfeito!", 3 estrelas e "Igualzinho ao alvo", salvo em `challenge-junior`. Júnior, fase 5: só Folha, Transparência e Exposição, com "Tempo 70/100" fixo. Normal, fase 2 com luz e tempo em 100: folha marrom, 0% e a dica de folha queimada. Mestre: sem números, sem caixa de dicas, gabarito ao passar. Laboratório com luz e tempo em 100: folha queimada e aviso. A 375 px os três botões cabem, sem rolagem lateral. Nenhum erro no console.

**Não testado:** aparelhos reais.

### 2026-12-04 · Publicação · Espaçamento da "A cidade que perdeu estrelas"
**O que foi feito:** com o ok do responsável pelo site, a `cidade-padding` entrou na `master` (avanço direto, a partir de `f6e89d9`) e foi publicada. `sw.js` na v17.

**Para voltar à versão anterior:** restaurar os arquivos de `f6e89d9` num commit novo e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `css/rooms.css` e `context.md` idênticos aos do repositório. A seção da cidade tem o mesmo espaçamento da seção de baixo. Nenhum erro no console.

### 2026-12-04 · Correção · Espaçamento da "A cidade que perdeu estrelas" (branch `cidade-padding`)
**Arquivos:** `css/rooms.css`, `sw.js`

**Problema:** no Observatório, a seção "A cidade que perdeu estrelas" não tinha espaçamento interno: título, ilustração e controle encostavam na borda do cartão. Notado pelo responsável pelo site.
**Correção:** a seção ganhou o mesmo espaçamento da seção de baixo ("Da luz à impressão"): `padding:clamp(.8rem,2.1vw,1.5rem)`.

`sw.js` foi para a v17.

**Verificação (local):** a 1280×800, espaçamento de 24 px, igual ao da seção de baixo; a 375×812, 12,8 px e nenhuma rolagem lateral.

**Não testado:** aparelhos reais.

### 2026-12-03 · Publicação · Quatro sugestões do PDF da líder
**O que foi feito:** com o ok do responsável pelo site, a `melhorias-pdf` entrou na `master` (avanço direto, a partir de `503fcd2`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v16.

**Para voltar à versão anterior:** restaurar os arquivos de `503fcd2` num commit novo e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `js/game.js`, `js/challenge.js`, `rules/expedition.lua`, `css/game.css`, `css/challenge.css` e `context.md` idênticos aos do repositório. Na Expedição, a prensa pronta abre a previsão e "Sol" fica anotado. Nenhum erro no console.

**Não testado:** aparelhos reais (principalmente a câmera do mapa com o dedo).

### 2026-12-03 · Melhoria · Quatro sugestões do PDF da líder (branch `melhorias-pdf`)
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `css/game.css`, `js/challenge.js`, `css/challenge.css`, `sw.js`

**Origem:** do PDF "Análise integral do chat", feito pela IA da líder, o responsável pelo site escolheu quatro sugestões pequenas para antes da feira. As maiores (mochila, herbário colecionável, som, mundo conectado, alas do Museu) ficaram para depois.

**1. Previsão antes do teste de sol e sombra (Expedição):** quando a prensa fica pronta, abre o painel "Previsão · antes do teste" com a pergunta "Em qual dos dois o contorno da borboleta vai ficar mais nítido?" e as opções Sombra e Sol. Funciona por toque, clique ou ← → e E. A previsão fica salva (11º item de `expedition-lua`; salvamentos antigos continuam valendo, sem previsão). Na comparação, ao acertar "Sol", a fala diz "Bateu com a sua previsão." ou "Você tinha previsto a sombra: o teste corrigiu a ideia." O painel pode ser fechado sem escolher.

**2. Explicação do erro no Desafio:** o Desafio já dizia o que mudar (folha, transparência, luz ou tempo). Essas dicas agora vêm sob o título "O que ajustar" (ou "Para chegar às 3 estrelas", quando a fase já passou). Se faltar só um ajuste fino, aparece "Está bem perto do alvo. Faça um ajuste fino e exponha de novo."

**3. Fechamento da Expedição:** ao fim do filme, o painel passa a se chamar "Resultado da expedição" e mostra o quadro "Expedição concluída · 4 de 4 registros", os selos Folha, Prensa, Luz e Impressão, uma frase sobre a previsão e os botões "Abrir o caderno" e "Levar à Galeria". Na primeira vez, os selos entram em sequência e caem folhinhas (desligado com movimento reduzido).

**4. Mapa no celular em pé:** confirmado o que o PDF mediu: a 390×844 o mapa tinha 360×210 px, com espaço vazio embaixo. Em celular em pé (até 600 px de largura e pelo menos 720 px de altura), o mapa fica 1,5 vez maior (540×315 px) e a câmera acompanha a exploradora na horizontal. O nome do lugar fica sempre no canto visível. Toques no mapa continuam caindo no lugar certo. No computador, em tablet, em paisagem e em celular baixo, nada muda.

`sw.js` foi para a v16.

**Verificação (local, navegador do app):** previsão "Sombra" e previsão "Sol", cada uma até o fechamento, com as frases certas e a previsão salva; previsão só pelo teclado; "Abrir o caderno" abre o caderno. Desafio errando a luz mostra "O que ajustar". A 390×844: mapa 540×315, câmera de 0 a −180 px, toque no Sol leva a exploradora até ele, página sem rolagem. Museu e Galeria com o mapa maior e painéis normais. A 1280×800, tudo como antes. Nenhum erro novo no console.

**Não testado:** aparelhos reais (principalmente a câmera com o dedo).

### 2026-12-03 · Publicação · Pente-fino
**O que foi feito:** com o ok do responsável pelo site, a `pente-fino` entrou na `master` (avanço direto, a partir de `1187a91`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v15.

**Para voltar à versão anterior:** restaurar os arquivos de `1187a91` num commit novo e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js`, `js/game.js`, `rules/expedition.lua` e `context.md` idênticos aos do repositório. A Galeria com os três quadros vistos mostra "Você visitou os três quadros…". A Expedição abre normalmente. Nenhum erro no console e nenhum pedido com erro.

**Não testado:** aparelhos reais.

### 2026-12-03 · Correção · Pente-fino antes de novidades (branch `pente-fino`)
**Arquivos:** `js/game.js`, `rules/expedition.lua`, `sw.js`

**Origem:** o responsável pelo site pediu uma revisão geral de bugs antes de acrescentar qualquer coisa. Todas as salas foram jogadas até o fim no navegador do app, também a 375 px, e o código das partes que vieram com a líder foi relido (bancada de fósseis, telescópio, visita guiada do Museu, caderno com sol e sombra).

**Problema 1:** no Museu e na Galeria, depois de ver todas as vitrines ou todos os quadros, a caixa e o Guia continuavam pedindo "escolha uma vitrine" ou "visite os três quadros".
**Correção 1:** com tudo visto, a mensagem passa a ser "Você visitou as oito vitrines. Converse com o professor Delton ou leve uma ideia para a bancada." (Museu) e "Você visitou os três quadros. No estúdio, crie uma ficha para o mural." (Galeria). Vale ao entrar na sala, ao fechar um painel e no botão Guia.

**Problema 2:** enquanto Íris guiava na trilha, a fala era dela ("Eu vou por perto…"), mas o título da caixa mostrava a etapa e o retrato da exploradora.
**Correção 2:** enquanto Íris guia, o título mostra "Íris" com o retrato dela, como já acontece com Delton no Museu.

`sw.js` foi para a v15, para os aparelhos trocarem a cópia offline.

**Verificação (local):** Portal, Laboratório, Desafio (5 fases, 15/15), Observatório, Museu (8 vitrines, Delton, ida ao telescópio, fósseis 3/3, céu 2/2), Galeria (quadros, mural, estúdio), Expedição e Caderno. Museu com 8/8 e Galeria com 3/3 mostram as mensagens novas, também pelo Guia. Nenhuma imagem quebrada, nenhum id repetido, nenhuma rolagem lateral a 375 px e nenhum erro do site no console.

**Notado e não mudado:** a imagem do cartão da Expedição no Portal (`game-cover.webp`) ainda mostra o mapa antigo, com uma ponte só.

**Não testado:** aparelhos reais.

### 2026-12-03 · Publicação · Retrato de quem fala e resposta de sol e sombra
**O que foi feito:** com o ok do responsável pelo site, a `retrato-e-nitidez` entrou na `master` (avanço direto, a partir de `786a9d9`) e foi publicada. `sw.js` na v14.

**Para voltar à versão anterior:** restaurar os arquivos de `786a9d9` num commit novo e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `js/game.js`, `rules/expedition.lua` e `sw.js` idênticos aos do repositório. Perto de Delton, o título mostra "EXPLORE O ACERVO" com o retrato da exploradora. Na comparação, "Sombra" mantém a pergunta aberta com o pedido de nova olhada, e "Sol" leva a 4/4. Nenhum erro no console e nenhum pedido com erro.

**Não testado:** aparelhos reais.

### 2026-12-03 · Correção · Retrato de quem fala e resposta de sol e sombra (branch `retrato-e-nitidez`)
**Arquivos:** `js/game.js`, `rules/expedition.lua`, `sw.js`

**Origem:** dois pontos da análise feita pela IA da líder (PDF "Análise integral do chat"), conferidos no código antes de mudar.

**Problema 1:** perto do guia, sem conversar, o título da caixa de diálogo mostrava "Professor Delton" (Museu) ou "Íris" (Expedição), mas o retrato era o da exploradora. Parecia que o guia falava com o rosto errado.
**Correção 1:** o nome do guia só vai para o título enquanto ele fala ou conduz a visita. Perto dele, o título mostra a etapa ("EXPLORE O ACERVO", "OBSERVE UMA FOLHA"), com o retrato da exploradora e o botão "Falar com…".

**Problema 2:** a pergunta "Qual mostrou o contorno com mais nitidez?" aceitava "Sombra" e encerrava a Expedição do mesmo jeito.
**Correção 2:** "Sombra" não encerra nem pune. A caixa pede para olhar de novo ("compare a borboleta com o resto da folha… Em qual a diferença ficou maior?") e a comparação continua aberta. "Sol" encerra, como antes, com "Isso." antes da explicação.

`sw.js` foi para a v14, para os aparelhos trocarem a cópia offline.

**Verificação (local):** perto de Delton, título "EXPLORE O ACERVO" com o retrato da exploradora; na conversa, "Professor Delton" com o retrato dele e as três opções. Na trilha, o mesmo com Íris. Expedição jogada até a comparação: "Sombra" mantém 3/4 e mostra o pedido de nova olhada; "Sol" leva a 4/4. Nenhum erro no console.

**Não testado:** aparelhos reais.

### 2026-12-03 · Publicação · Correções da líder
**O que foi feito:** com o ok do responsável pelo site, a `lider-correcoes` entrou na `master` (avanço direto, a partir de `d020f1e`) e foi publicada. A entrada abaixo, marcada com essa branch, está no ar. `sw.js` na v13.

**Para voltar à versão anterior:** restaurar os arquivos de `daf6794` num commit novo (`git rm -rq .`, `git checkout daf6794 -- .`, commit e push) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):**
- `sw.js` na v13. Os arquivos alterados e as imagens novas são idênticos aos do repositório (os textos diferem só no fim de linha, CRLF no Windows).
- Bancada de fósseis aberta, com as três fotos carregadas. Telescópio aberto no Terraço do Museu.
- Expedição carrega `rules/expedition.lua` e mostra os objetos da trilha.
- Os 73 arquivos foram guardados para o modo offline. Nenhum pedido com erro e nenhum erro no console.

**Não testado:** aparelhos reais. O arquivo `correções basicas`, da líder, continua na raiz.

### 2026-12-03 · Junção · Correções da líder: Museu com Delton, bancada de fósseis, telescópio e Expedição nova (branch `lider-correcoes`)
**Arquivos:** `js/game.js`, `js/rooms.js`, `js/takeaway.js`, `js/app.js`, `css/game.css`, `css/rooms.css`, `rules/expedition.lua`, `sw.js` e imagens em `assets/`

**Origem:** a líder enviou à `master` (commit `d020f1e`, "Create correções basicas") um arquivo sem extensão na raiz com o site inteiro num HTML só, com imagens embutidas. Esse arquivo não mudava os arquivos do site. A branch saiu de `daf6794` e recebeu `origin/master` por merge. As mudanças dela foram levadas aos nossos arquivos, linha a linha, sem extrair nada por cima.

**O que entrou (trabalho da líder):**
- **Museu:** Delton oferece "Visita guiada", "Ir ao telescópio" ou "Explorar por conta própria", escolhidos com ↑ ↓ e E. Os painéis das vitrines ganharam "← Voltar à sala". Os arcos da sala agora têm quadros (`trail-museum.png`).
- **Bancada de fósseis:** três amostras com foto real (concha de *Dactylioceras commune*, corte de amonite e trilobita *Elrathia kingii*). A pessoa passa o pincel, examina o detalhe e anota no caderno de fósseis. O ícone da vitrine passou a ser `trail-fossil-icon.png`.
- **Telescópio:** "Terraço do Museu", onde a pessoa aponta para a Lua ou para as Três Marias, ajusta o foco e registra. Imagens: `trail-terrace.png`, `scope-moon.png`, `scope-belt.png` e `scope-telescope.png` (11 quadros do telescópio girando).
- **Expedição** (`rules/expedition.lua`): segunda ponte no alto do mapa (`trail-map.png`). Montagem da prensa por camadas, em que a ordem conta. Sol e sombra em qualquer ordem. Dicas novas.
- **Caderno (QR):** `js/takeaway.js` leva também se a pessoa testou a sombra e o sol (`trailShade`, `trailSun`).
- **Observatório:** a cena "A cidade que perdeu estrelas" usa a ilustração da cidade à noite (`trail-city-night.png`) no lugar do terraço antigo.

**O que ficou como estava, de propósito** (eram adaptações do HTML único dela, não correções):
- A regra Lua continua em `rules/expedition.lua`, lida por `fetch`. Na cópia dela, ela vinha embutida no `game.js`.
- O prefixo do armazenamento continua `ciencia-circula:`. O dela era `ciencia-circula-previa:`.
- O service worker continua registrado, e o site não força `#museu` ao abrir sem endereço.
- As imagens que ela só recomprimiu ou reduziu continuam as nossas, nos caminhos de sempre. Só entraram as imagens realmente novas ou redesenhadas.

**Outros ajustes:**
- `assets/trail-fossil.png` e `assets/trail-observation-deck.png` saíram, porque nenhum código usa mais.
- `sw.js` foi para a v13, com as 9 imagens novas. São 73 arquivos guardados para o modo offline.
- Créditos das três fotos de fósseis no rodapé ("Referências e créditos"). Autor e licença foram conferidos nas páginas do Wikimedia Commons: Fred Cherrygarden (CC BY-SA 4.0), Nikkimaria (CC BY-SA 3.0) e James St. John (CC BY 2.0). Os mesmos créditos já aparecem em "Foto e fontes", na bancada.

**Verificação (local, navegador do app):**
- Todas as imagens citadas no código existem. Nenhum pedido com erro e nenhum erro no console.
- Museu: escolha com Delton e visita guiada. Bancada de fósseis com pincel e créditos. Telescópio apontando para a Lua, inclusive a 375 px.
- Expedição completa, nesta ordem: folha, prensa por camadas (0/3 a 3/3), sol, sombra e comparação. Termina com 4/4 registros.
- Ida e volta do QR do caderno: o celular recebe "4 de 4 registros da Expedição" e grava as marcas de sol e sombra.
- Galeria, Laboratório, Desafio, Observatório, Portal e desenho na folha abrem sem erro.
- Service worker v13 instalado com os 73 arquivos.

**Não testado:** aparelhos reais. "Explorar por conta própria" e as Três Marias foram só abertos, não jogados até o fim.

**Atenção ao testar no PC:** o navegador pode guardar a versão antiga dos arquivos. Na primeira vez, recarregue com Ctrl+Shift+R.

### 2026-12-02 · Publicação · Tela de chamada, desenho na folha e QR code do desenho
**O que foi feito:** com o ok do responsável pelo site, a `chamada-e-desenho` entrou na `master` (avanço direto, a partir de `f708bb0`) e foi publicada. As entradas abaixo marcadas com essa branch estão no ar. `sw.js` na v12.

**Para voltar à versão anterior:** restaurar os arquivos de `f708bb0` num commit novo (`git rm -rq .`, `git checkout f708bb0 -- .`, commit e push) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Teste do responsável, antes de publicar:** a câmera de um celular leu o QR do desenho gerado no PC e abriu o site publicado (modelo do aparelho não informado). A chegada do desenho e o salvamento da imagem em aparelho real serão testados com a versão no ar.

**Verificação (no endereço publicado):** `sw.js` na v12; os 10 arquivos alterados idênticos aos do repositório; link de desenho aberto a 375 px mostra "Sua marca chegou!" com a folha refeita; nenhum erro no console. **Não testado:** aparelhos reais.

### 2026-12-02 · Novo · QR code do desenho: a pessoa salva a imagem no próprio celular (branch `chamada-e-desenho`)
**Arquivos:** `js/mark.js`, `js/app.js`, `js/takeaway.js`, `README.md`

**Motivo:** ideia do responsável pelo site. Até aqui, o visitante só levava o desenho fotografando a tela.

**Como funciona:**
- Depois da revelação, "Levar no celular" abre um QR code próprio, separado do código do caderno.
- A imagem não cabe num QR code. Vão a folha, o texto e os traços simplificados, em binário, depois do `#` do endereço (`#marca=…`). O celular refaz a impressão com o mesmo motor. Essa parte do endereço não é enviada ao servidor, e a janela avisa que quem fotografar o código também recebe o desenho.
- O traço é simplificado só o necessário (tolerância de 1,2 a 10 px, versão 18 a 25 do código). Acima de 4 px, a janela avisa. Se nem assim couber, pede para fotografar a tela.
- No celular: "Sua marca chegou!", com "Salvar imagem" em destaque e "Compartilhar" onde o navegador permite. No iPhone, "Salvar imagem" abre a folha de compartilhamento, que leva às Fotos. Um desenho recebido não substitui o que a pessoa já tem no aparelho.
- No modo estande, "Salvar imagem" some, para não acumular arquivos no aparelho da feira. O código é apagado quando a janela do desenho fecha.
- O link vem de fora, então cada campo é conferido. Link inválido mostra um aviso.
- O aviso do QR do caderno agora diz que o desenho tem um código próprio.

**Verificação (local):** ida e volta nas três folhas, comparando a imagem original com a recebida. Só texto: idêntica. Com traço (coração): 5% a 6% dos pixels da máscara mudam, na borda do traço. 1 traço de 1.500 pontos vira código de versão 18. Desenho com 60 traços sinuosos e outro com 400 pontos soltos não cabem, e o gerador recusa. 10 links inválidos recusados e 1 aberto pela interface, com o aviso. Primeira visita a 375×812 (armazenamento vazio), 360×640 e 812×375 sem rolagem lateral. Janela do QR a 1280×800, 1024×768 e 768×1024, com módulos de 8,4 a 9 px num desenho comum e 5,3 px num rabisco denso a 1280×800. Modo estande com o QR aberto: reinicia, apaga o código e a imagem. QR do caderno segue abrindo. Com o servidor desligado, o código é gerado. "Salvar" e "Compartilhar" conferidos com funções simuladas. Sem erros do site no console.

**Não testado:** leitura do QR com câmera, aparelhos reais, o caminho do iPhone e a janela com o aviso de "traços mais simples" ou "traços demais". O gerador do código é o mesmo do caderno, já conferido com um leitor à parte, mas os códigos do desenho não passaram por esse leitor.

### 2026-12-02 · Melhoria · "Antes e depois" do Portal: arrastar na imagem (branch `chamada-e-desenho`)
**Arquivos:** `js/app.js`, `css/style.css`

**Motivo:** pedido do responsável pelo site. Só dava para mover a divisão pela barra de baixo.

**O que foi feito:** clicar ou arrastar em qualquer ponto da imagem move a divisão, e a barra acompanha. O puxador ficou maior. No celular, arrastar para os lados move a divisão, e arrastar para cima ou para baixo continua rolando a página. O teclado segue usando a barra.

**Verificação (local):** arraste com o mouse a partir do puxador e para fora da imagem (para em 100%), soltar, barra depois do arraste, e toque simulado a 375 px. O clique em "Desenhar na folha", no Portal, também foi conferido com o mouse. Sem erros novos no console. Não testado: dedo em aparelho real.

### 2026-12-02 · Novo · Tela de chamada e "Sua marca na folha" (branch `chamada-e-desenho`)
**Arquivos:** `js/mark.js` e `css/mark.css` (novos), `js/app.js`, `js/lab.js`, `js/takeaway.js`, `css/style.css`, `index.html`, `sw.js` (v12), `README.md`

**Motivo:** prender a atenção de quem passa pelo estande e dar ao visitante algo só dele.

1. **Tela de chamada (só com `?estande`).** Aparece ao abrir o site, após cada troca de visitante e com o portal parado por 45 s. Mostra a folha se revelando, em repetição, e três saídas: deixar a marca, jogar o Desafio ou ver o site. Tocar fora dos botões também abre o desenho. Pede ao navegador para manter a tela acesa, quando ele permite.
2. **"Sua marca na folha".** Janela que abre pelo endereço `#marca`, a partir do Portal, do Laboratório, do Caderno e da chamada. A pessoa desenha com o dedo ou escreve até 12 letras, escolhe a folha e expõe à luz. O motor é o mesmo do Laboratório (`Fitotipia.custom`), com o desenho no lugar da máscara. O texto tem um lugar próprio em cada folha (`TEXT_SPOT`), medido para não cair nos furos nem fora da borda.
3. **Registro.** A última imagem entra no Caderno e no PDF, e pode ser baixada. Não vai no QR code (não cabe), e a tela do QR avisa.
4. **Privacidade.** Tudo fica no aparelho. Fechar a janela limpa o desenho, e "Novo visitante" apaga a imagem. Uma revelação em andamento não é gravada se a janela fechar.

**Verificação (local):** traço com o mouse, texto nas três folhas, desenho fora da folha (avisa), desfazer, limpar, fechar no meio da revelação (nada gravado). Ciclo do modo estande com `?estande=12`: chamada, desenho, aviso, reinício com tudo apagado e chamada de novo. Portal parado volta à chamada, e sem `?estande` ela não aparece. Caderno, aviso do QR, Laboratório, Desafio, Museu e Expedição com a janela aberta por cima. Telas de 360×640, 375×812, 768×1024, 812×375 e 1280×800. Com o servidor desligado, a chamada e o desenho funcionam. Sem erros no console. A 812×375, a chamada rola 6 px. **Não testado:** dedo e teclado em aparelho real, se a tela fica mesmo acesa, o ritmo das animações ao vivo, o PDF impresso com a imagem e o botão "Baixar imagem".

### 2026-12-02 · Correção · Jogos sem "Aperte E" nas telas de toque
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `css/game.css`

**Problema:** em celular e tablet, os jogos mandavam usar a tecla E, e o botão de ação mostrava um "E".

**O que foi feito:**
- Primeira instrução da Expedição, para todos: "Fale com Íris ou toque numa folha para coletar."
- "Guia do jogo": no toque, fala do direcional e de tocar. No computador, fala das setas, do clique e da tecla E.
- O botão de ação perde o "E" no toque e tem pelo menos 44 px de altura. No computador, continua igual.
- A frase "Aperte E num trecho livre…" ficou, porque só aparece para quem usa a tecla Esc durante o passeio com Íris.

**Verificação (local):** textos e botão nos três jogos, a 375 px com toque simulado e a 1024 px com mouse. Convite de Íris aceito pelo botão. Sem erros no console. **Não testado:** aparelhos reais.

### 2026-12-02 · Publicação · Jogos da líder no ar
**O que foi feito:** com o ok do responsável pelo site, a `juncao-lider` entrou na `master` (avanço direto, de `c6252fa` para `b868c68`) e foi publicada. As entradas abaixo marcadas com essa branch estão no ar.

**Para voltar à versão anterior:** `git revert --no-edit -m 1 34eee92` não basta sozinho, por causa dos commits seguintes. O caminho é restaurar os arquivos de `c6252fa` num commit novo (`git rm -rq .`, `git checkout c6252fa -- .`, commit e push) e, em `sw.js`, usar uma `VERSION` maior que a publicada.

**Verificação (no endereço publicado):** `sw.js` na v11; código, regras, Fengari e imagens idênticos aos do repositório; os 7 ambientes abrem; Expedição, Museu e Galeria andam na diagonal pelo teclado; nenhum erro no console. **Não testado:** aparelhos reais.

### 2026-12-02 · Aprimoramento · Diagonal nos três jogos e direcional firme no celular (branch `juncao-lider`)
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `css/game.css`, `README.md`

**Motivo:** pedido do responsável pelo site, depois da diagonal na Galeria.

1. **Diagonal na Expedição e no Museu.** Teclado (duas setas), clique no chão e direcional do celular, com as mesmas regras da Galeria. O deslizamento junto da parede agora também respeita as paredes da cabana.
2. **Quina cortada.** Com os dois lados da quina bloqueados, a diagonal passava assim mesmo (por exemplo, entre a placa do Museu e as árvores, na Expedição). Agora o personagem só vira.
3. **Direcional que se mexia no celular.** A caixa de aviso mudava de altura com o texto e deslocava o direcional uns 19 px, o que podia trocar a direção sob o dedo. Em pé, a caixa tem altura mínima de 122 px, e a direção é calculada pela posição que o direcional tinha quando o dedo encostou.
4. **Celular baixo (até 700 px de altura).** Os nomes dos registros, abaixo do mapa, somem para o direcional caber inteiro. A contagem continua na faixa do alto.

**Verificação (local):** nas regras, todas as diagonais a partir de cada casa livre dos três mapas (1.332 passos): nenhuma quina cortada e nenhuma parede da cabana atravessada. 90 partidas ao acaso sem prender ninguém e sem sobreposição com os guias. Passeio de Delton até as 8 vitrines e de Íris até 4/4, a partir de dois pontos. Na tela: 150 a 152 ms em linha reta e 212 a 214 ms na diagonal, nos três jogos. Expedição por clique até 4/4 e passeio de Delton até 8/8. Direcional com eventos simulados a 375×812 (canto, deslizar, soltar, toque curto); posição dele medida também a 360×640. Sem erros novos no console. Não testado com dedo num aparelho real.

### 2026-12-02 · Correção · Galeria: colisão, diagonal e velocidade (branch `juncao-lider`)
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `css/game.css`

**Motivo:** testes do responsável pelo site.

1. **Bloco invisível.** A Galeria usava o mapa de colisão do Museu, com uma vitrine no meio do tapete. Ganhou mapa próprio (`gallery_rows`), conferido sobre o desenho: parede, bancos, plantas e mesas. No Museu, a faixa da parede e as vitrines de fósseis e astronomia passaram a bloquear.
2. **Velocidade.** Cada tecla dava um passo na hora, sem esperar o anterior, e o ritmo variava (120 ms no teclado, 115 no clique, 235 no Museu). Agora há um passo por vez, de 150 ms (`STEP_MS`), no teclado, no toque e no clique dos três jogos. A animação usa o mesmo tempo. O passeio com Delton continua em 235 ms (`ESCORT_MS`), de propósito.
3. **Diagonal, só na Galeria.** Duas setas juntas, clique no chão, ou os cantos do direcional do celular, que também aceita deslizar o dedo. Não corta quinas, e desliza junto da parede quando a diagonal está bloqueada. O passo diagonal dura 212 ms, para manter a mesma velocidade.

**Verificação (local):** todos os objetos da Galeria e do Museu alcançáveis. Medição na tela, por casa percorrida: 150 a 152 ms segurando, no clique e na diagonal, e até 160 ms apertando teclas ao acaso. Direcional a 375 px com eventos simulados (canto, deslizar, soltar, toque curto). Passeio de Delton até a 1ª vitrine na tela e até as 8 nas regras; Íris até a 1ª parada; Expedição até 4/4 na tela. 60 partidas ao acaso sem prender ninguém. Não testado com dedo num aparelho real.

### 2026-12-02 · Correção · Expedição: paredes, colisão dos guias e sinais (branch `juncao-lider`)
**Arquivos:** `rules/expedition.lua`, `css/game.css`

**Motivo:** testes do responsável pelo site.

1. **Paredes da cabana.** As laterais existiam só no desenho: andar até o canto levava para fora, e de fora dava para entrar. `wall_between()` só permite passar pela porta, a pé e nos caminhos calculados.
2. **Íris e Delton sólidos.** Antes eram atravessados. Agora bloqueiam, e os caminhos os contornam. Para ninguém ficar preso (por exemplo, com o guia na ponte), após 6 empurrões seguidos o guia abre passagem (`yield_guide()`). Os guias também contornam quem visita.
3. **Sinais de interação.** Brilho pulsando no chão em tudo que é utilizável; mais forte e com seta no próximo objetivo; anel fixo e tecla E (ponto, no toque) no que está ao alcance. Na Galeria, o brilho contorna as molduras. O que já foi visto fica apagado. Com movimento reduzido, ficam parados.

**Verificação (local):** nas 176 casas alcançáveis, nenhuma passagem entre dentro e fora que não seja pela porta. Passeio de Íris até 4/4, a partir de dois pontos, e de Delton até as 8 vitrines. 9.600 jogadas ao acaso sem sobreposição e sem ninguém preso. Expedição jogada pela tela até 4/4, com as paredes testadas pelo teclado. Computador e 375 px conferidos por quadros congelados. Ritmo da animação não visto ao vivo.

### 2026-12-02 · Novo · Junção com o trabalho da líder (branch `juncao-lider`, não publicada)
**Origem:** zip enviado pela líder do grupo, que partiu da versão `ba6d689`. O conteúdo dela, sem alterações, está na branch `lider-zip`.

**O que ela trouxe:** Expedição, Museu e Galeria em cenários por onde se anda, com regras em Lua (`rules/expedition.lua`) executadas no navegador pelo Fengari 0.1.4 (`vendor/`), guias Íris e professor Delton, bancada com dois pesquisadores e atividade no Observatório. A Expedição passou de 5 para 4 registros, e saíram os desafios do Mirante e a pontuação.

**Delton:** o responsável pelo site confirmou que é uma pessoa real e que autorizou o uso.

**Conflitos resolvidos:** `js/app.js` (linha da Expedição no caderno), `js/rooms.js` (fim do Museu) e `sw.js` (versão v11).

**Adaptações feitas na junção:**
- Botão "Caderno" no topo das telas de jogo. O cabeçalho do site some nelas, e o Caderno, "Levar no celular" e "Novo visitante" só eram alcançados pelo portal. O botão da faixa virou "Guia".
- As teclas do jogo não agem com uma janela aberta.
- A "Próxima parada" não aparece nessas telas, que têm saídas no mapa.
- A transição entre ambientes só esmaece nas telas de jogo, porque elas são `position: fixed`.
- QR code: 4 registros, e a posição salva da trilha vai junto (`expedition-lua`). Sem ela, abrir a Expedição no celular zeraria os registros. O progresso da versão publicada é convertido.
- Setas do celular de 38×32 para 50×44 px.

**Erro corrigido na versão dela:** "Imprimir ficha", na Galeria, imprimia a tela do jogo. Agora imprime só a ficha (conferido em PDF gerado pelo Edge).

**Verificação (local):** Expedição jogada até 4/4; as 8 vitrines do Museu abertas; 3 quadros, exposição montada e ficha publicada na Galeria; caderno, QR ida e volta, modo estande e "Novo visitante" a partir dos jogos; Desafio e Laboratório; 375 px (667 e 812 de altura), 768 px e 1366 px sem rolagem lateral; offline com o servidor desligado; sem erros novos no console. **Não testado:** os passeios guiados de Íris e Delton até o fim, o telescópio, a atividade do Observatório com respostas, leitores de tela e aparelhos reais. Os scripts de `art/` não foram executados.

**Pendências:** revisão científica dos textos novos (fósseis, astronomia, atividade) e confirmação, com a líder, da origem das imagens de referência citadas no README.

### 2026-12-02 · Melhoria · PDF do caderno com todos os registros
**Arquivos:** `js/app.js`, `css/style.css`

**Motivo:** o caderno, na tela e no PDF, mostrava só a descoberta e o ensaio mais recentes, e a ideia é a pessoa levar todas as anotações.

**O que foi feito:**
- Na tela, o caderno continua resumido e avisa, por exemplo, "+ 2 descobertas no mural (entram no PDF)".
- Na impressão entram todas as descobertas (título, texto, imagem, folha, exposição, ponto do observatório e crédito da foto) e todos os ensaios guardados (até 3). Usa `.journal-extra` e `.journal-paper`, visíveis só em `@media print`.
- Imagens maiores no papel e fundo branco.

**Verificação:** PDF real gerado pelo Edge sem interface, numa cópia do site com 3 ensaios e 3 descobertas: 2 páginas, tudo presente, nenhum item cortado. Na tela, 6 itens visíveis, também a 375 px e sem transbordar. Com um registro de cada, nenhum extra. HTML digitado no título não é interpretado. Sem erros no console. Não testado em impressora nem no salvamento em PDF de celulares.

### 2026-12-02 · Novo · "Levar no celular" (QR code do caderno)
**Arquivos:** `js/qr.js` e `js/takeaway.js` (novos), `index.html`, `css/style.css`, `js/app.js`, `js/lab.js`, `js/rooms.js`, `sw.js`, `README.md`

**Motivo:** o responsável pelo site propôs enviar o PDF por e-mail. Para a feira, o e-mail exigiria coletar dado pessoal de um público de adolescentes (LGPD), um serviço externo e proteção contra abuso. O QR code atende à mesma necessidade sem coletar nada.

**Como funciona:**
- O caderno vira JSON em base64url depois do `#` do endereço. Essa parte não é enviada ao servidor. Quem fotografar o código também recebe o caderno, e a janela avisa isso.
- Vão: folha observada, até 3 ensaios, progresso da Expedição e do Desafio, nota ambiental e descobertas do mural. As impressões não vão como imagem. Vão os ajustes (`run`, gravado agora no rascunho e na descoberta), e o celular refaz com `Fitotipia.card`. Descobertas salvas antes desta versão chegam sem imagem.
- O celular mostra um resumo e só grava após a confirmação. Estrelas e progresso ficam com o maior valor, descobertas se somam sem duplicar, e folha, ensaios e nota são substituídos, com aviso.
- Em servidor local, o código aponta para o site publicado.
- Limite de versão 25. Se não couber, saem as descobertas mais antigas e depois os textos são encurtados, com aviso na janela.
- O botão não aparece em telas de até 600 px.
- `resetVisitor()` agora fecha todas as janelas abertas. `sw.js` v4.

**Verificação (local):**
- Tabelas, posições de alinhamento e correção de erros conferidas com valores públicos da norma (8 versões nos níveis L e M, 6 versões de alinhamento e o exemplo "HELLO WORLD" 1-M).
- Um leitor escrito à parte leu 9 códigos (M3 a L25) desenhados em imagem, com texto idêntico e 0 blocos com erro, e um texto com acentos.
- Ciclo completo pela interface: caderno criado, código da janela lido, aberto com armazenamento vazio a 375 px, confirmado e conferido, com a impressão refeita. Escanear duas vezes não duplica.
- Conteúdo adulterado: nenhum HTML interpretado, números limitados, ensaio inválido descartado. 6 códigos inválidos recusados.
- Caderno comum: versão 15, módulos de 6 px a 768×1024. Pior caso (textos no limite): versão 25, 3,8 px a 1366×768, com 3 descobertas de fora e textos em 240 caracteres.
- O modo estande fecha a janela e limpa. Arquivos no cache offline. Sem erros no console.
- **Não testado com câmera de celular.** Nenhum leitor externo estava disponível nesta máquina.

### 2026-12-02 · Novo · Modo estande
**Arquivos:** `index.html`, `css/style.css`, `js/app.js`, `README.md`

**Motivo:** num aparelho compartilhado, muita gente sai sem usar "Novo visitante".

**O que foi feito:**
- Só liga com `?estande` no endereço. Nos aparelhos dos visitantes nada muda.
- Após 2 minutos sem toque, mouse, teclado ou rolagem, abre o aviso "Ainda está aí?" com 20 s de contagem. Tocar mantém tudo. Sem resposta, chama `resetVisitor()`.
- No portal, sem registros, no topo e sem janela aberta, não avisa.
- `?estande=30` muda o tempo em segundos (mínimo 10), para ensaio. O rodapé mostra que o modo está ligado.
- O aviso fecha no `click`, e não no toque, para o clique não cair no que está atrás.

**Verificação (local, com 10 s):** portal vazio não avisa; com o caderno aberto, o aviso fica por cima; "Continuar" mantém a nota e o caderno; digitar por 14 s não dispara o aviso; sem resposta, limpa e volta ao portal em 20 s; com uma ficha da Galeria aberta, fecha tudo; depois da limpeza não volta a avisar. Sem o parâmetro, o rodapé não mostra o modo. A página guardada para uso offline atende ao endereço com `?estande`. Sem erros no console. O tempo padrão de 2 minutos não foi cronometrado.

### 2026-12-02 · Melhoria · "Educação ambiental" no Observatório
**Arquivos:** `js/rooms.js`

**Motivo:** o documento de planejamento pede conservação e participação coletiva, e o ponto falava só de água no solo.

**O que foi feito:** o texto do ponto 4 passou a tratar de cuidado coletivo, com exemplos simples, e a pergunta de campo mudou junto. A pergunta antiga, sobre água no solo e no pavimento, saiu. O nome do ponto foi mantido, porque as notas salvas o usam.

### 2026-12-02 · Novo · Animações que orientam e recompensam
**Arquivos:** `css/motion.css`, `js/app.js`, `js/challenge.js`, `js/rooms.js`

**O que foi feito:**
1. **Observatório:** os marcadores da foto pulsam até serem vistos (`data-seen`). O primeiro já abre selecionado, então pulsam 3.
2. **Desafio:** com 3 estrelas, uma chuva de 26 folhas (`leafRain()`), que some em cerca de 4 s e não recebe cliques. Quando uma fase é liberada pela primeira vez, "Próxima fase" e o botão dela na trilha pulsam 3 vezes (`motion-call`).
3. **Caderno:** o botão do topo dá um pulinho quando entra um registro novo (`signalRecord()`), e não ao navegar, apagar, repetir a mesma observação ou usar "Novo visitante".

**Erro corrigido no caminho:** a chuva ficava dentro de `#room`. Enquanto a transição de entrada roda, o `transform` muda a referência do `position: fixed`, e a camada ocupava a sala (2.107 px de altura), não a tela. Agora é filha de `body` e é removida ao sair do Desafio.

**Verificação (local):** os 9 casos do caderno testados pela interface; marcadores pulsando 3 → 2 → 1 → 0; Desafio com luz 90 (nada), 45 (fase liberada) e 40 (chuva). Sem movimento, simulado: 0 animações. A 375 px: chuva de 375×812, nenhum ambiente com rolagem lateral e toque a 20 px do marcador funcionando. Sem erros no console. O ritmo foi conferido só por quadros congelados.

### 2026-12-02 · Melhoria · Mais folhas no portal
**Arquivos:** `js/app.js`, `css/motion.css`

**Motivo:** o responsável pelo site viu as animações, aprovou a ideia e a fluidez, e achou poucas folhas.

**O que foi feito:**
- De 6 para 18 folhas no computador e 9 no celular, com tamanhos, durações e balanços variados (`portalLeaves` em `js/app.js`).
- A queda tinha 1.000 px fixos, mais que a altura do quadro no computador, e as folhas passavam parte do tempo fora da vista. Agora usa `cqh` (altura do próprio quadro) e recomeça logo que a folha sai.

**Verificação (local):** em 12 instantes amostrados, de 9 a 13 folhas fora da área da foto a 1366×768 e de 1 a 7 a 375 px. Sem rolagem lateral e sem erros no console.

### 2026-12-02 · Novo · Primeiro conjunto de animações
**Arquivos:** `css/motion.css` (novo), `index.html`, `js/app.js`, `js/challenge.js`, `js/lab.js`, `sw.js`, `README.md`

**Motivo:** dar mais vida ao site com movimentos que tenham significado. Ficam num arquivo próprio para reduzir conflitos com as animações que a líder pretende fazer.

**O que foi feito:**
1. **Revelação da impressão** (Desafio e Laboratório): a impressão surge em 1,6 s sobre a folha original, que fica numa camada `.motion-before` por baixo e some no fim. No Laboratório, repete também ao trocar o ensaio comparado.
2. **Estrelas uma a uma** no resultado e na tela final do Desafio, e barra de semelhança enchendo.
3. **Transição de 0,32 s entre ambientes** (`.motion-enter` em `#room`).
4. **Portal:** 6 folhas caindo devagar e um feixe de luz, atrás do conteúdo e sem receber cliques. No celular, as folhas ficam mais claras. Imagens dos cards crescem de leve ao passar o mouse.
- Tudo que se move está dentro de `@media (prefers-reduced-motion: no-preference)`.
- `sw.js`: `css/motion.css` em `FILES`, `VERSION` v3.

**Limite conhecido:** folhas e feixe do portal se repetem sem parar e não têm botão de pausa. Só param para quem desativa animações no aparelho.

**Verificação (local):**
- Animações congeladas em momentos específicos e fotografadas: portal, resultado do Desafio e resultado do Laboratório. No fim, a impressão fica com opacidade 1 e a camada antiga com 0.
- Sem movimento, simulado desligando a regra `@media`: 0 animações, folhas ocultas, impressão e estrelas visíveis.
- Celular (375 px): nenhum dos 7 ambientes rola para os lados. Cache v3 com `motion.css`. Nenhum erro no console.
- Não foi medida a fluidez em aparelhos reais.

### 2026-12-02 · Correção · "Novo visitante" não apagava tudo
**Arquivos:** `js/app.js`, `js/challenge.js`

Eram dois defeitos separados. Nos dois, dados de um visitante podiam aparecer para o próximo.

**1. Chaves puladas na limpeza.** É a causa do item "em aberto" de 2026-12-01.
- **Problema:** `resetVisitor()` apagava chaves enquanto percorria `localStorage.key(index)`. Ao remover, o navegador reordena a lista, e algumas chaves eram puladas.
- **Como foi confirmado:** o cenário exato do primeiro teste reproduziu a falha (sobrou `expedition-v2`). Em 600 combinações aleatórias de chaves, o laço antigo falhou em 59, e listar as chaves antes de apagar falhou em 0.
- **Por que passou antes:** as 4 repetições de 2026-12-01 usaram poucas chaves.
- **Correção:** `for (const key of Object.keys(localStorage))`.

**2. Ouvinte de clique do Desafio não era removido.**
- **Problema:** o Desafio registrava o clique em `#room`, compartilhado por todos os ambientes, e não o removia ao sair. O código antigo continuava ativo, com as estrelas antigas na memória.
- **Como foi confirmado:** com progresso salvo no Desafio, usar "Novo visitante" e clicar em "Expor" no Museu (que também usa `data-phase`) regravava as estrelas do visitante anterior.
- **Correção:** a função `onClick` é removida na limpeza do ambiente.

**Verificação:** 60 limpezas pela interface com combinações aleatórias: 0 falhas e chaves de outros sites intactas em 60 de 60. As estrelas antigas não voltam. Entrando e saindo do Desafio três vezes, um clique avança uma fase só.

### 2026-12-02 · Melhoria · UI/UX: Desafio, portal e "Próxima parada"
**Arquivos:** `css/challenge.css`, `css/style.css`, `js/app.js`, `js/rooms.js`

**Motivo:** revisão de UI/UX feita antes das animações.

**O que foi feito:**
- **Desafio:** em telas de 1000 px ou mais, os controles ficam ao lado da folha e a trilha de fases é mais baixa. Com `scroll-margin-top`, o tabuleiro não para mais atrás do cabeçalho fixo.
- **Portal:** "Jogar o Desafio" é o botão principal. Laboratório e Expedição viram secundários. Em até 480 px, o principal ocupa a linha e os outros dividem a de baixo.
- **"Próxima parada":** bloco no fim de cada ambiente, criado por `nextStop()` em `js/app.js`, na ordem de `rooms`. Na Galeria, o último, ele abre o caderno. O botão "Experimentar no laboratório" do Museu saiu, porque ficou repetido.

**Verificação (local):**
- 1366×768: do topo do tabuleiro ao fim de "Expor à luz" são 500 px na fase 5 (antes eram 805 px só do alvo até o botão). As 5 fases cabem numa tela, também em 1024×768 e 768×1024.
- Na entrada, com a página no topo, o botão da fase 5 termina em 816 px. Ele só aparece inteiro depois de rolar até o tabuleiro, o que o jogo faz ao trocar de fase.
- Celular (375 px): nenhum dos 7 ambientes rola para os lados. O Desafio continua empilhado, com a miniatura do alvo, e não cabe numa tela só.
- "Próxima parada" aparece uma vez em cada ambiente e nenhuma no portal. Nenhum erro no console.

### 2026-12-01 · Novo · Ambiente "Desafio da fitotipia" (jogo por fases)
**Arquivos:** `js/challenge.js` (novo), `css/challenge.css` (novo), `js/lab.js`, `js/app.js`, `index.html`, `sw.js`, `README.md`

**Motivo:** ideia da líder do grupo: um jogo bem mais interativo em que o visitante faça a fitotipia por fases. Decisões do responsável pelo site: público principal de adolescentes, cerca de 3 a 5 minutos por visitante, e um **ambiente próprio**, separado do Laboratório, que continua como área de estudo.

**Como funciona:**
- 5 fases curtas. Em cada uma, o jogador vê uma **impressão-alvo**, monta o ensaio na bancada e clica em "Expor à luz".
  1. **Luz certa:** só a luz.
  2. **Luz e tempo:** introduz a dose, luz × tempo. Combinações diferentes com a mesma dose dão o mesmo resultado.
  3. **Mão firme:** posicionar a mariposa sobre a costela-de-adão, arrastando ou com as setas.
  4. **Olho de botânico:** escolher folha e transparência pelo contorno.
  5. **Mestre da fitotipia:** todas as variáveis.
- **Nota de semelhança:** as duas imagens (alvo e tentativa) são reduzidas para 180×116 e comparadas pixel a pixel pela diferença média de cor, só onde há folha. Onde só uma delas tem folha conta como diferença máxima, o que pune a folha errada. A nota é `100 × (1 − diferença / scale)`.
- **Estrelas:** ★ a partir de 70%, ★★ a partir de 85%, ★★★ a partir de 95%. A fase seguinte libera com ★. O recorde de cada fase fica salvo (`challenge` no localStorage, apagado pelo "Novo visitante").
- **Dicas** calculadas a partir dos parâmetros (folha, máscara, direção do deslocamento, dose a mais ou a menos) e **"O que você aprendeu"** ao vencer a fase.
- Tela final com o total de estrelas (até 15), mais uma linha no Caderno de campo.
- `js/lab.js` passou a expor no `window.Fitotipia` também `masks`, `plants`, `settings`, `dose`, `mount` (folha com transparência, mesmo visual da bancada) e `size`. O jogo reaproveita o motor e os estilos da bancada do Laboratório.
- Navegação: "Desafio" entra no menu entre Laboratório e Expedição, com ícone de troféu. No portal, o card "Portal" ("Você está aqui") saiu da grade para dar lugar ao Desafio, mantendo 6 cards em 3×2. O `<noscript>` agora diz "sete ambientes".
- `sw.js`: os novos arquivos entraram em `FILES` e `VERSION` foi para `v2`.

**Calibração da nota** (diferença média medida entre alvo e tentativa):
- Fase 1, luz (alvo 40): 35 → 4,2; 45 → 3,8; 50 → 7,0; 60 → 12,2; 90 (início) → 22,3.
- Fase 2: L60 T50 (mesma dose do alvo L75 T40) → 0; L90 T40 → 5,7; início L30 T30 → 39,3.
- Fase 3: com a máscara "ramo" (traços finos), a diferença **saturava**. A posição inicial dava 9,3, o mesmo que um desvio de 12%, e passava de fase sem mexer. Troquei por mariposa na costela-de-adão: desvio de 2% → 3,6; 4% → 6,8; 6% → 10; 10% → 15,8; início → 24.
- Por isso cada fase tem sua escala: `scale` 26 nas fases 1, 2 e 4; 36 na fase 3, para tolerar a imprecisão do arrasto; 40 na fase 5, onde pequenos erros se somam.

**Verificação no navegador (local):**
- Fase 1: luz 90 → 15% (sem estrela, dica "use menos luz", título "Ainda longe"); 45 → 86% ★★; 40 → 100% ★★★. A fase 2 libera.
- Fase 2: início → 0%; L60 T50 → **100%** (reciprocidade); L90 T40 → 78% ★.
- Fase 3: sem mover → 34%, não passa; a 4% → 76% ★; exato → 100%. **Arrasto real** no celular até 37/41 → 93% ★★.
- Fase 4: folha certa e máscara errada → 57%, não passa; as duas certas → 100%.
- Fase 5: início → 0% com 4 dicas; tudo certo → 100%. Tela final "15 de 15 estrelas", e o caderno mostra "★ 15 de 15 estrelas · 5 de 5 fases vencidas".
- Menu com 7 itens cabe numa linha a 900 px. No celular, o alvo e a bancada empilham e a bancada ganha uma **miniatura do alvo** (só ≤760 px). No tablet (768 px), ficam lado a lado. Sem rolagem lateral em nenhuma largura.
- O service worker v2 ficou ativo, apagou o cache v1 e guardou os arquivos do Desafio.
- Nenhum erro no console.

### 2026-12-01 · Melhoria · README atualizado com o link do site
**Arquivos:** `README.md`

**Motivo:** o README ainda descrevia o projeto como um "pacote" a ser extraído de um ZIP, não tinha o endereço do site publicado e não explicava a publicação pelo GitHub Pages.

**O que foi feito:**
- Link para o site em destaque no topo: https://nkgabriiel.github.io/ciencia-que-circula/
- Nova seção "Os ambientes", com o que o visitante faz em cada um, mais o Caderno de campo.
- "Rodar no computador" passa a usar `git clone` em vez do ZIP, com a dica do Ctrl+Shift+R para o cache.
- Nova seção "Publicação": GitHub Pages pela `master`, push = publicação, como reverter com `git revert`, papel do `.nojekyll`.
- "Edições comuns": onde mudar as perguntas da Expedição (`QUIZ`), a regra do `sw.js` para arquivos novos, a regra de caminhos relativos e a sincronia do limite de 900 px (`STACKED`).
- Seção de créditos e licenças, com a CC BY-SA 4.0 das obras derivadas.

**Verificação:** cada afirmação do README foi conferida com o código atual (estações do museu, limite de 3 ensaios, caderno imprimível, nomes de arquivos e constantes).

### 2026-12-01 · Correção · Ajustes de celular e tablet
**Arquivos:** `css/lab.css`, `css/game.css`, `css/rooms.css`, `js/game.js`

**Diagnóstico:** auditoria do site publicado com tela simulada de celular (375 px) e tablet (768 px), medindo rolagem lateral, alvos de toque com menos de 40 px e texto com menos de 12 px, além de inspeção visual de cada ambiente.

**Problemas corrigidos:**
1. **Laboratório no celular rolava para os lados** (página com 413 px numa tela de 375). Os botões do topo tinham `flex: 0 0 auto` e `white-space: nowrap`, então "Simular exposição" vazava. Em ≤630 px, os dois botões agora dividem a largura (`flex: 1 1 0`) e podem quebrar linha.
2. **Expedição no tablet: nomes das etapas sobrepostos.** Entre 761 e 1030 px, o caderno ficava com ~256 px e "Identifique/Investigue/Experimente…" se encavalavam. O layout agora **empilha em ≤900 px** (antes só em ≤760). Num tablet em pé, o mapa vai de 433 para 688 px de largura (casas de 21 → 33 px) e as etapas ficam legíveis. Em `js/game.js`, a constante `STACKED` usa o mesmo limite para a rolagem automática até a missão. O CSS e o JS precisam ficar em sincronia.
3. **Observatório: marcadores da foto com 26×26 px.** Um `::before` invisível amplia a área de toque para 44×44 px sem mudar o visual: `inset: min(0px, calc((100% - 44px) / 2))`.

**Ajustes menores:**
4. **Dica de controles da Expedição:** em telas de toque (`pointer: coarse`), mostra "Toque num ponto do mapa ou use as setas abaixo…" em vez de "setas, WASD e tecla E". Computadores continuam com a dica de teclado.
5. **Números das etapas da animação do Laboratório:** de ~8 px para ~11 px, numa linha própria acima do nome.
6. **Ordem do Laboratório no celular:** montagem (materiais) → posicionamento → animação. A montagem subiu de ~1.390 para ~1.050 px de rolagem. Só muda o `grid-template-areas` em ≤630 px. A ordem no HTML (leitores de tela) e no desktop continua a mesma.

**Verificação (local):**
- Celular (375 px): nenhum ambiente rola para os lados, e os botões do topo do Laboratório ficam lado a lado dentro da tela. Na ordem do Laboratório, materiais estão em 1.051, montagem em 1.618, animação em 2.061 e resultados em 2.417. A dica de toque aparece. No Observatório, um toque a 20 px do centro do marcador, fora do círculo visível, acerta o marcador.
- Tablet (768 px): a Expedição empilha com o mapa de 688 px, as etapas não se sobrepõem, nenhum ambiente rola para os lados, e ao abrir uma estação a página rola até a missão.
- Desktop (1280 px): sem mudanças. A Expedição continua lado a lado, o Laboratório em duas colunas, com os botões numa linha só.
- Nenhum erro novo. Só o 404 conhecido do `favicon.ico`.

**Observação:** a simulação de tablet do navegador do app não emula toque, então lá aparece a dica de teclado. Num tablet de verdade (`pointer: coarse`), aparece a de toque.

### 2026-12-01 · Estrutura · Deploy no GitHub Pages
**Endereço:** https://nkgabriiel.github.io/ciencia-que-circula/

**O que foi feito:** o Pages foi ativado pelo usuário em Settings → Pages, com "Deploy from a branch", branch `master` e pasta `/ (root)`. O commit publicado é o `db6c4f1`, que já inclui o `.nojekyll`.

**Verificação no navegador, no endereço publicado:**
- Os 6 ambientes abriram sem nenhuma imagem quebrada, e a simulação (`window.Fitotipia`) está disponível.
- Os 5 CSS, os 5 JS, as imagens e as 6 fontes retornaram HTTP 200.
- O service worker está **ativo**, com escopo `https://nkgabriiel.github.io/ciencia-que-circula/`, controla a página e guardou os 38 arquivos. O modo offline funciona em produção.
- O visual do portal é idêntico ao da versão local.
- Nenhum 404 do site. O único erro no console veio da página de configurações do GitHub aberta antes na mesma aba.

**Observação:** o `Invoke-WebRequest` do PowerShell desta máquina estourou o tempo limite ao acessar o endereço, mas o navegador carregou normalmente. Parece ser uma limitação de rede do terminal, não do site.

### 2026-12-01 · Estrutura · Preparação para o GitHub Pages
**Arquivos:** `.nojekyll` (novo)

**Motivo:** publicar o site no GitHub Pages, como recomenda o documento de planejamento (Parte III), a partir da branch `master`.

**O que foi feito:**
- O `.nojekyll`, vazio, na raiz, faz o GitHub Pages publicar os arquivos como estão, sem processá-los com o Jekyll.
- Conferi que não há caminhos absolutos (`/assets`, `/js` etc.) no código. O site vai rodar no subcaminho `/ciencia-que-circula/`, e tudo é relativo: HTML, CSS, JS e a lista do `sw.js` (`./...`).

### 2026-12-01 · Novo · Desafios e pontuação na Expedição
**Arquivos:** `js/game.js`, `js/app.js`, `css/game.css`

**Motivo:** o documento de planejamento (Ambiente 04) pede para a missão 5, "Descubra", "resolver desafios sobre plantas e ambiente", e sugere pontuação e respostas certas e erradas. Antes, a missão 5 era só uma escolha livre (copa ou céu aberto) seguida de um texto, e só a missão 4 tinha resposta errada.

**O que foi feito:**
- **Missão 5 (Mirante):** a escolha livre virou 3 desafios (`QUIZ` em `js/game.js`), um por vez, com indicador "Desafio N de 3":
  1. Onde a folha recebe mais luz direta: copa ou céu aberto. A resposta também alimenta o destaque no mapa (`researchArea`), como antes.
  2. Por que a área sob a máscara conserva mais cor (fitotipia).
  3. Qual calçada fica mais fresca num dia quente (sombra das árvores, ver a fonte da EPA já citada no jogo).
- Na resposta errada, o botão fica vermelho com ✗ e aparece uma **pista**, sem entregar a resposta. Na certa, aparecem ✓ e uma **explicação**. Os símbolos garantem que o resultado não dependa só da cor.
- "Concluir expedição" só habilita com os 3 desafios certos (`quizSolved`).
- **Pontuação:** acertos **de primeira** em 4 desafios, a comparação da Mesa de luz (missão 4) mais os 3 do Mirante (`SCORED`, `state.firstTry`). Só a primeira tentativa conta (`recordFirstTry`).
  - Aparece na barra sob o mapa ("★ Acertos de primeira: N/4").
  - Na tela de conclusão, com uma mensagem por faixa de acerto.
  - No Caderno de campo, salva em `gameScore` (chave nova em `journalKeys`).
- "Jogar novamente" zera a pontuação. Saves antigos continuam válidos: `recover()` valida `quizStep`, `quiz` e `firstTry` e usa padrões quando eles faltam.
- Acessibilidade: o feedback tem `role="status"`, e o foco vai para "Próximo desafio" ou "Concluir" depois de um acerto, para a nova pergunta (`tabindex="-1"`) ao avançar e de volta ao botão escolhido depois de um erro.

**Conteúdo científico:** os textos seguem o que o site já afirma (a luz clareia os pigmentos da área exposta) e as fontes já citadas na expedição (Unicamp, PUC-SP, EPA). Não foram incluídos números ou dados novos.

**Verificação no navegador:**
- Errar a Mesa de luz e depois acertar: a pontuação continua 0/4 e `firstTry.contrast` fica `false`.
- Mirante: o erro mostra ✗ e a pista e mantém "Concluir" bloqueado. Os acertos mostram ✓ e a explicação, e "Concluir" só habilita no terceiro.
- Com o 1º e o 2º errados e o 3º certo, a pontuação final é 1 de 4, e a tela de conclusão e o caderno mostram "★ 1 de 4".
- "Jogar novamente" zera estado e pontuação.
- No celular (375 px), não há rolagem lateral e as opções têm alvo de toque grande.
- Nenhum erro novo no console. Só o 404 conhecido do `favicon.ico`.

### 2026-12-01 · Melhoria · Licença das obras derivadas
**Arquivos:** `index.html`, `css/style.css`

**Motivo:** as fotos das folhas são CC BY-SA 4.0. Essa licença exige que obras derivadas (os recortes e as simulações de fitotipia) sejam distribuídas sob a mesma licença, e isso não estava declarado.

**O que foi feito:** um parágrafo `.credits-license` em "Referências e créditos", no rodapé. Ele declara a CC BY-SA 4.0 para os recortes e as simulações e diz que o mapa e os personagens em pixel art são originais, como o próprio `js/game.js` já afirmava. Nenhuma licença foi escolhida para o código do site; isso fica para os autores decidirem.

**Verificação:** o texto aparece no rodapé, com link para a licença em português.

### 2026-12-01 · Novo · Modo offline (service worker)
**Arquivos:** `sw.js` (novo), `js/app.js`

**Motivo:** o Wi-Fi da feira pode falhar.

**O que foi feito:**
- `sw.js`, na raiz, guarda os 38 arquivos do site na primeira visita.
- Estratégia **network-first**: com rede, sempre busca a versão nova e atualiza a cópia. Se a rede falhar ou demorar mais de 3,5 s, usa a cópia guardada. Isso evita servir arquivos velhos depois de um deploy.
- Navegações sem cópia exata (como `/?v=2`) recebem o `index.html` guardado.
- `js/app.js` registra o service worker só em HTTPS ou localhost, onde ele funciona, e mostra um aviso quando a internet cai ou volta.

**Manutenção:** ao adicionar um arquivo novo ao site, inclua-o em `FILES` no `sw.js` e aumente `VERSION`. Arquivos fora da lista ainda entram no cache quando são acessados, mas não ficam garantidos offline antes disso.

**Verificação:**
- O service worker ficou ativo e controlando a página, com os 38 arquivos no cache.
- Com o servidor **desligado**, a página recarregou e os 6 ambientes abriram com todas as imagens e as 6 fontes. As duas imagens com `loading="lazy"` do portal também carregaram ao rolar até elas.
- Ainda offline, o laboratório gerou as duas amostras da simulação.

**Para a feira:** abra o site uma vez em cada aparelho com internet antes do evento. Depois disso ele funciona offline.

### 2026-12-01 · Melhoria · Mensagens de armazenamento cheio
**Arquivos:** `js/app.js`, `js/rooms.js`, `js/lab.js`

**Motivo:** quando o `localStorage` recusava uma gravação, a mensagem era só "O navegador não conseguiu…", sem dizer o que fazer. As fichas da galeria guardam imagens base64, então o espaço pode acabar.

**O que foi feito:** a dica comum `api.storageHint` ("O espaço deste navegador pode estar cheio. Remova descobertas antigas do mural ou use "Novo visitante" no caderno.") agora aparece no museu, no observatório, na galeria e no envio do laboratório para a galeria. Quando a ficha tem imagem anexada, a galeria sugere primeiro desmarcar "Anexar minha simulação".

**Verificação:** simulei um `QuotaExceededError` no envio da galeria. A mensagem nova apareceu e nada foi salvo pela metade.

### 2026-12-01 · Novo · Botão "Novo visitante"
**Arquivos:** `index.html`, `css/style.css`, `js/app.js`

**Motivo:** num tablet compartilhado na feira, o próximo visitante via o caderno, os ensaios e as notas do anterior.

**O que foi feito:**
- No fim do caderno de campo, um bloco "Novo visitante" com o botão "Começar do zero". A confirmação tem duas etapas ("Apagar e recomeçar" e "Cancelar"), com o aviso de que não dá para desfazer.
- `resetVisitor()` em `js/app.js`:
  1. **Primeiro desmonta o ambiente atual.** A expedição salva o estado quando é desmontada, e sem essa ordem regravaria o progresso logo depois da limpeza.
  2. Apaga só as chaves com o prefixo `ciencia-circula:`. Dados de outros sites no mesmo domínio ficam intactos.
  3. Limpa a cópia em memória (`memory`), fecha o caderno, volta ao portal, leva o foco ao conteúdo e mostra o aviso "Tudo limpo…".
- Um aviso flutuante (`#app-toast`, `role="status"`) foi criado e é reaproveitado pelo modo offline.
- Esses elementos ficam ocultos na impressão do caderno.

**Decisão:** o mural da galeria também é apagado. Mantê-lo exigiria separar as descobertas por visitante; isso ficou como ideia nas pendências.

**Verificação:**
- "Cancelar" mantém os dados (6 chaves) e devolve o foco ao botão.
- "Apagar e recomeçar" deixa só `visited: ["portal"]`, recriado ao abrir o portal. A chave de outro site foi preservada, o caderno volta a 0/3 e o aviso aparece.
- Registrando cada `setItem`, a ordem foi a esperada: a expedição salva ao desmontar e depois a chave é apagada. Testei com chamada direta, com cliques reais, com `reload` antes e com "Cancelar" + Enter.
- **Em aberto:** no primeiro teste, `expedition-v2` reapareceu depois da limpeza. Não se repetiu nas 4 tentativas seguintes, nem com o mesmo caminho. Ficou nas pendências para observação.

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
