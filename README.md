# Ciência que Circula

Laboratório virtual de fitotipia, a técnica de formar imagens em folhas com a luz. Projeto de extensão apresentado na Feira de Ciências de 5 de dezembro de 2026.

### 🌿 [Acessar o site](https://nkgabriiel.github.io/ciencia-que-circula/)

**https://nkgabriiel.github.io/ciencia-que-circula/**

Funciona no computador, no celular e no tablet. Depois da primeira visita, também funciona sem internet.

## Os ambientes

| Ambiente | O que o visitante faz |
|---|---|
| **Portal** | Vê uma fitotipia real, compara antes e depois e segue o roteiro da feira |
| **Museu** | Explora seis estações sobre a técnica, a história, as plantas, a luz e a relação entre arte e ciência |
| **Laboratório** | Escolhe folha e imagem, posiciona a máscara, ajusta luz e tempo, simula a exposição e compara até três ensaios |
| **Desafio** | Joga cinco fases curtas: reproduz uma impressão-alvo montando o ensaio e ganha até 3 estrelas por fase, conforme a semelhança |
| **Expedição** | Joga uma trilha em pixel art com cinco missões, desafios de certo e errado e pontuação |
| **Observatório** | Investiga uma paisagem urbana, compara ambientes e escreve uma nota de campo |
| **Galeria** | Monta uma exposição e registra a sua descoberta no mural |

O **Caderno de campo** (botão no topo) reúne o que o visitante registrou e pode ser impresso. O progresso fica salvo só no navegador de cada aparelho. O site não tem cadastro nem banco de dados.

## Na feira

- **Sem internet:** abra o site uma vez em cada aparelho com conexão. A partir daí, ele funciona offline.
- **Novo visitante:** no fim do Caderno de campo, "Começar do zero" apaga tudo o que o site guardou no aparelho (caderno, ensaios, expedição e mural) para a próxima pessoa.
- **Modo estande (aparelho compartilhado):** abra https://nkgabriiel.github.io/ciencia-que-circula/?estande. Após 2 minutos sem uso, o site avisa por 20 segundos, apaga os registros e volta ao portal. O rodapé mostra "Modo estande ligado". Para ensaiar, `?estande=30` usa 30 segundos. **Não use esse endereço no QR code dos visitantes.**
- **Levar no celular:** no Caderno de campo (tablet ou computador), o botão mostra um QR code com as anotações. O celular abre o link, confirma e guarda o caderno, e dali pode salvar em PDF. Não pede e-mail nem usa servidor próprio. O celular precisa de internet. Textos muito longos deixam o código mais denso, e o site avisa se algo não coube.
- **Plano B:** com o notebook, rode `py -m http.server 8765` nesta pasta e abra `http://localhost:8765`.

## Rodar no computador

1. Clone o repositório: `git clone https://github.com/nkgabriiel/ciencia-que-circula.git`
2. No terminal, dentro da pasta, execute `python -m http.server 8765`. No Windows, também funciona `py -m http.server 8765`.
3. Abra [localhost:8765](http://localhost:8765) no navegador. Depois de editar os arquivos, recarregue com **Ctrl+Shift+R** para não usar a versão em cache.

O projeto usa HTML, CSS e JavaScript nativos, sem dependências e sem etapa de build.

## Publicação

O site é publicado pelo **GitHub Pages** a partir da branch `master`, na raiz do repositório. **Cada push na `master` atualiza o site** em um ou dois minutos, e o endereço continua o mesmo.

- Teste localmente antes do push, porque ele vai direto ao ar.
- Para desfazer uma publicação com problema, use `git revert` no commit e faça um novo push.
- O arquivo `.nojekyll` faz o GitHub publicar os arquivos como estão, sem processamento extra.

## Onde editar

```
ciencia-que-circula/
├─ index.html     Estrutura da página, barra de navegação e caderno
├─ sw.js          Service worker do modo offline
├─ context.md     Registro de mudanças, correções e verificações
├─ css/           Estilos de cada ambiente e fontes locais
├─ js/            Lógica de cada ambiente
└─ assets/        Fotografias, pixel art e peças da bancada
   └─ fonts/      Fontes locais e suas licenças
```

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página, barra de navegação e caderno |
| `js/app.js` e `css/style.css` | Abertura, roteiro da feira, navegação, caderno, "Novo visitante" e estilo geral |
| `js/lab.js` e `css/lab.css` | Bancada, animação, simulação de fitotipia e exportação dos ensaios |
| `js/challenge.js` e `css/challenge.css` | Desafio da fitotipia: fases, comparação das imagens, estrelas e dicas |
| `js/game.js` e `css/game.css` | Mapa, personagem, missões, desafios e pontuação da expedição |
| `js/rooms.js` e `css/rooms.css` | Museu, observatório e galeria |
| `js/takeaway.js` e `js/qr.js` | "Levar no celular": o que vai no código, a conferência do que chega e o gerador de QR code (baseado na biblioteca do Project Nayuki, licença MIT) |
| `js/botany.js` | Identificação das espécies e créditos das fotografias |
| `css/motion.css` | Animações: revelação da impressão, estrelas, transição entre ambientes e movimento do portal |
| `css/fonts.css` e `assets/fonts/` | Fontes locais e licenças |
| `sw.js` | Lista de arquivos guardados para uso offline |

**Edições comuns:**
- **Perguntas da Expedição:** lista `QUIZ`, no início de `js/game.js`. Cada pergunta tem opções, a resposta certa, uma explicação para o acerto e uma pista para o erro.
- **Fases do Desafio:** lista `PHASES`, no início de `js/challenge.js`. Cada fase tem o alvo (`target`), a configuração inicial (`start`), o que o jogador controla (`edit`), os textos e a escala da nota (`scale`). Ao mudar um alvo, teste a fase: a escala foi calibrada para cada uma (ver `context.md`).
- **Arquivo novo no site:** inclua-o em `FILES` no `sw.js` e aumente `VERSION`. Sem isso, ele não fica disponível offline antes de ser acessado.
- **Animações:** `css/motion.css`. Mantenha tudo que se move dentro de `@media (prefers-reduced-motion: no-preference)`, para respeitar quem desativa animações. Retirar o `<link>` desse arquivo do `index.html` desliga a maior parte delas, mas deixa visível a camada `.motion-before`.
- **Caminhos de imagem:** no JS, são relativos ao `index.html` (`assets/...`). No CSS, são relativos à pasta `css/` (`../assets/...`). Não use caminhos começando com `/`, porque o site roda no subcaminho `/ciencia-que-circula/`.
- **Largura em que a Expedição empilha mapa e caderno:** 900 px, definida em `css/game.css` e na constante `STACKED` de `js/game.js`. Mude as duas juntas.

Toda mudança é registrada no [context.md](context.md), com o problema, a correção e como foi verificada.

## Créditos e licenças

Preserve os créditos e as licenças dos recursos reutilizados. As fotografias das folhas estão sob CC BY-SA 4.0, e os recortes e as simulações feitos a partir delas seguem a mesma licença. As referências científicas e os créditos visuais também aparecem no rodapé do site, em "Referências e créditos".
