/**
 * Every word on the site lives here. Edit this file to change copy;
 * components only lay it out.
 *
 * Source of facts: "Utkarsh Shukla Master Profile.md" (11 Dec 2026).
 * Anything marked TODO is missing from the profile — fill it in, don't guess.
 */

export const site = {
  name: "Utkarsh Shukla",
  url: "https://utkarshshukla.example", // TODO: replace with the real domain before deploy
  title: "Utkarsh Shukla — founder, engineer, builder",
  description:
    "Field notes of Utkarsh Shukla: founder of Dots, forward-deployed engineer for applied AI and voice, hardware tinkerer in Bengaluru. Robots, prosthetics, art and psychology.",
  role: "Forward-deployed engineer · Applied AI & voice",
  place: "Bengaluru",
};

/** The running "sheet" counter in the corner follows these ids. */
export const sheets = [
  { id: "top", n: "00", name: "The builder’s hand" },
  { id: "dots", n: "01", name: "Dots" },
  { id: "fde", n: "02", name: "FDE Collective" },
  { id: "glasses", n: "03", name: "AR glasses" },
  { id: "firebird", n: "04", name: "FirebirdVR" },
  { id: "vaani", n: "05", name: "Voice agent" },
  { id: "bench", n: "06", name: "The bench" },
  { id: "loves", n: "07", name: "Under the projects" },
  { id: "explorations", n: "08", name: "Explorations" },
  { id: "about", n: "09", name: "About" },
];

export const nav = [
  { href: "#work", label: "Work" },
  { href: "#bench", label: "Bench" },
  { href: "#loves", label: "Loves" },
  { href: "#explorations", label: "Explorations" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export const hero = {
  plate: "Plate 00 — The builder’s hand",
  headline: ["I build things,", "explore ideas,", "and try to understand", "how the world works."],
  // accent word set in italic serif
  accent: "understand",
  lede:
    "Founder of Dots. Forward-deployed engineer for voice AI. Hardware tinkerer. In love with robot arms, bionic hands, art and the human mind.",
  marginNote: "press & hold anywhere — it grips.",
  marginNoteTouch: "press & hold the hand — it grips.",
  holdLabel: "Hold to grip",
  /** Shown once scrolling has built the hand. His own line, from the About bio. */
  builtLine: "I’d rather build something useful than keep a neat job title.",
  /** One callout per finger. `part` maps to the 3D hand. */
  callouts: [
    { n: "01", label: "Software", part: "index", href: "#vaani", note: "voice agents, apps, APIs" },
    { n: "02", label: "Business", part: "middle", href: "#explorations", note: "assumptions, markets" },
    { n: "03", label: "Community", part: "ring", href: "#fde", note: "people who build together" },
    { n: "04", label: "Hardware", part: "pinky", href: "#glasses", note: "optics, SLAM, sensors" },
    { n: "05", label: "The body", part: "thumb", href: "#prosthetics", note: "robots & prosthetics" },
    { n: "06", label: "The mind", part: "palm", href: "#psychology", note: "why people do things" },
  ] as const,
};

export type Stat = { value: string; label: string };

export type CaseStudy = {
  id: string;
  plate: string;
  meta: string;
  title: string;
  dek: string;
  problem: string;
  did: { heading?: string; items: string[] }[];
  stats: Stat[];
  /** Used instead of numbers when there are no honest numbers to show. */
  outcome?: string;
  note?: string;
  links?: { href: string; label: string }[];
  visual: "dots" | "vaani" | "fde" | "glasses" | "firebird";
};

export const work: CaseStudy[] = [
  {
    id: "dots",
    plate: "Plate 01",
    meta: "Founder · Jan 2026 – now · Bengaluru / Pune",
    title: "Dots",
    dek: "A social app for turning free time into something you actually do, with someone.",
    problem:
      "People have free evenings and want to do something. Finding someone to do it with is surprisingly hard. Social networks help you keep friends. They don’t help you turn a Tuesday into a plan.",
    did: [
      {
        items: [
          "Built it in Flutter and Python and shipped it on Google Play and the App Store.",
          "Discover nearby activities and people, create or join a vibe, talk in the activity’s own chat, then meet.",
          "Ran it like an experiment: chess on FC Road, an invite-only Experiment 001 in Pune, now testing in HSR, Bangalore.",
          "Did the rest too: growth, venue outreach, user research, deployment and ops.",
        ],
      },
      {
        heading: "Sketch Walk, for Urban Sketchers",
        items: [
          "Took it from the first business conversation to a closed deal.",
          "Mapped how their walks actually run and turned that into requirements.",
          "Built the feature in about a month, deployed it, and stood on-site for the whole event.",
        ],
      },
    ],
    stats: [
      { value: "1,000+", label: "users by Nov 2026" },
      { value: "500", label: "sketchers on Sketch Walk" },
      { value: "8–9 h", label: "of use a day, for 4 days" },
      { value: "1,000+", label: "extra downloads from one event" },
    ],
    note: "The place where Dots met art: a product for people who draw cities.",
    links: [{ href: "https://linktr.ee/dotsapp", label: "Get Dots" }],
    visual: "dots",
  },
  {
    id: "fde",
    plate: "Plate 02",
    meta: "Community · Bangalore pilot · Show #1, Jan 2027",
    title: "The FDE Collective",
    dek: "“We sell problems. The solutions get hired.” A city community for forward-deployed engineers.",
    problem:
      "FDEs are the engineers who stay in the room after the demo. They’re judged on the problems they found, not the code they wrote. A CV can’t show that.",
    did: [
      {
        heading: "You don’t apply, you play",
        items: [
          "Everyone plays Deployment Day, a four-minute browser game: you’re the FDE at a Bangalore logistics company, three weeks from go-live.",
          "Sort tickets into Dig in, Fix now or Ship it, survive incidents with real error logs, answer hard customer moments.",
          "A Customer trust meter runs beside the score. Hit zero and the customer churns.",
          "Your level decides the invite: Curious, Builder or Expert.",
        ],
      },
      {
        heading: "So far",
        items: [
          "Wrote the full website and game design brief, and designed both.",
          "Hired the first team member: a three-month Marketing & Content intern.",
          "Next: Dubai, then San Francisco. At every show, companies bring real problems and watch 10+ teams solve them live.",
        ],
      },
    ],
    stats: [
      { value: "4 min", label: "to play your way in" },
      { value: "3", label: "levels: Curious, Builder, Expert" },
      { value: "10+", label: "teams per live show" },
      { value: "Jan ’27", label: "Show #1, Bangalore" },
    ],
    visual: "fde",
  },
  {
    id: "glasses",
    plate: "Plate 03",
    meta: "Engineering capstone · Hardware",
    title: "AR smart glasses",
    dek: "Not a Unity demo. A physical prototype you wear.",
    problem:
      "A wearable computer has to know three things before it’s useful: where it is, what it sees, and where to draw. Each one is a hardware problem before it’s a software one.",
    did: [
      {
        items: [
          "Designed and built a wearable prototype that brings together embedded compute, sensors, AR optics and software.",
          "Compute on an ARM Cortex-A53. Camera, image sensors and LiDAR for seeing.",
          "Studied waveguide and birdbath optics, lens design, and what a face can actually carry.",
          "Sensor fusion, monocular and stereo SLAM, and spatial localization to pin 3D objects to the world.",
        ],
      },
    ],
    stats: [],
    outcome:
      "One working wearable that knew where it was, what it saw and where to draw. It sent me looking at smart-glasses companies, hardware jobs and the future of wearable computing.",
    note: "A first step toward machines worn on the body.",
    visual: "glasses",
  },
  {
    id: "firebird",
    plate: "Plate 04",
    meta: "FirebirdVR / GuruVR · Jan – Dec 2025",
    title: "Intern to Product Owner in three months",
    dek: "Built GuruVR’s creator platform from nothing, while still writing production code.",
    problem:
      "Educators and creators needed a place to build and publish VR learning content, and colleges needed a reason to bring it to students.",
    did: [
      {
        items: [
          "Joined as a Unity Developer Intern writing production C#.",
          "Promoted to Product Owner within three months.",
          "Led creator.guruvr.ai from scratch: architecture, feature definition, delivery, still committing code.",
          "Worked across onboarding, community and partnerships with educational institutions.",
        ],
      },
    ],
    stats: [
      { value: "0 → 200+", label: "creators on the platform" },
      { value: "200+", label: "student users" },
      { value: "30", label: "college MOUs" },
      { value: "3 mo", label: "intern to Product Owner" },
    ],
    links: [{ href: "https://creator.guruvr.ai", label: "creator.guruvr.ai" }],
    visual: "firebird",
  },
  {
    id: "vaani",
    plate: "Plate 05",
    meta: "Forward-deployed build · Nov 2026",
    title: "An EMI agent that speaks Hinglish",
    dek: "A voice agent for a (fictional) lender: configure it, break it on purpose, wire it into the customer’s systems.",
    problem:
      "A lender needs payment reminders that sound like India actually talks, keep promises honest, and plug into its systems without losing a single call.",
    did: [
      {
        heading: "Deploy",
        items: [
          "Configured a Hinglish EMI-reminder agent on Vaani, backed by a FastAPI service with three agent tools.",
          "The 7-day payment-promise limit lives in code, not just in the prompt.",
          "Amounts are pre-formatted so they sound natural in Indian speech.",
          "No phone number on the free plan, so I found Vaani’s WebRTC option and ran the agent in the browser through LiveKit.",
        ],
      },
      {
        heading: "Break",
        items: [
          "8 scripted calls: privacy, angry callers, human handoff, AI disclosure, interruptions, Hindi / English / Tamil code-mixing.",
          "Found 4 failures and ranked them by production impact.",
          "Found a platform issue that ended every call at 14–17 seconds.",
        ],
      },
      {
        heading: "Integrate",
        items: [
          "An HMAC-verified, de-duplicated webhook receiver and connector kit.",
          "All 8 live calls captured, even after a connector failure.",
          "11 deployment issues written up for the platform team.",
        ],
      },
    ],
    stats: [
      { value: "8/8", label: "live calls captured" },
      { value: "4", label: "failures found and ranked" },
      { value: "11", label: "issues documented" },
      { value: "14–17 s", label: "the bug that ended every call" },
    ],
    note: "Test it like an adversary. Report what’s broken before anyone else finds it.",
    links: [
      { href: "https://github.com/Utkarshdotcom/vaani-emi-agent-demo", label: "Repo, demos & reports" },
    ],
    visual: "vaani",
  },
];

export const triage = {
  intro: "A 30-second taste of Deployment Day. Six requests from a customer. Sort each one.",
  lanes: [
    { id: "dig", label: "Dig in", hint: "the request hides a different problem" },
    { id: "fix", label: "Fix now", hint: "production is broken" },
    { id: "ship", label: "Ship it", hint: "clear and in scope" },
  ] as const,
  tickets: [
    {
      text: "“Can you add an export button to the dashboard?”",
      answer: "dig",
      why: "An export button usually means someone is retyping data somewhere else. Find that person.",
    },
    {
      text: "Login has thrown a 500 for every driver since 7 a.m.",
      answer: "fix",
      why: "Production is broken and people can’t work. Bad news travels first.",
    },
    {
      text: "Rename the “Shipment” label to “Consignment” on the booking form.",
      answer: "ship",
      why: "Clear, small, in scope. Ship it.",
    },
    {
      text: "Webhook is logging every delivery twice.",
      answer: "fix",
      why: "Duplicate events corrupt data downstream. De-duplicate before it spreads.",
    },
    {
      text: "“We need an AI chatbot for the warehouse.”",
      answer: "dig",
      why: "That’s a solution. Sit with the warehouse and find the problem first.",
    },
    {
      text: "Add the customer’s logo to the invoice PDF header.",
      answer: "ship",
      why: "Clear and in scope. Small things done fast earn trust.",
    },
  ] as const,
  outro: "The real game has three phases, incidents and a trust meter.",
};

export const principles = [
  { t: "Dig before you build.", d: "“Add an export button” usually means someone is retyping data somewhere else." },
  { t: "Sit with the customer.", d: "On the floor, on the call, in the room." },
  { t: "Production is a promise.", d: "A demo is a story; a deployment is a commitment." },
  { t: "Bad news travels first.", d: "Tell the customer what broke before they find it." },
  { t: "Scope is a conversation.", d: "Say no to the feature, yes to the outcome." },
  { t: "Leave it running.", d: "Count what the customer gained, not what you shipped." },
];

export const bench = {
  title: "The bench",
  dek: "Smaller builds, prototypes and experiments. Not everything has to be a company.",
  items: [
    {
      id: "pi",
      name: "Raspberry Pi vision camera",
      line: "A Pi 5 and a Sony IMX219 sensor streaming MJPEG over local Wi-Fi to a phone, with OpenCV face detection on top.",
      tags: ["Pi 5", "Picamera2", "Flask", "OpenCV", "Haar cascades"],
      next: "Next question: how small can it get? ESP32-C3 cameras, watch-sized, one button, photos straight to remote storage.",
      feature: true,
    },
    {
      id: "bouthat",
      name: "Bouthat",
      line: "A platform for therapists, built end to end: from database schema to a deployed app. Software for the people who look after other people’s minds.",
      tags: ["Flutter", "FastAPI", "PostgreSQL", "JWT", "Render"],
    },
    {
      id: "dotspace",
      name: "DotSpace",
      line: "A small technology and product studio: AI and voice agents, MVPs, internal tools, computer vision, XR, embedded and PCB work. From the client’s problem to something deployed.",
      tags: ["Studio", "AI", "Hardware", "MVPs"],
    },
    {
      id: "ride24",
      name: "RIDE 24",
      line: "Core organizer and Head. Making places where people take part instead of watching.",
      tags: ["Community", "Events"],
    },
    {
      id: "exp001",
      name: "Dots Experiment 001 & FC Road Chess",
      line: "Chess, tequila and strangers in Pune. Many boards, short games, no tournament. Would people meet someone new if the setting was easy enough? Plus chai gatherings, coffee tastings, football and open mics.",
      tags: ["Pune", "Social experiment"],
    },
  ],
};

export const loves = {
  title: "Under the projects",
  dek: "Four things I keep coming back to. They’re why the hand is on the front page.",
  robotics: {
    title: "Robotics & robot arms",
    body: "Robot arms, actuators, humanoids: machines that move with intent. I follow India’s robotics scene closely, from joint actuators to humanoid startups to the training data physical AI needs.",
  },
  prosthetics: {
    title: "Human prosthetics",
    body: "Bionic hands and arms that read muscle signals, give back a sense of touch, and do things a natural limb can’t. They bring together everything I’ve touched: sensors, embedded compute, vision, wearables, and people.",
    toy: {
      title: "Flex",
      how: "Press and hold the button (or Space) to tense a muscle. A bionic hand reads that signal through electrodes on the skin. Cross the line and it closes.",
      button: "Hold to flex",
      threshold: "threshold",
    },
  },
  art: {
    title: "Art",
    body: "I write poems and short passages. I play instruments, write songs and make beats. And I take pictures, mostly on my phone. It’s always with me, so it’s how I keep what I notice and show how I see things.",
    mediums: [
      { k: "Words", v: "Poems and passages" },
      { k: "Sound", v: "Instruments, songs, beats" },
      { k: "Light", v: "Photos, shot on my phone" },
    ],
    todo: "TODO: add 3–4 of your phone photos (JPG, ~1200px). A line from a poem or a link to a song or beat would work here too.",
  },
  psychology: {
    title: "Psychology",
    body: "Why people do what they do. Why they show up or don’t. What makes them trust someone. Most of my projects started as one of these questions.",
    questions: [
      {
        q: "Why is it so hard to meet new people?",
        a: "Dots. Lower the effort of a plan until saying yes is easier than saying no. Then test it with real chessboards on FC Road.",
        href: "#dots",
      },
      {
        q: "Why do products get used, or abandoned?",
        a: "Urban Sketchers taught me this: a product doesn’t become useful because it exists. It becomes useful when it fits how people already behave.",
        href: "#dots",
      },
      {
        q: "How is trust earned between a customer and an engineer?",
        a: "Deployment Day puts a Customer trust meter beside the score. Hit zero and they churn, however well you code.",
        href: "#fde",
      },
      {
        q: "Why are people afraid to share their ideas?",
        a: "getFunded’s riskiest belief: founders will post publicly despite fear of theft. It gets a landing-page test with a 60% pass mark.",
        href: "#getfunded",
      },
      {
        q: "What makes a community work?",
        a: "RIDE 24, Experiment 001, the FDE Collective. Builders over spectators: give people something to do, not something to watch.",
        href: "#fde",
      },
      {
        q: "Who helps the people who help minds?",
        a: "Bouthat: software for therapists, built end to end.",
        href: "#bench",
      },
    ],
  },
  connect:
    "Robotics and prosthetics are about rebuilding what the body can do. Psychology is about what the mind wants. Art is how both become something people love. My work keeps landing where they meet.",
};

export const explorations = {
  title: "Explorations",
  dek: "Ideas tested before they’re built. Write down what must be true, rank the risks, design the cheapest test for each.",
  getFunded: {
    id: "getfunded",
    title: "getFunded",
    meta: "Concept & validation · Dec 2026",
    problem:
      "Idea-stage founders in India struggle to get angel attention. Angels drown in unfiltered deal flow.",
    concept:
      "Founders post an idea as a modular profile: idea → painted-door test → traction. A crowd of everyday raters swipes on ideas, and those ratings become the first filter. Angels browse a ranked list.",
    count: "36",
    countLabel: "assumptions mapped before a line of code",
    areas: [
      "Founder value", "Angel value", "Rater value", "Signal quality", "Market liquidity",
      "Monetization", "Acquisition", "Retention", "Unit economics", "Legal & trust", "Competition",
    ],
    rows: [
      {
        a: "Founders will post their idea publicly despite fear of theft",
        t: "Landing-page test",
        p: "60%+ post at least a public summary",
      },
      {
        a: "Crowd ratings predict angel interest",
        t: "Compare crowd score with angel likes on the first 50 ideas",
        p: "Correlation ≥ 0.3",
      },
      {
        a: "We can operate as discovery and introductions without SEBI registration",
        t: "Written opinion from a securities lawyer",
        p: "Clear written opinion",
      },
    ],
  },
  kitchen: {
    id: "kitchen",
    title: "AI kitchen",
    meta: "Concept & pilot plan",
    problem:
      "Young urban Indians, especially Gen Z living alone in tier-1 cities, never learned to cook or eat well, and can’t keep a kitchen stocked.",
    concept:
      "An AI kitchen companion that plans your meals, orders the groceries, coaches you while you cook and tracks your health along the way. It builds the cart and places the order through quick-commerce connections like Swiggy Instamart’s MCP: no app-switching, no shopping lists.",
    edge:
      "The pantry tracks itself. Orders add stock and every cooked recipe uses it up, so nobody scans or types anything in.",
    funnel: [
      { n: "~17M", l: "young adults in India’s 8 biggest metros" },
      { n: "~7.8M", l: "kitchens they run" },
      { n: "~4.5M", l: "actually cook, and lack the skills" },
    ],
    flow: "Roughly $6–10B a year in groceries flows through them.",
    notes: [
      {
        k: "Versus M",
        v: "The Dunzo founder’s startup (~$20M raised) coordinates cooks for affluent families. This teaches the beginner who cooks for themselves: cheaper, self-serve, grows without salespeople.",
      },
      {
        k: "Revenue",
        v: "Only 2–5% will pay ₹99–199 a month, so the real money is grocery commissions, food-brand recipe placements, and deals with co-living operators and employers.",
      },
      {
        k: "The pitch",
        v: "Lead with savings (“cook 4 nights a week, save ₹3,000 a month”) and health, not with getting organised.",
      },
      {
        k: "Phase 2",
        v: "A remote marketplace of human cooking helpers, home cooks and didis, for live rescue calls and coaching on top of the AI. Home-visit cooks stay with partners like Snabbit, Pronto and InstaHelp.",
      },
    ],
    pilot: {
      what: "Next: a 4-week WhatsApp concierge pilot with 30–50 users in Bengaluru or Pune.",
      checks: [
        "Do they cook from the plan?",
        "Do they route their groceries through it?",
        "Do they stay past week 4?",
        "Will they pay?",
      ],
    },
  },
  wearable: {
    title: "Wearable camera concepts",
    body: "Watch-sized cameras, ESP32-C3 boards, one-button photography, wireless capture to remote storage. How useful can a camera be with almost no hardware?",
  },
};

export const about = {
  title: "About",
  portrait: {
    src: "/portrait.webp",
    alt: "Utkarsh, microphone in hand, presenting Dots with the app’s Google Play page on the screen behind him.",
    caption: "Presenting Dots",
  },
  bio: [
    "I’m an engineer, founder and curious generalist in Bengaluru.",
    "I studied Electrical and Computer Engineering at MIT World Peace University, Pune. Then I went from Unity intern to Product Owner at FirebirdVR in three months, and founded Dots, a social app that helps people meet in the real world, now at 1,000+ users.",
    "These days I work as a forward-deployed engineer: I deploy and stress-test voice AI agents, build custom features for clients on-site, and I’m building The FDE Collective for the engineers who work closest to customers.",
    "I’d rather build something useful than keep a neat job title.",
  ],
  philosophy:
    "Interesting work starts with understanding the problem, not jumping to the solution. I test ideas before betting on them.",
  questions: [
    "What makes a product useful?",
    "Why do people behave the way they do?",
    "What makes a community work?",
    "Why are certain problems still unsolved?",
    "How can a small team build something that changes an industry?",
    "What would it take to turn an interesting idea into a working system?",
    "How close can a machine get to the human body — a hand, an arm, a sense?",
  ],
  education: {
    school: "MIT World Peace University, Pune",
    degree: "B.Tech, Electrical & Computer Engineering",
    years: "2021–2025",
    grade: "CGPA 8.3",
  },
  timeline: [
    { when: "2021", what: "Starts Electrical & Computer Engineering at MIT-WPU, Pune." },
    { when: "Jan 2025", what: "Unity Developer Intern at FirebirdVR, writing production C#." },
    { when: "Apr 2025", what: "Product Owner. Leads creator.guruvr.ai from scratch." },
    { when: "2025", what: "Graduates. Builds AR smart glasses along the way." },
    { when: "1 Jan 2026", what: "Founds Dots." },
    { when: "2026", what: "Sketch Walk: 500 sketchers, four days, on-site." },
    { when: "Nov 2026", what: "Dots passes 1,000 users. Vaani voice agent deployed and stress-tested." },
    { when: "Dec 2026", what: "getFunded research. First FDE Collective hire." },
    { when: "Jan 2027", what: "FDE Collective Show #1, Bangalore. (Planned.)" },
  ],
  traits: ["Curious", "Restless", "Experimental", "Technical but commercially aware", "Comfortable with ambiguity", "Drawn to both art and machines"],
};

export const notes = {
  title: "Notes",
  dek: "Things learned while building. Coming soon.",
  items: [
    { title: "TODO: first note", hint: "e.g. The bug that ended every call at 14–17 seconds" },
    { title: "TODO: second note", hint: "e.g. “Add an export button” means someone is retyping data" },
    { title: "TODO: third note", hint: "e.g. 36 assumptions before a line of code" },
  ],
};

export const contact = {
  title: "Bring me a problem.",
  sub: "The request is never the problem. Let’s find the real one, then build the thing that fixes it.",
  links: [
    { label: "Email", value: "utkarshjr10@gmail.com", href: "mailto:utkarshjr10@gmail.com" },
    { label: "LinkedIn", value: "in/t-utkarsh-shukla", href: "https://www.linkedin.com/in/t-utkarsh-shukla" },
    { label: "GitHub", value: "Utkarshdotcom", href: "https://github.com/Utkarshdotcom" },
    { label: "Dots", value: "linktr.ee/dotsapp", href: "https://linktr.ee/dotsapp" },
  ],
  footer: "Not a résumé disguised as a website. A window into a person who builds.",
};
