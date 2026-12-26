#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
for chapter in . sena bubu kuro rico moti yuemeng ensemble
do
  (cd "$chapter" && node --test test.mjs)
done
