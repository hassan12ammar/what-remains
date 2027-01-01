#!/bin/sh
# Builds the command-line tool and the single-file page. Needs blood, clang, wasm-ld and python3.
set -eu
cd "$(dirname "$0")"
mkdir -p build dist
blood build -o build/remains
blood build remains.web --target wasm32-unknown-unknown --emit cdylib -o build/remains.wasm
python3 - <<'P'
import base64
r = lambda p: open(p, encoding='utf-8').read()
page = r('web/page.html')
for key, val in {'WORKER': r('web/worker.js'), 'EN': r('data/en.txt'), 'AR': r('data/ar.txt'),
                 'WASM': base64.b64encode(open('build/remains.wasm', 'rb').read()).decode(),
                 'SURVIVAL': r('data/survival.json')}.items():
    assert page.count(f'/*{key}*/') == 1, key
    page = page.replace(f'/*{key}*/', val)
open('dist/index.html', 'w', encoding='utf-8').write(page)
print(f'dist/index.html: {len(page.encode()) // 1024} KB')
P
