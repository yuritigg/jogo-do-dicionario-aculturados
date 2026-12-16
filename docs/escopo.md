# Escopo do site: DICIONÁRIO PARALELO · ACULTURADOS

## O que é

- Um site para jogar **no celular**, cada jogador no seu, todos na **mesma sala online**, que se entra por um **código de 4 letras** ou por um link.
- Feito em HTML, CSS e JavaScript puros. Não tem servidor próprio nem login.
- A sala fica guardada no **Firebase Realtime Database**, um serviço gratuito do Google, que repassa em tempo real o que cada celular faz. O site em si é estático e pode ser publicado de graça no **GitHub Pages** ou na **Vercel**.
- Precisa de **internet** durante a partida.
- As palavras vêm de `palavras/palavras.csv`. Um script converte o CSV para o formato que o site lê (`js/palavras.js`).
- Cada celular **lembra quem é o jogador e em que sala está**. Se a página fechar, ao abrir de novo o jogador volta para o ponto em que a partida está.
- As regras ficam em `js/logica.js`, sem nada de interface e com testes automatizados. As telas ficam em `js/app.js`. A conexão com a sala fica separada em `js/sala.js`, com duas versões: a do Firebase (para jogar de verdade) e uma **local**, que simula a sala dentro do próprio navegador, usada nos testes automáticos e para experimentar o jogo sem configurar o Firebase.

## Quem faz o quê na partida

- **Cada celular** mostra as telas e envia só o que o próprio jogador faz: entrar, escrever, votar.
- **O celular do dono da sala** é quem faz as contas da partida: sorteia a palavra, monta e embaralha a cédula, conta os votos e os pontos, e avança as fases. Os outros celulares só mostram o resultado. Se o dono cair, outro celular assume esse papel (ver regras, seção 2.1).
- A **definição verdadeira** não aparece em nenhuma tela antes da revelação. Quem quiser trapacear consegue procurar a palavra no dicionário (ou no código do site), como em qualquer jogo entre amigos; o jogo não tenta impedir isso.

## Fluxo das telas

```
Tela inicial ──> Como jogar
   │      │
   │      └─> Entrar na sala (código) ──┐
   │                                     v
   └─> Criar sala ───────────────> Quem é você? (nome + avatar)
                                         │
                                         v
                                   Sala de espera
                                         │  dono toca COMEÇAR (3 a 10 jogadores)
                                         v
              ┌──────────────────> Escrita (palavra + definição)
              │                          │  todos confirmaram
              │                          v
              │                    Votação (cédula)
              │                          │  todos votaram
              │                          v
              │                    Revelação, passo a passo (dono toca PRÓXIMO)
              │                     1. votos  2. autores + verdadeira  3. pontos
              │                          │
              │                          v
              └── PRÓXIMA RODADA ── Placar
                                         │  última rodada, ou dono encerrou
                                         v
                                   Resultado final ──> JOGAR DE NOVO (volta à Sala de espera)
                                                  └──> SAIR (volta à Tela inicial)
```

## As telas, na ordem da partida

Todas as telas são para **celular em pé**. Os botões têm pelo menos 52 px de altura. Cada troca de tela tem a folha de caderno saindo voando e a nova sendo colada.

### 1. Tela inicial
- **Fundo:** armários azuis.
- **Centro:** o nome **DICIONÁRIO PARALELO** em letras recortadas caindo uma a uma, com a **logo Aculturados logo abaixo**.
- **Decoração:** adesivos nas bordas (C gótico, mão de rock, aviãozinho, estrelas), com "pop" e flutuação.
- **Botões:**
  - **CRIAR SALA**: leva à tela 4 (Quem é você?) e, ao confirmar, cria a sala;
  - **ENTRAR NUMA SALA**: leva à tela 3;
  - **COMO JOGAR**: leva à tela 2;
  - **VOLTAR PARA A SALA KBZT**: só aparece se este celular estava numa sala que ainda existe. Leva direto para o ponto em que a partida está.
- Se o jogo foi aberto por um **link de convite**, pula esta tela e vai direto para a tela 4, com o código já preenchido.

### 2. Como jogar
- Folhas de caderno, avançando com setas **ANTERIOR** e **PRÓXIMA**:
  1. o objetivo;
  2. escrever uma definição que engane;
  3. votar na verdadeira;
  4. pontos: +2 por acertar, +1 por cada voto recebido;
  5. a sala e o dono da sala.
- Botão **VOLTAR**, que retorna para onde o jogador estava (tela inicial ou menu da partida).

### 3. Entrar na sala
- Título **QUAL É A SALA?**
- Campo para o **código de 4 letras**, em letras grandes, que vira maiúscula sozinho.
- Botão **CONTINUAR** (liberado com 4 letras) e **VOLTAR**.
- **Avisos**, em etiqueta vermelha, sem sair da tela:
  - "SALA NÃO ENCONTRADA";
  - "SALA CHEIA" (já tem 10 jogadores);
  - "A PARTIDA JÁ COMEÇOU": neste caso aparece o botão **SOU DESSA PARTIDA**, que leva à tela 4 em modo de reconexão.

### 4. Quem é você?
- Título **QUEM É VOCÊ?** e a linha "SALA KBZT".
- **Nome:** campo de até 12 caracteres.
- **Avatar:** grade com os **12 avatares** em cartões. O escolhido ganha um círculo de caneta. Os que outros jogadores da sala já pegaram ficam acinzentados e riscados.
- Botão **ENTRAR** (ou **CRIAR SALA**, se veio do botão de criar), liberado com nome e avatar escolhidos.
- **Avisos:** "ESSE NOME JÁ ESTÁ NA SALA", "ESSE AVATAR ACABOU DE SER ESCOLHIDO".
- **Modo de reconexão** (partida em andamento): em vez da grade de avatares, aparece a lista dos jogadores **desconectados** da partida. O jogador toca no próprio nome e em **VOLTAR PARA A PARTIDA**.

### 5. Sala de espera
- **Fundo:** armários azuis.
- **Topo:** o **código da sala** em letras recortadas, numa etiqueta presa com fita, com os botões **COMPARTILHAR** e **COPIAR LINK**.
- **Lista de jogadores:** avatar, nome e, no dono, a coroa por cima da foto. Quem acabou de entrar aparece com "pop". Contador "4 DE 10".
- **Número de rodadas:** três botões **5**, **15** e **30**.
  - O dono escolhe; o padrão é 15.
  - Os outros veem a escolha, sem poder mudar.
- **Para o dono:**
  - um **X** ao lado de cada jogador, para remover (pede confirmação);
  - botão **COMEÇAR**, liberado com 3 jogadores ou mais. Com menos, aparece "FALTAM 2 JOGADORES".
- **Para os outros:** "ESPERANDO ANA COMEÇAR".
- Botão **SAIR DA SALA** (pede confirmação). Se o dono sair, o próximo jogador vira dono.

### 6. Escrita
- **Abertura da rodada:** a linha "RODADA 3 DE 15" e a **palavra** caindo em letras recortadas, grande. A palavra fica no alto da tela durante toda a fase e é o único título da tela (a folha de escrita não tem título, para não confundir com a palavra).
- **Campo de escrita:** tira de papel pautado; o texto aparece em maiúsculas enquanto o jogador digita, com o contador "47/120".
- Botão **CONFIRMAR**, liberado com pelo menos 3 caracteres. Pede confirmação rápida no próprio botão ("CONFIRMAR? NÃO DÁ PARA MUDAR").
- Depois de confirmar: o campo é trocado pela própria definição, já em maiúsculas, com o carimbo **"ENVIADA"**, e a mensagem "ESPERANDO OS OUTROS".
- **Painel de confirmação** no rodapé: avatares de todos; **"PRONTO"** em quem já confirmou, três pontinhos em quem está escrevendo, **"CAIU"** em quem desconectou.
- **Para o dono:** ao lado de quem caiu, botão **SEGUIR SEM ELE** (pede confirmação).
- Quando todos confirmam, vai sozinho para a tela 7, em todos os celulares.

### 7. Votação
- **Topo:** a palavra (menor) e a pergunta "QUAL É A VERDADEIRA?".
- **Cédula:** cartões de papel com letra recortada (A, B, C...) e a definição em maiúsculas.
  - O texto se adapta: com 4 opções fica em 22 px; com 11, em 15 px. Se não couber, a cédula rola.
  - A definição do próprio jogador aparece cinza, com a etiqueta **"A SUA"**, sem poder tocar.
  - Tocar num cartão o marca com contorno de caneta azul. Dá para trocar antes de confirmar.
- Botão **VOTAR NA B**, que aparece ao escolher. Depois de votar, o voto não muda.
- Depois de votar: o cartão escolhido ganha o carimbo **"SEU VOTO"** e aparece "ESPERANDO OS OUTROS".
- **Painel de confirmação** no rodapé, igual ao da escrita, e o **SEGUIR SEM ELE** para o dono.
- Quando todos votam, vai sozinho para a tela 8.

### 8. Revelação
A mesma cédula da votação, agora revelada **passo a passo**. O dono vê o botão **PRÓXIMO** no rodapé; os outros veem "AGUARDANDO ANA...". Todos os celulares mostram o mesmo passo ao mesmo tempo.

1. **Votos:** as fotos de quem votou "colam" em cada cartão, lado a lado, numa linha só.
2. **Autores e verdadeira, juntos:** cada definição falsa ganha um risco vermelho de caneta e o carimbo **"MENTIRA DE BRUNO"** na mesma linha das fotos dos votos. Ao mesmo tempo, a definição certa ganha o **círculo verde de caneta**, o carimbo **"VERDADEIRA"** e, embaixo, em máquina de escrever, a classe e o tema ("SUBSTANTIVO · OBJETOS E FERRAMENTAS"). Definições iguais de dois jogadores mostram os dois nomes.
3. **Pontos da rodada:** a cédula dá lugar a um cartão por jogador, com as etiquetas que entram como carimbo: **"+2 ACERTOU"** e **"+1 ENGANOU ANA"** (com vários votos: **"+3 ENGANOU 3"** e os nomes embaixo), e o total da rodada. Quem não fez ponto mostra "0". Quem ficou sem definição ou sem voto mostra "FICOU DE FORA".
- No passo 3, o botão do dono vira **VER PLACAR**.

### 9. Placar
- Folha **PLACAR** com a linha "DEPOIS DA RODADA 3 DE 15".
- Lista ordenada por pontos: posição, avatar, nome, total e, em verde, o que ganhou nesta rodada. Quem subiu de posição sobe na lista com animação. O líder ganha a coroa rabiscada.
- **Para o dono:** **PRÓXIMA RODADA** (volta à tela 6 com nova palavra) ou, na última rodada, **VER RESULTADO**.
- **Para os outros:** "AGUARDANDO ANA...".

### 10. Resultado final
- **Fundo:** amarelo, com confete de papel picado e adesivos (coroa e estrelas).
- **Destaque:** avatar do vencedor grande, com a coroa, e o título recortado **CAMPEÃO!** Em empate que não se resolve pelos critérios de desempate, os vencedores aparecem lado a lado e o título vira **CAMPEÕES!**
- **Placar final** em folha de caderno, com pontos, quantas vezes acertou a verdadeira e quantas vezes enganou alguém.
- **Destaques da partida** (curiosidades, em máquina de escrever): "MAIOR MENTIROSO: BRUNO (ENGANOU 9 VEZES)" e "MELHOR DETETIVE: ANA (ACERTOU 6 VEZES)".
- **Botões:**
  - **JOGAR DE NOVO**, só para o dono: todos voltam à sala de espera, com os pontos zerados;
  - **SAIR**, para todos: volta à tela inicial.
- **Crédito**, apagado, no canto inferior direito, só nesta tela: ícone pequeno do Instagram + "Jogo desenvolvido por: Yuri Tiggemann - @ydtiggemann", com link para o perfil.

## Sempre disponível durante a partida

- Botão **MENU**, discreto no canto de cima, nas telas 5 a 9. Abre uma folha com:
  - **COMO JOGAR**;
  - **SAIR DA SALA** (pede confirmação). O jogador vira "desconectado" e pode voltar depois pela tela inicial;
  - só para o dono: **REMOVER JOGADOR** (lista com os jogadores) e **ENCERRAR PARTIDA** (pede confirmação; vai direto ao resultado final com os pontos até ali).
- **Faixa de conexão:** se o celular perder a internet, aparece no topo a faixa "SEM CONEXÃO. TENTANDO DE NOVO..." e os botões ficam travados até voltar.
- **Avisos que levam à tela inicial:** "VOCÊ FOI REMOVIDO DA SALA", "A SALA FOI ENCERRADA" (menos de 3 jogadores, ou sala apagada).
- **Avisos curtos** (etiqueta que entra e sai): "ANA ENTROU", "BRUNO CAIU", "CARLA VOLTOU", "AGORA O DONO É BRUNO".

## Primeiro uso: configurar o Firebase

Antes de publicar, é preciso criar um projeto no Firebase, uma única vez (uns 10 minutos), e colar a configuração em `js/firebase-config.js`. O README vai ter o passo a passo. Sem essa configuração, o site abre no **modo local**, em que é possível testar a partida simulando vários jogadores em abas do mesmo navegador, mas não jogar em celulares diferentes.

## Fora do escopo (por enquanto)

- Jogar sem internet ou em um único aparelho passado de mão em mão.
- Tela compartilhada (TV ou telão) mostrando a partida.
- Entrar numa partida que já começou (só reconectar quem já estava nela).
- Espectadores (pessoas que só assistem).
- Contas, login, ranking entre partidas ou histórico de partidas.
- Chat dentro do jogo.
- Limite de tempo para escrever ou votar.
- Ajudas e poderes.
- Definição falsa extra da produção.
- Pontos por escrever a definição certa.
- Filtro automático de palavrões nas definições.
- Tela para editar palavras: elas são editadas pelo arquivo CSV.
- Sons e música: podem entrar depois, se quiserem.
- Emojis: em nenhum momento.
