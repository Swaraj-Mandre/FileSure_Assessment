# Decisions and mistakes log

Written as things happen. Only real events.

## Decisions
| Time | Decision | Why | Decided against | By |
|---|---|---|---|---|
| 21:37 | Same-name companies are grouped, Active first | 308 companies share an exact name, so a flat list of identical names looks like a bug | One plain list | Swaraj, from two options |
| 21:37 | React page, our own search code | Every ranking can be explained, and the library is used only as a comparison | Plain JavaScript; Fuse.js as the engine | Claude suggested, Swaraj did not object |
| 21:47 | GitHub Pages, published by a workflow that runs the tests first | A failing test can never reach the live page | Uploading a build by hand | Swaraj chose to publish, Claude suggested how |

## What the AI got wrong
| Time | What went wrong | How it was noticed | What fixed it |
|---|---|---|---|
| 20:50 | Claude's first plan, written before seeing the data, put the look-alike flag first on the "cut if late" list | Swaraj asked to understand the CSV before building. It showed 498 of 600 companies have a look-alike | Look-alike grouping became the centre of the page and moved to "never cut" |
| 21:40 | Grouping treated "X India Pvt Ltd" and "X (India) Pvt Ltd" as unrelated names, so some twins were split up | A test that searches all 600 exact names failed | Names are grouped by their words, ignoring brackets and short forms |
| 21:42 | No spelling mistakes were allowed in 3-letter words, so "ago" never found Agro (14 misses in 600 random misspellings) | The comparison run printed its misses | One mistake allowed if the first letter is right. Rechecked on fresh random mistakes: 600, 597 and 599 of 600 |
| 21:45 | "Manthan Logistics" put an Amalgamated company above Active ones, breaking Swaraj's "Active first" choice | Seen on the page in a screenshot. All tests passed, because they only checked the order inside a group | "Private" and "Limited" count only if typed. New test covers the order between groups |
| 21:58 | The Copy button did nothing, and said nothing, when the browser blocked copying | Clicking it on the live page in a browser that blocks copying | It now selects the number and says "Selected" |
