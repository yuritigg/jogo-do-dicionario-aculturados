# Dicionário Paralelo: regras do jogo

## 1. O que é o jogo

Dicionário Paralelo é um jogo de blefe com palavras para **3 a 10 jogadores**. Em cada rodada aparece uma **palavra estranha**, que existe no português mas que quase ninguém conhece. Cada jogador inventa uma **definição falsa** para ela, tentando fazer com que pareça verdadeira. Depois, todas as definições aparecem misturadas com a **definição verdadeira**, e cada jogador vota na que acha que é a certa.

Ganha pontos quem **descobre a definição verdadeira** e quem **engana os outros** com a própria definição. **Vence quem tiver mais pontos** ao fim da última rodada.

O segredo do jogo não é saber o significado das palavras, porque quase ninguém sabe. O segredo é escrever definições que pareçam de dicionário e, na hora de votar, adivinhar quais definições foram inventadas pelos colegas.

---

## 2. Componentes

- **Banco de palavras:** palavras reais e pouco conhecidas do português, cada uma com a sua **definição verdadeira**, escrita de forma curta, no estilo de dicionário, além da classe gramatical e de um tema. Detalhes e guia de escrita em `docs/banco-de-palavras.md`.
- **Área de escrita:** onde cada jogador escreve a sua definição em segredo.
- **Cédula de votação:** a lista de todas as definições da rodada, embaralhadas e identificadas por letras (A, B, C...).
- **Painel de confirmação:** mostra quais jogadores já escreveram e quais já votaram, sem mostrar o que escreveram ou em quem votaram.
- **Placar:** os pontos de cada jogador, somados rodada a rodada.
- **Apresentador:** sorteia a palavra, monta a cédula, conduz a votação e conta os pontos. Na versão digital, esse papel é do próprio sistema, e o **dono da sala** controla o ritmo da revelação.

---

## 2.1 Formato da versão digital

### Sala e celulares

- O jogo é **online** e jogado **só no celular**, cada jogador no seu. Não há tela compartilhada: cada celular mostra a palavra, a cédula e a revelação.
- Um jogador **cria a sala** e se torna o **dono da sala**. O jogo gera um **código de 4 letras** (sem letras que se confundem, como O e I) e um **link de convite**.
- Os outros jogadores **entram na sala** digitando o código ou abrindo o link.
- A sala aceita de **3 a 10 jogadores**. Com 10, novas entradas são recusadas com o aviso "sala cheia".
- Só é possível entrar **antes de a partida começar**. Depois disso, só volta quem já estava na sala (ver "Quedas e reconexão").
- O jogo precisa de **internet** durante toda a partida. Não há login: ninguém cria conta.

### Identificação

- Ao entrar, cada jogador digita um **nome** (até 12 caracteres) e escolhe um **avatar**.
- Há **12 avatares**. Dois jogadores não podem ter o mesmo avatar nem o mesmo nome (sem diferenciar maiúsculas e acentos).

### Sala de espera

- Todos veem a lista de quem já entrou, com nome e avatar.
- O dono escolhe o **número de rodadas: 5, 15 ou 30**.
- O dono toca em **COMEÇAR** quando houver pelo menos 3 jogadores. Antes disso, o botão fica bloqueado.
- O dono pode **remover** um jogador da sala de espera.

### Durante a partida

- **Escrita e votação** avançam sozinhas quando todos confirmam. O painel de confirmação aparece em todos os celulares.
- Na **revelação**, o dono toca em **PRÓXIMO** para passar de um passo ao outro (votos, autores, verdadeira, pontos, placar). Os outros celulares acompanham ao mesmo tempo, sem botão.
- Depois do placar, o dono toca em **PRÓXIMA RODADA**.
- Não há ajudas nem poderes.
- O tamanho das letras da cédula **se adapta ao número de opções**: com poucas definições, o texto fica maior; com muitas, menor, sempre legível e sem rolar a tela quando possível.

### Quedas e reconexão

- Cada celular guarda quem é o jogador. Se a página fechar, recarregar ou o celular bloquear, ao abrir o jogo de novo o jogador **volta automaticamente** para a partida, no ponto em que ela está.
- Se trocar de aparelho ou limpar o navegador, o jogador entra de novo com o **código da sala e o mesmo nome**, e recupera o seu lugar e os seus pontos.
- O painel de confirmação mostra quem está **desconectado**.
- A partida **espera** os desconectados. Se alguém demorar para voltar, o dono pode tocar em **SEGUIR SEM ELE**: na escrita, o jogador fica sem definição na rodada; na votação, fica sem voto. Ele continua na partida e joga normalmente quando voltar.
- O dono pode **remover** um jogador durante a partida. Os pontos dele deixam de aparecer no placar.
- Se a partida ficar com **menos de 3 jogadores**, ela é encerrada e vai direto para o resultado final com os pontos até ali.
- Se o **dono** ficar desconectado por mais de 30 segundos, o papel de dono passa automaticamente para o próximo jogador, pela ordem de entrada. Se o dono original voltar, ele recupera o papel.

### Fim da partida

- O dono pode **ENCERRAR A PARTIDA** a qualquer momento; o jogo vai direto para o resultado final.
- No resultado final, o dono pode tocar em **JOGAR DE NOVO**: a mesma sala e os mesmos jogadores começam uma partida nova, com pontos zerados e palavras que ainda não saíram naquela sala.
- Uma sala sem atividade por **24 horas** é apagada.

---

## 3. Visão geral de uma rodada

Cada rodada tem quatro fases, sempre nesta ordem:

1. **Palavra:** a palavra da rodada é mostrada a todos.
2. **Escrita:** cada jogador escreve, em segredo, uma definição para a palavra.
3. **Votação:** as definições dos jogadores e a verdadeira aparecem embaralhadas, e cada jogador vota, em segredo, na que acha que é a verdadeira.
4. **Revelação e pontos:** mostra-se quem votou em quê, quem escreveu cada definição e qual era a verdadeira. Os pontos da rodada são somados ao placar.

Todos os jogadores participam de todas as fases. Não existe "vez" de um jogador só.

---

## 4. A palavra

- A palavra é **sorteada** do banco. Ninguém escolhe a palavra para favorecer ou prejudicar um jogador.
- Todos veem a **mesma palavra**, escrita com a grafia correta.
- Uma palavra **nunca se repete** na mesma partida. Na mesma sala, ao "JOGAR DE NOVO", as palavras que já saíram também não voltam, até todas terem saído. Uma sala nova começa sem essa memória.
- Só a palavra é mostrada: não aparece a classe gramatical (substantivo, verbo, adjetivo...), a origem nem qualquer dica.
- Se algum jogador **já conhece** a palavra, ele não conta para ninguém. Ele pode escrever a definição que quiser, inclusive uma parecida com a verdadeira (ver seção 8).

---

## 5. Escrevendo a definição

- Cada jogador escreve **uma definição** para a palavra, em segredo.
- **Não há tempo limite** para escrever.
- A escrita é **secreta**. Ninguém pode olhar o que os outros estão escrevendo. Comentar, provocar e fazer cara de suspense é permitido; contar o que escreveu, não.
- A definição deve parecer um **verbete de dicionário**: uma frase curta que explica o que a palavra significa. Exemplos de bons formatos:
  - "VASILHA DE BARRO USADA PARA GUARDAR ÁGUA"
  - "PESSOA QUE NÃO GOSTA DE TRABALHAR"
  - "ATO DE MEXER A TERRA ANTES DO PLANTIO"
- A definição deve ter **até 120 caracteres** e não pode ficar em branco. Só fica sem definição quem estiver desconectado e o dono decidir seguir sem ele.
- Quando termina, o jogador **confirma** a definição. Depois de confirmada, ela **não pode ser mudada**.
- O **painel de confirmação** mostra a todos quem já confirmou e quem ainda está escrevendo.
- A votação começa **automaticamente quando todos tiverem confirmado**.
- Vale tudo para enganar: escrever sério, imitar o estilo de dicionário, usar palavras difíceis, inventar contexto histórico ou regional. Só não vale **escrever o nome de um jogador** nem algo que entregue de quem é a definição.

### Estratégias comuns (não são regras)

- Tentar adivinhar o significado pelo som ou por palavras parecidas.
- Escrever "no estilo de dicionário": frases específicas, com detalhes como "usado para", "geralmente", "da região de".
- Escrever algo diferente do que os outros provavelmente vão escrever, para não dividir votos.

---

## 6. A cédula de votação

- A cédula reúne as **definições dos jogadores** (uma por jogador) e **a definição verdadeira**.
- Com 3 jogadores, por exemplo, a cédula tem **4 opções**: 3 dos jogadores e 1 verdadeira.
- As opções aparecem **em ordem embaralhada** e são identificadas por **letras** (A, B, C...). A posição da verdadeira muda a cada rodada.

### Padronização das definições

Para que ninguém descubra de quem é cada definição pela forma de escrever, **todas as definições aparecem do mesmo jeito**:

- **todas as letras em maiúsculas**, inclusive a verdadeira;
- **sem ponto final** nem outro sinal de pontuação no fim;
- espaços repetidos, e espaços no começo e no fim, são removidos;
- todas usam a **mesma fonte e o mesmo tamanho**, sempre em maiúsculas, para que o desenho das letras não dê pistas.

O **conteúdo** das definições não é alterado: as palavras escolhidas, a ordem e os eventuais erros de digitação continuam como o jogador escreveu. A definição verdadeira também é escrita de forma simples, no mesmo tamanho das outras, para não se destacar.

### Definições repetidas

- Se dois ou mais jogadores escreverem **exatamente a mesma definição** (sem diferenciar maiúsculas e acentos), ela aparece **uma vez só** na cédula. Cada voto que ela receber dá ponto **a todos os autores**.
- Definições **parecidas, mas não iguais**, aparecem separadas.
- Se a definição de um jogador for **exatamente igual à verdadeira**, ela aparece uma vez só e conta como a verdadeira: quem votar nela ganha 2 pontos, e o autor não ganha pontos por esses votos. O autor não pode votar nela, como em qualquer definição sua.
- Um jogador nunca pode votar numa opção da qual é autor, mesmo que ela tenha sido escrita também por outra pessoa.

---

## 7. Votação

- Cada jogador vota em **uma única definição**: a que ele acha que é a **verdadeira**.
- **Não é permitido votar na própria definição.** Ela aparece na cédula do jogador, mas bloqueada.
- O voto é **secreto**. Depois de confirmado, **não pode ser mudado**.
- **Não há tempo limite** para votar.
- O **painel de confirmação** mostra a todos quem já votou e quem ainda falta, sem mostrar em quem votou.
- A revelação começa **automaticamente quando todos tiverem votado**.
- É permitido comentar e tentar convencer os outros durante a votação ("essa aí é a sua, com certeza"), inclusive blefando. Só não vale mostrar a própria tela de voto.
- Cada um vota como quiser. Votar numa definição que se sabe falsa é permitido, ainda que só dê ponto ao autor dela.

---

## 8. Quando alguém escreve o significado certo

Às vezes um jogador conhece a palavra ou adivinha o significado e escreve algo muito parecido com a definição verdadeira.

- **Não há pontuação especial** por isso. O jogo não tenta comparar a definição do jogador com a verdadeira.
- A definição do jogador entra na cédula **normalmente**, como qualquer outra. Os votos que ela receber valem **1 ponto** para ele, como em qualquer definição de jogador.
- Isso pode deixar duas opções parecidas na cédula. Faz parte do jogo: os outros jogadores precisam decidir qual delas é a "oficial".

---

## 9. Pontuação

| Situação | Pontos |
|---|---|
| Votou na definição verdadeira | **2** para quem votou |
| Cada voto que a sua definição recebe de outro jogador | **1** para o autor da definição |
| Votou na definição de outro jogador | 0 para quem votou (1 para o autor) |

- Os pontos se somam. Exemplo: quem vota na verdadeira e ainda recebe um voto na própria definição faz **3 pontos** na rodada.
- Não existem pontos negativos.
- Em uma rodada, o máximo que um jogador pode fazer é **2 + (número de outros jogadores)**: votar na verdadeira e receber o voto de todos os outros. Com 3 jogadores, isso dá 4 pontos.
- Se ninguém votar na verdadeira, ninguém ganha os 2 pontos daquela rodada; só contam os votos recebidos.

---

## 10. Revelação

A revelação acontece nesta ordem, para criar suspense:

1. **Votos:** para cada definição da cédula, aparecem os votos que ela recebeu (quem votou nela).
2. **Autores e verdadeira, juntos:** cada definição falsa mostra quem a escreveu e, ao mesmo tempo, a verdadeira é destacada, com a classe gramatical da palavra (substantivo, verbo...) como curiosidade. As duas coisas aparecem juntas porque, revelados os autores, a definição que sobra sem autor já entrega a verdadeira.
3. **Pontos da rodada:** cada jogador vê quantos pontos ganhou e por quê.
4. **Placar:** o placar geral é atualizado.

---

## 11. Partida e vitória

- Antes de começar, escolhe-se o **número de rodadas** da partida: **5** (curta), **15** (média) ou **30** (longa). Cada rodada usa uma palavra.
- Ao fim da última rodada, **vence quem tiver mais pontos**.
- **Empate no total de pontos:** vence, entre os empatados, quem tiver **votado na definição verdadeira mais vezes**. Se o empate continuar, vence quem **enganou mais vezes** (recebeu mais votos no total). Se ainda assim houver empate, a vitória é **dividida**.

---

## 12. Conduta

- Ninguém pode olhar a tela ou o papel dos outros enquanto escrevem ou votam.
- Ninguém pode revelar de quem é uma definição antes da revelação. Blefar sobre isso ("essa é a minha", "essa não é minha") é permitido e faz parte do jogo.
- Quem conhece a definição verdadeira não pode contá-la aos outros.

---

## 13. Exemplo de rodada (3 jogadores)

Ana, Bruno e Carla jogam. A palavra é **ALMOTOLIA**.

**Escrita** (cada um confirma quando termina; quando os três confirmam, abre a votação):
- Ana escreve: "conjunto de peças de roupa usadas em festas."
- Bruno escreve: "Uma das formas de engessar a parede"
- Carla escreve: "árvore de madeira escura do litoral"

**Cédula (padronizada e embaralhada):**
- A. UMA DAS FORMAS DE ENGESSAR A PAREDE *(Bruno)*
- B. VASILHA DE BICO COMPRIDO USADA PARA PÔR ÓLEO EM PEÇAS E MECANISMOS *(verdadeira)*
- C. CONJUNTO DE PEÇAS DE ROUPA USADAS EM FESTAS *(Ana)*
- D. ÁRVORE DE MADEIRA ESCURA DO LITORAL *(Carla)*

**Votação:**
- Ana vota em A (de Bruno).
- Bruno vota em B (a verdadeira).
- Carla vota em C (de Ana).

**Pontos da rodada:**
- Ana: 1 (recebeu o voto de Carla).
- Bruno: 2 (votou na verdadeira) + 1 (recebeu o voto de Ana) = **3**.
- Carla: 0.

---

## 14. Resumo para implementação

```
Estado da partida
  jogadores[]: { id, nome, pontos, acertos, enganados }
  totalRodadas: 5 | 15 | 30
  rodada: número
  palavrasUsadas: conjunto de ids

RODADA
  palavra = sortear do banco, sem repetir palavrasUsadas
  ESCRITA (sem tempo): cada jogador envia texto não vazio (até 120 caracteres)
      painel mostra quem já confirmou; quando todos confirmam -> VOTAÇÃO
  CÉDULA:
      opcoes = definições dos jogadores (padronizadas, iguais agrupadas) + verdadeira
      padronizar = MAIÚSCULAS, sem pontuação final, espaços normalizados
      embaralhar, rotular A, B, C...
  VOTAÇÃO (sem tempo): cada jogador vota em 1 opção que não seja sua
      painel mostra quem já votou; quando todos votam -> REVELAÇÃO
  PONTOS:
      voto na verdadeira: +2 para quem votou (acertos + 1)
      voto em definição de jogador: +1 para cada autor dela (enganados + 1)
  REVELAÇÃO: votos; autores e verdadeira juntos; pontos; placar
  se rodada == totalRodadas: FIM
  senão: rodada + 1

FIM
  vencedor = maior pontuação
  empate: mais acertos; depois mais votos recebidos; depois vitória dividida
```

---

## 15. Decisões tomadas onde o vídeo não deixou claro

Estas regras foram definidas por bom senso ou combinadas depois e podem ser revistas:

1. **Sem definição falsa extra:** a cédula tem só as definições dos jogadores e a verdadeira. *(combinado)*
2. **Sem pontuação por escrever o significado certo:** a definição entra na cédula como qualquer outra. *(combinado)*
3. **Padronização total da cédula:** tudo em maiúsculas, sem pontuação final, com a mesma fonte. *(combinado)*
4. **Sem tempo para escrever nem para votar;** cada fase avança quando todos confirmam, com painel mostrando quem já fez. *(combinado)*
5. **Número de rodadas escolhido antes da partida: 5, 15 ou 30.** *(combinado)*
6. **Erros de digitação não são corrigidos**, para não mudar o conteúdo escrito pelo jogador.
7. **Definições idênticas** aparecem uma vez e dão ponto a todos os autores.
8. **Limite de 120 caracteres** por definição, e ela não pode ficar em branco.
9. **Desempate** por votos na verdadeira, depois por votos recebidos, depois vitória dividida.
10. **Mínimo de 3 jogadores**, porque com 2 cada um só poderia receber um voto e o blefe perde a graça.
11. **Online, só no celular, com sala por código**, usando Firebase. *(combinado)*
12. **Máximo de 10 jogadores**, com o texto da cédula se adaptando ao número de opções. *(combinado)*
13. **Nome + avatar único**, com 12 avatares (9 existentes e 3 novos). *(combinado)*
14. **Dono da sala** escolhe as rodadas, começa a partida e avança a revelação. *(combinado)*
15. **Sem ajudas nem poderes.** *(combinado)*
16. **Celular em pé, layout fluido.** *(combinado)*
17. **Entrada só antes de começar;** depois, só reconexão de quem já estava.
18. **Reconexão automática** pelo próprio celular, ou pelo código + mesmo nome em outro aparelho.
19. **SEGUIR SEM ELE:** o dono pode destravar uma fase quando alguém cair.
20. **Dono substituto** se o dono cair por mais de 30 segundos.
21. **Partida encerrada** se ficar com menos de 3 jogadores.
22. **Definição igual à verdadeira** conta como a verdadeira, sem ponto para o autor.
23. **Nome com até 12 caracteres**, sem nomes repetidos na sala.
24. **Sala apagada** depois de 24 horas sem atividade.
