# Company search

Find the right company, even if the name is a bit off. A take-home project for FileSure, over a list of 600 made-up companies.

**Live page:** https://swaraj-mandre.github.io/FileSure_Assessment/

## The problem is twins, not typos

The list looks like a spelling problem. The data says otherwise ([docs/DATA.md](docs/DATA.md)):

- 600 companies share only 424 names. 308 of them have a name that another company also has.
- 90 companies have an old name, and for 65 of them another company uses that name today.
- Two companies share a name, a state and a year. Only the full date tells them apart.

So a perfect spelling still does not find one company. The page groups same-name companies, Active first, and says which detail separates them. Old names get their own section, so nobody opens the wrong company.

## Try these

| Type | What it shows |
|---|---|
| `Vasundhara Chemicals` | The registered spelling is "Vasundhra". It is found, and the page says it guessed |
| `Blue Peak Trading` | Split words |
| `Udayan Healthcare` | 4 companies use the name now, 1 used to |
| `everline agro` | Two companies, same name, same state, same year |
| `151649` | The last 6 digits of a company number are enough |
| `U60537GJ1991PTC129867` | One wrong digit: shows the closest number and warns you |
| `Manthan Logistics`, then State: Gujarat | No match there, so it says where the 7 matches are |

## How it works

```
data/companies.csv -> scripts/build-data.mjs -> companies.json
                      checks every row              |
                                                    v
what you type -> src/search/ (plain functions, no page code) -> src/components/ (the page)
```

One example, `Manthn Logistcs`:

1. `text.ts` cleans it up: small letters, no punctuation, "Pvt" becomes "private".
2. `number.ts` asks if it is a company number. It is not.
3. `words.ts` compares each typed word with the words used in company names. Exact first, then "starts with", then close spellings or the same sound. `manthn` is read as Manthan, `logistcs` as Logistics.
4. `search.ts` keeps companies whose current or old name has both words, and scores them. Rare words count more than common ones.
5. `search.ts` applies the filters, groups same-name companies, and keeps a note of anything guessed or hidden.
6. The page shows the groups and says what was guessed.

There is no server. 600 companies fit in the browser, so there is nothing to slow down or break.

## Does it work?

`npm test` runs 90 tests. They search for every exact name, every old name and every company number, and for each number with a wrong character.

`npm run compare` runs the same searches through Fuse.js, a popular ready-made search library:

| | This search | Fuse.js, tuned | Fuse.js, default |
|---|---|---|---|
| One random mistake in each of two words, all 600 names | 600 | 523 | 489 |
| Same, fresh mistakes (`SEED=11`) | 597 | 514 | 481 |
| Same, fresh mistakes (`SEED=4242`) | 599 | 525 | 486 |
| 15 searches that are not in the list: correctly finds nothing | 15 | 10 | 7 |

The first row helped to fix a rule, so the two fresh rows are the fairer test. The 15 searches were written by us, not by real users.

## Limits

- **Very different spellings are missed.** More than 2 or 3 wrong letters in a word finds nothing, on purpose. A wrong company is worse than no company.
- **Only one state at a time** in the filter.
- **It is built for 600 companies, not 4 million.** At FileSure's size, comparing every word in the browser would be too slow. A server index would first pick a few hundred likely companies, and the same scoring and grouping would then order them. That part is not built.

## Run it

```
npm install
npm run dev
```

## How it was made

Built with Claude Code. The full chats are in [ai-chats](ai-chats), and [docs/DECISIONS.md](docs/DECISIONS.md) lists what was decided, what the AI got wrong, and how it was noticed.
