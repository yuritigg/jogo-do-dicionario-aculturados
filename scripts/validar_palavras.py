"""Confere o banco de palavras (palavras/palavras.csv).

Uso:
    python3 scripts/validar_palavras.py

Mostra os erros encontrados e quantas palavras existem em cada tema.
"""

import csv
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ARQUIVO = Path(__file__).resolve().parent.parent / "palavras" / "palavras.csv"
COLUNAS = ["palavra", "classe", "tema", "definicao"]
CLASSES = {"substantivo", "verbo", "adjetivo", "advérbio"}
TEMAS = {
    "Objetos e ferramentas",
    "Casa e construção",
    "Comidas e bebidas",
    "Roupas e acessórios",
    "Bichos",
    "Plantas",
    "Pessoas",
    "Corpo",
    "Ações",
    "Confusão e conversa",
    "Qualidades",
    "Festas e diversão",
    "Crenças e costumes",
    "Transportes",
    "Lugares e natureza",
}
LIMITE_DEFINICAO = 120
MINIMO_TOTAL = 90  # 3 partidas de 30 rodadas sem repetir


def sem_acento(texto: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", texto.lower())
        if unicodedata.category(c) != "Mn"
    )


def main() -> int:
    erros = []
    por_tema = Counter()
    vistas = {}

    with ARQUIVO.open(encoding="utf-8-sig", newline="") as f:
        leitor = csv.DictReader(f)
        if leitor.fieldnames != COLUNAS:
            print(f"Cabeçalho errado. Esperado: {','.join(COLUNAS)}")
            return 1

        for num, linha in enumerate(leitor, start=2):
            def erro(msg):
                erros.append(f"Linha {num}: {msg}")

            if None in linha or any(v is None for v in linha.values()):
                erro("número de colunas errado (texto com vírgula precisa ficar entre aspas)")
                continue

            v = {k: x.strip() for k, x in linha.items()}
            palavra, definicao = v["palavra"], v["definicao"]

            for campo in COLUNAS:
                if not v[campo]:
                    erro(f"campo '{campo}' vazio")

            if palavra != palavra.lower():
                erro(f"a palavra '{palavra}' deve estar toda em minúsculas")
            if " " in palavra:
                erro(f"a palavra '{palavra}' deve ser uma só (use hífen se for composta)")

            if v["classe"] not in CLASSES:
                erro(f"classe desconhecida '{v['classe']}' (use: {', '.join(sorted(CLASSES))})")
            if v["tema"] not in TEMAS:
                erro(f"tema desconhecido '{v['tema']}'")

            if len(definicao) > LIMITE_DEFINICAO:
                erro(f"definição com {len(definicao)} caracteres (máximo {LIMITE_DEFINICAO})")
            if definicao and definicao[-1] in ".!?;:,":
                erro("a definição não deve terminar com pontuação")
            raiz = sem_acento(palavra)[:6]
            if len(raiz) >= 5 and raiz in sem_acento(definicao):
                erro(f"a definição parece conter a própria palavra '{palavra}'")

            chave = sem_acento(palavra)
            if chave in vistas:
                erro(f"palavra repetida (igual à da linha {vistas[chave]})")
            else:
                vistas[chave] = num

            por_tema[v["tema"]] += 1

    print("Palavras por tema:")
    for tema in sorted(TEMAS):
        print(f"  {tema:24s} {por_tema[tema]:3d}")
    total = sum(por_tema.values())
    print(f"  {'Total':24s} {total:3d}")
    if total < MINIMO_TOTAL:
        print(f"  Atenção: o recomendado é ter pelo menos {MINIMO_TOTAL} palavras.")

    if erros:
        print(f"\n{len(erros)} erro(s):")
        for e in erros:
            print(f"  - {e}")
        return 1

    print("\nNenhum erro encontrado.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
