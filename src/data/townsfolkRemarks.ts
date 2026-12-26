/**
 * Authentic 1925 Benton, Illinois one-line remarks for strolling townsfolk
 * and Benton High Maroons varsity sweater students on the Public Square.
 */

export type RemarkGender = 'male' | 'female';

/** A remark with `gender` set may only be spoken by a townsfolk of that sex. */
export interface TownsfolkRemark {
  text: string;
  gender?: RemarkGender;
}

const TOWNSFOLK_REMARK_ENTRIES: readonly TownsfolkRemark[] = [
  // Coal mine drama / Orient No. 2 & union talk
{ text: "They say Orient No. 2 down near West Frankfort hoisted another record day's coal—half of Franklin County works that shaft." },
{ text: "Union boys from District 12 were arguing half the morning on the courthouse steps; wages are good when the mines run steady, tough when they don't." },
{ text: "You can smell the soft coal smoke drifting across the square whenever the afternoon shift changes." },
{ text: "My brother's been waiting on full-time shifts at the mine all month—everybody's watching the Jacksonville Agreement like a hawk." },
{ text: "When the mine whistle blows five, you'd best be off the sidewalks before the whole crew floods the square." },

  // High prices at the shops
{ text: "Have you seen what they're asking for calico and flour around the square? A silver dollar doesn't stretch half as far as it used to." },
{ text: "I checked Woolworth's five-and-dime first, then the dry goods counter—every merchant on the square has marked up his shelf tags since spring." },
{ text: "A pair of decent work boots or a good harness at Jackson's Saddlery costs a full week's groceries anymore." },
{ text: "Coffee, sugar, even a haircut—seems like every shopkeeper in Benton raised prices the minute the mines picked back up." },

  // Summer heat / harvest
{ text: "This Southern Illinois heat could melt the tar right out of the street brick; I'm heading for the shade on the courthouse lawn." },
{ text: "Farm wagons have been rolling in since dawn loaded with early peaches and sweet corn—looks like a fine Franklin County harvest." },
{ text: "If this humidity doesn't break by sundown, half of Benton will be fanning themselves on the front porch till midnight." },
{ text: "Nothing beats a cold cherry phosphate from the drugstore fountain on a blistering afternoon like this." },

  // Capitol Theatre's latest silent movie
{ text: "Are you going to the Capitol Theatre tonight? I hear the new silent picture has the whole town lined up past the box office." },
{ text: "You can hear the Capitol's big pipe organ swelling right out onto East Main when the evening matinee lets out." },
  { text: "My wife insists we get seats early at the Capitol before the newsreel starts—best cooled room in all of Benton.", gender: 'male' },
  { text: "My husband insists we get seats early at the Capitol before the newsreel starts—best cooled room in all of Benton.", gender: 'female' },
{ text: "Saw the posters outside the Capitol Theatre—a brand-new comedy feature, and the pianist really knows how to keep the crowd laughing." },

  // Model T traffic around the square
{ text: "Watch your step crossing the brick—there are so many Model T Fords circling the square today a body can hardly hear themselves think." },
{ text: "Used to be nothing but buggies hitched around the courthouse, and now you can't find ten feet of curb without a sputtering tin lizzie." },
{ text: "A fellow in a brand-new black Model T nearly clipped a farm wagon by the saddlery—folks drive too fast around these corners!" },
{ text: "Saturday traffic around the Public Square is getting downright wild; Sheriff Dorris has his hands full keeping the Fords in line." },

  // Benton High Maroons vs. West Frankfort
{ text: "Mark my words, the Benton High Maroons are going to run West Frankfort right off the field this fall." },
{ text: "Nothing gets Franklin County folks louder than a Benton-versus-West Frankfort game—the whole square talks about it for a week." },
{ text: "Good to see those Benton High boys wearing the maroon 'B' around town; gives the whole square a bit of spirit." },

  // Benton churches & pastors, 1925 (Benton Evening News; Official Catholic Directory)
{ text: "The new Baptist preacher, Reverend Cox, came down from Iowa this summer, and he's putting on drama services Sunday nights." },
{ text: "Have you seen the Baptist church at Main and Church? Those limestone columns went up in '22, and she's still the finest front in town." },
{ text: "Reverend Fisher over at the Christian church on South Main preached the baccalaureate this spring. Fine speaker." },
{ text: "The Christian church marked thirty-six years this January, and their Bible school is running bigger than ever." },
{ text: "Reverend Terhune at the First Methodist keeps the church column in the Evening News every week. Never misses." },
{ text: "You could hear the bells from the Methodist and Baptist churches clear across the square Sunday morning." },
{ text: "Benton boy James Durham sang at the Baptist church back in April. They call him 'Egypt's Songbird,' and he earned it." },

  // Prohibition, Herrin shootout & Klan-era tensions, 1924-25 (rumor and talk around the square)
{ text: "Folks still talk about that shootout in Herrin last January, when Glenn Young and Deputy Thomas killed each other. Four men dead in a cigar store." },
{ text: "They say thousands went to Young's funeral over in Herrin. Nobody around here agrees on whether he was a hero or a troublemaker." },
{ text: "The Klan's been holding rallies over in Zeigler and Christopher, but there's plenty of union men who'd just as soon see them gone." },
{ text: "Keep your voice down about who's buying liquor. Between the raiders and the bootleggers, a body can't tell who's on which side." },
{ text: "I hear Birger got out of that jail sentence by paying a fine. With the Shelton boys still around, I don't expect the trouble's over." },

  // Benton library finds, Dec 2026: mayors, founders, new buildings & neighborhood lore
{ text: "Mayor Lampley’s been in the mayor’s office since ’23, and folks say G. N. Lampley keeps a close eye on the Square’s traffic." },
{ text: "Old-timers tell how Walter S. Akin and John Ewing gave the twenty-two acres that Benton was laid out on." },
{ text: "The old courthouse before this one had a little wooden cupola on top; the ’74 courthouse never did have a bell tower." },
{ text: "That six-story First National Bank Building went up in 1920, and half the lawyers and doctors in town keep offices upstairs." },
{ text: "Plenty of lawyers and doctors hang their shingles upstairs in that new First National Bank Building—six stories of offices over the bank." },
{ text: "The Moonlight Cafe in the First National Bank Building feeds every convention and party that comes to Benton." },
{ text: "Down South Main, the Baptists put up that new church with the limestone columns in ’22, right where the old steepled church stood." },
{ text: "Out in Boneyard Woods, August and Netta Cavalli opened their grocery on South Wilson Street in ’23—first telephone in that neighborhood." },
{ text: "The miners out by Cavalli’s Grocery trade there after shift, and Dr. Vise still stops by in his horse and buggy." },
{ text: "Saw the Standard Oil horse-drawn tank wagon rolling down South Main this morning, delivering coal oil door to door." },
{ text: "The Stamper-Meyer Grocery Company’s stake-bed trucks were lined up at their wholesale warehouse—‘Our Pet Brand, Good Things to Eat.’" },
{ text: "Kroger’s on the North Side of the Square has its shelves stacked to the ceiling; the clerks know every miner’s family by name." },
{ text: "Benton State Bank says it’s the oldest and largest in Franklin County—established in 1875, so that’s fifty years this year." },
{ text: "The high school Scarab is full of Square ads again: Hart & Hart in the Hart Building, Browning’s Book Store, McFall Hardware." },

  // 1925 Square events
{ text: "Remember Woolworth’s grand opening over at 504 West Side Square back on Saturday, April 25th? Orchestra music, and balloons for every child." },
{ text: "Back on March 5th a calliope truck rolled onto the Square and gave a concert—you never heard such a racket of steam whistles, and the kids loved it." },

  // Documented everyday 1925 Benton residents (Gemini & Muse people-events reports, Dec. 25, 2026)
{ text: "Mike and Goldie Malkovich came over from Yugoslavia, and they’ve made their home right here in Benton with their little ones." },
{ text: "Did you hear about Stanley Gifford? Somebody stole his car back on March 5th while he was at the Township High School basketball game." },
{ text: "Walter Anderson came over from Scotland back in 1912. He works at Orient No. 1 and in the mine rescue station, and he teaches first aid to the high school classes." },
{ text: "Miss Edna Lovan taught the first grade at Lincoln School last year. The little ones think the world of her." },
{ text: "Tom and Laura Bastas run a restaurant here in town. Tom came over from Greece as a young fellow, and the two of them have kept it going since they married." },
{ text: "Old Curg Pemberton, the teamster, passed away this July at seventy-eight. He hauled freight around Benton for more than fifty years, and before that he drove the stage between Eldorado and Pinckneyville." },

  // March 18, 1925 Tri-State Tornado relief & coal
{ text: "After the tornado in March, the National Guard sent troops from Benton and Carbondale, and the Illinois Central ran a special train down from East St. Louis with seventeen doctors aboard." },
{ text: "When Union Hospital over in West Frankfort filled up after the tornado, they brought overflow patients to Moore Hospital up on the sixth floor of the bank building." },
];

export const TOWNSFOLK_REMARKS: readonly TownsfolkRemark[] = TOWNSFOLK_REMARK_ENTRIES;

/** Remarks a townsfolk of the given sex may speak (gender-tagged lines are filtered strictly). */
export function townsfolkRemarksFor(gender: RemarkGender): readonly string[] {
  return TOWNSFOLK_REMARK_ENTRIES.filter((r) => !r.gender || r.gender === gender).map((r) => r.text);
}

export const STUDENT_REMARKS: readonly string[] = [
  "Wait till this fall—our Benton High Maroons are going to mop the field with West Frankfort!",
  "West Frankfort talks a big game, sure, but nobody in Franklin County beats Benton when we're wearing the maroon 'B'.",
  "Coach had us running drills in this heat all morning—we're heading straight to the drugstore fountain for a cold soda.",
  "Half our class is meeting at the Capitol Theatre tonight for the silent picture; you've got to get there early for the balcony seats.",
  "If Principal sees us loafing around the square before our chores are done, we'll hear about it Monday morning.",
  "Trying to save up enough dimes for a ticket to the Capitol and a cherry phosphate—prices around the square are rough on a student's pocket!",
  "My dad still won't let me drive his Model T around the square, says traffic's too thick on market day.",
  "Benton Township High School pride—maroon and white forever! You coming out to cheer against West Frankfort?",
  "Our Scarab yearbook staff is chasing ads from every store on the Square again this year.",
  "I still have the balloon I got at Woolworth’s grand opening on West Side Square last April—orchestra and all!",
  "Lillie B. Ing graduated with our class this spring—Benton Township High, class of 1925!",
];

// Non-repeating shuffle-bag cursors so consecutive chats feel fresh.
// Townsfolk bags are kept separately per sex so gender-tagged lines never cross over.
let townsfolkBags: Record<RemarkGender, { order: number[]; cursor: number }> = {
  male: { order: [], cursor: 0 },
  female: { order: [], cursor: 0 },
};
let studentOrder: number[] = [];
let studentCursor = 0;

function nextFromBag(pool: readonly string[], order: number[], cursor: number): {
  line: string;
  order: number[];
  cursor: number;
} {
  let nextOrder = order;
  let nextCursor = cursor;
  if (nextOrder.length !== pool.length || nextCursor >= nextOrder.length) {
    nextOrder = pool.map((_, i) => i);
    for (let i = nextOrder.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nextOrder[i], nextOrder[j]] = [nextOrder[j], nextOrder[i]];
    }
    nextCursor = 0;
  }
  const line = pool[nextOrder[nextCursor]];
  return { line, order: nextOrder, cursor: nextCursor + 1 };
}

/**
 * Pick the next remark. `gender` is the speaker's explicit sex; gender-tagged
 * remarks are only ever returned to a speaker of that sex.
 */
export function pickTownsfolkRemark(isStudent: boolean, gender: RemarkGender): string {
  if (isStudent) {
    const res = nextFromBag(STUDENT_REMARKS, studentOrder, studentCursor);
    studentOrder = res.order;
    studentCursor = res.cursor;
    return res.line;
  }
  const bag = townsfolkBags[gender];
  const res = nextFromBag(townsfolkRemarksFor(gender), bag.order, bag.cursor);
  bag.order = res.order;
  bag.cursor = res.cursor;
  return res.line;
}
