export interface DialogueChoice {
  label: string;
  nextId: string;
}

export interface DialogueNode {
  id: string;
  text: string;
  choices: DialogueChoice[];
}

import type { TimeOfDay } from '../scene/atmosphere';

export interface DialogueProvider {
  getNode(npcId: string, nodeId?: string, tod?: TimeOfDay): DialogueNode;
}

const TREES: Record<string, Record<string, DialogueNode>> = {
  sheriff: {
    root: {
      id: 'root',
      text: 'Afternoon. Step on into the Sheriff’s Office—Henry Dorris, Franklin County Sheriff. I handle warrants and desk business in here by day, and come dusk I like to walk the courthouse lawn and keep an eye on the Square. What brings you by?',
      choices: [
        { label: 'How is law and order in 1925?', nextId: 'prohibition' },
        { label: 'Hear anything about Charlie Birger?', nextId: 'birger' },
        { label: 'Who keeps the peace around the courthouse?', nextId: 'background' },
        { label: 'What are these new Square traffic rules?', nextId: 'traffic' },
      ],
    },
    root_dusk: {
      id: 'root_dusk',
      text: 'Evening. Sheriff Henry Dorris—I keep the Sheriff’s Office inside by day, and of an evening I walk this courthouse lawn to keep an eye on the Square. See that black touring car idling by the south curb across the Square? That’s Charlie Birger and two of his boys, up from his Shady Rest roadhouse over in Williamson County. I mean for him to know Franklin County has eyes wide open.',
      choices: [
        { label: 'What’s Charlie Birger doing in Benton tonight?', nextId: 'birger_dusk' },
        { label: 'How long have you been sheriff?', nextId: 'background_dusk' },
        { label: 'How is law and order holding up in 1925?', nextId: 'prohibition' },
      ],
    },
    birger_dusk: {
      id: 'birger_dusk',
      text: 'Just showing the flag and grinning like a medicine-show man. Back in March, Judge Hartwell down in Marion turned him loose from a year’s liquor sentence after he paid his fine. Now he’s got that Shady Rest roadhouse wide open and a handshake with the Shelton boys. Trouble from Williamson County never stays across the county line for long.',
      choices: [
        { label: 'Have you got a warrant on him tonight?', nextId: 'jail' },
        { label: 'Tell me about your work as sheriff', nextId: 'background_dusk' },
        { label: 'Back to other topics', nextId: 'root_dusk' },
      ],
    },
    background: {
      id: 'background',
      text: 'The sheriff’s office is right here on the east side of the first-floor hall, and my deputies stay busy between Saturday crowds, traffic on the Square, and Prohibition liquor cases. Come dusk you’ll usually find me out walking the courthouse lawn.',
      choices: [
        { label: 'What about Charlie Birger?', nextId: 'birger' },
        { label: 'How is Prohibition around Benton?', nextId: 'prohibition' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    background_dusk: {
      id: 'background_dusk',
      text: 'Long enough to know this Square. Back in March of 1922, when I was a deputy sheriff, I led the roundup that caught the gang planning to rob the Benton State Bank—they had nitro-glycerin, acetylene torches, and a safecracking kit with them. You learn to read a man’s intentions from across a public square, and an evening walk around this lawn keeps me close to whatever’s stirring.',
      choices: [
        { label: 'What about Charlie Birger?', nextId: 'birger_dusk' },
        { label: 'How is Prohibition around Benton?', nextId: 'prohibition' },
        { label: 'Back to other topics', nextId: 'root_dusk' },
      ],
    },
    prohibition: {
      id: 'prohibition',
      text: 'Between Prohibition liquor runs and busy Saturday coal-town crowds, my deputies stay moving. Folks talk plenty about Williamson County to the south, so we keep a steady hand right here at the county seat.',
      choices: [
        { label: 'What about the County Jail & court cases?', nextId: 'jail' },
        { label: 'Ask about Charlie Birger', nextId: 'birger' },
        { label: 'Something else', nextId: 'root' },
      ],
    },
    birger: {
      id: 'birger',
      text: 'Back in March, Circuit Judge D. T. Hartwell down in Marion released Charlie Birger from a year’s jail sentence as a confessed liquor-law violator—after he paid a $1,000 fine and $60 in court costs. Plenty of whispering about Birger and the Shelton brothers, though I deal in warrants, not barbershop rumors.',
      choices: [
        { label: 'Are bootleggers active around here?', nextId: 'prohibition' },
        { label: 'Tell me about the new traffic rules', nextId: 'traffic' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    traffic: {
      id: 'traffic',
      text: 'The Evening News printed the new traffic rules back in February. Too many Model Ts double-parking on the brick Square and blocking farm wagons! Keep to the right-hand lane, park clean by the curb, and leave the crosswalks open.',
      choices: [
        { label: 'What about the County Jail & courthouse?', nextId: 'jail' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    jail: {
      id: 'jail',
      text: 'Circuit court meets right upstairs inside this 1874 courthouse. Most days it’s property disputes, minor liquor fines, and traffic dockets—nothing like the headlines coming out of Herrin, and I intend to keep it that way.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },

  mayor: {
    root: {
      id: 'root',
      text: 'Good day—George Lampley, Mayor of Benton. Always glad to welcome someone to the Franklin County seat. Look around: brick paving, six stories at First National Bank, and the Square humming.',
      choices: [
        { label: 'How did Benton respond to the March tornado?', nextId: 'tornado' },
        { label: 'How is Benton growing these days?', nextId: 'growth' },
        { label: 'What about the rivalry with West Frankfort?', nextId: 'rivalry' },
        { label: 'Who founded Benton?', nextId: 'founders' },
        { label: 'What do the old records say about the Square?', nextId: 'square_founding' },
      ],
    },
    founders: {
      id: 'founders',
      text: 'Benton owes its start to Walter S. Akin, our county assessor, and John Ewing, who donated the twenty-two acres for the town site. I’ve been mayor since 1923, following Mayor Skinner, and I mean to keep this Square the pride of Franklin County through my term.',
      choices: [
        { label: 'How is Benton growing these days?', nextId: 'growth' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    tornado: {
      id: 'tornado',
      text: 'Wednesday, March 18th was the darkest afternoon Southern Illinois has ever known—Gorham, Murphysboro, De Soto, and West Frankfort hit hard. Benton’s hospitals took in twenty-seven injured, and the Evening News opened a relief fund right away. Folks here gave everything they could spare.',
      choices: [
        { label: 'How are the mines and town holding up?', nextId: 'growth' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    growth: {
      id: 'growth',
      text: 'Coal put Franklin County on the map. We paved this Square back in 1911–12, First National put up its fireproof bank building in 1919, and the Ward Building just opened our public library upstairs last August. Just this January the commissioners contracted for a new American-LaFrance fire truck, and I expect we can pay it off without direct taxation. Even with Benton No. 1 closing last year, the county trade still flows right through this Square.',
      choices: [
        { label: 'What new business came to the Square this spring?', nextId: 'woolworth' },
        { label: 'How does Benton compare with West Frankfort?', nextId: 'rivalry' },
        { label: 'Ask about the March tornado relief', nextId: 'tornado' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    woolworth: {
      id: 'woolworth',
      text: 'F. W. Woolworth’s new five-and-ten opened at 504 West Side Square this spring. Folks were invited in to inspect the store on Friday, April 24th, and the grand opening came Saturday, April 25th, at eight in the morning, with orchestra music and balloons for the children. A fine addition to our Square’s trade. Earlier, on March 5th, a calliope truck even gave a concert right here on the Square.',
      choices: [
        { label: 'How is Benton growing these days?', nextId: 'growth' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    rivalry: {
      id: 'rivalry',
      text: 'West Frankfort boomed from two thousand folks to over eight thousand in ten years, and they love reminding us of it on the basketball court! Still, Benton holds the courthouse, the county records, and the finest public square in Southern Illinois.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },

    square_founding: {
      id: 'square_founding',
      text: 'The old county histories say the center of the public square was marked by a stake at the root of a forked hickory tree. Walter S. Akin and John Ewing gave the town-site land. At the first sale of town lots, thirty-three lots brought $2,620.62 altogether—Lot 38, the one with a well, sold for $235. The first courthouse was only a small frame building, put up in 1841 for $539.50.',
      choices: [
        { label: 'Who founded Benton?', nextId: 'founders' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  saddler: {
    root: {
      id: 'root',
      text: 'Mind the harness oil! Charles A. Jackson—running my father’s old stand, A. D. Jackson Saddlery, right here on the South Side. Father started this shop back in 1855 and passed on in ’06, and we’re still stitching leather for half of Franklin County.',
      choices: [
        { label: 'Do farmers still bring horse teams in 1925?', nextId: 'teams' },
        { label: 'Are Model Ts hurting the harness trade?', nextId: 'cars' },
        { label: 'What’s the word from the county farms?', nextId: 'farms' },
        { label: 'Tell me about your father’s shop', nextId: 'family' },
      ],
    },
    teams: {
      id: 'teams',
      text: 'You bet they do! The Square has brick paving and Route 37 is improving, but get two miles off the hard road after a rain and a Model T sinks to its axles. A good team and sturdy leather traces still haul Franklin County’s grain and produce.',
      choices: [
        { label: 'How are Model Ts changing the Square?', nextId: 'cars' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    cars: {
      id: 'cars',
      text: 'Nine out of ten rigs around the Square are Fords now—touring cars, coupes, delivery trucks. We still stitch collars, reins, and farm harnesses, plus leather bags and repairs, so A. D. Jackson isn’t closing its doors anytime soon.',
      choices: [
        { label: 'How are local farms doing this year?', nextId: 'farms' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    farms: {
      id: 'farms',
      text: 'Folks haul in corn, peaches, and feed sacks every week, and everyone’s still pitching in for neighbors whose barns went down in the March tornado. Come county fair time, the whole South Side smells like fresh leather and sweet corn.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },

    family: {
      id: 'family',
      text: 'Father opened his little harness store in August 1855, at the urging of his friend Sam K. Casey, when Benton was just starting to grow. I was born in 1866, so that beginning is his story, not mine. Folks still tell that he was one of the few men around here who voted for Lincoln in 1860 and 1864, in a county that leaned Democratic. I do remember the fire of 1897: the store burned, a $40,000 loss with no insurance, and we rebuilt it covering practically a city block. I married Daisy Webster, daughter of the druggist Byron Webster, and later Carrie Layman, sister of Thomas J. Layman.',
      choices: [
        { label: 'Do farmers still bring horse teams in 1925?', nextId: 'teams' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  roy_c_martin: {
    root: {
      id: 'root',
      text: 'Good day. I’m Roy C. Martin, Franklin County’s State’s Attorney in 1925.',
      choices: [
        { label: 'Where were your earlier law offices?', nextId: 'offices' },
        { label: 'Who are the other county officers?', nextId: 'officers' },
        { label: 'Which court circuit includes Franklin County?', nextId: 'circuit' },
      ],
    },
    offices: {
      id: 'offices',
      text: 'The 1918 yearbook and the 1919 Scarab listed me as a lawyer in the Hart Building. In 1921, Benton’s city directory listed me as state’s attorney at 601 W Public Square.',
      choices: [{ label: 'Back to other topics', nextId: 'root' }],
    },
    officers: {
      id: 'officers',
      text: 'The 1925 county officers include County Judge Sidney M. Ward, County Clerk Fred Bagley, Circuit Clerk Mary Y. Runnels, Treasurer Ona M. Kirk, Sheriff Henry Dorris, and Superintendent of Schools Elmer B. Swofford.',
      choices: [{ label: 'Back to other topics', nextId: 'root' }],
    },
    circuit: {
      id: 'circuit',
      text: 'Franklin County is in the Second Judicial Circuit. Its three circuit judges are J. C. Eagleton of Robinson, Charles H. Miller of Benton, and Julius C. Kern of Carmi.',
      choices: [{ label: 'Back to other topics', nextId: 'root' }],
    },
  },

  usher: {
    root: {
      id: 'root',
      text: 'Welcome to the Capitol Theatre—Reid, Yemm and Hayes call it Southern Illinois’ Most Beautiful Play-House! Evening shows fill up fast once the marquee bulbs come on.',
      choices: [
        { label: 'What silent pictures and shows are playing?', nextId: 'films' },
        { label: 'Tell me about the live music inside', nextId: 'music' },
        { label: 'Any entertainment rumors from Chicago or St. Louis?', nextId: 'rumors' },
      ],
    },
    films: {
      id: 'films',
      text: 'We run first-run silent features, vaudeville, and road attractions—back in February the schoolkids packed the house for “Abraham Lincoln,” and in January we showed “Tarnish” with a Mack Sennett comedy. Over at the Star Theatre they run Hoot Gibson westerns for ten and twenty cents.',
      choices: [
        { label: 'How does the live accompaniment work?', nextId: 'music' },
        { label: 'Hear any big-city theatre rumors?', nextId: 'rumors' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    music: {
      id: 'music',
      text: 'Nothing beats a full house with our organist and pit piano following every chase and love scene live. Between reels, you’ll hear folks humming the latest Victor foxtrots they bought over at Stegmeyer-Woolard’s Victrola counter.',
      choices: [
        { label: 'Will pictures ever actually talk?', nextId: 'rumors' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    rumors: {
      id: 'rumors',
      text: 'Road managers coming down from St. Louis and Chicago keep talking about De Forest Phonofilm shorts where sound is printed right onto the film! Folks also argue whether home radio sets—tuning in WGN and KYW Chicago—will steal theatre crowds. Not if you see our marquee lit up tonight!',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },

  miner: {
    root: {
      id: 'root',
      text: 'Just came off shift and walked up to the Square for a breather. Hard work underground, but Franklin County coal keeps the whole Midwest warm.',
      choices: [
        { label: 'Which mines are working around here?', nextId: 'mines' },
        { label: 'How is mine safety after the tornado?', nextId: 'safety' },
        { label: 'Following Benton vs. West Frankfort sports?', nextId: 'sports' },
      ],
    },
    mines: {
      id: 'mines',
      text: 'Benton No. 1 closed in March ’24 and No. 2 the year before, so plenty of us commute to Orient No. 1 and No. 2, Old Ben, Zeigler, or Valier. New Orient No. 2 near West Frankfort is called the biggest coal mine in the world.',
      choices: [
        { label: 'Did the March tornado hit Orient No. 2?', nextId: 'safety' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    safety: {
      id: 'safety',
      text: 'The March 18th tornado tore up Orient No. 2’s surface tipple and knocked down its water tower, though the men underground were spared the funnel. Still, coal falls happen—the Evening News just ran word of a fatal fall at Orient No. 2, and another mine shut down indefinitely in March. We watch out for each other.',
      choices: [
        { label: 'What do miners do to unwind?', nextId: 'sports' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    sports: {
      id: 'sports',
      text: 'Half the shift is from Benton and half from West Frankfort, so you can imagine the ribbing! We still bring up Benton’s 9–6 Turkey Day football win last November, and they bring back that 13–10 district basketball final in March.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },

  newsboy: {
    root: {
      id: 'root',
      text: 'Benton Evening News! Read all about it—Egyptian Conference sports, county-seat news, and dispatches from St. Louis to Cairo! What headline are you after?',
      choices: [
        { label: 'How did Benton High do against West Frankfort?', nextId: 'rivalry' },
        { label: 'Who are Southern Illinois’ big sports heroes?', nextId: 'heroes' },
        { label: 'What’s the word from Cairo, St. Louis & Chicago?', nextId: 'rumors' },
        { label: 'Anything new on the Square this year?', nextId: 'woolworth' },
      ],
    },
    woolworth: {
      id: 'woolworth',
      text: 'Extra! The new F. W. Woolworth five-and-ten opened at 504 West Side Square! They let folks in to look around on Friday, April 24th, and threw the doors open for the grand opening Saturday, April 25th, at eight o’clock sharp. There was an orchestra playing, and every youngster in Benton went home with a balloon!',
      choices: [
        { label: 'Did the paper cover the March calliope concert?', nextId: 'calliope' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    calliope: {
      id: 'calliope',
      text: 'Sure did—the Evening News of March 5th told how a calliope truck rolled onto the Square and gave a concert, steam whistles tooting out tunes for everybody on the sidewalks. You could hear it clear across to the courthouse!',
      choices: [
        { label: 'Tell me about the Woolworth opening', nextId: 'woolworth' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    rivalry: {
      id: 'rivalry',
      text: 'Our Benton High “Red Devils”—the Maroon and White—beat West Frankfort 9–6 on Thanksgiving ’24 even with Capt. R. Z. Hickman out! Carmi “Cat” Ross scored all nine points with a field goal and a late touchdown. Then in March ’25 Frankfort edged us 13–10 in the district basketball final—closest game you ever saw! And last Christmas Day a fire hit J. E. Pope’s shoe store—the papers said it started from an oil stove.',
      choices: [
        { label: 'Tell me about our track & regional heroes', nextId: 'heroes' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    heroes: {
      id: 'heroes',
      text: 'Mount Vernon’s own Ray Blades is tearing up National League pitching for the St. Louis Cardinals this season! And everybody still talks about Harold Osborn—cleared 6 feet 7 inches in the high jump and won Olympic gold in Paris last summer. Plus our own Benton track squad won the Franklin County meet four straight years!',
      choices: [
        { label: 'What about the Benton–West Frankfort games?', nextId: 'rivalry' },
        { label: 'Any river or big-city dispatches?', nextId: 'rumors' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    rumors: {
      id: 'rumors',
      text: 'Down at Cairo, cars still wait on ferries across the Ohio and Mississippi, though Congress issued a report in February on private toll bridges! Illinois Central is building huge locomotive shops at Paducah, Red Grange is the talk of Illinois football, and folks wonder if WGN radio will ever replace us paperboys—fat chance!',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },

  sodajerk: {
    root: {
      id: 'root',
      text: 'Welcome to Abney Drug Co., Northeast Corner—Phone 715! Step out of that Southern Illinois heat. Cherry phosphate, chocolate ice cream soda, or just catching up on Square gossip?',
      choices: [
        { label: 'What’s the latest town gossip?', nextId: 'gossip' },
        { label: 'Who passes through on Route 37?', nextId: 'travelers' },
        { label: 'What’s popular at the soda fountain?', nextId: 'fountain' },
      ],
    },
    gossip: {
      id: 'gossip',
      text: 'Everybody’s talking about two things at the counter: who’s buying a new radio set to pull in Chicago jazz, and whether Florida land prices can really keep climbing forever. Back in April the whole town turned out for Woolworth’s grand opening over at 504 West Side Square—orchestra music and balloons for every kid. Oh—and the young folks all gather here before walking down to the Capitol Theatre. We still hand out Wampole’s ink blotters stamped “Abney Drug Company / N.E. Cor. Square / Benton, Illinois.”',
      choices: [
        { label: 'Tell me about travelers passing through', nextId: 'travelers' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    travelers: {
      id: 'travelers',
      text: 'We get motorists rolling down Route 37 toward Cairo and Paducah, plus drummers off the Illinois Central and C. & E. I. trains. Last spring folks were heading down to Shawneetown for the Lafayette river celebration—and plenty of Benton families camp along the Ohio on weekends.',
      choices: [
        { label: 'What’s cold at the fountain today?', nextId: 'fountain' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    fountain: {
      id: 'fountain',
      text: 'Nickel cherry phosphates, ten-cent malted milks, and fresh vanilla ice cream sodas! On a warm September afternoon you can barely hear the Victrola over the clink of soda spoons.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },
  librarian: {
    root: {
      id: 'root',
      text: 'Good day! I\'m Miss Helen S. Dickson, librarian of the Benton Public Library. Our library is right upstairs here in the Ward Building, in Rooms 27\u201329. May I help you find something to read?',
      choices: [
        { label: 'When did the library open?', nextId: 'opened' },
        { label: 'What books do you have?', nextId: 'books' },
        { label: 'What\'s it like on this corner?', nextId: 'corner' },
      ],
    },
    opened: {
      id: 'opened',
      text: 'The library board leased these rooms on January 13, 1924, and we opened our doors to the public on August 15, 1924. So we\'re just a year old this summer\u2014Benton\'s very first public library!',
      choices: [
        { label: 'What books do you have?', nextId: 'books' },
        { label: 'What\'s it like on this corner?', nextId: 'corner' },
        { label: 'Thank you, Miss Dickson', nextId: 'root' },
      ],
    },
    books: {
      id: 'books',
      text: 'We opened with about three thousand books, and new books and periodicals keep coming in. The children especially love Saturday afternoons. Farmers\' wives stop in after market, and the high school students come by for their lessons. Every shelf we fill feels like a small victory.',
      choices: [
        { label: 'When did the library open?', nextId: 'opened' },
        { label: 'What\'s it like on this corner?', nextId: 'corner' },
        { label: 'Thank you, Miss Dickson', nextId: 'root' },
      ],
    },
    corner: {
      id: 'corner',
      text: 'This is the southeast corner of the Square, and the Capitol Theatre is just down the block. On picture nights the sidewalk fills with families, and on Saturdays the farm wagons and Model Ts keep it busy all day. It\'s a fine place for a library.',
      choices: [
        { label: 'What books do you have?', nextId: 'books' },
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },
  doctor: {
    root: {
      id: 'root',
      text: 'Good afternoon. Dr. John B. Moore. My brothers and I run Moore Hospital, up on the sixth floor of this First National Bank Building. What can I do for you?',
      choices: [
        { label: 'A hospital on the sixth floor?', nextId: 'floor' },
        { label: 'Who are your patients?', nextId: 'patients' },
        { label: 'How long have you been here?', nextId: 'history' },
      ],
    },
    floor: {
      id: 'floor',
      text: 'Yes, right at the top! This is the tallest building in Benton, and it\'s fireproof\u2014brick walls on a reinforced concrete frame, built in 1919. Patients ride the elevator up, which beats climbing six flights when you\'re poorly.',
      choices: [
        { label: 'Who are your patients?', nextId: 'patients' },
        { label: 'How long have you been here?', nextId: 'history' },
        { label: 'Thank you, Doctor', nextId: 'root' },
      ],
    },
    patients: {
      id: 'patients',
      text: 'Mostly Franklin County mining and farming families\u2014a miner hurt at the shaft, a farmhand with a broken arm, mothers bringing in sick children. Since 1923 I have treated a good many injured miners from the Black Star Coal Company mine at Logan, and when their insurance carrier went under this summer I was still owed $999.40 for that care. And on March 18th, when the tornado filled West Frankfort’s Union Hospital, the overflow of injured was brought up here to the sixth floor. The Evening News often mentions folks recovering "at the Moore hospital."',
      choices: [
        { label: 'A hospital on the sixth floor?', nextId: 'floor' },
        { label: 'How long have you been here?', nextId: 'history' },
        { label: 'Thank you, Doctor', nextId: 'root' },
      ],
    },
    history: {
      id: 'history',
      text: 'Moore Hospital opened in 1920, and it was Benton\'s first official hospital. We\'re outgrowing these rooms, though\u2014I\'m building a new hospital on North Main Street, and we expect to move there next year, in 1926.',
      choices: [
        { label: 'Who are your patients?', nextId: 'patients' },
        { label: 'Ask about something else', nextId: 'root' },
      ],
    },
  },
  birger: {
    root: {
      id: 'root',
      text: 'Evening, old boy—how you doin’? Nice night to take the air on Benton’s Square, ain’t it? Just pulled the touring car up to stretch our legs and say hello to a few friends. Don’t mind Sheriff Dorris over yonder on the courthouse grass—he likes to walk that lawn of an evening and keep an eye on things.',
      choices: [
        { label: 'Heard you just got out of county jail, Charlie?', nextId: 'jail' },
        { label: 'How’s business down at Shady Rest?', nextId: 'shady_rest' },
        { label: 'Sheriff Dorris is watching you pretty close.', nextId: 'sheriff_watch' },
      ],
    },
    jail: {
      id: 'jail',
      text: 'Ha—news travels fast up Route 37, friend. That Klan raider S. Glenn Young got me hauled up before federal court in Danville late last year—twenty-five hundred dollar fine and a stretch in the Vermilion County lockup. I paid my freight and walked right back out the front door. Believe me, old boy, I’ve seen all the county jails I ever care to see.',
      choices: [
        { label: 'And S. Glenn Young isn’t raiding anymore?', nextId: 'shady_rest' },
        { label: 'What do you make of Sheriff Dorris over there?', nextId: 'sheriff_watch' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    shady_rest: {
      id: 'shady_rest',
      text: 'Wide open and jumping every night, friend! Built Shady Rest out of good Illinois logs last year just west of the Saline line—barbecue, music, and a dry throat never goes home thirsty. Now that Young and Ora Thomas settled their score down in Herrin back in January, Carl Shelton and his brothers and I shook hands to keep Southern Illinois smooth and peaceful.',
      choices: [
        { label: 'Sounds like you feel pretty untouchable in 1925.', nextId: 'jail' },
        { label: 'Think Sheriff Dorris agrees?', nextId: 'sheriff_watch' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    sheriff_watch: {
      id: 'sheriff_watch',
      text: 'Let him watch—a man likes a good audience, and folks say I favor Tom Mix in the picture shows anyway. Always treat a county lawman polite, old boy—and Sheriff Dorris keeps his office right inside that courthouse. Benton’s a fine little town to pass through at dusk, and long as a fellow minds his manners, nobody’s got a thing to fret about.',
      choices: [
        { label: 'Tell me about getting out of lockup', nextId: 'jail' },
        { label: 'Tell me about Shady Rest & the Sheltons', nextId: 'shady_rest' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  rea: {
    root: {
      id: 'root',
      text: 'Good day to you. S. C. D. Rea—real estate and insurance, right here at 301 North Side Square. What can I tell you about our Square?',
      choices: [
        { label: 'How did coal change Benton?', nextId: 'coal' },
        { label: 'Tell me about these brick business blocks', nextId: 'blocks' },
        { label: 'Are you active in the Masons?', nextId: 'lodge' },
        { label: 'What does your realty office handle?', nextId: 'realty' },
        { label: 'What do the old lot records say?', nextId: 'lots' },
      ],
    },
    coal: {
      id: 'coal',
      text: 'Coal. Franklin County went from quiet farm country to a county full of shaft mines—Orient, Old Ben, Zeigler. Miners and their families came in by the hundreds, and every one of them needed a house, a lot, or a storefront. Land around Benton that nobody much wanted turned valuable in a hurry.',
      choices: [
        { label: 'Tell me about these brick business blocks', nextId: 'blocks' },
        { label: 'What does your realty office handle?', nextId: 'realty' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    blocks: {
      id: 'blocks',
      text: 'Look around the Square. Back in 1912 the county’s own booster book bragged that the Square was almost solidly surrounded by modern business blocks—the Ward Building, the Browning building, the Jackson Block, the Mitchell Block, the Swofford building. Most of them had gone up within just a few years, and the six-story First National Bank Building came after that, in 1919. Benton built itself in brick.',
      choices: [
        { label: 'How did coal change Benton?', nextId: 'coal' },
        { label: 'Are you active in the Masons?', nextId: 'lodge' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    lodge: {
      id: 'lodge',
      text: 'I am. I’m a Mason, and I’ve served as Grand Representative from Benton. During the Great War I worked on civic and war committees alongside Judge W. H. Hart and G. C. Buntin. The courthouse lawn out there is where the whole county comes to do its business, and the Square is the heart of it.',
      choices: [
        { label: 'How did coal change Benton?', nextId: 'coal' },
        { label: 'What does your realty office handle?', nextId: 'realty' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    realty: {
      id: 'realty',
      text: 'S. C. D. Rea Realty, 301 Public Square. A few years back the sign read Rea Bros. Realty, “301 North Side Square.” We handle lots, houses, business property and insurance. I founded the business in 1911. If you’re looking to buy in Benton, you’ve come to the right corner.',
      choices: [
        { label: 'Tell me about these brick business blocks', nextId: 'blocks' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },

    lots: {
      id: 'lots',
      text: 'The old county history tells of Abraham Rea, an early settler here. At the first sale of town lots he bid on Lot 38, the one with a well, and it was struck off to him for $235. He put up a round log house, fourteen by sixteen feet, to keep a grocery—the first improvement in the town aside from the county buildings. I deal in lots myself, so I like that story, though the books do not say how our family lines connect.',
      choices: [
        { label: 'Tell me about these brick business blocks', nextId: 'blocks' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  jsmithmoore: {
    root: {
      id: 'root',
      text: 'Good afternoon. J. Smith Moore. Fine day to be out on the Square, isn’t it? The county seat is the place where Franklin County meets—farmers, miners, merchants, lawyers headed for the courthouse.',
      choices: [
        { label: 'What is civic life like in Benton?', nextId: 'civic' },
        { label: 'Tell me about the paving and improvements', nextId: 'paving' },
        { label: 'Why is the Square the county hub?', nextId: 'hub' },
      ],
    },
    civic: {
      id: 'civic',
      text: 'Busy and neighborly. Mayor Lampley and the commissioners keep the city moving—just this year they contracted for a new American-LaFrance fire truck and worked on securing the city’s water supply. The Rotary Club arranges special Capitol Theatre matinees for the schoolchildren, and the American Legion keeps its club room in the Ward Building.',
      choices: [
        { label: 'Tell me about the paving and improvements', nextId: 'paving' },
        { label: 'Why is the Square the county hub?', nextId: 'hub' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    paving: {
      id: 'paving',
      text: 'The Square and the principal streets were paved back around 1911 and 1912—eighty thousand dollars’ worth, the county book said—with concrete sidewalks to follow. Now the Sanborn map notes some fifteen miles of paving and electric street lights. Quite a change from the mud and dust of the old days, and they’re building more hard roads across the state this year.',
      choices: [
        { label: 'What is civic life like in Benton?', nextId: 'civic' },
        { label: 'Why is the Square the county hub?', nextId: 'hub' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    hub: {
      id: 'hub',
      text: 'Everything circles the courthouse. Deeds and court days bring people in from all over Franklin County, and while they’re here they trade at the stores on all four sides. Woolworth’s opened on the West Side this spring, the public library is upstairs in the Ward Building, and Saturday brings the pay-day crowds in from the mines.',
      choices: [
        { label: 'What is civic life like in Benton?', nextId: 'civic' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  ward: {
    root: {
      id: 'root',
      text: 'Welcome to the South Side. Robert R. Ward, of the Benton State Bank over on the East Side. And this big three-story block behind me is the Ward Building—the largest building on the Square.',
      choices: [
        { label: 'Tell me about the Benton State Bank', nextId: 'bank' },
        { label: 'What is upstairs in the Ward Building?', nextId: 'library' },
        { label: 'Who else has offices here?', nextId: 'tenants' },
        { label: 'Tell me about your family and the bank', nextId: 'family' },
      ],
    },
    bank: {
      id: 'bank',
      text: 'The first bank organized in Franklin County was the bank of Ward and Moore. It later became the Benton State Bank, on the east side of the Square, in a building put up about 1902. The ads say “Established 1875.” It has been a family business of long standing.',
      choices: [
        { label: 'What is upstairs in the Ward Building?', nextId: 'library' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    library: {
      id: 'library',
      text: 'Benton’s first Public Library opened upstairs here on August 15th, 1924, in rooms 27 to 29, with Miss Helen S. Dickson as librarian and about three thousand books on the shelves. You’ll see her about the building. It pleases me to see children and grown folks climbing those stairs for books.',
      choices: [
        { label: 'Who else has offices here?', nextId: 'tenants' },
        { label: 'Tell me about the Benton State Bank', nextId: 'bank' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    tenants: {
      id: 'tenants',
      text: 'Lawyers, abstract companies, insurance men—the Ward Building has housed plenty of them over the years. The American Legion Auxiliary keeps a club room here too—the Legion Women’s Auxiliary was organized in that club room on February 7th, 1921. And J. V. Walker & Sons, the clothiers, were in the Ward Building back in 1922; you’ll find them just west of here on the South Side now.',
      choices: [
        { label: 'What is upstairs in the Ward Building?', nextId: 'library' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },

    family: {
      id: 'family',
      text: 'My father, William R. Ward, and Captain C. Moore started the Exchange Bank of Ward and Moore, the first bank in Franklin County. Father was president of the Benton State Bank until he died in March 1905. My brother and I put up this Ward Building in honor of his memory. I married Terzie Kirkpatrick in 1905; her father, R. D. Kirkpatrick, served in the legislature. During the war the county Red Cross kept its headquarters room in the Benton State Bank. Across the Square, the First National Bank is the other big bank in town. W. W. McFall was its president for years, until he died in December 1922.',
      choices: [
        { label: 'Tell me about the Benton State Bank', nextId: 'bank' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  hart: {
    root: {
      id: 'root',
      text: 'Good day. William H. Hart, attorney at law. This is the Hart Building, 602 West Side Square. I have practiced law in Benton for many years, and I served as county judge.',
      choices: [
        { label: 'How did you come to the law?', nextId: 'law' },
        { label: 'Tell me about the coal business', nextId: 'coal' },
        { label: 'Tell me about the Hart Building', nextId: 'building' },
        { label: 'Who were your neighbors in the law?', nextId: 'neighbors' },
      ],
    },
    law: {
      id: 'law',
      text: 'I was born in Williamson County in 1862 and taught school for ten years. Then I studied law under Daniel M. Browning right here in Benton, and was admitted to the bar. I was elected county judge in 1898. My sons have joined the practice—Hart & Hart has its offices in this building.',
      choices: [
        { label: 'Tell me about the coal business', nextId: 'coal' },
        { label: 'Tell me about the Hart Building', nextId: 'building' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    coal: {
      id: 'coal',
      text: 'From 1906 to 1917 I was in partnership with Walter W. Williams, and we developed coal properties for the Zeigler Coal Company, the Leiter estate, the U.S. Fuel Company and Old Ben. The Hart-Williams Coal Company worked a shaft mine near Herrin. Since then I have served as counsel for Old Ben Coal Corporation, the Benton State Bank and others.',
      choices: [
        { label: 'How did you come to the law?', nextId: 'law' },
        { label: 'Tell me about the Hart Building', nextId: 'building' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    building: {
      id: 'building',
      text: 'A two-story brick block with three wide window bays upstairs and striped awnings—you can see it in the 1912 photograph. Nolen Mercantile kept its department store here. Mrs. Hart and I were among those who petitioned the city for a public library back in 1916, and I’m glad to see Benton has one now.',
      choices: [
        { label: 'How did you come to the law?', nextId: 'law' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },

    neighbors: {
      id: 'neighbors',
      text: 'I read law under Daniel M. Browning, then went into the office of Browning and Cantrell until Mr. Browning became Commissioner of Indian Affairs. Later I practiced with W. S. Spiller until I was elected county judge in 1898. George Hickman read law in the Hart and Spiller office and afterward took up that practice. Payton Pope’s son-in-law, George Powers, worked for the Hart and Williams Coal Company. And I have served as counsel for the Benton State Bank, even while First National stands across on the North Side. W. W. McFall was president of First National for years, until he died in December 1922.',
      choices: [
        { label: 'How did you come to the law?', nextId: 'law' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  walker: {
    root: {
      id: 'root',
      text: 'Step right up! I’m a clerk here at J. V. Walker & Sons, South Side Square—Phone 374. Quality clothes for men and younger men. Come in and let us fit you out.',
      choices: [
        { label: 'What are men wearing in 1925?', nextId: 'fashion' },
        { label: 'How are Saturdays on the South Side?', nextId: 'saturday' },
        { label: 'Where was your store before?', nextId: 'history' },
        { label: 'Who was J. V. Walker?', nextId: 'founder' },
      ],
    },
    fashion: {
      id: 'fashion',
      text: 'Our ad in the high school Scarab says it plain: “Quality Clothes for Men and Younger Men.” The young fellows want a smart suit with a good fit, and the older men want something that wears. We carry better clothes for both.',
      choices: [
        { label: 'How are Saturdays on the South Side?', nextId: 'saturday' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    saturday: {
      id: 'saturday',
      text: 'Saturday is the day. The miners come in from the shafts with their pay, and the South Side fills up—clothing, shoes, candy, jewelry, all along this walk. George McReynolds sells men’s and boys’ clothing down the block, and Cline-Vick Drug, the Rexall store, opened on this South Side last year, in 1924. There’s plenty of trade for everybody.',
      choices: [
        { label: 'What are men wearing in 1925?', nextId: 'fashion' },
        { label: 'Where was your store before?', nextId: 'history' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    history: {
      id: 'history',
      text: 'Back in 1922 we were in the Ward Building, just a few doors east of here. Now we’re here on the South Side Square, right next to the Ward Building, with the hall up on the third floor above us.',
      choices: [
        { label: 'How are Saturdays on the South Side?', nextId: 'saturday' },
        { label: 'Who was J. V. Walker?', nextId: 'founder' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    founder: {
      id: 'founder',
      text: 'J. V. Walker started the firm over in Carterville, in Williamson County, back in 1884, and trained his sons Fred, Carl, and Jo in the clothing trade. He passed away in October 1913, and his eldest son, Fred, took over the business. The Benton store came later—Mr. Brown from the Carterville store was sent up to open it.',
      choices: [
        { label: 'What are men wearing in 1925?', nextId: 'fashion' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  campbell: {
    root: {
      id: 'root',
      text: 'Howdy! W. E. Campbell, hardware on the southeast corner of the Square. Furniture on South Main Street, and we’re headquarters for radios and radio supplies. Phone 37.',
      choices: [
        { label: 'What do you sell for Benton homes?', nextId: 'homes' },
        { label: 'What was on this corner before?', nextId: 'corner' },
        { label: 'What about the Capitol Theatre?', nextId: 'capitol' },
      ],
    },
    homes: {
      id: 'homes',
      text: 'Hardware for the house and farm, furniture for the parlor and kitchen, and now radios—everybody wants to hear what’s on the air. We’re glad to outfit a young couple setting up housekeeping in Benton.',
      choices: [
        { label: 'What was on this corner before?', nextId: 'corner' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    corner: {
      id: 'corner',
      text: 'The old McCreery block stood on the southeast corner—the Hotel McCreery, with the post office in its center. It burned, and the corner was rebuilt. The Odd Fellows building from back around 1886 was Campbell’s hardware too.',
      choices: [
        { label: 'What about the Capitol Theatre?', nextId: 'capitol' },
        { label: 'What do you sell for Benton homes?', nextId: 'homes' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    capitol: {
      id: 'capitol',
      text: 'The Capitol Theatre is right next door, just off the Square—Reid, Yemm and Hayes advertise it as “Southern Illinois’ Most Beautiful Play-House,” with pictures, vaudeville and road attractions. It brings crowds to this corner, and crowds are good for business.',
      choices: [
        { label: 'What was on this corner before?', nextId: 'corner' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  webster: {
    root: {
      id: 'root',
      text: 'Good day to you. J. E. Webster, druggist. I’ve kept a drug store on this West Side for a good many years. Pull up a chair—well, there isn’t one out here, but stay and talk.',
      choices: [
        { label: 'What do you remember of the old Square?', nextId: 'olddays' },
        { label: 'What happened to the old wooden stores?', nextId: 'fire' },
        { label: 'What do you sell at Webster’s?', nextId: 'goods' },
        { label: 'Were there other Websters in the drug trade?', nextId: 'byron' },
      ],
    },
    olddays: {
      id: 'olddays',
      text: 'There was a time when this Square was dirt—Webster’s Drug Store looked out over an unpaved square, with buggies and wagons at the hitching rails, as in the old photograph of the northwest corner. Now it’s paved brick, automobiles, and six stories of bank building on the North Side.',
      choices: [
        { label: 'What happened to the old wooden stores?', nextId: 'fire' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    fire: {
      id: 'fire',
      text: 'In 1908 the wooden buildings along the west side burned—Browning’s dry goods, the news agency, the Webster drug store, the millinery, the harness shop and the grocery. The West Side was rebuilt in brick, and here we are.',
      choices: [
        { label: 'What do you sell at Webster’s?', nextId: 'goods' },
        { label: 'What do you remember of the old Square?', nextId: 'olddays' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    goods: {
      id: 'goods',
      text: 'Drugs and sundries, of course, and fine stationery—Highland Linen and Crane’s Linen Lawn—and Parker pens, a fine gift for a graduate or a young fellow starting out.',
      choices: [
        { label: 'What do you remember of the old Square?', nextId: 'olddays' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },

    byron: {
      id: 'byron',
      text: 'Before my own years on this corner, Byron Webster was known as a leading druggist of Benton and a veteran of the Civil War. His daughter Daisy married Charles A. Jackson of the saddlery on the South Side. The old photograph of the northwest corner shows Webster’s Drug Store looking out over the unpaved Square.',
      choices: [
        { label: 'What do you remember of the old Square?', nextId: 'olddays' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  county_clerk: {
    root: {
      id: 'root',
      text: 'Good day—welcome to the Franklin County Clerk’s Office. County Clerk Fred Bagley heads this office, and we keep the official land deeds, coal-mineral leases, marriage licenses, and county tax rolls right behind this counter and inside our fireproof west vaults. If you’re looking for maps, the framed Franklin County, Ill. · 1925 map on the wall here opens the Courthouse Maps Archive.',
      choices: [
        { label: 'Where can I browse historical maps?', nextId: 'maps' },
        { label: 'What’s stored inside those iron-door vaults?', nextId: 'vaults' },
        { label: 'How busy is the Clerk’s office in 1925?', nextId: 'busy' },
        { label: 'Tell me about this 1875 courthouse', nextId: 'building' },
      ],
    },
    vaults: {
      id: 'vaults',
      text: 'Step right through that open iron door and look for yourself—two concrete-floored brick vaults packed with leather-bound county deed books, plat maps, and steel deed boxes going back to Franklin County’s earliest surveys.',
      choices: [
        { label: 'How busy is the office in 1925?', nextId: 'busy' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    busy: {
      id: 'busy',
      text: 'Busier than ever! Between shaft-mine mineral leases, new town lots around Benton and West Frankfort, and marriage licenses every Saturday, our typewriters and fountain pens barely cool off before five o’clock.',
      choices: [
        { label: 'What’s stored in the vaults?', nextId: 'vaults' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    building: {
      id: 'building',
      text: 'Plans were adopted in January 1874 and builder John J. St. Clair finished her in September 1875 for about twenty-five thousand dollars. Fourteen-foot ceilings keep these offices cool in a Southern Illinois summer.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    maps: {
      id: 'maps',
      text: 'Right here in this office, look for the framed Franklin County, Ill. · 1925 map with the Courthouse Maps Archive plaque beneath it. There you can browse the September 1925 Sanborn sheets, earlier Sanborn maps, the 1938 aerial photographs, and the 1941 Courthouse floor plans.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  circuit_clerk: {
    root: {
      id: 'root',
      text: 'Good day, and welcome to the Circuit Clerk’s Office. I’m Mary Y. Runnels, Franklin County’s Circuit Clerk and Recorder. The voters elected me in 1924 as a Democrat, by more than a thousand votes. I keep the Second Judicial Circuit’s court dockets, civil filings, and decrees right here on the east side of the first floor.',
      choices: [
        { label: 'Tell me about your path to this office', nextId: 'story' },
        { label: 'What cases are on the 1925 docket?', nextId: 'docket' },
        { label: 'What’s kept in your east vaults?', nextId: 'vaults' },
        { label: 'How do I get up to the Court Room?', nextId: 'stairs' },
      ],
    },
    story: {
      id: 'story',
      text: 'I was born in 1880, out near Ewing, the daughter of George Young and Martha Seargeant. I went to the Ewing schools and Ewing College, taught school, and served two years as a deputy clerk. I married William E. Runnels on December 23, 1906. He passed away on December 3, 1918, and left me with our five children. In 1924 the people of Franklin County elected me Circuit Clerk, and I’ve kept these records ever since.',
      choices: [
        { label: 'What cases are on the 1925 docket?', nextId: 'docket' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    docket: {
      id: 'docket',
      text: 'The Second Judicial Circuit docket keeps us busy: civil property disputes, coal-company right-of-way filings, and Prohibition liquor cases. When Circuit Court is in session upstairs before Judge Charles H. Miller, attorneys from the First National Bank Building and the Ward Building keep this counter crowded all morning.',
      choices: [
        { label: 'What’s kept in your east vaults?', nextId: 'vaults' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    vaults: {
      id: 'vaults',
      text: 'Our South and East Vaults hold bound judgment dockets, court decrees, and estate files. The East Vault sits inside the projecting east wing of the courthouse, with a fourteen-foot ceiling and thick brick walls to keep every docket dry and fireproof. Across the hall, in the County Clerk’s vaults — the Records Room — you’ll find The Town Chronicler, who can tell you the stories behind Benton’s old records.',
      choices: [
        { label: 'How do I reach the Court Room?', nextId: 'stairs' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    stairs: {
      id: 'stairs',
      text: 'Head back out to the south end of the central hall. Either of the twin cast-iron spiral staircases takes you straight up to the second-floor landing and the double doors of the Circuit Court Room, where the Second Judicial Circuit holds court.',
      choices: [
        { label: 'Tell me about your path to this office', nextId: 'story' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  court_judge: {
    root: {
      id: 'root',
      text: 'Good day, counselor—or visitor. I’m Charles H. Miller of Benton, one of the circuit judges of the Second Judicial Circuit. You’re standing in the Franklin County Circuit Court Room, the heart of the Second Judicial Circuit here in Benton since September of 1875.',
      choices: [
        { label: 'Tell me about this courtroom', nextId: 'courtroom' },
        { label: 'What are the wing rooms off to the sides?', nextId: 'wings' },
        { label: 'How is justice holding up in 1925?', nextId: 'justice' },
      ],
    },
    courtroom: {
      id: 'courtroom',
      text: 'Every tall arched window lets in Southern Illinois daylight across the well and the spectator pews. Twelve Franklin County jurors sit in that tiered oak box to my right, and when a big trial draws a crowd, folks fill every bench back to the double doors.',
      choices: [
        { label: 'What are the wing rooms around the courtroom?', nextId: 'wings' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    wings: {
      id: 'wings',
      text: 'Behind me through the north door is the North Jurors’ Room, to the west is the West Jurors’ Room, and through that east doorway is my Judges’ Room—my chambers for reviewing Illinois Statutes and written briefs between motions.',
      choices: [
        { label: 'Tell me about this courtroom', nextId: 'courtroom' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    justice: {
      id: 'justice',
      text: 'These are restless years in the coal belt—Prohibition, booming towns, and rough characters crossing county lines. Inside these brick walls, though, the law moves by evidence, sworn testimony, and twelve good neighbors in the jury box.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  court_bailiff: {
    root: {
      id: 'root',
      text: 'Step quietly past the walnut bar if court is about to convene—I’m the Court Bailiff. Visitors are welcome to take in the grand Court Room while we’re between calls on the docket.',
      choices: [
        { label: 'Where do the jurors and attorneys sit?', nextId: 'layout' },
        { label: 'Is Sheriff Dorris in the building today?', nextId: 'sheriff' },
      ],
    },
    layout: {
      id: 'layout',
      text: 'Counsel for both sides sit at the two oak tables right inside the rail, the witness takes the box to the Judge’s left, and the twelve jurors sit in the tiered box along the west wall. Folks from around the county watch from the pews behind me.',
      choices: [
        { label: 'Where is Sheriff Dorris?', nextId: 'sheriff' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    sheriff: {
      id: 'sheriff',
      text: 'During the daytime Sheriff Henry Dorris works downstairs in the First Floor Sheriff’s Office on the east side of the hall. Come dusk—especially when Charlie Birger’s black touring car shows up on the Square—you’ll often find Sheriff Dorris out walking the courthouse lawn, keeping an eye on things.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  court_visitor: {
    root: {
      id: 'root',
      text: 'Drove the wagon in from east of Benton this morning to record a fence-line deed downstairs and thought I’d climb the spiral stairs to see the old courtroom again. Grand room, isn’t it?',
      choices: [
        { label: 'Have you been coming to this courthouse long?', nextId: 'memories' },
        { label: 'How’s the rest of the Square looking today?', nextId: 'square' },
      ],
    },
    memories: {
      id: 'memories',
      text: 'My father watched them raise these brick walls back in 1874 and ’75. They haven’t changed a wall inside since—same tall windows, same twin spiral stairs, same proud 48-star flag standing beside the bench.',
      choices: [
        { label: 'How’s the Square outside?', nextId: 'square' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    square: {
      id: 'square',
      text: 'Busy as a county fair! You can pick up harness leather at Jackson’s Saddlery, a soda at Abney Drug, or catch a silent picture at the Capitol Theatre once the evening lights come on.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  august_cavalli: {
    root: {
      id: 'root',
      text: 'Buon giorno! August Cavalli. Netta and I came into the Square today to do our buying—flour, coffee, a few things for the house. We like to take our time and walk the sidewalks together. What would you care to know?',
      choices: [
        { label: 'What are you shopping for?', nextId: 'supplies' },
        { label: 'How do you two like Benton?', nextId: 'benton' },
        { label: 'What’s the talk around the Square?', nextId: 'gossip' },
      ],
    },
    supplies: {
      id: 'supplies',
      text: 'Coffee and sugar from the grocers, a few things from the hardware, and Netta wants to look at the dry goods. Saturday brings half the county to the Square, so we come early and stroll before the sidewalks get crowded.',
      choices: [
        { label: 'How do you two like Benton?', nextId: 'benton' },
        { label: 'What’s the talk around the Square?', nextId: 'gossip' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    benton: {
      id: 'benton',
      text: 'I was born in Parma, in Italy, in 1888, and Netta was born eleven years later in Cuggioni. We both came to America young, and we met and married here in Franklin County. We have two boys, Nick and George. Benton has been good to us, and Netta is my best friend as well as my wife.',
      choices: [
        { label: 'What are you shopping for?', nextId: 'supplies' },
        { label: 'What’s the talk around the Square?', nextId: 'gossip' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    gossip: {
      id: 'gossip',
      text: 'Everybody is talking about the Capitol Theatre and its pictures, and the Hudson Hotel over on the northeast corner. Netta heard the Baptist church down South Main is still the pride of the town since they finished it in ’22. And of course folks always have something to say about the county business at the Courthouse.',
      choices: [
        { label: 'What are you shopping for?', nextId: 'supplies' },
        { label: 'How do you two like Benton?', nextId: 'benton' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  netta_cavalli: {
    root: {
      id: 'root',
      text: 'Good day, and welcome! I’m Netta Cavalli. August and I are spending the day on the Square, picking up supplies and visiting with friends. It’s a fine day for a stroll together, isn’t it?',
      choices: [
        { label: 'What brings you to the Square?', nextId: 'supplies' },
        { label: 'Tell me about you and August.', nextId: 'together' },
        { label: 'Any news around town?', nextId: 'gossip' },
      ],
    },
    supplies: {
      id: 'supplies',
      text: 'We have a list—thread and cloth, a sack of flour, and something sweet for the boys. I like to stop at the windows and see what’s new. August pretends to be patient, but he always ends up looking too.',
      choices: [
        { label: 'Tell me about you and August.', nextId: 'together' },
        { label: 'Any news around town?', nextId: 'gossip' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    together: {
      id: 'together',
      text: 'We met here in Franklin County, both of us far from Italy, and we have been side by side ever since. Our boys, Nick and George, keep us busy. A walk around the Square together is our favorite part of coming to town.',
      choices: [
        { label: 'What brings you to the Square?', nextId: 'supplies' },
        { label: 'Any news around town?', nextId: 'gossip' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    gossip: {
      id: 'gossip',
      text: 'Oh, the Square is full of news. The ladies say Woolworth’s has lovely new things on the counters, and everyone is talking about the pictures at the Capitol Theatre. And have you seen the new First Baptist Church down South Main? Those limestone columns are beautiful.',
      choices: [
        { label: 'What brings you to the Square?', nextId: 'supplies' },
        { label: 'Tell me about you and August.', nextId: 'together' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  vise: {
    root: {
      id: 'root',
      text: 'Good day. Dr. H. A. Vise—my office is up in Suite 412 of the First National Bank Building. I’m also serving as president of the Benton school board this year. How may I help you?',
      choices: [
        { label: 'Where was your office before?', nextId: 'office' },
        { label: 'Do you make calls out in the country?', nextId: 'calls' },
      ],
    },
    office: {
      id: 'office',
      text: 'Back in 1917 to 1919 my advertisements gave the Browning Building on the West Side. By 1920 I had moved up here to Suite 412 in the First National Bank Building, the tall fireproof building on the North Side.',
      choices: [
        { label: 'Do you make calls out in the country?', nextId: 'calls' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    calls: {
      id: 'calls',
      text: 'I do, and the horse and buggy still serves me well. Out in the Boneyard Woods I stop at August and Netta Cavalli’s grocery and tie the rig to the store post, and the neighbors know the doctor is on call.',
      choices: [
        { label: 'Where was your office before?', nextId: 'office' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  seeber: {
    root: {
      id: 'root',
      text: 'Good afternoon. William P. Seeber, attorney at law—Suite 203, upstairs in the First National Bank Building. What would you like to know?',
      choices: [
        { label: 'Have you always practiced here?', nextId: 'office' },
        { label: 'Have you held public office?', nextId: 'office_held' },
        { label: 'Who are your people here in Benton?', nextId: 'family' },
      ],
    },
    office: {
      id: 'office',
      text: 'For several years my advertisements listed the Ward Building, from about 1916 to 1919. By 1920 I was in Suite 203 of this First National Bank Building, and I’m still here in 1925.',
      choices: [
        { label: 'Have you held public office?', nextId: 'office_held' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    office_held: {
      id: 'office_held',
      text: 'I was elected state’s attorney of Franklin County in 1904. Later, from 1916 to 1918, I served as the first local attorney for the United Mine Workers. In a coal county, the miners’ business is everybody’s business.',
      choices: [
        { label: 'Have you always practiced here?', nextId: 'office' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    family: {
      id: 'family',
      text: 'My mother was Florence Pope, daughter of Benjamin Pope. I read law in the office of Flannigan and Cantrell. I married Elfie Harrison. William Spiller married Ella Harrison, so the Spillers and I are connected through the Harrison family.',
      choices: [
        { label: 'Have you held public office?', nextId: 'office_held' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  browning: {
    root: {
      id: 'root',
      text: 'Good day! J. L. Browning. My book store is right here in the Browning Building on the West Side. Come in and look around—what are you looking for?',
      choices: [
        { label: 'What do you sell?', nextId: 'stock' },
        { label: 'Who used to have offices upstairs?', nextId: 'upstairs' },
        { label: 'What do old-timers say about the Brownings?', nextId: 'oldtimers' },
      ],
    },
    stock: {
      id: 'stock',
      text: 'Books, school supplies, magazines, fine stationery, and Spaulding athletic goods—general, news, educational, juvenile, and gift books. The Publishers’ Weekly directory lists us as Benton’s only bookstore. The school yearbooks have carried our advertisement for years—“We all go there,” the 1919 Scarab said.',
      choices: [
        { label: 'Who used to have offices upstairs?', nextId: 'upstairs' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    upstairs: {
      id: 'upstairs',
      text: 'Before 1920, Dr. Vise and the lawyer W. F. Spiller advertised offices in the Browning Building, and Mrs. J. W. Johnson had her millinery upstairs. Dr. Vise and Mr. Spiller moved over to the First National Bank Building by 1920.',
      choices: [
        { label: 'What do you sell?', nextId: 'stock' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    oldtimers: {
      id: 'oldtimers',
      text: 'Old-timers say William R. Browning kept the first hotel in Benton, and a meal cost ten cents—twenty-five cents for supper, lodging, and breakfast. They also say Levi Browning, back in the 1840s, made trips to St. Louis on horseback and hauled goods home by ox team. Those are old stories of the Browning name, from long before this book store.',
      choices: [
        { label: 'What do you sell?', nextId: 'stock' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  woolworth_shopper: {
    root: {
      id: 'root',
      text: 'Hello! Have you been in the new Woolworth’s yet? It’s right here at 504 West Side Square—the only strictly five and ten cent store in Benton, their advertisement says.',
      choices: [
        { label: 'When did it open?', nextId: 'opening' },
        { label: 'What was here before?', nextId: 'before' },
      ],
    },
    opening: {
      id: 'opening',
      text: 'They opened it for inspection on Friday, April 24th, and held the grand opening Saturday, April 25th, at eight in the morning, with orchestra music and balloons for the children. It’s store number 1386 of the Woolworth chain.',
      choices: [
        { label: 'What was here before?', nextId: 'before' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    before: {
      id: 'before',
      text: 'This building used to be occupied by the Benton Hardware and Furniture Company. Now it’s counters of five and ten cent goods. Hard to beat for a Saturday shopping trip.',
      choices: [
        { label: 'When did it open?', nextId: 'opening' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  capitol_moviegoer: {
    root: {
      id: 'root',
      text: 'Hello! I’m waiting to go into the Capitol Theatre. Isn’t it grand? The advertisement calls it “Southern Illinois’ Most Beautiful Play-House.”',
      choices: [
        { label: 'What do they show here?', nextId: 'shows' },
        { label: 'Who runs the Capitol?', nextId: 'owners' },
      ],
    },
    shows: {
      id: 'shows',
      text: 'Pictures, vaudeville, and road attractions. Back in January the Capitol showed “Tarnish” with a Mack Sennett comedy, and in February it showed “Abraham Lincoln.” There’s always something new on the program.',
      choices: [
        { label: 'Who runs the Capitol?', nextId: 'owners' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    owners: {
      id: 'owners',
      text: 'Reid, Yemm and Hayes Theatres run the Capitol, and the Star Theatre too. And did you know the old Hotel McCreery and post office stood on this corner before it burned, years ago?',
      choices: [
        { label: 'What do they show here?', nextId: 'shows' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  lawn_farmer: {
    root: {
      id: 'root',
      text: 'Howdy. Came into the county seat for the day—farmers and miners both end up on this courthouse lawn sooner or later. Good place to catch up on the news.',
      choices: [
        { label: 'What’s the courthouse like inside?', nextId: 'court' },
        { label: 'How has coal changed the county?', nextId: 'coal' },
        { label: 'What old stories do folks tell about the Square?', nextId: 'stories' },
      ],
    },
    court: {
      id: 'court',
      text: 'Big brick courthouse, built back in the 1870s. Inside there are twin spiral stairs winding up to the second floor. Folks come from all over Franklin County to do their business here.',
      choices: [
        { label: 'How has coal changed the county?', nextId: 'coal' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    coal: {
      id: 'coal',
      text: 'Franklin County used to be mostly farm country. Then the shaft mines came—Orient, Old Ben, Zeigler—and miners and their families came in by the hundreds. Now on a Saturday the Square is full of both.',
      choices: [
        { label: 'What’s the courthouse like inside?', nextId: 'court' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    stories: {
      id: 'stories',
      text: 'Old-timers say the first locomotive, the “General Gibson,” came into Benton on September 23, 1879. I was here myself on Decoration Day, May 30, 1920, when Private Walter Z. Baker lay in state in the courthouse yard. At a quarter past two, the veterans and the Benton Concert Band formed up right here on the Square.',
      choices: [
        { label: 'How has coal changed the county?', nextId: 'coal' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },


  benton_mother: {
    root: {
      id: 'root',
      text: 'Good day! Just doing my Saturday shopping for the house. Flour, sugar, a bit of calico for the children’s school clothes, and pencils and tablets for school. Have you seen the prices lately?',
      choices: [
        { label: 'Are prices really that high?', nextId: 'prices' },
        { label: 'How many are you feeding at home?', nextId: 'family' },
        { label: 'Where do you do your shopping?', nextId: 'shops' },
      ],
    },
    prices: {
      id: 'prices',
      text: 'Mercy, yes. A sack of flour, a pound of coffee, even a spool of thread—everything costs more than it did a few years back. A dollar doesn’t stretch near as far as it used to, and I count every penny before I hand it over the counter.',
      choices: [
        { label: 'How many are you feeding at home?', nextId: 'family' },
        { label: 'Where do you do your shopping?', nextId: 'shops' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    family: {
      id: 'family',
      text: 'Four hungry children and my husband, and every one of them ready for supper the minute they walk in the door. I bake our bread myself and put up peaches and beans every summer, but there’s always something that has to come from the store.',
      choices: [
        { label: 'Are prices really that high?', nextId: 'prices' },
        { label: 'Where do you do your shopping?', nextId: 'shops' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    shops: {
      id: 'shops',
      text: 'Groceries and dry goods along this side of the Square, and the new Woolworth’s for notions, thread, and school supplies—five and ten cents goes a long way when you’re feeding a family. Then it’s home to start supper.',
      choices: [
        { label: 'Are prices really that high?', nextId: 'prices' },
        { label: 'How many are you feeding at home?', nextId: 'family' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
};

const FALLBACK_NODE: DialogueNode = {
  id: 'root',
  text: 'Good day on the Benton Public Square, September 1925.',
  choices: [],

};

export const CHRONICLER_MAPS_NOTE =
  'Historical maps — the 1925 Sanborn sheets, aerial photographs, and Courthouse floor plans — are kept at the Courthouse Maps Archive, on the framed Franklin County, Ill. · 1925 map in the County Clerk’s Office.';

export class LocalHistoricalDialogue implements DialogueProvider {
  getNode(npcId: string, nodeId = 'root', tod?: TimeOfDay): DialogueNode {
    const tree = TREES[npcId];
    if (!tree) return FALLBACK_NODE;
    if (nodeId === 'root' && (tod === 'golden' || tod === 'evening') && tree.root_dusk) {
      return tree.root_dusk;
    }
    return tree[nodeId] ?? tree.root ?? FALLBACK_NODE;
  }
}
