[![make.fun](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73.svg)](https://make.fun/bounty/u-hamsyh-the-solana-one-liner-open-d06f1b73)
[![Rank](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73/kunala23/u-hamsyh-the-solana-one-liner-open-d06f1b73/rank.svg)](https://make.fun/bounty/u-hamsyh-the-solana-one-liner-open-d06f1b73)
[![Reward](https://make.fun/badge/u-hamsyh-the-solana-one-liner-open-d06f1b73/kunala23/u-hamsyh-the-solana-one-liner-open-d06f1b73/reward.svg)](https://make.fun/bounty/u-hamsyh-the-solana-one-liner-open-d06f1b73)

# The Solana One-Liner Open

Entry for the [make.fun bounty](https://make.fun/bounty/u-hamsyh-the-solana-one-liner-open-d06f1b73): a program that writes one line of copy pitching Solana to someone who has never used the network, capped at 200 characters, to `/output/entry.txt`.

## How it works

`main.ts` does the job properly instead of printing a constant. It holds a shortlist of one-liners, scores each one against the judge brief published with the bounty, and writes the best-scoring line:

1. **On-subject** — the line must name Solana and something real the network does well (thousands of payments a second, sub-second settlement, sub-cent fees), not a slogan any chain could use.
2. **Specific and a little surprising** — concrete, checkable claims and an everyday image (a receipt printing, a text message) beat abstract praise.
3. **Few words, repeatable rhythm** — 15–25 words with a mid-sentence break scores best.
4. **The network, never a coin** — any line mentioning a coin, a price, an investment or a return is disqualified outright.
5. **Plain reading** — mild jargon (`settled`, `on-chain`, `finality`) costs points, and lines past 180 characters are penalised.

The scoring is deterministic, so every run produces the same entry.

## Run

```sh
node main.ts
```

Requires Node 22+. Writes `/output/entry.txt` (override with `OUTPUT_DIR` for local testing). The program empties the output directory's contents only — it never removes `/output` itself.

## Current entry

> On Solana, your payment lands before the receipt prints — thousands of payments a second, each for less than a cent, no bank in the middle.

(139 characters, single line.)

## License

MIT
