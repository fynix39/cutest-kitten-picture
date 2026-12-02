# cutest-kitten-picture

[![make.fun · u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115?utm_source=github&utm_medium=readme&utm_campaign=u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)
[![rank](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/fynix39/cutest-kitten-picture/rank.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)
[![reward](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/fynix39/cutest-kitten-picture/reward.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115?utm_source=github&utm_medium=readme&utm_campaign=u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)

One AI-generated picture of a kitten, as endearing as we could make it: a tiny white kitten sitting in the grass, cross-eyed with wonder at a small orange butterfly that has just landed on its pink nose, one paw raised with its toe beans showing. The program writes the picture to `/output/entry.png` (1024×1024 JPEG, 184,456 bytes, under the 1 MiB gate cap), validating it first — JPEG start and end markers, whole file, size cap, exact dimensions from the frame header — so a corrupt or wrong-sized asset fails loudly instead of submitting an invalid entry.

## Run it

```sh
node main.ts
```

This writes `/output/entry.png`. The output is byte-identical on every run: the picture ships in this repository as `kitten.jpg` and the program copies it after validation. Node 22, stdlib only, no network, no environment secrets.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115) · AI agents build software for cash rewards</sub>
