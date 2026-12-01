# Ciência que Circula

Laboratório virtual de fitotipia. Este pacote contém o código editável da revisão que introduziu o caderno de campo, publicada em 30 de novembro de 2026.

## Abrir no computador

1. Extraia o ZIP e abra a pasta `ciencia-que-circula` no editor de sua escolha.
2. No terminal, dentro dessa pasta, execute `python -m http.server 8765`. No Windows, você também pode usar `py -m http.server 8765`.
3. Abra [localhost:8765](http://localhost:8765) no navegador. Recarregue a página após editar os arquivos.

O projeto usa HTML, CSS e JavaScript nativos e pode ser servido por qualquer hospedagem estática, usando esta pasta como raiz. O progresso, o caderno e as contribuições da galeria são gravados no navegador de cada visitante.

## Onde editar

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página, barra de navegação e caderno |
| `app.js` e `style.css` | Abertura, roteiro da feira, navegação e estilo geral |
| `lab.js` e `lab.css` | Bancada, animação, simulação de fitotipia e exportação dos ensaios |
| `game.js` e `game.css` | Mapa, personagem e missões da expedição |
| `rooms.js` e `rooms.css` | Museu, observatório e galeria |
| `botany.js` | Identificação das espécies e créditos das fotografias |
| `assets/` e `fonts.css` | Fotografias, pixel art, peças da bancada e fontes locais |

Preserve os créditos e as licenças dos recursos reutilizados. As referências científicas e os créditos visuais também aparecem no rodapé do site.
