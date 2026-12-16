# Identidade visual: DICIONÁRIO PARALELO · ACULTURADOS

O jogo é do canal **Aculturados** e usa **a mesma identidade visual do Esquema de Pirâmide**: caderno de escola, colagem de fanzine, letras recortadas, adesivos e rabiscos de caneta. A diferença é que este jogo roda **no celular de cada jogador, em pé**, e não numa TV. Este documento diz o que se mantém, o que se adapta para o celular e o que é novo.

Referências em `assets/referencias/` (as mesmas do Esquema de Pirâmide): adesivo do "C" sobre armários, print do logo, telas do vídeo e estilo dos avatares.

---

## Regras gerais de design

- **Nenhum emoji**, em nenhuma tela, botão ou texto do jogo.
- Nada de anotações escritas à mão; os rabiscos são só desenhos (espirais, estrelas, chifrinhos).
- O **logo do Aculturados** aparece na tela inicial, **abaixo do nome do jogo**.
- O crédito "Jogo desenvolvido por: Yuri Tiggemann - @ydtiggemann", com um ícone pequeno do Instagram que leva ao perfil, aparece **apagado, no canto inferior direito, somente na tela final**.

---

## 1. O que se mantém igual ao Esquema de Pirâmide

### Conceito
**Caderno de escola + colagem de fanzine.** Folhas quadriculadas com borda rasgada, furos de espiral, fita adesiva e alfinete azul; títulos em letras recortadas de revista; adesivos com contorno branco; armários azuis e o "C" gótico do canal. Bagunça organizada: cara de zoeira, mas sempre fácil de ler.

### Paleta

| Nome | Hex | Uso neste jogo |
|---|---|---|
| Azul Aculturados | `#1A47AC` | Textos de destaque, código da sala, letras das opções |
| Azul royal | `#1F5BFF` | Botões principais, faixa dos armários |
| Azul armário | `#30B4E4` | Fundo da tela inicial, realces |
| Verde neon | `#3DDC5A` | Círculo da verdadeira, "PRONTO", "+2", rabiscos |
| Verde escuro | `#1E5F2E` | Halftone do fundo escuro |
| Preto | `#0D0D0D` | Fundo do jogo, texto principal |
| Papel | `#F6F6F2` | Folhas de caderno e cartões das definições |
| Linha do quadriculado | `#DCE3EE` | Grade das folhas |
| Vermelho caneta | `#E5383B` | Risco nas definições falsas, avisos |
| Amarelo | `#FFD21F` | Vencedor, coroa, destaque do dono da sala |
| Fita | `rgba(232,222,186,.82)` | Fita adesiva |

As cores da pirâmide (15 níveis) não são usadas neste jogo.

### Tipografia
As mesmas fontes, guardadas na pasta `fontes/` (o site não depende do Google Fonts):

| Uso | Fonte |
|---|---|
| Títulos recortados (nome do jogo, "VOTAÇÃO", "PLACAR") e a palavra da rodada | **Archivo Black**, **Bowlby One** e **Special Elite**, misturadas, uma letra por quadradinho |
| Letra gótica de destaque (o "C") | **UnifrakturMaguntia**, só em uma letra |
| Definições da cédula | **Archivo ExtraBold (800), sempre em MAIÚSCULAS**, mesmo tamanho para todas |
| Textos, botões, nomes | **Archivo** Bold e ExtraBold |
| Linhas de contexto ("RODADA 3 DE 15 · SALA KBZT") | **Courier Prime** em azul, cara de máquina de escrever |

### Peças visuais (reaproveitadas de `js/app.js` do Esquema de Pirâmide)

| Peça | O que faz |
|---|---|
| `recorte(texto)` | Monta letras recortadas, cada uma num quadradinho de cor, fonte e rotação diferentes, caindo uma a uma |
| `folha({...})` | Folha de caderno colada, com fita, alfinete e furos de espiral |
| `retocar(raiz)` | Rasga a borda das folhas, ajusta os traços de caneta ao tamanho real e diminui títulos que não cabem |
| `cartao(avatar)` | Avatar com borda de adesivo sobre um quadrado verde ou azul inclinado, com rabiscos em volta |
| `svgCirculo(cor)` | Círculo de caneta desenhado na hora |
| `svgRisco(cor)` | Risco de caneta desenhado na hora |
| `adesivo(nome, ...)` | Adesivo decorativo com "pop" e leve flutuação |

### Imagens reaproveitadas
- `assets/logo/logo-aculturados.png` e `assets/logo/c-gotico.png`
- `assets/avatares/avatar-01.png` a `avatar-09.png`
- `assets/adesivos/` (mão de rock, aviãozinho, estrelas, coroa)
- `assets/fundos/armarios.webp`

### Animações
As mesmas, em todas as telas:
- folha de caderno **sendo colada** (com fita e alfinete) e **saindo voando** na troca de tela;
- **letras recortadas caindo** uma a uma;
- **traço de caneta** desenhado na hora: círculo verde na verdadeira, risco vermelho nas falsas;
- **etiquetas entrando como carimbo** ("PRONTO", "+2", "ENGANOU 2");
- botões e adesivos com **"pop"** e **leve flutuação**;
- **confete** de papel picado na vitória;
- com **"reduzir movimento"** ligado no aparelho, tudo aparece direto, sem animação.

---

## 2. O que muda: do telão para o celular

1. **Celular em pé, layout fluido.** Não há mais o palco fixo de 1920×1080. As telas são pensadas para largura de 360 a 430 px e se adaptam a qualquer celular. No computador, o jogo aparece centralizado numa coluna de até 480 px, com os armários ou o halftone ocupando o resto.
2. **Teclado aberto.** Na tela de escrita, a palavra e o campo de texto ficam no alto, para continuarem visíveis quando o teclado do celular sobe.
3. **Uma folha por tela.** Cada tela é uma folha de caderno que ocupa quase toda a largura, inclinada no máximo 1 grau (mais que isso atrapalha a leitura numa tela pequena). Fita só nos dois cantos de cima; alfinete no centro.
4. **Tamanhos mínimos (em px de CSS no celular):**
   - palavra da rodada: 40 a 56, em letras recortadas;
   - definições da cédula: de 15 a 22, conforme o número de opções (ver 3.4);
   - textos e botões: 16 no mínimo; botões com 52 de altura no mínimo, fáceis de tocar com o polegar.
5. **Fundos:**
   - tela inicial, entrar na sala e sala de espera: **armários azuis**;
   - durante a partida: **preto com halftone verde**.
6. **Adesivos decorativos menores e só nas bordas**, para não cobrir botões nem texto. Na cédula, não há adesivos.
7. **Vibração leve** (quando o celular permite) ao confirmar a definição, ao votar e quando a revelação avança.

---

## 3. O que é novo

### 3.1 Código da sala
Quatro letras grandes em **letras recortadas**, sobre uma etiqueta de papel presa com fita. Ao lado, o botão **COMPARTILHAR** (abre o compartilhamento do celular com o link da sala) e **COPIAR**.

### 3.2 Painel de confirmação ("quem já foi")
Fileira de **avatares pequenos** de todos os jogadores. Quem já confirmou ganha um **carimbo verde "PRONTO"** que entra batendo. Quem falta fica com o avatar levemente apagado e três pontinhos pulsando. Quem caiu ganha a etiqueta preta **"CAIU"**. O mesmo painel serve para a escrita e para a votação.

### 3.3 Campo de escrita
Uma **tira de papel pautado** (linhas azuis, margem vermelha à esquerda), onde o texto aparece em maiúsculas enquanto o jogador digita, na mesma fonte da cédula. Embaixo, o contador "47/120". Botão **CONFIRMAR** azul royal.

### 3.4 Cartões da cédula
Cada definição é um **pedaço de papel** com uma **letra recortada** à esquerda (A, B, C...) e o texto em maiúsculas. Os cartões alternam uma leve inclinação (-0,6° e 0,6°).
- **Tamanho adaptável:** com 4 opções (3 jogadores) o texto fica em 22 px; com 11 opções (10 jogadores), em 15 px. O jogo escolhe o maior tamanho em que todas as opções cabem na tela sem rolar; se mesmo assim não couber, a cédula rola.
- **Selecionado:** contorno de caneta azul em volta do cartão.
- **A própria definição:** papel acinzentado, com a etiqueta **"A SUA"** e sem poder tocar.

### 3.5 Revelação
Passo a passo, controlado pelo dono da sala:
1. **Votos:** as fotos pequenas de quem votou "colam" em cima de cada cartão, uma por uma, lado a lado numa linha só.
2. **Autores e verdadeira:** na mesma linha das fotos, cada definição falsa ganha a etiqueta-carimbo **"MENTIRA DE ANA"** e um risco vermelho de caneta. Ao mesmo tempo, a definição certa ganha o **círculo verde de caneta** e a etiqueta **"VERDADEIRA"**, com a classe gramatical embaixo, em máquina de escrever ("SUBSTANTIVO · OBJETOS E FERRAMENTAS").
3. **Pontos da rodada:** cartão de cada jogador com etiquetas **"+2 ACERTOU"** (verde) e **"+1 ENGANOU"** (azul).
4. **Placar:** lista ordenada por pontos, com avatar, nome e total; quem subiu de posição sobe na lista com uma animação curta.

O dono vê o botão **PRÓXIMO**; os outros veem "AGUARDANDO ANA..." no rodapé.

### 3.6 Selo do dono da sala
**Coroa** amarela por cima da foto do dono (acima da cabeça, sem cobrir o rosto), totalmente visível, **só na sala de espera**. Durante a partida o dono não tem coroa, para não parecer que está ganhando; a coroa volta só para o vencedor, no resultado final.

### 3.7 Tela final
Fundo amarelo, confete, avatar do vencedor grande com a coroa, título recortado "CAMPEÃO!" (ou "CAMPEÕES!" em empate), placar final e, no canto inferior direito, o crédito apagado com o ícone do Instagram.

---

## 4. Imagens novas

### 4.1 Avatares 10, 11 e 12

Os 9 avatares existentes já cobrem: rapaz de chapéu bucket com óculos de esqui, avó de bobes, nerd de aparelho, punk de moicano, jogador dos anos 80 de bigode, moça de óculos com lápis no coque, menina do chiclete, professor careca e menino skatista. Os três novos completam a sala de 10 jogadores (com 2 de folga) sem repetir esses tipos.

**Estilo (igual aos 9):** personagem **caricato, entre cartoon e grafite**, em **preto e branco** (tons de cinza), **contorno preto grosso**, **textura de spray**, cabeça e ombros, já recortado com **borda branca grossa de adesivo**.

**Dicas para ficarem iguais aos outros:**
- Anexe na conversa a imagem `assets/referencias/estilo-avatar-grafite.png` e **dois ou três avatares existentes** (por exemplo `avatar-02.png`, `avatar-05.png` e `avatar-07.png`) e diga que é para seguir exatamente aquele estilo.
- Gere os três na mesma conversa.
- Peça em quadrado, de preferência 1024×1024. Pode vir com fundo branco ou transparente: eu recorto e padronizo.

**Prompt** (troque `[PERSONAGEM]`):

```
Match exactly the style of the attached avatar images. Black and white graffiti character illustration, street art cartoon style, head and shoulders, caricature with exaggerated proportions: oversized head, big nose, heavy eyelids, bold expression. [PERSONAGEM]. Thick black outlines, grayscale shading with spray paint texture and soft gradients, white highlights. Fully monochrome, no color at all. The character is cut out as a die-cut sticker with a thick white border following its silhouette. Centered, square 1:1 image, plain light gray background, nothing else in the image. No text, no letters, no tags, no signature, no watermark.
```

| # | Arquivo | `[PERSONAGEM]` | Ideia |
|---|---|---|---|
| 10 | avatar-10 | `a confident young woman with a huge round afro, big headphones around her neck, small gold stud earrings and a smug side smile with one raised eyebrow` | A moça do black power, cara de "eu sei a resposta" |
| 11 | avatar-11 | `a sunburned fisherman uncle with a floppy fishing hat full of hooks and lures, a wide toothy grin, thick stubble, holding a small fish up next to his face` | O tio pescador (combina com palavras como samburá e puçá) |
| 12 | avatar-12 | `a sly stage magician with a very tall top hat tilted to one side, a thin curly waxed mustache, a bow tie and a cape collar, winking with one eye and a sneaky grin, holding up a single playing card between two fingers next to his face` | O mágico trapaceiro, que combina com o blefe do jogo |

**Situação:** os três foram gerados, recortados e padronizados (fundo transparente, borda de adesivo de 20 px, personagem na mesma caixa de 899 px dos outros, alinhado pela base, em preto e branco puro). Os originais estão em `assets/referencias/originais/Ícones/` (Black power, Pescador e Mágico).

### 4.2 Adesivos novos (opcionais)

Dois adesivos combinam com o tema e podem decorar a tela inicial e a sala de espera. Se não forem gerados, o jogo usa só os adesivos existentes.

```
Single die-cut sticker with a thick white border, on a plain light gray background, flat illustration with bold black outlines, zine / school notebook doodle style, high contrast, limited palette of neon green (#3DDC5A), royal blue (#1F5BFF) and black. Subject: [ADESIVO]. No text, no letters, no watermark.
```

`[ADESIVO]`:
- `an old thick dictionary book, slightly open, with a ribbon bookmark sticking out and a few motion lines, as if it is jumping`
- `a big magnifying glass with a cartoon eye seen through the lens, raising its eyebrow suspiciously`

### 4.3 Como as imagens serão tratadas

Quando você mandar as imagens, eu:
1. removo o fundo (fica transparente);
2. redesenho a borda branca de adesivo com a mesma espessura dos 9 avatares existentes;
3. centralizo e deixo o personagem do mesmo tamanho que os outros, num PNG de 1024×1024;
4. confiro que estão em preto e branco puro (sem tom amarelado ou azulado);
5. monto uma **prévia com os 12 avatares lado a lado** e te mando antes de usar no jogo.

---

## 5. Pendências

1. ~~Nome do jogo~~: **Dicionário Paralelo**.
2. ~~Avatares 10, 11 e 12~~ (concluído).
3. Adesivos opcionais (seção 4.2): não foram gerados; o jogo usa os adesivos existentes.
