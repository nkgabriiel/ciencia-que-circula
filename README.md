# Ciência que Circula

Laboratório virtual de fitotipia, a técnica de formar imagens em folhas com a luz. Projeto de extensão apresentado na Feira de Ciências de 5 de dezembro de 2026.

### 🌿 [Acessar o site](https://nkgabriiel.github.io/ciencia-que-circula/)

**https://nkgabriiel.github.io/ciencia-que-circula/**

Funciona no computador, no celular e no tablet. Depois da primeira visita, também funciona sem internet.

## Os ambientes

| Ambiente | O que o visitante faz |
|---|---|
| **Portal** | Vê uma fitotipia real, compara antes e depois e segue o roteiro da feira |
| **Museu** | Caminha pelo acervo em pixel art e abre oito vitrines com fotos, demonstrações, lupa e transferência de uma ficha para a bancada |
| **Laboratório** | Escolhe folha e imagem, posiciona a máscara, ajusta luz e tempo, simula a exposição e compara até três ensaios |
| **Desafio** | Joga cinco fases curtas: reproduz uma impressão-alvo montando o ensaio e ganha até 3 estrelas por fase, conforme a semelhança. Há três níveis: Júnior, Normal e Mestre |
| **Expedição** | Explora uma trilha em pixel art, observa folhas, monta a prensa e compara a luz |
| **Observatório** | Investiga uma paisagem urbana, compara ambientes, responde à atividade e vê a sequência de exposição |
| **Galeria** | Percorre quadros em pixel art, examina as imagens no mapa e registra uma ficha no estúdio ou no mural |

O **Caderno de campo** (botão no topo) reúne o que o visitante registrou e pode ser impresso. O progresso fica salvo só no navegador de cada aparelho. O site não tem cadastro nem banco de dados.

## Na feira

- **Sem internet:** abra o site uma vez em cada aparelho com conexão. A partir daí, ele funciona offline.
- **Novo visitante:** no fim do Caderno de campo, "Começar do zero" apaga tudo o que o site guardou no aparelho (caderno, ensaios, expedição e mural) para a próxima pessoa.
- **Modo estande (aparelho compartilhado):** abra https://nkgabriiel.github.io/ciencia-que-circula/?estande. Sem ninguém usando, mostra uma tela de chamada, com uma folha que se revela e o botão "Toque e deixe a sua marca". Após 2 minutos sem uso, o site avisa por 20 segundos, apaga os registros e volta à chamada. Enquanto estiver aberto, ele pede ao aparelho para não apagar a tela, mas confira também o ajuste de tela do próprio aparelho. O rodapé mostra "Modo estande ligado". Para ensaiar, `?estande=30` usa 30 segundos. **Não use esse endereço no QR code dos visitantes.**
- **Levar no celular:** no Caderno de campo (tablet ou computador), o botão mostra um QR code com as anotações. O celular abre o link, confirma e guarda o caderno, e dali pode salvar em PDF. Não pede e-mail nem usa servidor próprio. O celular precisa de internet. Textos muito longos deixam o código mais denso, e o site avisa se algo não coube.
- **Plano B:** com o notebook, rode `py -m http.server 8765` nesta pasta e abra `http://localhost:8765`.

## Rodar no computador

1. Extraia o ZIP da prévia ou clone o repositório: `git clone https://github.com/nkgabriiel/ciencia-que-circula.git`
2. No terminal, dentro da pasta, execute `python -m http.server 8765`. No Windows, também funciona `py -m http.server 8765`.
3. Abra [localhost:8765](http://localhost:8765) no navegador. Depois de editar os arquivos, recarregue com **Ctrl+Shift+R** para não usar a versão em cache.

O projeto usa HTML, CSS e JavaScript e roda sem etapa de build. O Museu, a Galeria e a Expedição carregam o Fengari localmente. Lua coordena o mapa, as colisões, as ações por proximidade, os percursos dos guias e as missões.

Na Expedição e no Museu, use as setas ou WASD para andar e E para interagir. Uma segunda pressão em E aceita o convite de Íris ou do professor Delton.

- Duas setas juntas andam na diagonal. No celular, use os cantos do direcional ou deslize o dedo sobre ele.
- Na Expedição, sua personagem segue Íris até cada parada. A coleta tira a folha do cenário e a guarda no inventário. Dentro da cabana, a personagem posiciona as três camadas na bancada. Esc interrompe a caminhada guiada. No celular, os comandos da faixa de diálogo e os objetos no mapa respondem ao toque.
- No Museu, Delton acompanha sua caminhada e espera você acionar a próxima vitrine. No terraço do projeto de observação astronômica, use o ponteiro, o toque ou as setas para apontar. Ajuste o foco e depois registre Lua e Três Marias no diário didático.
- Os dois ensaios da mesa de luz levam à Bancada em Atividade. A iluminação e o resultado na animação acompanham a escolha feita.
- Na Galeria, selecione peças, coloque-as nas molduras e publique a ordem escolhida no mural. A contribuição escrita continua disponível no estúdio.

## Publicação

O passo a passo para quem for cuidar do site (fazer uma mudança, testar, publicar e voltar atrás) está no **[GUIA.md](GUIA.md)**.


O site é publicado pelo **GitHub Pages** a partir da branch `master`, na raiz do repositório. **Cada push na `master` atualiza o site** em um ou dois minutos, e o endereço continua o mesmo.

- Teste localmente antes do push, porque ele vai direto ao ar.
- Para desfazer uma publicação com problema, use `git revert` no commit e faça um novo push.
- O arquivo `.nojekyll` faz o GitHub publicar os arquivos como estão, sem processamento extra.

## Onde editar

```
ciencia-que-circula/
├─ index.html     Estrutura da página, barra de navegação e caderno
├─ sw.js          Service worker do modo offline
├─ GUIA.md        Guia de passagem: como mudar, testar e publicar
├─ context.md     Registro de mudanças, correções e verificações
├─ context-arquivo.md  Registros mais antigos do context.md
├─ css/           Estilos de cada ambiente e fontes locais
├─ js/            Lógica de cada ambiente
├─ rules/         Regras dos jogos em mapa, em Lua
├─ art/           Scripts que geram a pixel art
├─ vendor/        Fengari (Lua no navegador) e sua licença
└─ assets/        Fotografias, pixel art e peças da bancada
   └─ fonts/      Fontes locais e suas licenças
```

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página, barra de navegação e caderno |
| `js/app.js` e `css/style.css` | Abertura, roteiro da feira, navegação, caderno, "Novo visitante" e estilo geral |
| `js/lab.js` e `css/lab.css` | Bancada, animação, simulação de fitotipia e exportação dos ensaios |
| `js/mark.js` e `css/mark.css` | "Sua marca na folha": o visitante desenha ou escreve, e o desenho vira a máscara. Abre em qualquer ambiente pelo endereço `#marca`. "Levar no celular" põe o desenho num QR code (`#marca=…`), e o celular refaz a impressão. O CSS também tem a tela de chamada |
| `js/quick.js` e `css/quick.css` | Rodada relâmpago: três jogos de 30 segundos ("Que folha é essa?", "Monte a prensa" e "Onde bate sol?"). Abre pela faixa no topo do Desafio, pela tela de chamada e pelo endereço `#relampago` (ou `#relampago-folha`, `-prensa`, `-sol`). Recordes na chave `quick` |
| `js/album.js` | Álbum de achados no caderno: 16 figurinhas tiradas do que os ambientes já guardam (lista `KEYS`). As ganhas ficam na chave `album`; o aviso de figurinha nova sai de `checkAlbum`, em `js/app.js` |
| `js/sound.js` | Sons curtos gerados pelo navegador, desligados por padrão. O botão (cabeçalho no computador, menu no celular) grava a escolha em `ciencia-circula:sound` |
| `js/challenge.js` e `css/challenge.css` | Desafio da fitotipia: fases, comparação das imagens, estrelas e dicas |
| `js/game.js` e `css/game.css` | Interface da expedição, sprites, controles e caderno |
| `rules/expedition.lua` | Terreno, colisões, caminho, missões e diálogos |
| `art/expedition.py` | Arte original da trilha, cabana e vitrines |
| `art/characters.py` | Sprites originais, retratos e quadros de caminhada em quatro direções |
| `js/rooms.js` e `css/rooms.css` | Museu, observatório e galeria |
| `js/takeaway.js` e `js/qr.js` | "Levar no celular": o que vai no código, a conferência do que chega e o gerador de QR code (baseado na biblioteca do Project Nayuki, licença MIT) |
| `js/botany.js` | Identificação das espécies e créditos das fotografias |
| `css/motion.css` | Animações: revelação da impressão, estrelas, transição entre ambientes e movimento do portal |
| `css/fonts.css` e `assets/fonts/` | Fontes locais e licenças |
| `sw.js` | Lista de arquivos guardados para uso offline |

**Edições comuns:**
- **Mapa da Expedição:** edite as linhas do terreno em `rules/expedition.lua`. Rode `python art/expedition.py` com Pillow para gerar as imagens do mapa a partir do terreno.
- **Fases do Desafio:** lista `PHASES`, no início de `js/challenge.js`. Cada fase tem o alvo (`target`), a configuração inicial (`start`), o que o jogador controla (`edit`), os textos e a escala da nota (`scale`). Ao mudar um alvo, teste a fase: a escala foi calibrada para cada uma (ver a entrada do Desafio, de 2026-12-01, no `context-arquivo.md`).
- **Arquivo novo no site:** inclua-o em `FILES` no `sw.js` e aumente `VERSION`. Sem isso, ele não fica disponível offline antes de ser acessado.
- **Animações:** `css/motion.css`. Mantenha tudo que se move dentro de `@media (prefers-reduced-motion: no-preference)`, para respeitar quem desativa animações. Retirar o `<link>` desse arquivo do `index.html` desliga a maior parte delas, mas deixa visível a camada `.motion-before`.
- **Caminhos de imagem:** no JS, são relativos ao `index.html` (`assets/...`). No CSS, são relativos à pasta `css/` (`../assets/...`). Não use caminhos começando com `/`, porque o site roda no subcaminho `/ciencia-que-circula/`.
- **Tela da Expedição:** o jogo usa a altura disponível do navegador. Ajuste o mapa, o painel da missão e os controles em `css/game.css`.
- **Montagem da prensa:** os mesmos quadrados de Lua alimentam a vista ampliada de dentro da cabana. Na bancada, cada interação acrescenta uma camada na ordem folha, máscara e vidro de cima. O vidro de baixo está na base. As regras de Lua devolvem uma peça escolhida fora de ordem. O gesto da personagem e os quatro quadros de `assets/trail-assembly.png` mostram a mudança.

## Referências visuais enviadas para esta revisão

- A primeira folha definiu a escala da cabeça, o coque, a jaqueta vinho, a mochila escura e os sapatos claros da protagonista. O Delton mantém o tupete, os óculos, o xadrez e o contorno do jaleco nas vistas de frente, de perfil e de costas. Os quadros de contato alternam o pé de apoio.
- O terraço panorâmico mostra a cúpula com o vão aberto, o tripé separado da cúpula, a paisagem em camadas e a luz quente das janelas. Esses elementos orientaram o fundo da mira no Museu.
- A prancha com os pesquisadores separa quem registra de quem conduz o processo. Os novos personagens usam diferenças no cabelo, nos óculos e na roupa, e os dois participam da entrega dos materiais e da revelação.
- A prancha com o painel “Observação do Céu” sugeriu alvos concretos, Lua e Três Marias. A estação trata suas posições como um esquema didático.
- A folha de sprites isolados mostra como o jaleco e a mochila se mantêm legíveis em ângulos intermediários. A cúpula, o tripé e o poste de luz também funcionam como referências de escala.

Toda mudança é registrada no [context.md](context.md), com o problema, a correção e como foi verificada. Os registros de 1º e 2 de dezembro estão no [context-arquivo.md](context-arquivo.md).

## Créditos e licenças

Preserve os créditos e as licenças dos recursos reutilizados. As fotografias das folhas estão sob CC BY-SA 4.0, e os recortes e as simulações feitos a partir delas seguem a mesma licença. As referências científicas e os créditos visuais também aparecem no rodapé do site, em "Referências e créditos".

## Pesquisa de jogabilidade

- A palestra de Adam Robinson-Yu sobre *A Short Hike* orientou a escala curta e a organização do espaço em torno da exploração. Na Expedição, portas, bancos, prateleiras e a ponte viram destinos reconhecíveis. [GDC Vault](https://www.gdcvault.com/play/1026613/)
- A apresentação de *Eastward* descreve desafios ambientais dentro do percurso. A adaptação aqui é aprender pela bancada e pelos objetos da trilha. Andar, pegar, montar e observar são ações separadas, com arte e fases originais. [Eastward · Pixpil](https://eastwardgame.com/)
- As silhuetas de John e Sam, em *Eastward*, são reconhecíveis pelo volume da roupa e do cabelo. Em *A Short Hike*, a forma de Claire se destaca no cenário 3D de baixa resolução. Nos sprites originais desta prévia, a mochila da exploradora, a viseira de Íris e o jaleco do professor Delton cumprem esse papel. Os quadros de caminhada alternam os apoios e mostram frente, costas e perfis. [Eastward · Elenco](https://eastwardgame.com/) · [A Short Hike · Bastidores](https://blog.playstation.com/2021/08/05/crafting-a-tiny-open-world-a-look-behind-the-scenes-at-the-creation-of-a-short-hike/) · [Slynyrd · Sprites em vista superior](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites)
