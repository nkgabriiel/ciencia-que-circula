# Contexto e registro de mudanças

Log de todas as alterações feitas no projeto **Ciência que Circula**, com os erros encontrados, as correções e como cada mudança foi verificada. Serve para revisões futuras e para entender por que o código está como está.

- **Repositório:** `nkgabriiel/ciencia-que-circula` (branch `master`)
- **Prazo:** Feira de Ciências, sábado, 5 de dezembro de 2026
- **Stack:** HTML, CSS e JavaScript puros, sem build. As regras dos jogos são em Lua, executadas pelo Fengari, que fica em `vendor/`. Servido como site estático.
- **Rodar localmente:** `py -m http.server 8765` na raiz e abrir `http://localhost:8765`
- **Site publicado:** https://nkgabriiel.github.io/ciencia-que-circula/ (GitHub Pages, branch `master`, pasta raiz). Cada push na `master` publica a nova versão em 1 ou 2 minutos.

## Como registrar

Cada entrada tem data, tipo (**Estrutura**, **Correção**, **Melhoria** ou **Novo**), arquivos afetados, o problema ou motivo, o que foi feito e como foi verificado. As entradas mais recentes ficam no topo do log. Os registros de 1º e 2 de dezembro foram movidos para o [context-arquivo.md](context-arquivo.md). O passo a passo para mudar e publicar o site está no [GUIA.md](GUIA.md).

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
- [x] "Novo visitante" não apagava tudo em alguns casos. Causa encontrada e corrigida em 2026-12-02 (ver o `context-arquivo.md`).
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

### 2026-12-05 · Publicação · Pente-fino final
**O que foi feito:** com o ok do responsável pelo site, a `pente-fino-final` (commit `b7a78a4`) entrou na `master` por fast-forward e foi enviada ao GitHub.

**Verificação:** o `sw.js` publicado chegou à v23 na terceira tentativa, cerca de 30 segundos depois do push. `sw.js`, `rules/expedition.lua`, `js/app.js`, `js/game.js`, `context.md` e `index.html` publicados são iguais aos do commit, sem contar o fim de linha. A Expedição abriu no site publicado com o mapa e os objetos, sem erros no console.

**Lembrete para a feira:** abrir o site uma vez, com internet, em cada aparelho, para o modo offline passar à v23.

### 2026-12-05 · Correção · Pente-fino final: colisões, fim da visita guiada e níveis do Desafio no caderno (branch `pente-fino-final`)
**Arquivos:** `rules/expedition.lua`, `js/game.js`, `js/app.js`, `sw.js` (v23)

**Problemas encontrados:**
1. **Colisões que não batiam com o desenho.** Uma grade com as casas bloqueadas, sobreposta às imagens dos mapas, mostrou obstáculos desenhados que a personagem atravessava:
   - **Trilha:** 16 casas, entre elas a moita sobre o ponto de sombra, os pinheiros ao lado da cabana, perto de Íris e da placa, os arbustos da borda e a placa do Museu.
   - **Museu:** 24 casas, com as pernas das mesas das oito vitrines e os oito vasos de planta.
   - **Galeria:** as pernas das duas mesas, mais duas casas soltas no canto de cima, à direita, que o terreno dava como livres mas eram isoladas por parede. Tocar nelas mostrava "Procure uma passagem livre".
2. **Fim da visita guiada no Museu.** Na última vitrine, o botão "Próxima vitrine →" levava à mensagem "Vamos à próxima vitrine.", que sobrescrevia "Você percorreu as oito vitrines…". O evento `museum-next` chamava `continue_tour` mesmo sem próxima vitrine.
3. **Níveis Júnior e Mestre fora do caderno.** O caderno só lia a chave `challenge` (Normal). O fim do Desafio promete "Suas estrelas aparecem no Caderno de campo", e quem jogava no Júnior não via nada.

**O que foi feito:**
1. As casas viraram `T` (trilha) ou `#` (Museu e Galeria) nas linhas de terreno, com um comentário explicando.
2. `museum-next` só segue a visita se ainda houver vitrine. Na última que falta, o botão do painel passa a se chamar "Concluir a visita".
3. O caderno lista cada nível jogado (por exemplo, "Júnior: ★ 5 de 15 estrelas · 2 de 5 fases vencidas"). Ele também reage às chaves `challenge-junior` e `challenge-mestre` e libera a impressão. O QR do caderno continua levando só o Normal, sem mudança de formato no dia da feira.

**Verificação:**
- Teste automático com a regra Lua carregada no navegador, nos três mapas. Cada casa livre foi alcançada a partir do ponto de partida (trilha 161, Museu 160, Galeria 166), e cada objeto foi alcançado.
- A Expedição foi jogada inteira, com e sem Íris, incluindo uma peça fora de ordem, a previsão, sombra, sol e mesa de luz. A visita guiada percorreu as oito vitrines, e o caminho direto ao telescópio também foi testado. Andar contra a moita nova bloqueia.
- Na tela, a última vitrine mostrou "Concluir a visita" e, depois, "8/8 vitrines" com a mensagem final.
- O caderno mostrou só o Júnior e, depois, Normal e Júnior juntos.
- Teste de uso sem erros no console:
  - Laboratório (dois ensaios) e Desafio nos três níveis;
  - os três jogos de 30 segundos e o desenho na folha;
  - nota do Observatório, as oito vitrines registradas por interação e a Galeria;
  - "Começar do zero".
- Sem rolagem lateral em 375 px e 768 px nos sete ambientes.

**Revisado sem achar problema:** `js/quick.js` (relógio, travas contra toque duplo, fechar e reabrir), `js/game.js` (teclado, direcional, toque no mapa e limpeza ao sair), `js/challenge.js` e `js/takeaway.js`. O `takeaway.js` confere cada campo do QR e escapa o texto. Também foram conferidos os ouvintes globais e os timers de `rooms.js`, `lab.js` e `mark.js`.

**Observação:** `art/expedition.py` lê as linhas de terreno da trilha. Se alguém gerar o mapa de novo, as casas novas viram árvores no desenho, que é o que a imagem atual já mostra.

### 2026-12-04 · Publicação · Guia de passagem
**O que foi feito:** com o ok do responsável pelo site, a `guia-passagem` (commit `aab90b3`) entrou na `master` por fast-forward e foi enviada ao GitHub.

**Verificação:** o `GUIA.md` respondeu no endereço publicado na terceira tentativa, cerca de 30 segundos depois do push. `GUIA.md`, `README.md`, `context.md`, `context-arquivo.md`, `.gitattributes`, `sw.js` e `index.html` publicados são iguais aos do commit, sem contar o fim de linha. O `sw.js` segue na v22, porque só a documentação mudou.

### 2026-12-04 · Estrutura · Guia de passagem, `.gitattributes` e arquivo do log (branch `guia-passagem`)
**Arquivos:** `GUIA.md` (novo), `.gitattributes` (novo), `context-arquivo.md` (novo), `README.md`, `context.md`

**Motivo:** depois da feira o site fica parado, e quem herdar precisa saber mexer nele sem quebrar nada. O `context.md` passava de 800 linhas.

**O que foi feito:**
- `GUIA.md`: como rodar, o passo a passo de uma mudança (branch, `FILES` e `VERSION` do `sw.js`, registro aqui, publicação), como voltar atrás com `git revert`, como o código se organiza (`window.Rooms`, `api`, Lua e `send`/`say`), a tabela das chaves do `localStorage` por ambiente, como testar e os cuidados (caminhos relativos, animações, licenças, dados pessoais).
- `README.md`: Museu com oito vitrines (dizia seis), níveis do Desafio, pastas `rules/`, `art/` e `vendor/` na árvore, link para o guia e para o arquivo do log.
- `.gitattributes`: `* text=auto`, `.ps1` com CRLF e imagens, fontes, PDF, ZIP e PPTX como binários.
- As entradas de 1º e 2 de dezembro (34) foram para o `context-arquivo.md`, sem mudança no texto. Ficaram aqui as de 3 e 4 de dezembro e as pendências. As referências ao log antigo (README e pendência do "Novo visitante") apontam para o arquivo.

**Verificação:** `git add --renormalize .` só acusou o README, editado de propósito: o `.gitattributes` não altera nenhum arquivo já gravado. Contagem de entradas antes e depois: 54 = 20 aqui + 34 no arquivo. Todos os links relativos dos quatro `.md` e os caminhos citados no guia existem. A tabela de chaves foi conferida com `store.get`/`store.set` nos arquivos de `js/`. Só documentação mudou, então o `sw.js` continua na v22.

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

### Registros anteriores

As entradas de 1º e 2 de dezembro de 2026 (análise inicial, modo offline, deploy, Desafio, modo estande, QR code do caderno, junção com o trabalho da líder e tela de chamada) estão em [context-arquivo.md](context-arquivo.md), na mesma ordem: mais recentes no topo.
