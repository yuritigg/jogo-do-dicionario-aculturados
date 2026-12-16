# Banco de palavras

Todas as palavras do jogo ficam num único arquivo: **`palavras/palavras.csv`**. Para adicionar, corrigir ou apagar palavras, basta editar esse arquivo. O site não tem tela de edição.

O arquivo já vem com **448 palavras**, que podem ser mantidas, corrigidas, trocadas ou apagadas. Isso dá para 14 partidas de 30 rodadas, ou 89 partidas de 5 rodadas, sem repetir palavra.

As 204 palavras mais novas foram conferidas uma a uma no Caldas Aulete e no Michaelis; a tabela com os links está em [`docs/conferencia-palavras-novas.md`](conferencia-palavras-novas.md).

## Formato do arquivo

Cada linha é uma palavra, com 4 colunas nesta ordem:

| Coluna | O que vai nela | Exemplo |
|---|---|---|
| `palavra` | A palavra, toda em minúsculas, com acentos. Palavras compostas usam hífen. | `almotolia` |
| `classe` | `substantivo`, `verbo`, `adjetivo` ou `advérbio` | `substantivo` |
| `tema` | Um dos temas da lista abaixo, escrito igual | `Objetos e ferramentas` |
| `definicao` | A definição verdadeira, até 120 caracteres, sem ponto final | `Vasilha de bico comprido usada para pôr óleo em peças e mecanismos` |

A primeira linha do arquivo é o cabeçalho e não pode ser alterada.

A **classe** e o **tema** não aparecem antes da votação (não são dicas). Eles aparecem só na revelação, como curiosidade, junto com a definição verdadeira.

### Jeito mais fácil de editar

1. Abra o `palavras.csv` no Google Planilhas ou no Excel. Cada coluna vira uma coluna da planilha.
2. Escreva as palavras normalmente, uma por linha.
3. Exporte ou salve como **CSV (separado por vírgulas), em UTF-8**. No Google Planilhas: *Arquivo → Fazer download → Valores separados por vírgula (.csv)*.
4. Substitua o arquivo `palavras/palavras.csv` pelo novo.

Se for editar o arquivo direto num editor de texto: qualquer campo que tenha **vírgula** precisa ficar **entre aspas**, por exemplo `"Fantasma, assombração"`. A planilha faz isso sozinha.

### Depois de editar

```bash
python3 scripts/validar_palavras.py
python3 scripts/gerar_palavras_js.py
```

O primeiro confere o arquivo e mostra os erros com o número da linha. O segundo gera `js/palavras.js`, que é o arquivo que o site lê. Sem rodar o segundo, o site continua com as palavras antigas.

## Temas

Use exatamente um destes nomes:

- Objetos e ferramentas
- Casa e construção
- Comidas e bebidas
- Roupas e acessórios
- Bichos
- Plantas
- Pessoas
- Corpo
- Ações
- Qualidades
- Confusão e conversa
- Festas e diversão
- Crenças e costumes
- Transportes
- Lugares e natureza

Para criar um tema novo, é preciso adicioná-lo também na lista do script de conferência (`scripts/validar_palavras.py`).

## Como escolher uma boa palavra

- **Existe de verdade** e está nos dicionários (Houaiss, Aulete, Michaelis). Não vale palavra inventada nem gíria de um grupo pequeno.
- **Quase ninguém conhece.** Se metade das pessoas sabe o significado, a rodada perde a graça. Teste perguntando a duas ou três pessoas.
- **O som não entrega o significado.** "Defenestrar" funciona porque ninguém imagina "jogar pela janela". Evite palavras que são claramente derivadas de outra conhecida (por exemplo, "abrunheiro" entrega "abrunho").
- **Dá vontade de inventar.** Palavras com som engraçado ou curioso rendem as melhores definições falsas.
- **Uma palavra só.** Sem expressões de várias palavras (use hífen nas compostas, como `ora-pro-nóbis`).
- **Sem palavrões e sem ofensas** a grupos de pessoas. Palavras que hoje são usadas para xingar mulheres ou minorias foram deixadas de fora.

## Como escrever a definição verdadeira

A definição verdadeira precisa se misturar com as definições inventadas pelos jogadores. Por isso:

- **Curta e simples:** uma frase, de preferência **entre 35 e 90 caracteres**, que é o tamanho que os jogadores costumam escrever. O limite é 120, igual ao dos jogadores.
- **Sem ponto final.** O jogo mostra todas as definições em maiúsculas e sem pontuação no fim.
- **Escreva como um jogador escreveria:** "Vasilha de barro usada para guardar água", e não "Recipiente cerâmico destinado ao armazenamento de líquidos".
- **Não use a própria palavra** nem palavras da mesma família na definição.
- **Um só significado.** Se a palavra tem vários, escolha o mais curioso e escreva só ele.
- Evite detalhes que só um dicionário teria (datas, nomes científicos, "do latim..."). Isso entrega a verdadeira.

## Itens que podem gerar discussão

Estas palavras foram mantidas, mas vale ficar de olho:

**Palavras tiradas por serem fáceis demais (dezembro de 2026):** cutelo, zarabatana, alforje, guizo, manopla, tacacá, garapa, gibão, polaina, carapuça, ariranha, mutuca, jurubeba, ora-pro-nóbis, mequetrefe, casmurro, pau-d'água, pachorra, buço, úvula, zanzar, bafafá, escarcéu, cacareco, borocoxô, chinfrim, mixuruca, furdunço, saveiro, cafundó.

**Podem ser conhecidas por parte do grupo** (a rodada fica fácil para quem conhece):
- pindaíba, fuxico, tiririca, paiol, lábaro (do Hino Nacional), moringa, xaxim, almofariz, alpendre, bodoque, taioba, quibebe.
- Muitas palavras são **regionais**: são raras no Sudeste e comuns no Nordeste ou no Sul (por exemplo, jacá, urupema, fifó, mungunzá, bochincho, mocó, tabaréu). Num grupo de uma região, vale apagar as palavras de lá.

**Têm mais de um significado** (a definição escolhida é só uma delas):
- enxerga (também é forma do verbo enxergar), bruaca (também é xingamento para mulher; usamos o sentido de saco de couro), azêmola, traquitana, jaez (também "tipo, espécie"), forrobodó (também "confusão"), grimpa (também "cata-vento"), sapecar (também "dar de repente", como em "sapecar um beijo").

**Definições que variam entre dicionários:**
- tamoeiro, escarpim (em Portugal é sapato leve e baixo; no Brasil virou o "scarpin" de salto), cafua, mungunzá (em parte do país é o nome da canjica; em outra parte, de um prato salgado), maniçoba.

**Palavras novas que merecem atenção:**
- Podem ser conhecidas por parte do grupo: rabeca, carpideira, cagaita, mangaba, urucubaca, ex-voto, boitatá, jongo, piparote, cocorote, bilboquê, camafeu, berloque, tricórnio, enxó, bateia.
- Regionais: xinxim (BA), cuxá (MA), tiquira (Norte), regatão (Amazônia), coxilha e sanga (Sul), alamoa (Fernando de Noronha), igapó (Amazônia), xerém (Nordeste).
- Escolhemos um sentido entre vários: grosa (doze dúzias, e não a lima), trincha (ferramenta de arrancar pregos, e não o pincel), almofadinha (homem arrumado demais), aguada (lugar onde navios pegam água), chanfana (guisado de miúdos; em Portugal é ensopado de cabra). A tabela de conferência lista os outros sentidos.

**Podem ficar desatualizadas:** nenhuma depende de fatos que mudam com o tempo. Só o sentido de gírias como borocoxô e mixuruca pode mudar com os anos.
