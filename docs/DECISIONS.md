# Decisions and mistakes log

Written as things happen. Only real events.

## Decisions
| Time | Decision | Why | Decided against | By |
|---|---|---|---|---|
| 21:37 | Same-name companies are grouped, Active first | 308 companies share an exact name, so a flat list of identical names looks like a bug | One plain list | Swaraj, from two options |
| 21:37 | React page, our own search code | Every ranking can be explained, and the library is used only as a comparison | Plain JavaScript; Fuse.js as the engine | Claude suggested, Swaraj did not object |
| 21:47 | GitHub Pages, published by a workflow that runs the tests first | A failing test can never reach the live page | Uploading a build by hand | Swaraj chose to publish, Claude suggested how |
| 22:46 | A state typed with the name is a clue, not a filter. If nothing matches there, the page says so and lists the matches from other states in their own section | Someone can remember the name correctly and the state wrongly. The state filter stays strict | Showing nothing until a click; only adding a note; turning the typed state into the filter | Swaraj, from four options |

## What the AI got wrong
| Time | What went wrong | How it was noticed | What fixed it |
|---|---|---|---|
| 20:50 | Claude's first plan, written before seeing the data, put the look-alike flag first on the "cut if late" list | Swaraj asked to understand the CSV before building. It showed 498 of 600 companies have a look-alike | Look-alike grouping became the centre of the page and moved to "never cut" |
| 21:40 | Grouping treated "X India Pvt Ltd" and "X (India) Pvt Ltd" as unrelated names, so some twins were split up | A test that searches all 600 exact names failed | Names are grouped by their words, ignoring brackets and short forms |
| 21:42 | No spelling mistakes were allowed in 3-letter words, so "ago" never found Agro (14 misses in 600 random misspellings) | The comparison run printed its misses | One mistake allowed if the first letter is right. Rechecked on fresh random mistakes: 600, 597 and 599 of 600 |
| 21:45 | "Manthan Logistics" put an Amalgamated company above Active ones, breaking Swaraj's "Active first" choice | Seen on the page in a screenshot. All tests passed, because they only checked the order inside a group | "Private" and "Limited" count only if typed. New test covers the order between groups |
| 21:58 | The Copy button did nothing, and said nothing, when the browser blocked copying | Clicking it on the live page in a browser that blocks copying | It now selects the number and says "Selected" |
| 22:35 | "Manthan Logistics Gujarat" showed "7 matches", none of them in Gujarat, and then asked "Know the state?". The typed state was dropped without a word | Claude reread the search code for a walkthrough Swaraj asked for. All 85 tests passed: none tried a state with no match, and the one for a typed state would have passed on an empty list | "No matches in Gujarat", then "Matches in other states". New tests cover this search and every name with every state |
| 22:59 | The chat export put a long summary, written by the Claude Code app itself, under Swaraj's name | Claude ran a trial export while checking if the project was ready to send, and looked at who each message was credited to | The summary is left out, as Swaraj decided. A note at the top and a marker in its place say so |
| 23:19 | The new test of every name with every state took about 4 seconds, close to the 5-second limit, and ran out of time when the computer was busy | The final test run before the last push failed | It has the same longer limit as the other big test. What it checks did not change |
