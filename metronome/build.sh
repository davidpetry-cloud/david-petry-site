#!/bin/sh
# Checks the metronome, then compiles it to ../public/metronome.js for the site.
# Run from anywhere: sh metronome/build.sh
set -e
cd "$(dirname "$0")"
dart pub get --offline >/dev/null
dart analyze --fatal-infos
dart run test/timing_check.dart
dart compile js -O2 --no-source-maps -o ../public/metronome.js web/main.dart
rm -f ../public/metronome.js.deps
