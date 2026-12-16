# DICIONÁRIO PARALELO · ACULTURADOS

Jogo de blefe com palavras do canal **Aculturados**. Aparece uma palavra estranha, cada jogador inventa uma definição falsa e todos tentam descobrir qual é a verdadeira. Cada um joga no **próprio celular**, todos na mesma **sala online**, que se entra por um código de 4 letras.

- Regras completas: [`docs/regras.md`](docs/regras.md)
- Telas e fluxo: [`docs/escopo.md`](docs/escopo.md)
- Identidade visual: [`docs/visual.md`](docs/visual.md)
- Banco de palavras: [`docs/banco-de-palavras.md`](docs/banco-de-palavras.md)

## Como abrir

O jogo é um site estático (HTML, CSS e JavaScript puros), sem servidor próprio e sem login.

- **Para experimentar agora (modo local):** baixe o repositório (**Code → Download ZIP**), descompacte e abra o `index.html` no navegador. Enquanto o Firebase não estiver configurado, o jogo abre no **modo local**: cada aba do mesmo navegador vira um jogador. Serve para conhecer as telas, mas não para jogar em celulares diferentes.
  - Dica: o modo local funciona melhor servido por um servidor simples do que abrindo o arquivo direto. Na pasta do jogo, rode `python3 -m http.server 8000` e abra `http://localhost:8000`.
- **Para jogar de verdade, em celulares diferentes:** configure o Firebase (abaixo) e publique o site.

## Configurar o Firebase (uma vez só, uns 10 minutos)

O Firebase é um serviço gratuito do Google que guarda as salas e avisa os celulares em tempo real. O plano gratuito (Spark) sobra para este jogo.

1. Entre em <https://console.firebase.google.com> com uma conta Google e clique em **Criar um projeto**. Dê um nome (por exemplo `dicionario-paralelo`). O Google Analytics pode ficar desligado.
2. **Login anônimo** (os jogadores não criam conta; isso só identifica cada celular):
   - no menu, **Criação → Authentication → Vamos começar**;
   - na aba **Método de login**, escolha **Anônimo**, ative e salve.
3. **Banco de dados:**
   - no menu, **Criação → Realtime Database → Criar banco de dados**;
   - escolha o local (por exemplo `us-central1`) e comece no **modo bloqueado**;
   - na aba **Regras**, apague tudo, cole o conteúdo do arquivo [`database.rules.json`](database.rules.json) deste repositório e clique em **Publicar**.
4. **Ligar o site ao projeto:**
   - na página inicial do projeto, clique no ícone **</>** (Web), dê um apelido e registre o app (não precisa marcar o Hosting);
   - o console mostra um bloco `const firebaseConfig = { ... }`;
   - abra o arquivo [`js/firebase-config.js`](js/firebase-config.js) e troque `window.FIREBASE_CONFIG = null;` por `window.FIREBASE_CONFIG = { ... };`, com o que está entre as chaves. Confira se o campo `databaseURL` está lá (se não estiver, copie o endereço que aparece no topo da página do Realtime Database).
5. Publique o site (abaixo). Pronto: ao abrir o jogo, o aviso de "MODO LOCAL" some da tela inicial.

Os dados do `firebaseConfig` não são senhas: eles ficam visíveis no site de qualquer jeito. Quem protege o banco são as regras do passo 3.

## Como publicar

### GitHub Pages
1. Junte o trabalho na branch `main` (por exemplo, aprovando o pull request).
2. No GitHub, vá em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve.
3. Em alguns minutos o jogo fica em `https://yuritigg.github.io/jogo-do-dicionario-aculturados/`.

### Vercel
1. Em <https://vercel.com>, **Add New → Project**, importe o repositório.
2. Em **Framework Preset**, escolha **Other**. Não há comando de build. Clique em **Deploy**.

### Firebase Hosting (opcional)
O arquivo `firebase.json` já está pronto. Com a [Firebase CLI](https://firebase.google.com/docs/cli) instalada: `firebase deploy --only hosting,database`. Isso também publica as regras do banco.

## Como jogar

1. Um jogador toca em **CRIAR SALA** e passa o código (ou o link, pelo botão **COMPARTILHAR**) para os outros.
2. Os outros tocam em **ENTRAR NUMA SALA**, digitam o código, o nome e escolhem um avatar.
3. Com 3 a 10 jogadores, o dono da sala escolhe 5, 15 ou 30 rodadas e toca em **COMEÇAR**.
4. Se um celular fechar, é só abrir o jogo de novo: ele volta para a partida. Em outro aparelho, entre com o código e toque em **SOU DESSA PARTIDA**.

## Estrutura

| Pasta / arquivo | O que tem |
|---|---|
| `index.html` | Página do jogo |
| `css/estilo.css`, `css/fontes.css` | Visual, animações e fontes (`css/estilo-base.css` é o original do Esquema de Pirâmide, só como referência) |
| `js/logica.js` | Regras do jogo: cédula, pontos, desempate, dono da sala. Sem nada de interface |
| `js/sala.js` | A sala online: entrar, sair, fases da partida (o celular do dono faz as contas) |
| `js/transporte.js` | Conexão com o Firebase, ou com o banco simulado do modo local |
| `js/app.js` | Telas e animações |
| `js/palavras.js` | Palavras no formato do site (gerado a partir do CSV) |
| `js/firebase-config.js` | Configuração do Firebase (preencha uma vez) |
| `js/vendor/firebase-sdk.js` | Partes do Firebase que o jogo usa, num arquivo só |
| `palavras/palavras.csv` | Banco de palavras (é aqui que se edita) |
| `database.rules.json` | Regras de segurança do banco do Firebase |
| `assets/` | Logo, avatares, adesivos e fundos |
| `fontes/` | Fontes, guardadas junto com o site |
| `docs/` | Regras, escopo, identidade visual e guia do banco de palavras |
| `scripts/` | Conferência e conversão das palavras; geração do `firebase-sdk.js` |
| `testes/` | Testes das regras e testes de navegador |

## Editando as palavras

1. Edite `palavras/palavras.csv` (no Google Planilhas ou no Excel; veja o guia em [`docs/banco-de-palavras.md`](docs/banco-de-palavras.md)).
2. Confira o arquivo:
   ```bash
   python3 scripts/validar_palavras.py
   ```
3. Atualize o arquivo que o site lê:
   ```bash
   python3 scripts/gerar_palavras_js.py
   ```
4. Publique de novo (no GitHub Pages e na Vercel, basta enviar o commit).

## Testes

Regras do jogo (só precisa do Node.js):
```bash
node --test testes/*.test.js
```

Testes de navegador (precisam do Playwright: `npm install` e `npx playwright install chromium`). Com o site servido em `http://localhost:8765` (`python3 -m http.server 8765`):
```bash
node testes/e2e/partida.js     # partida completa de 5 rodadas com 3 jogadores, com fotos de cada tela
node testes/e2e/casos.js       # queda e volta, seguir sem ele, dono que cai, remover, encerrar, jogar de novo, sala cheia, 10 jogadores
```

Modo online, contra o emulador do Firebase (precisa da Firebase CLI e de Java):
```bash
firebase emulators:start --only database,auth --project demo-dicionario
node testes/e2e/firebase.js
```

## Manutenção do banco

Salas sem uso há mais de 24 horas são tratadas como inexistentes e o código delas pode ser reaproveitado, mas os dados antigos continuam guardados até alguém criar uma sala com o mesmo código. Cada sala ocupa poucos KB, então isso não pesa no plano gratuito. Se quiser limpar tudo de vez em quando, no console do Firebase abra o **Realtime Database**, passe o mouse sobre o nó `salas` e clique no **X** (isso apaga também salas em andamento).
