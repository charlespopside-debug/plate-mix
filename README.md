# Plate Mix

**Leave one label position blank.** A six-position plate for 60 peach, 40 tea and 30 plum labels looks like a 22-sheet job. In fact it takes 30 good sheets. Reduce the permitted tea overrun from 20 to 19 and there is no possible single plate.

![Two peach, two tea, one plum and a blank on each of 30 sheets](docs/one-blank.svg)

Open [index.html](index.html) locally and select **English** for the interactive worksheet. It runs offline and accepts custom quantities. The examples and the bilingual [source card](skills/plate-mix/SKILL.md) are synthetic. This is a standalone Lane 3 submission for [Knolo #294](https://github.com/HiveForensics-AI/knolo-core/issues/294), created and tested with OpenAI Codex.

| Preset | Order in pieces | Maximum extra | Best fixed layout | Good sheets |
| --- | --- | --- | --- | --- |
| One blank | 60 / 40 / 30 | 0 / 20 / 0 | 2 / 2 / 1 plus one blank | 30 |
| One less | 60 / 40 / 30 | 0 / 19 / 0 | No solution | — |
| Full plate | 70 / 49 / 25 | 5 / 1 / 0 | 3 / 2 / 1 | 25 |

## What the agent should check

Use one plate, identical footprints, integer quantities and separate overrun allowances in pieces. Every design must appear on every sheet. Spare positions may stay empty. No waste allowance, die geometry, cost or setup changes are modeled. For each candidate run of n sheets, a design needs at least ceil(quantity / n) positions. That minimum either works or increasing it can only worsen a limit. An extra sheet can break a cap, so a longer run is not always feasible.

For the first order the area bound gives 22 sheets. Through sheet count 29 the layout needs at least seven positions. At 30 the output is 60 / 60 / 30. Any further sheet breaks the plum cap. The second order permits at most 59 tea labels.

## Run locally

Node.js 20+ and npm. The solver, tests and browser page work without package installation.

~~~sh
node src/demo.mjs
node --test src/check.test.mjs
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
npm run rebuild
~~~

Use `node src/demo.mjs jobs.json` to read your own array in the [fixture format](fixtures/jobs.json). The pure solver accepts 1–24 slots, 1–24 designs, quantities 1–100000 and extra counts 0–100000. A null plan means no single fixed plate works. Tests compare the minimum sheet count and total pieces with exhaustive plate enumeration for 24,576 small orders.

## Inspect the evidence

The archived [V5 image](proof/skills.v5) carries six bilingual sections. The [pin](proof/pin.json) identifies its bytes and state. The query `tea overrun` retrieves the one-blank case. The [bundle](proof/receipt.json), [verification](proof/verify.json) and [citation](proof/cite.json) are included.

~~~
sha256     b00ea9b2d89135e03ed10f73472c873dd9a411d22ea4fff511b9ed8eaf52d81c
stateRoot  sha256-f45717db068b958bbff8b76e614dd7d41d2eada79276891634d1bdf426a57f3f
~~~

~~~sh
npx --no-install knolo receipt verify proof/receipt.json --pack proof/skills.v5
npx --no-install knolo receipt cite proof/receipt.json --pack proof/skills.v5
~~~

`npm run verify` checks the archived outputs, mounts the pinned image over local MCP, tests status and verification, then searches, reads, exports, verifies and cites four queries. Try `tea overrun`, `tight cap`, `rounding check` and `optimal positions`. The script compares retrieved passages with source text. A receipt establishes retrieval integrity. The arithmetic is checked separately.

`npm run rebuild` first checks archived evidence, then builds from the one source card with an isolated temporary home and empty managed directory. It tests a fresh mount and new receipts without changing the archive. Fresh builds may have different metadata and pins. No account, publication, model or hosted database is used. The first dependency install needs npm registry access.

Built against [Knolo's pack guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md) and [receipt guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md). Licensed under [Apache-2.0](LICENSE).
