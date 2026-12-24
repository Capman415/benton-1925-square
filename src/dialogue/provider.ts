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
      text: 'Afternoon. Step on into the Sheriff’s Office—Robert S. Watkins, Franklin County Sheriff. Sixty-four years old, born March first, 1861. I handle warrants and desk business in here by day, and step out onto the courthouse lawn at dusk when Charlie Birger’s touring car rolls around the Square. What brings you by?',
      choices: [
        { label: 'How is law and order in 1925?', nextId: 'prohibition' },
        { label: 'Hear anything about Charlie Birger?', nextId: 'birger' },
        { label: 'You’ve worn a badge a long time, Sheriff?', nextId: 'background' },
        { label: 'What are these new Square traffic rules?', nextId: 'traffic' },
      ],
    },
    root_dusk: {
      id: 'root_dusk',
      text: 'Evening. Stand easy, friend—I’m out here on the courthouse lawn for a reason. See that black touring car idling by the south curb across the Square? That’s Charlie Birger and two of his boys up from the Williamson line. I mean for him to know Franklin County has eyes wide open.',
      choices: [
        { label: 'What’s Charlie Birger doing in Benton tonight?', nextId: 'birger_dusk' },
        { label: 'You’ve dealt with rough men before, Sheriff?', nextId: 'background' },
        { label: 'How is law and order holding up in 1925?', nextId: 'prohibition' },
      ],
    },
    birger_dusk: {
      id: 'birger_dusk',
      text: 'Just showing the flag and grinning like a medicine-show man. Back in March, Judge Hartwell down in Marion turned him loose from a year’s liquor sentence after he paid his fine. Now he’s got that Shady Rest roadhouse wide open and a handshake with the Shelton boys. Trouble from Williamson County never stays across the county line for long.',
      choices: [
        { label: 'Have you got a warrant on him tonight?', nextId: 'jail' },
        { label: 'Tell me about your years wearing a badge', nextId: 'background' },
        { label: 'Back to other topics', nextId: 'root_dusk' },
      ],
    },
    background: {
      id: 'background',
      text: 'Long enough to read a man’s intentions from across a public square. I served eight years as constable over in Cave Township, then five years as Night Deputy Warden down at the Southern Illinois Penitentiary at Chester. You learn patience walking cell blocks after dark.',
      choices: [
        { label: 'What about Charlie Birger?', nextId: 'birger' },
        { label: 'How is Prohibition around Benton?', nextId: 'prohibition' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    prohibition: {
      id: 'prohibition',
      text: 'Between Prohibition liquor runs and busy Saturday coal-town crowds, my deputies stay moving. Folks talk plenty about Williamson County to the south, so we keep a steady hand right here at the county seat.',
      choices: [
        { label: 'What about the County Jail & court cases?', nextId: 'jail' },
        { label: 'Ask about Charlie Birger', nextId: 'birger' },
        { label: 'Something else, Sheriff', nextId: 'root' },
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
  },

  saddler: {
    root: {
      id: 'root',
      text: 'Mind the harness oil! Charles A. Jackson—running my father’s old stand, A. D. Jackson Saddlery, right here on the South Side. Father started this shop back in 1855 and passed on in ’06, and we’re still stitching leather for half of Franklin County.',
      choices: [
        { label: 'Do farmers still bring horse teams in 1925?', nextId: 'teams' },
        { label: 'Are Model Ts hurting the harness trade?', nextId: 'cars' },
        { label: 'What’s the word from the county farms?', nextId: 'farms' },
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
  },

  clerk: {
    root: {
      id: 'root',
      text: 'Step right up—Franklin County Courthouse, built in 1874. If you’re looking for land deeds, coal-mineral leases, or marriage licenses, the clerk’s office is just inside the front doors.',
      choices: [
        { label: 'Tell me about the inside of the courthouse', nextId: 'interior' },
        { label: 'What records keep you busiest?', nextId: 'records' },
        { label: 'Who else works around the Square?', nextId: 'square' },
      ],
    },
    interior: {
      id: 'interior',
      text: 'Go on inside—you can walk right through the main hallway and climb the cast-iron spiral stairs up to the second-floor courtroom. That clock tower above us has been keeping Benton time for over fifty years.',
      choices: [
        { label: 'What county records are busiest in 1925?', nextId: 'records' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    records: {
      id: 'records',
      text: 'Coal rights and town lots! Every time a shaft mine expands or a family builds a bungalow off Main Street, the deeds cross our desk. We also file tax rolls and circuit court dockets.',
      choices: [
        { label: 'Tell me about the courthouse building', nextId: 'interior' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    square: {
      id: 'square',
      text: 'Sheriff Watkins keeps watch right across the steps, Mayor Lampley is often over on the north walk, and the attorneys have offices upstairs in First National Bank and the Ward Building.',
      choices: [
        { label: 'Ask about something else', nextId: 'root' },
      ],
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
      text: 'Our Benton High “Red Devils”—the Maroon and White—beat West Frankfort 9–6 on Thanksgiving ’24 even with Capt. R. Z. Hickman out! Carmi “Cat” Ross scored all nine points with a field goal and a late touchdown. Then in March ’25 Frankfort edged us 13–10 in the district basketball final—closest game you ever saw!',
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
      text: 'Everybody’s talking about two things at the counter: who’s buying a new radio set to pull in Chicago jazz, and whether Florida land prices can really keep climbing forever. Back in April the whole town turned out for Woolworth’s grand opening over at 504 West Side Square—orchestra music and balloons for every kid. Oh—and the young folks all gather here before walking down to the Capitol Theatre.',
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
      text: 'New books and periodicals keep coming in, and the children especially love Saturday afternoons. Farmers\' wives stop in after market, and the high school students come by for their lessons. Every shelf we fill feels like a small victory.',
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
      text: 'Mostly Franklin County mining and farming families\u2014a miner hurt at the shaft, a farmhand with a broken arm, mothers bringing in sick children. The Evening News often mentions folks recovering "at the Moore hospital."',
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
      text: 'Evening, old boy—how you doin’? Nice night to take the air on Benton’s Square, ain’t it? Just pulled the touring car up to stretch our legs and say hello to a few friends. Don’t mind the Sheriff over yonder on the courthouse grass—Watkins is a good old boy just earnin’ his keep.',
      choices: [
        { label: 'Heard you just got out of county jail, Charlie?', nextId: 'jail' },
        { label: 'How’s business down at Shady Rest?', nextId: 'shady_rest' },
        { label: 'Sheriff Watkins is watching you pretty close.', nextId: 'watkins' },
      ],
    },
    jail: {
      id: 'jail',
      text: 'Ha—news travels fast up Route 37, friend. That Klan raider S. Glenn Young got me hauled up before federal court in Danville late last year—twenty-five hundred dollar fine and a stretch in the Vermilion County lockup. I paid my freight and walked right back out the front door. Believe me, old boy, I’ve seen all the county jails I ever care to see.',
      choices: [
        { label: 'And S. Glenn Young isn’t raiding anymore?', nextId: 'shady_rest' },
        { label: 'What do you make of Sheriff Watkins over there?', nextId: 'watkins' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    shady_rest: {
      id: 'shady_rest',
      text: 'Wide open and jumping every night, friend! Built Shady Rest out of good Illinois logs last year just west of the Saline line—barbecue, music, and a dry throat never goes home thirsty. Now that Young and Ora Thomas settled their score down in Herrin back in January, Carl Shelton and his brothers and I shook hands to keep Southern Illinois smooth and peaceful.',
      choices: [
        { label: 'Sounds like you feel pretty untouchable in 1925.', nextId: 'jail' },
        { label: 'Think Sheriff Watkins agrees?', nextId: 'watkins' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    watkins: {
      id: 'watkins',
      text: 'Let him watch—a man likes a good audience, and folks say I favor Tom Mix in the picture shows anyway. Always treat a county lawman polite, old boy. Benton’s a fine little town to pass through at dusk, and long as a fellow minds his manners, nobody’s got a thing to fret about.',
      choices: [
        { label: 'Tell me about getting out of lockup', nextId: 'jail' },
        { label: 'Tell me about Shady Rest & the Sheltons', nextId: 'shady_rest' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },
  county_clerk: {
    root: {
      id: 'root',
      text: 'Good day—welcome to the Franklin County Clerk’s Office. We keep the official land deeds, coal-mineral leases, marriage licenses, and county tax rolls right behind this counter and inside our fireproof west vaults.',
      choices: [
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
  },

  circuit_clerk: {
    root: {
      id: 'root',
      text: 'Circuit Clerk’s Office—we maintain the Second Judicial Circuit court dockets, civil filings, probate orders, and jury venires for Franklin County. Upstairs is the grand Court Room.',
      choices: [
        { label: 'What cases are on the 1925 docket?', nextId: 'docket' },
        { label: 'How do I get up to the Court Room?', nextId: 'stairs' },
        { label: 'What’s in your east vaults?', nextId: 'vaults' },
      ],
    },
    docket: {
      id: 'docket',
      text: 'A steady mix of civil property disputes, coal-company right-of-way filings, and Prohibition liquor cases. When Circuit Court is in session, attorneys from First National Bank and the Ward Building keep this counter crowded all morning.',
      choices: [
        { label: 'How do I reach the Court Room?', nextId: 'stairs' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    stairs: {
      id: 'stairs',
      text: 'Head back out to the south end of the central hall—either of the twin cast-iron spiral staircases takes you straight up to the second-floor landing and the double doors of the Circuit Court Room.',
      choices: [
        { label: 'What’s on the 1925 docket?', nextId: 'docket' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    vaults: {
      id: 'vaults',
      text: 'Our South and East Vaults hold bound judgment dockets, court decrees, and estate files. The East Vault sits inside the projecting east wing of the courthouse—fourteen-foot ceiling and thick brick walls to keep every docket dry and fireproof.',
      choices: [
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
  },

  court_judge: {
    root: {
      id: 'root',
      text: 'Good day, counselor—or visitor. You’re standing in the Franklin County Circuit Court Room, the heart of the Second Judicial Circuit here in Benton since September of 1875.',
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
        { label: 'Is Sheriff Watkins in the building today?', nextId: 'sheriff' },
      ],
    },
    layout: {
      id: 'layout',
      text: 'Counsel for both sides sit at the two oak tables right inside the rail, the witness takes the box to the Judge’s left, and the twelve jurors sit in the tiered box along the west wall. Folks from around the county watch from the pews behind me.',
      choices: [
        { label: 'Where is Sheriff Watkins?', nextId: 'sheriff' },
        { label: 'Back to other topics', nextId: 'root' },
      ],
    },
    sheriff: {
      id: 'sheriff',
      text: 'During the daytime Sheriff Watkins works downstairs in the First Floor Sheriff’s Office on the east side of the hall. Come dusk—especially when Charlie Birger’s black touring car shows up on the Square—the Sheriff heads right outside onto the courthouse lawn to keep watch.',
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
};

const FALLBACK_NODE: DialogueNode = {
  id: 'root',
  text: 'Good day on the Benton Public Square, September 1925.',
  choices: [],

};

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
