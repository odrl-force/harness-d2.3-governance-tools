# RT4RJ 2026 test run

Test script and logs for Section 4 of "Data Subject Oversight of Policy-based Data Sharing" (RT4RJ 2026, co-located with JURIX 2026).
The run used this repository at tag `rt4rj-2026` (d36c343), Node 24.22.2 and UMA 4c4134f, on 29 November 2026.

| File                                      | Records | What                                                                                    |
| ----------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `rt4rj-tests.mts`                         |         | Tests E1 to E4                                                                          |
| `events-2026-11-29-rt4rj.jsonl`           | 63      | The log after E1 to E4; record 15 was changed for E3, so `/verify` reports it           |
| `events-2026-11-29-rt4rj.before-e3.jsonl` | 63      | The same log just before the E3 change                                                  |
| `events-2026-11-29-rt4rj.rejected.jsonl`  | 3       | The events refused in E2: hash and size of each body, never the body                    |

## Repeat the run

The story on `main` has changed since the tag (it now withdraws P1 itself), so use the tag.

```bash
git clone --branch rt4rj-2026 https://github.com/odrl-force/harness-d2.3-governance-tools.git d23-rt4rj
cd d23-rt4rj
# set up as in the quick start of the README, then:
npm start -- --log ../events-new.jsonl
npm run story          # in a second terminal
node <path to this folder>/rt4rj-tests.mts --log ../events-new.jsonl
```

Expected: the story writes 59 records. E1 withdraws P1 and the city asks again: UMA refuses and the re-evaluation still names P1, so the record is marked MISMATCH. E2: three malformed events refused. E4: the false sender time is kept next to the log's `recordedAt`. E3: `/verify` reports `brokenAt` 15.

## Check a log

Run `node logging/server.mts --file <copy of a log>` in the repository and open http://localhost:5100/verify.
