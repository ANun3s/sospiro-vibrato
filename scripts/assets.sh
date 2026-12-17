#!/bin/bash
# Regenera os modelos. Uso: bash scripts/assets.sh <pasta com food_ginger_01 do Poly Haven>
BL="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
"$BL" -b -P scripts/blender/build_bottle.py 2>&1 | grep -E "Error|line "
"$BL" -b -P scripts/blender/build_botanicals.py -- "$1" 2>&1 | grep -E "Error|line "
node scripts/optimize.mjs
