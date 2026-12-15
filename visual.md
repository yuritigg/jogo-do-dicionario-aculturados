# Identidade visual: ESQUEMA DE PIRÂMIDE · ACULTURADOS

O jogo foi criado pelo canal **Aculturados**, e o site tem que parecer deles: o mesmo clima dos vídeos, mas adaptado para uma tela de computador ou TV, onde várias pessoas olham ao mesmo tempo.

As imagens de referência estão em `assets/referencias/`:

| Arquivo | O que é |
|---|---|
| `sticker-c-armarios.png` | Adesivo do "C" gótico sobre armários de escola, com adesivos menores (mão de rock, aviãozinho, desenho de livro) |
| `logo-aculturados-print.png` | Logo do canal: tira de papel rasgada com letras recortadas, sobre fundo preto com halftone verde |
| `tela-pergunta-video.png` | Tela de pergunta do vídeo |
| `tela-pontuacao-video.png` | Tela da pirâmide / pontuação do vídeo |

---

## Regras gerais de design

- **Nenhum emoji**, em nenhuma tela, botão ou texto do jogo.
- Nada de anotações escritas à mão; os rabiscos são só desenhos (espirais, estrelas, chifrinhos).

---

## 1. Conceito

**Caderno de escola + colagem de fanzine.** Tudo parece feito à mão e colado:

- folhas de caderno quadriculado, com a borda rasgada, furos de espiral e fita adesiva;
- títulos em **letras recortadas de revista**, cada letra num quadradinho de cor diferente;
- adesivos com contorno branco, rabiscos de caneta e estrelinhas;
- armários de escola azuis e o "C" gótico do canal.

A sensação é de bagunça organizada: divertido, com cara de zoeira, mas sempre fácil de ler.

---

## 2. Do vídeo para o site: o que muda

As telas do vídeo são sobreposições em cima da gravação. No site, elas viram a tela inteira. Os ajustes são estes:

1. **O fundo deixa de ser a gravação.** Em vez da filmagem atrás, o fundo é:
   - na tela inicial e no cadastro: **armários azuis** com a faixa azul royal, como no adesivo do "C";
   - durante o jogo: **preto com halftone verde** (o fundo do logo), para o cartão de papel se destacar sem cansar a vista.
2. **A folha de caderno vira o "palco".** Cada tela é uma folha quadriculada centralizada, levemente inclinada (de 1 a 2 graus), presa com fita adesiva nos cantos e um alfinete azul no topo.
3. **Tamanho para ver de longe.** Várias pessoas olham para a mesma tela, às vezes a uma certa distância. Por isso:
   - perguntas com no mínimo 40 px numa tela de 1080p;
   - alternativas com no mínimo 30 px;
   - nada de texto importante em letra recortada: ela é só para títulos curtos.
4. **Formato 16:9 primeiro.** O site é pensado para monitor ou TV na horizontal. Em telas menores, os elementos se reorganizam, mas a prioridade é o computador.
5. **Animações que lembram colagem:**
   - a folha entra "sendo colada", deslizando e girando um pouco;
   - as letras dos títulos caem uma a uma;
   - a resposta certa ganha um círculo de caneta verde desenhado na hora;
   - a resposta errada é riscada com caneta;
   - os peões pulam de nível na pirâmide.
6. **Sem textura pesada atrás do texto.** As linhas do quadriculado ficam bem claras para não atrapalhar a leitura.

---

## 3. Paleta de cores

### Cores principais

| Nome | Hex | Uso |
|---|---|---|
| Azul Aculturados | `#1A47AC` | Textos de destaque, número do nível, alternativa A e D |
| Azul royal | `#1F5BFF` | Faixa dos armários, botões, detalhes |
| Azul armário | `#30B4E4` | Fundo dos armários, realces |
| Verde neon | `#3DDC5A` | Círculo da resposta certa, rabiscos, alternativa B e C, "SUBIU +1" |
| Verde escuro | `#1E5F2E` | Halftone do fundo escuro, sombras de letras |
| Preto | `#0D0D0D` | Fundo do jogo, texto principal, letras recortadas |
| Papel | `#F6F6F2` | Folha de caderno |
| Linha do quadriculado | `#DCE3EE` | Grade da folha |
| Vermelho caneta | `#E5383B` | Resposta errada, "DESCEU -1" |

### Cores da pirâmide (nível 1 → 15)

Os níveis vão do verde, na base, ao amarelo, no topo, passando por azul, lilás, rosa e laranja. Um nível **onde há jogadores** fica com a versão mais forte da cor, como no vídeo.

| Nível | Normal | Com jogador |
|---|---|---|
| 1 | `#AEF5A8` | `#5FE05A` |
| 2 | `#8EF0C0` | `#1FDE8E` |
| 3 | `#84EFED` | `#22D6D2` |
| 4 | `#8EC8FA` | `#1A9BF2` |
| 5 | `#9BAAFC` | `#5468F5` |
| 6 (checkpoint) | `#B6A8F2` | `#7E68E8` |
| 7 | `#D5B1EC` | `#B072DE` |
| 8 | `#F2AFF0` | `#E26BDD` |
| 9 (checkpoint) | `#F5AADA` | `#EC5FB8` |
| 10 | `#F8A3B4` | `#EE5A78` |
| 11 | `#FCA0A2` | `#F05A5E` |
| 12 (checkpoint) | `#FAA69C` | `#F2705E` |
| 13 | `#FDBC94` | `#F79A55` |
| 14 | `#FFD793` | `#FFB940` |
| 15 (topo) | `#FFE98F` | `#FFD21F` |

Níveis de checkpoint: borda tracejada preta, bandeirinha verde e etiqueta preta "CHECKPOINT". O nível 15 tem a etiqueta "CAMPEÃO".

---

## 4. Tipografia

As fontes são gratuitas (Google Fonts) e ficam salvas junto com o site, para ele funcionar sem internet.

| Uso | Fonte | Observação |
|---|---|---|
| Títulos recortados ("PERGUNTA", "PONTUAÇÃO", nome do jogo) | **Archivo Black**, **Bowlby One** e **Special Elite**, misturadas | Cada letra num quadradinho com cor, rotação e fonte diferentes, como um bilhete de resgate. Montado pelo próprio site, não por imagem. |
| Letra gótica de destaque (o "C", detalhes) | **UnifrakturMaguntia** | Só em uma letra ou outra, nunca em texto corrido |
| Perguntas e alternativas | **Archivo** (Bold e ExtraBold) | Limpa e grossa, ótima de longe |
| Linha de contexto ("RODADA 2 · ANDRÉ, MATURANA E LÉO") | **Courier Prime** ou **Special Elite**, em azul | Cara de máquina de escrever |

---

## 5. Elementos visuais

- **Folha de caderno:** fundo papel, quadriculado claro, borda inferior e lateral rasgada, coluna de furos de espiral à esquerda, sombra suave.
- **Fita adesiva:** retângulo bege translúcido e levemente torto, nos cantos das folhas.
- **Alfinete azul:** bolinha azul no topo central da folha.
- **Título recortado:** cada letra num quadrado de cor, alternando verde, azul, branco e preto, com rotações de -6° a 6°.
- **Selo do nível:** círculo verde desenhado à mão com "NÍVEL" em cima e o número grande em azul, como na tela de pergunta.
- **Alternativas:** quadradinho colorido com a letra (A azul, B verde, C verde, D branco com borda), seguido do texto. Ao passar o mouse ou selecionar, aparece um contorno de caneta.
- **Etiquetas de status** (fundo verde ou preto, texto em caixa alta):
  - "SUBIU +1" em verde;
  - "DESCEU -1" em vermelho;
  - "TRAVOU NO CHECKPOINT" em preto;
  - "CHECKPOINT" em preto;
  - "CAMPEÃO" em amarelo.
- **Cartão do jogador:** avatar com contorno de adesivo, nome embaixo em caixa alta e um quadrado azul inclinado com "NÍVEL" e o número.
- **Adesivos soltos** (decoração): mão de rock verde, aviãozinho de papel verde, desenho de livro azul, estrelinhas e o "C" gótico. Ficam espalhados nas bordas, sem cobrir conteúdo.
- **Rabiscos:** espirais, estrelas e chifrinhos de diabinho em verde neon ou azul, desenhados em volta dos avatares.

---

## 6. Telas do jogo

### 6.1 Tela inicial
- Fundo de armários azuis com a faixa azul royal.
- No centro, o nome **ESQUEMA DE PIRÂMIDE** em letras recortadas grandes.
- **Logo do Aculturados logo abaixo do nome**, na tira de papel rasgada.
- Botões grandes: **JOGAR**, **COMO JOGAR** (abre as regras resumidas em folhas de caderno).
- Adesivos espalhados nas bordas: "C" gótico, mão de rock, aviãozinho.

### 6.2 Cadastro de jogadores
- Título recortado "QUEM VAI JOGAR?".
- Grade com os **9 avatares** como adesivos. Um avatar já escolhido fica acinzentado com um "X" de caneta.
- Para cada jogador: escolher o avatar e digitar o nome.
- Cartões dos jogadores já cadastrados (de 2 a 6), com botão para remover.
- Botão **COMEÇAR** liberado só com 2 ou mais jogadores.

### 6.3 Pontuação / pirâmide (entre as jogadas)
- Folha de caderno com o título "PONTUAÇÃO" e a linha "RODADA 3 · ESQUEMA DE PIRÂMIDE".
- Pirâmide de 15 faixas coloridas, com os checkpoints destacados.
- Avatares pequenos encaixados na faixa do nível de cada jogador.
- À direita, o cartão de cada jogador com o nível e a etiqueta da última jogada ("SUBIU +1", "DESCEU -1", "TRAVOU").
- Indicação de quem joga a seguir.

### 6.4 Vez do jogador (passar a vez)
- Tela cheia com o avatar grande do jogador da vez e "VEZ DO LÉO!".
- Numa pergunta em grupo, aparece também o aviso "OS OUTROS, NÃO OLHEM" e um botão **ESTOU PRONTO** para mostrar a pergunta.

### 6.5 Pergunta
- Igual à tela do vídeo:
  - título "PERGUNTA";
  - linha com a rodada e o(s) nome(s);
  - selo do nível;
  - pergunta em letra grande;
  - 4 alternativas em grade 2×2.
- Abaixo, as **ajudas** como 3 **ícones** em formato de adesivo, sem texto:
  - Universitários: três cabecinhas lado a lado (ou um capelo de formatura);
  - 50/50: duas metades de um círculo, ou o número "50/50" desenhado como ícone;
  - Pulo: uma seta fazendo um arco por cima.
  - Ao lado de cada ícone há um **"i" pequeno**. Clicar nele abre um balão curto explicando o que a ajuda faz, sem usar a ajuda.
  - Ajuda já usada: ícone acinzentado e riscado. Universitários fica bloqueado (acinzentado, com cadeado) numa pergunta de grupo.
- Ao escolher, aparece o botão **RESPOSTA FINAL?**.
- **Jogador sozinho no nível:** depois de confirmar a resposta final, vai direto para a revelação.
- **Pergunta em grupo (jogadores no mesmo nível):** depois de confirmar, a tela mostra só "RESPOSTA GUARDADA" e chama o próximo jogador do grupo. A revelação acontece quando todos do grupo tiverem respondido. Essa tela existe apenas nesse caso.

### 6.6 Revelação
- Contagem "3… 2… 1…".
- A alternativa certa ganha o círculo verde desenhado à mão, e as erradas escolhidas ganham um risco vermelho.
- Cada jogador do grupo aparece com o avatar, o que respondeu e a etiqueta "SUBIU +1", "DESCEU -1" ou "TRAVOU".

### 6.7 Fim da rodada
- Volta para a pirâmide, com os peões se movendo para os novos níveis.

### 6.8 Vitória
- Fundo amarelo do nível 15, confete de papel picado e adesivos.
- Avatar do vencedor grande, com coroa rabiscada.
- Título recortado "CAMPEÃO DA PIRÂMIDE!".
- Botões **JOGAR DE NOVO** e **INÍCIO**.

---

## 7. Arquivos que precisam ser produzidos

| Arquivo | Formato | Quem faz | Observação |
|---|---|---|---|
| Logo do Aculturados | PNG com fundo transparente, mínimo de 1200 px de largura | **Canal** (arquivo original) | O print do vídeo tem baixa resolução e fundo preto. Até chegar o original, o site usa o recorte do print. |
| "C" gótico do canal | PNG transparente ou SVG | **Canal** (arquivo original) | Usado como adesivo e como ícone da aba do navegador |
| 9 avatares de jogador | PNG transparente, 1024 × 1024 | Gerados com IA (prompts abaixo) | `assets/avatares/avatar-01.png` … `avatar-09.png` |
| Fundo de armários | JPG ou WebP, 1920 × 1080 | Gerado com IA (prompt abaixo) | `assets/fundos/armarios.webp` |
| Adesivos decorativos (mão de rock, aviãozinho, livro, estrelas) | PNG transparente | Gerados com IA ou recortados do material do canal | `assets/adesivos/` |
| Folha de caderno, fita, alfinete, halftone, letras recortadas | — | **Feitos no próprio site** (CSS/SVG) | Não precisam de imagem |

---

## 8. Prompts para gerar as imagens

Os prompts estão em inglês porque a maioria dos geradores de imagem (ChatGPT/DALL·E, Midjourney, Ideogram, Leonardo etc.) entende melhor assim.

### 8.1 Avatares dos jogadores (9)

**Estilo:** personagens **caricatos, entre cartoon e grafite**, como os personagens de grafite de rua (referência: `assets/referencias/estilo-avatar-grafite.png`). Contorno preto grosso, proporções exageradas (cabeça grande, nariz grande, olhos pesados, chapéu ou acessório enorme), expressão marcante.

O personagem é **em preto e branco** (tons de cinza com textura de spray), como as fotos dos jogadores no vídeo original. A cor fica só no cartão: o personagem recortado com borda branca de adesivo, sobre um quadrado verde neon ou azul royal levemente inclinado, com alguns rabiscos desenhados em volta.

**Dicas para os 9 ficarem com a mesma cara:**
- Gere todos **na mesma conversa ou sessão**, anexando as duas referências: `estilo-avatar-grafite.png` (estilo do desenho) e `tela-pontuacao-video.png` (estilo do cartão).
- No Midjourney, use a mesma `--sref` e a mesma `--seed` para todos.
- Alterne o fundo: 5 em verde neon e 4 em azul royal.
- Uma alternativa que dá mais controle: gerar só o personagem em preto e branco, com fundo branco, e montar o cartão colorido no próprio site. Assim o fundo e a borda ficam idênticos nos 9. **Recomendo este caminho**: por isso há dois prompts abaixo.

**Prompt A: só o personagem (recomendado; o site monta o cartão)**

```
Black and white graffiti character illustration, street art cartoon style, head and shoulders, caricature with exaggerated proportions: oversized head, big nose, heavy eyelids, bold expression. [PERSONAGEM]. Thick black outlines, grayscale shading with spray paint texture and soft gradients, white highlights. Fully monochrome, no color at all. Centered, facing slightly to the side, plain pure white background, nothing else in the image. No text, no letters, no tags, no signature, no watermark.
```

**Prompt B: cartão completo, já pronto**

```
Square 1:1 game avatar sticker. Black and white graffiti character illustration, street art cartoon style, head and shoulders, caricature with exaggerated proportions: oversized head, big nose, heavy eyelids, bold expression. [PERSONAGEM]. Thick black outlines, grayscale shading with spray paint texture; the character itself is fully monochrome. The character is cut out with a thick white sticker border and placed on a slightly tilted solid [COR DE FUNDO] square card, with a few simple hand-drawn marker doodles around the head (spirals, small stars, little devil horns) in neon green and royal blue. Plain white background outside the card. No text, no letters, no tags, no signature, no watermark.
```

**Os 9 personagens** (troque `[PERSONAGEM]`):

| # | Arquivo | `[PERSONAGEM]` | `[COR DE FUNDO]` (prompt B) |
|---|---|---|---|
| 1 | avatar-01 | a laid-back guy wearing a huge bucket hat with ski goggles on top, braids, small hoop earring, chewing a toothpick | neon green |
| 2 | avatar-02 | a sassy grandma with hair curlers, cat-eye glasses on a chain and a raised eyebrow | royal blue |
| 3 | avatar-03 | a nerd with enormous thick glasses, buck teeth, braces and a tall messy cowlick | neon green |
| 4 | avatar-04 | a punk rocker with a giant mohawk, nose ring, spiked collar, sticking out his tongue | royal blue |
| 5 | avatar-05 | an 80s footballer with a big curly mullet, thick mustache, headband and a tank top jersey | neon green |
| 6 | avatar-06 | a barbecue uncle with a trucker cap, bushy mustache, round belly showing at the bottom, holding a skewer | royal blue |
| 7 | avatar-07 | a cool girl with two big space buns, hoop earrings, blowing a huge bubble gum bubble | neon green |
| 8 | avatar-08 | a bald old professor with glasses at the tip of his nose, bow tie and one finger raised as if he knows the answer | royal blue |
| 9 | avatar-09 | a skater kid with a backwards cap, a band-aid on his nose, gap-toothed grin and a hoodie | neon green |

Tamanho final: 1024 × 1024, PNG com fundo transparente (remova o fundo branco depois de gerar, por exemplo no remove.bg ou no Canva).

### 8.2 Fundo de armários (tela inicial e cadastro)

```
Wide 16:9 background illustration, 1920x1080. Front view of a row of light blue school lockers (#30B4E4) with vents, handles and small combination padlocks, with a wide vertical royal blue stripe (#1F5BFF) running down the center of the image. Flat, clean, slightly illustrated photo style, even lighting, no people. Leave the center area calm and uncluttered, since a logo will go on top. A few subtle black graffiti scribbles near the bottom edge. No text, no letters, no watermark.
```

### 8.3 Adesivos decorativos

Gere um de cada vez e mantenha o mesmo estilo:

```
Single die-cut sticker with a thick white border, on a plain white background, flat illustration with bold black outlines, zine / school notebook doodle style, high contrast. Subject: [ADESIVO]. No text, no watermark.
```

`[ADESIVO]`:
- `a neon green hand making the rock horns sign`
- `a neon green paper airplane with motion lines`
- `a royal blue line drawing of an open book with a happy face, on a light blue square`
- `a cluster of three hand-drawn stars in neon green and royal blue`
- `a hand-drawn crown doodle in yellow marker` (usado na tela de vitória)

---

## 9. Pendências com o canal

1. Arquivo original do **logo Aculturados**, em alta resolução e com fundo transparente.
2. Arquivo original do **"C" gótico**.
3. Confirmar se os avatares serão de personagens fictícios ou de fotos de pessoas do canal.
