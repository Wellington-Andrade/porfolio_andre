# Monta public/ajuda/index.html a partir de guia.html + marks.json
import json, os
here = os.path.dirname(os.path.abspath(__file__))
marks = json.load(open(os.path.join(here, "marks.json"), encoding="utf-8"))
html = open(os.path.join(here, "guia.html"), encoding="utf-8").read().replace("__MARKS__", json.dumps(marks, separators=(",", ":")))
open(os.path.join(here, "..", "src", "ajuda", "guia.html"), "w", encoding="utf-8", newline="\n").write(html)
print("src/ajuda/guia.html", len(html) // 1024, "KB")
