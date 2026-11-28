#!/bin/sh
# copia o print mais recente do navegador (png) pra docs-src/shots/<nome>.png
SRC="/c/Users/3vangelist4/.claude/projects/D--Projetos-c-digo-Portfolio-Andr-/cf83642d-09b5-4080-9dc6-916410f25e55/tool-results"
F=$(ls -t "$SRC"/*.png | head -1)
cp "$F" "$(dirname "$0")/shots/$1.png" && echo "$1 <- $(basename "$F") $(python -c "from PIL import Image;print(Image.open(r'$(cygpath -w "$F")').size)")"
