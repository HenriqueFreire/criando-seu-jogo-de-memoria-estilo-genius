# Genius — Jogo de Memória

Desafio de projeto do bootcamp **Órbi Web Games Developer (DIO)**: recriação do clássico **Genius** (Simon) com **CSS Grid**, manipulação de arrays, *arrow functions*, JavaScript puro e **áudio procedural via Web Audio API**, funcionando 100% offline.

## Recursos

- **Tabuleiro circular em CSS Grid:** quatro quadrantes com efeito de brilho neon (`selected`) e núcleo central exibindo título, rodada atual, status e botão **JOGAR / REINICIAR**.
- **Áudio procedural (Web Audio API):** notas musicais inspiradas no Genius clássico (`E4`, `A4`, `C#4`, `E3`), som de início, avanço de rodada e erro — sem arquivos externos e com botão/atalho de mudo (`M`).
- **Dificuldade progressiva:** a sequência acelera suavemente a cada nova rodada.
- **Modo Estrito (`Estrito: ON/OFF`):** no modo normal você pode tentar repetir a sequência ao errar; no modo estrito o jogo termina imediatamente.
- **Acessibilidade e controles:** clique/toque ou teclado (`Q`/`W`/`A`/`S` ou `1`–`4`, `Enter` para iniciar, `M` para mudo).
- **Persistência:** recorde salvo em `localStorage`.

## Referência do desafio

- [SpruceGabriela/genesis-dio](https://github.com/SpruceGabriela/genesis-dio)

## Como jogar

Abra o arquivo `index.html` diretamente no navegador. Não há dependências externas nem etapa de build.
