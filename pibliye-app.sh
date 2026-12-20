#!/bin/bash
# Kopi app ajan an (ajan/, baz TÈS) nan app/ (PWODIKSYON). Se menm kòd la : index.html chwazi baz la selon chemen an.
# Pou itilize : bash pibliye-app.sh   (apre chak chanjman nan ajan/)
set -e
cd "$(dirname "$0")"
rm -rf app && mkdir app
cp -r ajan/index.html ajan/i18n.js ajan/sw.js ajan/vendor app/
python3 - <<'PY'
import json
m = json.load(open("ajan/manifest.json", encoding="utf-8"))
m["name"] = "DEBLOKE"; m["short_name"] = "Debloke"
json.dump(m, open("app/manifest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
PY
echo "app/ ajou (pwodiksyon)"
