# Ciência que Circula

Laboratório virtual de fitotipia. Este pacote contém o código editável da revisão que introduziu o caderno de campo, publicada em 30 de novembro de 2026.

## Abrir no computador

1. Extraia o ZIP e abra a pasta `ciencia-que-circula` no editor de sua escolha.
2. No terminal, dentro dessa pasta, execute `python -m http.server 8765`. No Windows, você também pode usar `py -m http.server 8765`.
3. Abra [localhost:8765](http://localhost:8765) no navegador. Recarregue a página após editar os arquivos.

O projeto usa HTML, CSS e JavaScript nativos e pode ser servido por qualquer hospedagem estática, usando esta pasta como raiz. O progresso, o caderno e as contribuições da galeria são gravados no navegador de cada visitante.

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
| `js/app.js` e `css/style.css` | Abertura, roteiro da feira, navegação e estilo geral |
| `js/lab.js` e `css/lab.css` | Bancada, animação, simulação de fitotipia e exportação dos ensaios |
| `js/game.js` e `css/game.css` | Mapa, personagem e missões da expedição |
| `js/rooms.js` e `css/rooms.css` | Museu, observatório e galeria |
| `js/botany.js` | Identificação das espécies e créditos das fotografias |
| `css/fonts.css` e `assets/fonts/` | Fontes locais e licenças |
| `sw.js` | Lista de arquivos guardados para uso offline. Ao adicionar um arquivo ao site, inclua-o em `FILES` e aumente `VERSION` |

Os caminhos de imagem dentro dos arquivos JS são relativos ao `index.html` (`assets/...`). Nos arquivos CSS, são relativos à pasta `css/` (`../assets/...`).

## Na feira

- **Sem internet:** abra o site uma vez em cada aparelho com conexão (HTTPS ou localhost). A partir daí, ele funciona offline.
- **Novo visitante:** no fim do Caderno de campo, "Começar do zero" apaga tudo o que o site guardou no aparelho (caderno, ensaios, expedição e mural) para a próxima pessoa.
- **Plano B:** com o notebook, rode `py -m http.server 8765` nesta pasta e abra `http://localhost:8765`.

Preserve os créditos e as licenças dos recursos reutilizados. As referências científicas e os créditos visuais também aparecem no rodapé do site.
