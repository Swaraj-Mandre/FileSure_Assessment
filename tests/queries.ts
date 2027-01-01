// Searches a real person might type, with the name that should come first.
// "want" is the start of the registered name. "old" means it must be found through an old name.
export interface Query { typed: string; want: string; old?: true }

export const queries: Record<string, Query[]> = {
  'usual spelling of an oddly registered name': [
    { typed: 'Vasundhara Chemicals', want: 'Vasundhra Chemicals' },
    { typed: 'Yashodip Agro', want: 'Yashodeep Agro' },
    { typed: 'Sahyadri Foods', want: 'Sahyadriya Foods' },
    { typed: 'Nilgiri Foods', want: 'Nilgirica Foods' },
    { typed: 'Nilgiry Foods', want: 'Nilgirica Foods' },
    { typed: 'Kaveri Trading', want: 'Kaveriya Trading' },
    { typed: 'Cauvery Trading', want: 'Kaveriya Trading' },
    { typed: 'Parvati Trading', want: 'Parvatiya Trading' },
    { typed: 'Rangoli Textiles', want: 'Rangoliya Textiles' },
    { typed: 'Arohan', want: 'Aarohan' },
    { typed: 'Westbrook Steels', want: 'Westbrooke Steels' },
    { typed: 'Harborly Foods', want: 'Harbourly Foods' },
    { typed: 'Girnaar', want: 'Girnar' },
    { typed: 'Devagiri Chemicals', want: 'Devgiri Chemicals' },
    { typed: 'Quilon Agro', want: 'Quillon Agro' },
    { typed: 'Zephyr Logistics', want: 'Zephyrus Logistics' },
  ],
  'typing mistakes': [
    { typed: 'manthn logistcs', want: 'Manthan Logistics' },
    { typed: 'Mnathan Logistics', want: 'Manthan Logistics' },
    { typed: 'chandkia textiels', want: 'Chandika Textiles' },
    { typed: 'falconary software', want: 'Falconry Software' },
    { typed: 'tarangni chemcals', want: 'Tarangini Chemicals' },
    { typed: 'orchidail agro', want: 'Orchidale Agro' },
    { typed: 'bluepek trading', want: 'Bluepeak Trading' },
    { typed: 'evreline agro', want: 'Everline Agro' },
    { typed: 'vasundhra chemicals privte limted', want: 'Vasundhra Chemicals Private Limited' },
  ],
  'words split or stuck together': [
    { typed: 'Blue Peak Trading', want: 'Bluepeak Trading' },
    { typed: 'lotus field trading', want: 'Lotusfield Trading' },
    { typed: 'Ever Line Agro', want: 'Everline Agro' },
    { typed: 'jal dara', want: 'Jaldhara' },
    { typed: 'manthanlogistics', want: 'Manthan Logistics' },
    { typed: 'westbrookfoods', want: 'Westbrooke Foods' },
  ],
  'different ways to write the same name': [
    { typed: 'MANTHAN LOGISTICS PVT. LTD.', want: 'Manthan Logistics Private Limited' },
    { typed: 'Manthan Logistics (P) Ltd', want: 'Manthan Logistics Private Limited' },
    { typed: 'Manthan Logistics Ltd', want: 'Manthan Logistics Limited' },
    { typed: 'M/s Manthan Logistics', want: 'Manthan Logistics' },
    { typed: 'logistics manthan', want: 'Manthan Logistics' },
    { typed: 'Manthan Logistics India', want: 'Manthan Logistics India' },
    { typed: '  manthan   logistics  ', want: 'Manthan Logistics' },
    { typed: 'manth log', want: 'Manthan Logistics' },
  ],
  'old names, also misspelt': [
    { typed: 'Everline Foods Pvt Ltd', want: 'Everline Foods Pvt Ltd', old: true },
    { typed: 'Udayan Healthcare Limited', want: 'Udayan Healthcare Limited', old: true },
    { typed: 'Harborly Electricals', want: 'Harbourly Electricals', old: true },
    { typed: 'udyan helthcare', want: 'Udayan Healthcare', old: true },
  ],
}

/** Names that are not in the list. The right answer is "nothing found", not a wild guess. */
export const nothing = [
  'Reliance Industries', 'Infosys', 'Tata Steel', 'Zomato', 'Wipro', 'Bajaj Finance', 'Mahindra Logistics',
  'Godrej Agro', 'Hindustan Foods', 'Sunrise Chemicals', 'qqzzxxyy', 'asdfghjkl', '!!!', '🙂', '<script>alert(1)</script>',
]
