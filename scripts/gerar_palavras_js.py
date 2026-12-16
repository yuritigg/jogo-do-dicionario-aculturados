"""Converte palavras/palavras.csv em js/palavras.js, o arquivo que o site lê.

Rode sempre que editar o CSV (depois de conferir com validar_palavras.py):
    python3 scripts/gerar_palavras_js.py
"""

import csv
import hashlib
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CSV = RAIZ / "palavras" / "palavras.csv"
SAIDA = RAIZ / "js" / "palavras.js"


def main() -> None:
    palavras = []
    with CSV.open(encoding="utf-8-sig", newline="") as f:
        for linha in csv.DictReader(f):
            palavra = linha["palavra"].strip()
            # id estável: muda só se a palavra mudar
            pid = hashlib.sha1(palavra.lower().encode("utf-8")).hexdigest()[:10]
            palavras.append({
                "id": pid,
                "palavra": palavra,
                "classe": linha["classe"].strip(),
                "tema": linha["tema"].strip(),
                "definicao": linha["definicao"].strip(),
            })
    js = (
        "// Arquivo gerado por scripts/gerar_palavras_js.py a partir de palavras/palavras.csv.\n"
        "// Não edite à mão: edite o CSV e rode o script de novo.\n"
        "window.PALAVRAS = "
        + json.dumps(palavras, ensure_ascii=False, indent=0)
        + ";\n"
    )
    SAIDA.write_text(js, encoding="utf-8")
    print(f"{len(palavras)} palavras gravadas em {SAIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
