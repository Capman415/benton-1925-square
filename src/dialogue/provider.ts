export interface DialogueQuestion {
  id: string;
  label: string;
}

export interface DialogueProvider {
  greeting(npcId: string): string;
  questions(npcId: string): DialogueQuestion[];
  answer(npcId: string, questionId: string): string;
}

const QUESTIONS: DialogueQuestion[] = [
  { id: 'square', label: "What's going on around the square?" },
  { id: 'neighbor', label: "Who's next door?" },
  { id: 'buzz', label: "What's the buzz in 1925 Benton?" },
  { id: 'place', label: 'Tell me about this building.' },
];

const GREETINGS: Record<string, string> = {
  usher:
    'Evening, or morning — whichever it is for you. Welcome to the Capitol. Reid, Yemm and Hayes call it Southern Illinois’ most beautiful play-house, and after last year’s remodeling I won’t argue.',
  campbell:
    'Hardware, furniture, and radios — W. E. Campbell, southeast corner of the square. Come in out of the street if you need a stove bolt or a Victrola needle.',
  teller:
    'First National Bank, north side. Six floors of fireproof brick and concrete, put up in 1919. Resources over a million six, if you read our 1925 card.',
  librarian:
    'Benton Public Library, upstairs in the Ward Building. We opened to the public on August 15, 1924, in rooms 27 to 29. Mind the stairs.',
  nolen:
    'Northwest corner. Nolen Building, Union House Furnishing, and Browning-Threewitt undertaking just along the west side. Quality, service, courtesy — that’s the furniture motto.',
  newsboy:
    'Evening News! Courthouse steps are the best stand on the square. Ask me what’s printed, or where anything sits in 1925 Benton.',
};

const ANSWERS: Record<string, Record<string, string>> = {
  usher: {
    square:
      'The Capitol sits on the southeast block, behind the one-story shops at 1001–1002. The marquee faces north toward the square. Across the corner is W. E. Campbell’s hardware at 1101.',
    neighbor:
      'Campbell’s hardware is the southeast corner of the square proper. Stegmeyer-Woolard Drug is just north of him on the east side, with the Victrola Shop and ice cream. Hudson Hotel is further north, three stories, above E. Main.',
    buzz:
      'We run pictures, vaudeville, and road attractions. A Benton school diary for February 16, 1925, notes “Abraham Lincoln” at the Capitol. The Star Theatre, Will Keigley manager, is pictures only — Hoot Gibson bills at ten and twenty cents showed up in the January paper.',
    place:
      'Sanborn marks the house three stories and forty feet at the office end: steam heat, electric lights, concrete floor, steel-truss roof, pilastered walls, stage at the east with an asbestos curtain. The 1924 photograph shows the brick front, stone trim, poster case, and the bulb-lined CAPITOL THEATRE marquee.',
  },
  campbell: {
    square:
      'Southeast corner is a busy corner. Folks come off the south sidewalk for hardware, then walk east to the Capitol. Pope’s and the Capitol Cafe have also advertised this corner.',
    neighbor:
      'Next north is 1102, the drug store Sanborn marks “Drugs.” The 1925 roster puts Stegmeyer-Woolard Drug Company on the East Side Square — sundries, stationery, cigars, ice cream, and Victor records. Further north you’ll find banks at 1103 and 1106, then the Hudson Hotel.',
    buzz:
      'Radios are the new trade. Our card says headquarters for radios and radio supplies. Coal is still the county’s backbone, and the square is where Franklin County comes to buy.',
    place:
      '1101 is a two-story brick store, twenty-eight feet, on the Sanborn sheet. The Odd Fellows building of about 1886 is remembered as Campbell’s hardware in the county history notes. By 1951 Lampley Furniture advertised this same number — that is later, not 1925.',
  },
  teller: {
    square:
      'Look north and you can’t miss us. Six stories, built 1919, brick walls with a reinforced-concrete frame. The 1922 Scarab printed a small halftone: dark brick, light bands between floors, bracketed cornice, awnings on the ground floor.',
    neighbor:
      'West across N. Main is 301, the office front. Rea Realty has advertised 301 Public Square. East of the bank the north row drops back to two-story stores, then Abney Drug on the northeast corner.',
    buzz:
      'Moonlight Cafe advertised in this building. Office rooms run up into the 600s — attorneys and dentists take suites here. Some later accounts call a six-story 1919 block the Wood Building; the Sanborn sheet itself labels this corner the Bank Building. We treat that identification as unconfirmed.',
    place:
      'Sanborn: “Bank Bldg. Built 1919. Fireproof Const’n. Brick walls, reinforced conc. frame roof & floors.” About seventy-seven feet of front on the north side. It is the tallest building on the square.',
  },
  librarian: {
    square:
      'The south side east of S. Main is the tall three-story row. Halls occupy the third floor. West of S. Main the buildings drop to two stories, and A. D. Jackson’s saddlery runs a long canopy over the walk.',
    neighbor:
      'J. V. Walker and Sons, men’s clothing, advertise the south side — quality clothes, phone 374. Jackson Saddlery is the long canopy west of S. Main. The Ward Building is the large block; county notes call it the largest on the square.',
    buzz:
      'The library is new. The board leased rooms 27–29 in January 1924, and the public opening was August 15. Before that, Benton had no public library in this building. Come upstairs if you want a quiet hour off the square.',
    place:
      'Sanborn gives 902–903 three stories and fifty feet, with a third-floor hall. We match that massing to the Ward Building. No south-side facade photograph turned up in the research, so the brick, windows, and signs follow the map and the 1920s roster.',
  },
  nolen: {
    square:
      'West side is two-story brick from the northwest corner down past W. Main. No period photograph of these fronts has been found, so what you see is Sanborn massing with 1920s storefronts.',
    neighbor:
      'Union House Furnishing is in the Nolen Building, northwest corner, phone 600. Browning-Threewitt Undertaking also advertised that corner in 1925. Further south, west-side names from the early twenties include J. E. Webster, druggist, and Benton Hardware and Furniture. Lampley Drug appears on the west side in 1927.',
    buzz:
      'The Hart block is the west side south of W. Main. Dr. Hart’s Drug Store advertised a new building on the west side in 1923. Paul Hochman’s Daylight Store was another west-side name that year.',
    place:
      '501 is a narrow two-story brick front, about sixteen feet, twenty-four feet high. The corner businesses are documented; which door belonged to the furniture store and which to the undertaker is still uncertain.',
  },
  newsboy: {
    square:
      'You’re on the Franklin County Courthouse lawn. The 1874–75 house is brick, two and a half stories, thirty-eight feet to the walls, built on a stepped cross plan. John J. St. Clair took the contract. Walk the four sidewalks and you’ll see every side of the square.',
    neighbor:
      'North side: First National Bank, six stories. East: Hudson Hotel and Campbell’s corner. South: Ward Building and the new library. West: Nolen Building. Southeast, off the corner: Capitol Theatre.',
    buzz:
      'From the 1925 papers and yearbook ads: First National Bank, resources over $1,600,000. Capitol Theatre, Reid, Yemm and Hayes. Abney Drug on the northeast corner. Library open in the Ward Building since August 1924. Star Theatre showing pictures. Coal money still fills these stores.',
    place:
      'Sanborn draws the courthouse in pink brick with no tower. The 1916 postcard shows pale brick, stone quoins, paired arched windows, a bracketed cornice, steps, lawn trees, and globe lamps. Which face held the main door is not labeled on that card — these south steps are our best placement, not a proven fact.',
  },
};

export class LocalHistoricalDialogue implements DialogueProvider {
  greeting(npcId: string): string {
    return GREETINGS[npcId] ?? 'Good day. Welcome to the square.';
  }

  questions(_npcId: string): DialogueQuestion[] {
    return QUESTIONS;
  }

  answer(npcId: string, questionId: string): string {
    return ANSWERS[npcId]?.[questionId] ?? 'I don’t have a note on that.';
  }
}
