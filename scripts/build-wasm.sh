#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.blood/bin:$PATH"
cd "$(dirname "$0")/../public/wasm"
blood check
blood test --engine vm
blood build radar_wasm.main --release --target wasm32-unknown-unknown --emit cdylib -o blood_radar.wasm
ls -lh blood_radar.wasm
