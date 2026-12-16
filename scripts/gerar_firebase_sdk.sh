#!/usr/bin/env bash
# Gera js/vendor/firebase-sdk.js: só as partes do Firebase que o jogo usa, num arquivo único,
# para o site não depender de CDN. Precisa de Node.js. Rode da raiz do repositório:
#   bash scripts/gerar_firebase_sdk.sh
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
cd "$TMP"
npm init -y >/dev/null
npm install --silent firebase@11 esbuild
cat > entrada.js <<'JS'
export { initializeApp } from "firebase/app";
export { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from "firebase/auth";
export { getDatabase, ref, get, set, update, remove, onValue, runTransaction, onDisconnect, serverTimestamp, connectDatabaseEmulator, query, orderByChild, endAt, limitToFirst } from "firebase/database";
JS
npx esbuild entrada.js --bundle --minify --format=iife --global-name=FirebaseSDK --legal-comments=eof --outfile=saida.js
VERSAO="$(node -p "require('firebase/package.json').version")"
{ echo "/* Firebase JS SDK ${VERSAO} (apenas app, auth anônima e Realtime Database), empacotado com esbuild por scripts/gerar_firebase_sdk.sh. Licença Apache-2.0 no fim do arquivo. */"; cat saida.js; } > "$RAIZ/js/vendor/firebase-sdk.js"
rm -rf "$TMP"
echo "js/vendor/firebase-sdk.js gerado (Firebase ${VERSAO})"
