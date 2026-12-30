#!/bin/bash
# 3.0 yayın hazırlığı: en güncel canlı veri üzerine kurar, arşivi o andaki seçimlerden alır. YAYINLAMAZ; son satırdaki push elle ve onayla yapılır.
set -euo pipefail; D=${1:?3.0 dalı}; git fetch -q origin main
git tag -f onceki-3.0 origin/main; KOD=$(git diff --name-only "$(git merge-base origin/main "$D")" "$D" | grep -vE '^(index.html|kupon.json|secki.json|merkez.json|merkez-kayit.json|karar.json|karar-oncesi.json|denetci.json|golge.json|ogrenme.json)$')
git checkout -q -B yayin origin/main; git checkout "$D" -- $KOD
for f in secki app kabuk merkez aial dil; do v=$(git show "$D:index.html" | grep -oP "(?<![\w-])$f\.js\?v=\K\d+" | head -1); sed -i -E "s#(^|[^A-Za-z0-9_-])$f\.js\?v=[0-9]+#\1$f.js?v=$v#g" index.html; done
node karar.mjs; node ogren.mjs >/dev/null; node kontrol.mjs; node --test *.test.mjs | grep -E '^# (pass|fail)'; git diff --cached --quiet -- zincir.mjs onkat.mjs paylas.mjs araclar api
git add -A; git commit -qm "MatchXray 3.0: altı bölüm tek merkezi karar motorundan beslenir"; echo "HAZIR: git push origin yayin:main && git push -f origin onceki-3.0"
