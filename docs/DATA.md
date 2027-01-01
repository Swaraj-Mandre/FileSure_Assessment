# What is in companies.csv

Studied read-only on 1 Jan 2027, 20:50. File unchanged (SHA-256 starts `fad7d590`, ends `572e09`).

## Shape
600 rows, 7 columns: `company_number, name, old_name, state, incorporated, status, paid_up_capital_inr`.
The file is clean: no blanks except `old_name`, no stray spaces, no odd characters, no repeated company numbers.

- **States (10):** Uttar Pradesh 70, Delhi 70, Gujarat 67, Rajasthan 65, Karnataka 62, Maharashtra 60, West Bengal 57, Tamil Nadu 52, Kerala 52, Telangana 45
- **Status (4):** Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85
- **Incorporated:** 1985 to 2024. **Paid-up capital:** 2 lakh to 4.99 crore rupees
- **Type:** 506 Private Limited, 94 Limited. No LLPs, no listed companies

## How names are built
25 brand words x 12 industry words x (nothing, "India" or "(India)") x (Private Limited or Limited).
Example: `Vasundhra` + `Chemicals` + `India` + `Private Limited`.

## Finding 1: a perfect spelling still does not find one company
- 600 companies share **424 names**. 308 companies have a name that another company also has. Some names appear 5 times.
- Ignoring "India" and the ending, **498 of 600** have a look-alike.
- "Manthan Logistics" alone is 7 companies.

| Details shown | Companies still impossible to tell apart |
|---|---|
| Name | 308 |
| + state | 57 |
| + state and status | 16 |
| + state and year | 2 |
| + state and full incorporation date | **0** |

So every result must show the state and the **full date**, not just the year. The pair that proves it: Everline Agro Private Limited, both Gujarat, both 1987 (18 Nov and 27 May).

## Finding 2: old names point at the wrong company
90 companies have an old name. For **65 of them**, another company uses that name today (ignoring the ending).
Searching an old name must show both, clearly labelled: who uses it now, and who used to.

## Finding 3: the registered spelling is the odd one
`Vasundhra`, `Westbrooke`, `Kaveriya`, `Nilgirica`. People will type Vasundhara, Westbrook, Kaveri, Nilgiri, or split words: "Blue Peak", "Lotus Field".
- Tried 27 natural spellings (chosen by Claude). A plain "contains" search misses 17 of them.
- Closest-spelling matching picks the right brand in all 27.
- No two brands are closer than 3 edits, so spelling is the easier part of this task. That would not hold for FileSure's 4M real names.
- "Cauvery" for Kaveriya is 4 edits away. Allowing that many would also let in wrong matches.

## Finding 4: company numbers
- State, year and Private/Public inside the number always agree with the other columns.
- The last 6 digits are different for every company, so typing just those is enough.
- Any two numbers differ in at least 6 places, so one or two wrong characters still point to a single company.
- **Trap:** in a real CIN, digits 2 to 6 are the industry code. Here they are random (60 textile companies have 44 different two-digit codes). Do not show an industry from the number.

## Finding 5: broad searches
"India" is in 211 names, "Private" in 506, "Chemicals" in 65, "Vasundhra" in 31. Common words should count for little, and long lists need a nudge to narrow by state.
