# Third-party notices

This site's own code and content are licensed as described in `LICENSE`
(PolyForm Noncommercial 1.0.0 for the code; CC BY-NC-ND 4.0 for the Suno
prompt book; all rights reserved for the other content). It also uses the third-party components below, which keep their
own licenses. Those licenses apply only to these components.

## Test tools (not published): Apache License 2.0

The tests use [Playwright](https://github.com/microsoft/playwright)
(Microsoft, Apache License 2.0), pinned in `package.json` and
`package-lock.json`. It runs only in development and in GitHub Actions;
nothing from it is part of the published site in `public/`.

## Fonts: SIL Open Font License 1.1

Self-hosted from `fonts/` (and embedded in `suno-toolkit.html`). The full
license text for each family is in `fonts/`.

| Font | Copyright | License file |
|---|---|---|
| Outfit | The Outfit Project Authors | `fonts/OFL-outfit.txt` |
| DM Mono | The DM Mono Project Authors | `fonts/OFL-dm-mono.txt` |
| Cormorant Garamond | The Cormorant Project Authors | `fonts/OFL-cormorant-garamond.txt` |

The OFL lets the fonts be bundled with a website as long as the license comes
with them and the fonts are not sold on their own.

### Fonts embedded in the prompt book PDF

`SUNO_prompt_book_David_Petry.pdf` embeds subsets of these fonts, as both
licenses allow:

| Font | Copyright | License |
|---|---|---|
| Liberation Sans, Serif and Mono | Red Hat, Inc. | SIL Open Font License 1.1 |
| TeX Gyre Heros | GUST e-foundry | GUST Font License (LPPL-based) |

## Dart SDK runtime: BSD 3-Clause

`metronome.js` is compiled from `metronome/` with the Dart SDK's
`dart compile js`. The output includes parts of the Dart runtime and core
libraries, under this license:

```
Copyright 2012, the Dart project authors.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:
    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above
      copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided
      with the distribution.
    * Neither the name of Google LLC nor the names of its
      contributors may be used to endorse or promote products derived
      from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## React and ReactDOM 18.3.1: MIT

`suno-toolkit.html` loads React and ReactDOM 18.3.1 from unpkg.com when the
page opens. They are not stored in this repository.

```
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
