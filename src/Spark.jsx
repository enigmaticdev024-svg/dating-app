/**
 * Spark - dating app frontend prototype.
 *
 * Single-file React app. All data is mocked below and all state lives in memory
 * (useReducer + context). No network calls, no storage APIs, no external images.
 *
 * Sections:
 *   1. Mock data
 *   2. Design tokens and helpers
 *   3. Store (reducer, context, async simulation)
 *   4. UI primitives
 *   5. Shared profile form sections (used by onboarding and edit profile)
 *   6. Onboarding
 *   7. Main app: tab bar, Discover, profile detail, match
 *   8. Messages and chat
 *   9. Safety: report, block, verification
 *  10. Likes, my profile, edit profile
 *  11. Settings and info pages
 *  12. Premium paywall
 *  13. App shell
 */
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Ban,
  BatteryFull,
  Bell,
  BellRing,
  Briefcase,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Flame,
  Ghost,
  Globe,
  GraduationCap,
  Heart,
  HeartCrack,
  HelpCircle,
  Image as ImageIcon,
  Info,
  KeyRound,
  Lightbulb,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  MoreVertical,
  Navigation,
  Pause,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Ruler,
  ScanFace,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  Signal,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Trash2,
  User,
  Users,
  Video,
  Wand2,
  Wifi,
  X,
  Zap,
} from "lucide-react";

/* ============================================================================
   1. MOCK DATA
   ========================================================================== */

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const NOW = Date.now();

const FREE_LIKES = 8;

// Photo placeholders. Full static class strings so Tailwind can see them.
const GRADIENTS = [
  "from-rose-400 via-pink-400 to-orange-300",
  "from-violet-500 via-purple-400 to-pink-300",
  "from-amber-400 via-orange-400 to-rose-400",
  "from-teal-400 via-cyan-400 to-sky-400",
  "from-emerald-400 via-teal-400 to-cyan-300",
  "from-sky-500 via-indigo-400 to-violet-400",
  "from-fuchsia-500 via-pink-400 to-rose-300",
  "from-orange-400 via-amber-300 to-yellow-200",
  "from-indigo-500 via-violet-500 to-fuchsia-400",
  "from-lime-400 via-emerald-400 to-teal-400",
];

const INTEREST_GROUPS = {
  Creative: ["Photography", "Design", "Writing", "Painting", "Music", "Film", "Ceramics"],
  Active: ["Hiking", "Yoga", "Running", "Climbing", "Cycling", "Surfing", "Dance"],
  "Food and drink": ["Coffee", "Cooking", "Brunch", "Wine", "Ramen", "Baking", "Plant-based"],
  "Going out": ["Live music", "Comedy", "Museums", "Festivals", "Karaoke", "Board games"],
  "Staying in": ["Reading", "Gaming", "Podcasts", "Movies", "Gardening", "Puzzles"],
  Values: ["Travel", "Volunteering", "Sustainability", "Dogs", "Cats", "Spirituality"],
};
const INTERESTS = Object.values(INTEREST_GROUPS).flat();

const PROMPTS = [
  "My simple pleasures",
  "I'm looking for",
  "Two truths and a lie",
  "The way to win me over is",
  "A perfect Sunday looks like",
  "I geek out on",
  "My most irrational fear",
  "We'll get along if",
  "Typical Friday night",
  "The best trip I've taken",
  "Green flags I look for",
  "I'm weirdly attracted to",
];

const INTENTS = [
  { id: "long", label: "Long-term partner", emoji: "💞" },
  { id: "long-open", label: "Long-term, open to short", emoji: "😍" },
  { id: "short-open", label: "Short-term, open to long", emoji: "🥂" },
  { id: "fun", label: "Short-term fun", emoji: "🎉" },
  { id: "friends", label: "New friends", emoji: "👋" },
  { id: "unsure", label: "Still figuring it out", emoji: "🤔" },
];
const INTENT_MAP = Object.fromEntries(INTENTS.map((i) => [i.id, i]));

const GENDERS = ["Woman", "Man", "Nonbinary", "Prefer to self-describe"];
const INTERESTED_IN = ["Women", "Men", "Everyone"];

const photosFor = (hue, count) =>
  Array.from({ length: count }, (_, i) => (hue + i * 3) % GRADIENTS.length);

const PROFILES = [
  // Discover deck
  {
    id: "maya", name: "Maya", age: 27, gender: "Woman", photos: photosFor(0, 4), distance: 2,
    job: "UX Designer", education: "Rhode Island School of Design", height: 168, intent: "long",
    verified: true, likesYou: true, online: true,
    bio: "Weekend hiker, weekday latte snob. Looking for someone to split dumplings and good conversation with.",
    interests: ["Coffee", "Hiking", "Design", "Live music", "Yoga"],
    prompts: [
      { q: "My simple pleasures", a: "First sip of coffee on a quiet Sunday, the smell of rain, a perfectly worn-in hoodie." },
      { q: "I'm looking for", a: "Someone curious and kind who is up for spontaneous road trips." },
      { q: "Two truths and a lie", a: "I've run a marathon, I can juggle, I once met Beyonce in an elevator." },
    ],
    opener: "Hey! I see you're into hiking too. What's the best trail you've done lately?",
  },
  {
    id: "theo", name: "Theo", age: 30, gender: "Man", photos: photosFor(5, 3), distance: 5,
    job: "Architect", education: "McGill University", height: 183, intent: "long-open", verified: true,
    bio: "I design buildings by day and burn sourdough by night. Ask me about my favourite staircase.",
    interests: ["Design", "Baking", "Cycling", "Museums", "Film"],
    prompts: [
      { q: "I geek out on", a: "Brutalist architecture and the perfect crumb structure." },
      { q: "A perfect Sunday looks like", a: "Farmers market, long bike ride, and a movie I've seen five times." },
    ],
  },
  {
    id: "priya", name: "Priya", age: 26, gender: "Woman", photos: photosFor(6, 3), distance: 3,
    job: "Medical Resident", education: "Johns Hopkins", height: 160, intent: "long", likesYou: true,
    bio: "Surviving residency on iced coffee and stand-up comedy specials. Will absolutely beat you at board games.",
    interests: ["Comedy", "Board games", "Coffee", "Travel", "Cooking"],
    prompts: [
      { q: "The way to win me over is", a: "Bring me snacks after a 14-hour shift. Bonus points for samosas." },
      { q: "My most irrational fear", a: "Geese. Don't ask. Okay, ask." },
    ],
    opener: "Okay, I have to know: what's your go-to board game? This could make or break us.",
  },
  {
    id: "lucas", name: "Lucas", age: 31, gender: "Man", photos: photosFor(2, 4), distance: 8,
    job: "Head Chef", education: "Le Cordon Bleu", height: 178, intent: "long-open", verified: true,
    bio: "I'll cook, you pick the wine. Looking for someone who gets excited about tiny neighbourhood restaurants.",
    interests: ["Cooking", "Wine", "Travel", "Surfing", "Live music"],
    prompts: [
      { q: "The best trip I've taken", a: "Two weeks eating my way through Oaxaca. Life-changing mole." },
      { q: "Typical Friday night", a: "Working the line until 11, then late-night tacos with the crew." },
    ],
  },
  {
    id: "aisha", name: "Aisha", age: 28, gender: "Woman", photos: photosFor(8, 4), distance: 4,
    job: "Software Engineer", education: "University of Waterloo", height: 170, intent: "long",
    verified: true, likesYou: true, superLikedYou: true,
    bio: "Building apps by day, reading sci-fi by night. Currently training for my first half marathon.",
    interests: ["Reading", "Running", "Gaming", "Podcasts", "Plant-based"],
    prompts: [
      { q: "Green flags I look for", a: "You text back, you're nice to waiters, you have a library card." },
      { q: "I geek out on", a: "Space. Specifically, the James Webb telescope photos." },
      { q: "We'll get along if", a: "You don't mind me reading the last page of a book first." },
    ],
    opener: "Hi! You look like someone with excellent book recommendations. Prove me right?",
  },
  {
    id: "sam", name: "Sam", age: 25, gender: "Nonbinary", photos: photosFor(1, 3), distance: 6,
    job: "Session Musician", education: "Berklee College of Music", height: 175, intent: "unsure",
    bio: "Bass player, plant parent, and karaoke menace. They/them.",
    interests: ["Music", "Karaoke", "Gardening", "Festivals", "Cats"],
    prompts: [
      { q: "I'm weirdly attracted to", a: "People who can harmonize on the spot." },
      { q: "Two truths and a lie", a: "I've toured Japan, I have 40 houseplants, I've never had coffee." },
    ],
  },
  {
    id: "elena", name: "Elena", age: 33, gender: "Woman", photos: photosFor(4, 3), distance: 12,
    job: "Veterinarian", education: "UC Davis", height: 165, intent: "long", verified: true,
    bio: "Doctor to dogs, cats, and one very dramatic parrot. My golden retriever is the real catch.",
    interests: ["Dogs", "Hiking", "Volunteering", "Wine", "Reading"],
    prompts: [
      { q: "My simple pleasures", a: "Muddy paws, hot tea, and a good mystery novel." },
      { q: "I'm looking for", a: "A partner who wants a home full of rescued animals." },
    ],
  },
  {
    id: "kenji", name: "Kenji", age: 29, gender: "Man", photos: photosFor(3, 4), distance: 3,
    job: "Photographer", education: "Parsons School of Design", height: 176, intent: "long-open",
    likesYou: true, online: true,
    bio: "Chasing golden hour across the city. I'll take the photo of you that becomes your new profile pic.",
    interests: ["Photography", "Coffee", "Travel", "Film", "Ramen"],
    prompts: [
      { q: "A perfect Sunday looks like", a: "Film camera, no plans, and the best ramen in town." },
      { q: "The best trip I've taken", a: "Iceland in winter. Saw the northern lights from a hot spring." },
    ],
    opener: "Your photos have great light. Where was the second one taken?",
  },
  {
    id: "zoe", name: "Zoe", age: 24, gender: "Woman", photos: photosFor(7, 3), distance: 9,
    job: "Marine Biology Grad Student", education: "University of Miami", height: 163, intent: "fun", verified: true,
    bio: "Ask me about octopuses. Actually, please do. I have so many facts.",
    interests: ["Surfing", "Sustainability", "Travel", "Dance", "Podcasts"],
    prompts: [
      { q: "I geek out on", a: "Cephalopods. Did you know octopuses have three hearts?" },
      { q: "Typical Friday night", a: "Salsa class, then someone convinces me to go dancing until 2." },
    ],
  },
  {
    id: "marcus", name: "Marcus", age: 32, gender: "Man", photos: photosFor(9, 3), distance: 7,
    job: "High School Teacher", education: "Howard University", height: 185, intent: "long",
    verified: true, likesYou: true,
    bio: "History teacher, pickup basketball regular, and the uncle who brings the best gifts.",
    interests: ["Reading", "Podcasts", "Cooking", "Volunteering", "Comedy"],
    prompts: [
      { q: "The way to win me over is", a: "Debate me on the best decade for music. Wrong answers welcome." },
      { q: "Green flags I look for", a: "You're close with your family and you laugh at your own jokes." },
    ],
    opener: "Hey there! Important question first: best decade for music. Go.",
  },
  {
    id: "sofia", name: "Sofia", age: 27, gender: "Woman", photos: photosFor(6, 4), distance: 15,
    job: "Brand Strategist", education: "NYU", height: 172, intent: "short-open",
    bio: "Brunch connoisseur, museum wanderer, and unapologetic planner. I already have our itinerary.",
    interests: ["Brunch", "Museums", "Wine", "Travel", "Yoga"],
    prompts: [
      { q: "We'll get along if", a: "You think a 4-hour museum visit is a great date." },
      { q: "My most irrational fear", a: "Running out of phone battery in a new city." },
    ],
  },
  {
    id: "ravi", name: "Ravi", age: 30, gender: "Man", photos: photosFor(5, 3), distance: 11,
    job: "Data Scientist", education: "Stanford University", height: 180, intent: "long", verified: true,
    bio: "Spreadsheets and spice levels. I make a mean butter chicken and an even meaner trivia team.",
    interests: ["Cooking", "Board games", "Climbing", "Podcasts", "Travel"],
    prompts: [
      { q: "I'm looking for", a: "My trivia teammate for life. Must know at least one category really well." },
      { q: "Two truths and a lie", a: "I've climbed Kilimanjaro, I speak four languages, I hate cilantro." },
    ],
  },

  // Existing conversations
  {
    id: "chloe", name: "Chloe", age: 28, gender: "Woman", photos: photosFor(0, 3), distance: 4,
    job: "ER Nurse", education: "University of Toronto", height: 167, intent: "long", verified: true, online: true,
    bio: "Night shifts, early hikes, and a strong opinion on the best pho in the city.",
    interests: ["Hiking", "Coffee", "Ramen", "Running", "Dogs"],
    prompts: [{ q: "A perfect Sunday looks like", a: "Sleeping in after a night shift, then a sunset hike." }],
  },
  {
    id: "mateo", name: "Mateo", age: 30, gender: "Man", photos: photosFor(2, 3), distance: 6,
    job: "Product Manager", education: "UBC", height: 181, intent: "long-open",
    bio: "Pizza philosopher and amateur DJ. Hosts a mean game night.",
    interests: ["Board games", "Music", "Cooking", "Cycling"],
    prompts: [{ q: "Typical Friday night", a: "Homemade pizza, a playlist I've curated for weeks, good friends." }],
  },
  {
    id: "hana", name: "Hana", age: 26, gender: "Woman", photos: photosFor(1, 4), distance: 2,
    job: "Illustrator", education: "OCAD University", height: 158, intent: "long", verified: true,
    bio: "Drawing foxes and drinking matcha. My sketchbook is full of strangers on the subway.",
    interests: ["Painting", "Ramen", "Cats", "Museums", "Writing"],
    prompts: [{ q: "I geek out on", a: "Studio Ghibli backgrounds and fountain pens." }],
  },
  {
    id: "noah", name: "Noah", age: 29, gender: "Man", photos: photosFor(4, 3), distance: 5,
    job: "Climbing Instructor", education: "Colorado State", height: 179, intent: "fun",
    bio: "Professional rock hugger. I'll teach you to belay and you teach me literally anything else.",
    interests: ["Climbing", "Hiking", "Travel", "Coffee"],
    prompts: [{ q: "The best trip I've taken", a: "A month in a van through Utah's national parks." }],
  },

  // New matches, no messages yet
  {
    id: "isla", name: "Isla", age: 27, gender: "Woman", photos: photosFor(7, 3), distance: 3,
    job: "Ceramicist", education: "Glasgow School of Art", height: 166, intent: "long-open", verified: true,
    bio: "Throwing pots and throwing dinner parties. Scottish accent included at no extra cost.",
    interests: ["Ceramics", "Cooking", "Wine", "Gardening"],
    prompts: [
      { q: "The way to win me over is", a: "Help me unload a kiln without dropping anything." },
      { q: "My simple pleasures", a: "Clay under my nails, a full table, and a long walk home." },
    ],
  },
  {
    id: "omar", name: "Omar", age: 31, gender: "Man", photos: photosFor(8, 3), distance: 9,
    job: "Immigration Lawyer", education: "Columbia Law", height: 182, intent: "long",
    bio: "Fighting the good fight Monday to Friday. Weekends are for football and finding the city's best shawarma.",
    interests: ["Volunteering", "Travel", "Running", "Cooking"],
    prompts: [{ q: "Green flags I look for", a: "Curiosity, kindness, and a solid snack game." }],
  },

  // Only appear in "Likes you"
  {
    id: "grace", name: "Grace", age: 29, gender: "Woman", photos: photosFor(3, 3), distance: 10,
    job: "Pediatric Dentist", education: "Tufts", height: 164, intent: "long", verified: true, likesYou: true,
    bio: "Professional smile maker. Amateur pottery, enthusiastic karaoke.",
    interests: ["Karaoke", "Ceramics", "Brunch", "Dogs"],
    prompts: [{ q: "We'll get along if", a: "You'll do a duet with me. Any song, no judgement." }],
  },
  {
    id: "leo", name: "Leo", age: 28, gender: "Man", photos: photosFor(9, 3), distance: 13,
    job: "Sound Engineer", education: "SAE Institute", height: 177, intent: "short-open", likesYou: true, superLikedYou: true,
    bio: "I make records sound good and pancakes look good. Vinyl collector.",
    interests: ["Music", "Live music", "Baking", "Festivals"],
    prompts: [{ q: "I geek out on", a: "Analog synths and the perfect pancake flip." }],
  },
];

const PROFILE_MAP = Object.fromEntries(PROFILES.map((p) => [p.id, p]));

const DECK_IDS = [
  "maya", "theo", "priya", "lucas", "aisha", "sam",
  "elena", "kenji", "zoe", "marcus", "sofia", "ravi",
];

// Liking (or super liking) any of these from Discover creates a match.
const MATCH_ON_LIKE_IDS = PROFILES.filter((p) => p.likesYou && DECK_IDS.includes(p.id)).map((p) => p.id);
const LIKED_YOU_IDS = PROFILES.filter((p) => p.likesYou).map((p) => p.id);

// [from, text, minutesAgo, status?]
const CONVERSATIONS = [
  {
    id: "chloe", matchedAt: NOW - 2 * DAY, unread: 2,
    messages: [
      ["them", "Hey! Your hiking photo at the lake is unreal 😍", 2 * 24 * 60 - 30],
      ["me", "Thank you! It was freezing but so worth it. Do you hike much?", 2 * 24 * 60 - 45, "read"],
      ["them", "Whenever I'm not on night shifts, haha. I've been dying to do the Garibaldi trail", 26 * 60],
      ["me", "No way, that one's been on my list forever", 25 * 60, "read"],
      ["them", "We should compare notes over coffee sometime ☕", 32],
      ["them", "Are you free this weekend?", 30],
    ],
  },
  {
    id: "mateo", matchedAt: NOW - 3 * DAY, unread: 0,
    messages: [
      ["them", "Okay, important question: pineapple on pizza?", 5 * 60],
      ["me", "Controversial, but yes. Sweet and salty is elite", 4 * 60 + 40, "read"],
      ["them", "Finally, someone with taste 🍍", 4 * 60 + 20],
      ["me", "Haha. What's your go-to pizza spot in the city?", 3 * 60, "read"],
    ],
  },
  {
    id: "hana", matchedAt: NOW - 4 * DAY, unread: 1,
    messages: [
      ["me", "Your illustrations are so good. Is the fox one yours?", 2 * 24 * 60, "read"],
      ["them", "Yes!! He's my mascot. His name is Toast 🦊", 2 * 24 * 60 - 20],
      ["them", "What do you do for fun?", 2 * 24 * 60 - 19],
      ["me", "Lately: pottery class (badly) and trying every ramen place in town", 27 * 60, "read"],
      ["them", "Okay, a ramen tour needs to happen. I know a place with a two-hour line that's worth it", 22 * 60],
    ],
  },
  {
    id: "noah", matchedAt: NOW - 6 * DAY, unread: 0,
    messages: [
      ["them", "Saw you're into climbing. Bouldering or ropes?", 5 * 24 * 60],
      ["me", "Bouldering mostly! Still stuck on V3s though", 5 * 24 * 60 - 60, "read"],
      ["them", "V3s are where it gets fun. I can show you some footwork tips", 4 * 24 * 60 + 120],
      ["me", "Deal. Thursday at Base Camp?", 4 * 24 * 60, "delivered"],
    ],
  },
  { id: "isla", matchedAt: NOW - 3 * HOUR, unread: 0, messages: [] },
  { id: "omar", matchedAt: NOW - 20 * HOUR, unread: 0, messages: [] },
];

const AUTO_REPLIES = [
  "Haha, I love that 😄",
  "Okay, you've got my attention. Tell me more!",
  "That's so funny, I was literally just thinking about that",
  "You're kind of great at this whole texting thing 😉",
  "Wait, really? That's amazing",
  "Honestly same. I feel like we'd get along",
];
const QUESTION_REPLIES = [
  "Ooh, good question 🤔 I'd have to say travel, 100%. What about you?",
  "Hmm, probably cooking something new while blasting music. You?",
  "Honestly? A good book and a long walk. I'm simple like that",
  "That's a tough one! Ask me again over coffee 😏",
];
const PLAN_REPLIES = [
  "I'd love that! Saturday afternoon works for me ☀️",
  "Yes! I know a great little spot. Thursday evening?",
  "Sounds like a plan. Let's do it 🙌",
];
const IMAGE_REPLIES = ["Cute! Where was that taken? 😍", "Okay, that's an amazing photo", "Haha, I love this"];

const EMOJIS = ["😀", "😂", "😍", "🥰", "😘", "😉", "😎", "🤔", "😅", "🙈", "🥹", "😭", "❤️", "🔥", "✨", "🎉", "👋", "👍", "🙌", "☕", "🍕", "🍜", "🌮", "🍷"];

const REPORT_REASONS = [
  { id: "fake", label: "Fake profile or scam", desc: "Using someone else's photos, asking for money" },
  { id: "messages", label: "Inappropriate messages", desc: "Offensive, explicit or threatening messages" },
  { id: "photos", label: "Inappropriate photos", desc: "Nudity, violence or offensive content" },
  { id: "harassment", label: "Harassment or bullying", desc: "Repeated unwanted contact" },
  { id: "underage", label: "Appears to be under 18", desc: "Someone who might be a minor" },
  { id: "offline", label: "Off-Spark behaviour", desc: "Something that happened in person" },
  { id: "other", label: "Something else", desc: "Tell us what happened" },
];

const PLANS = [
  { id: "plus", name: "Plus", price: 9.99, note: "Unlimited likes and rewinds" },
  { id: "gold", name: "Gold", price: 19.99, note: "See who likes you", popular: true },
  { id: "platinum", name: "Platinum", price: 29.99, note: "Priority likes and message first" },
];
const PLAN_MAP = Object.fromEntries(PLANS.map((p) => [p.id, p]));

// [feature, free, plus, gold, platinum]
const FEATURES = [
  ["Daily likes", "8", "Unlimited", "Unlimited", "Unlimited"],
  ["Rewind last swipe", true, true, true, true],
  ["Advanced filters", false, true, true, true],
  ["See who likes you", false, false, true, true],
  ["5 Super Likes a week", false, false, true, true],
  ["1 free Boost a month", false, false, true, true],
  ["Priority likes", false, false, false, true],
  ["Message before matching", false, false, false, true],
];

const SAFETY_TIPS = [
  { icon: MessageCircle, title: "Keep chats on Spark", body: "Stay on the app until you feel comfortable. Scammers often push to move off-platform fast." },
  { icon: Ban, title: "Never send money", body: "No matter the story, never send money or share financial information with someone you haven't met." },
  { icon: MapPin, title: "Meet in public", body: "For first dates, choose a busy public place and arrange your own transport." },
  { icon: Users, title: "Tell a friend", body: "Share your plans, who you're meeting and where. Check in with them after." },
  { icon: Flag, title: "Report anything off", body: "If something feels wrong, report it. Reports are confidential and reviewed within 24 hours." },
];

const SAMPLE_USER = {
  name: "Alex",
  birthday: "1997-06-14",
  gender: "Man",
  interestedIn: "Everyone",
  photos: [2, 5, 9, null, null, null],
  bio: "Product person by day, amateur chef by night. I will send you restaurant recommendations whether you asked or not.",
  prompts: [
    { q: "A perfect Sunday looks like", a: "Farmers market, a long run along the water, then cooking way too much food for friends." },
    { q: "The way to win me over is", a: "Recommend me a book I can't put down." },
    { q: "Two truths and a lie", a: "I've been skydiving, I can't whistle, I once cooked for 200 people." },
  ],
  interests: ["Cooking", "Running", "Coffee", "Travel", "Live music"],
  job: "Product Manager",
  height: 180,
};

/* ============================================================================
   2. DESIGN TOKENS AND HELPERS
   ========================================================================== */

// Primary: rose to orange gradient. Secondary: violet. Neutrals: stone.
// Weights: font-normal and font-semibold only.
const T = {
  gradient: "bg-gradient-to-r from-rose-600 to-orange-600",
  gradientHero: "bg-gradient-to-br from-rose-600 via-pink-500 to-orange-500",
  primaryText: "text-rose-600",
  primarySoft: "bg-rose-50 text-rose-700",
  secondary: "bg-violet-600 text-white",
  secondarySoft: "bg-violet-50 text-violet-700",
  focus: "focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2",
  focusWhite: "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-rose-500",
  card: "rounded-3xl bg-white shadow-sm ring-1 ring-stone-200",
  label: "text-sm font-semibold text-stone-900",
  muted: "text-stone-500",
};

const cx = (...c) => c.filter(Boolean).join(" ");

let uidCounter = 0;
const uid = (prefix = "id") => `${prefix}-${++uidCounter}-${Math.random().toString(36).slice(2, 7)}`;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ageFrom = (iso) => {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  const n = new Date();
  let a = n.getFullYear() - d.getFullYear();
  const m = n.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < d.getDate())) a -= 1;
  return a;
};

const cmToFeet = (cm) => {
  const inches = Math.round(cm / 2.54);
  return `${Math.floor(inches / 12)}'${inches % 12}"`;
};

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const formatClock = (ts) => new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const formatListTime = (ts) => {
  const now = Date.now();
  const diff = now - ts;
  if (diff < MIN) return "now";
  if (diff < HOUR) return `${Math.floor(diff / MIN)}m`;
  if (sameDay(ts, now)) return formatClock(ts);
  if (sameDay(ts, now - DAY)) return "Yesterday";
  if (diff < 6 * DAY) return new Date(ts).toLocaleDateString([], { weekday: "short" });
  return new Date(ts).toLocaleDateString([], { month: "short", day: "numeric" });
};
const dayLabel = (ts) => {
  if (sameDay(ts, Date.now())) return "Today";
  if (sameDay(ts, Date.now() - DAY)) return "Yesterday";
  return new Date(ts).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
};
const relativeDays = (ts) => {
  const d = Math.floor((Date.now() - ts) / DAY);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  return `${d} days ago`;
};

const freshUser = () => ({
  method: "email",
  email: "",
  phone: "",
  name: "",
  birthday: "",
  gender: "",
  interestedIn: "",
  photos: [null, null, null, null, null, null],
  bio: "",
  prompts: [
    { q: PROMPTS[0], a: "" },
    { q: PROMPTS[1], a: "" },
    { q: PROMPTS[2], a: "" },
  ],
  interests: [],
  job: "",
  education: "",
  height: 170,
  verified: false,
});

const userToProfile = (user, prefs) => ({
  id: "me",
  isMe: true,
  name: user.name || "You",
  age: ageFrom(user.birthday) ?? "",
  photos: user.photos.filter((p) => p !== null),
  job: user.job,
  education: user.education,
  height: user.height,
  bio: user.bio,
  interests: user.interests,
  prompts: user.prompts.filter((p) => p.a.trim()),
  verified: user.verified,
  distance: 0,
  intent: prefs?.intent,
});

function profileCompletion(user) {
  const photoCount = user.photos.filter((p) => p !== null).length;
  const answered = user.prompts.filter((p) => p.a.trim()).length;
  const items = [
    { key: "photos", label: photoCount ? `Add ${6 - photoCount} more photos` : "Add photos", weight: 30, score: photoCount / 6 },
    { key: "bio", label: "Write a short bio", weight: 15, score: user.bio.trim().length >= 20 ? 1 : 0 },
    { key: "prompts", label: `Answer ${3 - answered} more prompt${3 - answered === 1 ? "" : "s"}`, weight: 20, score: answered / 3 },
    { key: "interests", label: "Pick at least 3 interests", weight: 10, score: Math.min(1, user.interests.length / 3) },
    { key: "job", label: "Add your job", weight: 5, score: user.job.trim() ? 1 : 0 },
    { key: "education", label: "Add your education", weight: 5, score: user.education.trim() ? 1 : 0 },
    { key: "verified", label: "Verify your profile", weight: 15, score: user.verified ? 1 : 0 },
  ];
  const pct = Math.round(items.reduce((s, i) => s + i.weight * i.score, 0));
  return { pct, missing: items.filter((i) => i.score < 1) };
}

const visibleDeck = (deck, prefs, blocked) =>
  deck
    .map((id) => PROFILE_MAP[id])
    .filter(
      (p) =>
        p &&
        !blocked.includes(p.id) &&
        p.age >= prefs.ageMin &&
        p.age <= prefs.ageMax &&
        p.distance <= prefs.distance &&
        (!prefs.verifiedOnly || p.verified)
    );

const likedYouList = (state) =>
  LIKED_YOU_IDS.filter(
    (id) => !state.swiped[id] && !state.conversations[id] && !state.blocked.includes(id)
  ).map((id) => PROFILE_MAP[id]);

/* ============================================================================
   3. STORE
   ========================================================================== */

const buildConversations = () =>
  Object.fromEntries(
    CONVERSATIONS.map((c) => [
      c.id,
      {
        pid: c.id,
        matchedAt: c.matchedAt,
        unread: c.unread,
        messages: c.messages.map(([from, text, minsAgo, status]) => ({
          id: uid("m"),
          from,
          type: "text",
          text,
          time: NOW - minsAgo * MIN,
          status: from === "me" ? status : undefined,
        })),
      },
    ])
  );

function createInitialState() {
  return {
    phase: "onboarding", // onboarding | app
    account: false,
    onboarding: { step: 0, maxStep: 0, mode: "signup", finishing: false },
    user: freshUser(),
    prefs: { ageMin: 21, ageMax: 40, distance: 50, intent: "long", verifiedOnly: false },
    permissions: { location: "unset", notifications: "unset" },
    settings: {
      notif: { matches: true, messages: true, likes: true, superLikes: true, promos: false, email: true },
      privacy: { hideAge: false, hideDistance: false, incognito: false, readReceipts: true },
      account: { paused: false, twoStep: false },
    },
    deck: DECK_IDS.slice(),
    history: [],
    swiped: {},
    conversations: buildConversations(),
    typing: {},
    activeChat: null,
    blocked: [],
    premium: null,
    likesLeft: FREE_LIKES,
    superLikesLeft: 1,
    tab: "discover",
    stack: [],
    match: null,
    queuedSwipe: null,
    loaded: {},
    likesFailedOnce: false,
    safetyDismissed: false,
    statusTone: null,
    toasts: [],
  };
}

const STATUS_RANK = { sent: 0, delivered: 1, read: 2 };

const updConv = (state, id, fn) => {
  const c = state.conversations[id];
  if (!c) return state;
  return { ...state, conversations: { ...state.conversations, [id]: fn(c) } };
};

const removeProfile = (state, id, block) => {
  const { [id]: _removed, ...conversations } = state.conversations;
  return {
    ...state,
    conversations,
    deck: state.deck.filter((x) => x !== id),
    blocked: block && !state.blocked.includes(id) ? [...state.blocked, id] : state.blocked,
    swiped: { ...state.swiped, [id]: block ? "blocked" : "unmatched" },
    stack: state.stack.filter((e) => e.params?.id !== id),
    activeChat: state.activeChat === id ? null : state.activeChat,
    match: state.match === id ? null : state.match,
    typing: { ...state.typing, [id]: false },
  };
};

function reducer(state, a) {
  switch (a.type) {
    // Onboarding
    case "ONB_STEP":
      return {
        ...state,
        onboarding: { ...state.onboarding, step: a.step, maxStep: Math.max(state.onboarding.maxStep, a.step) },
      };
    case "ONB_MODE":
      return { ...state, onboarding: { ...state.onboarding, mode: a.mode } };
    case "ONB_RESET":
      return {
        ...state,
        account: false,
        user: freshUser(),
        onboarding: { step: 1, maxStep: 1, mode: "signup", finishing: false },
      };
    case "ONB_FINISHING":
      return { ...state, onboarding: { ...state.onboarding, finishing: true } };
    case "FINISH_ONBOARDING":
      return {
        ...state,
        phase: "app",
        account: true,
        tab: "discover",
        stack: [],
        onboarding: { step: 0, maxStep: 0, mode: "login", finishing: false },
      };
    case "DEMO_SKIP":
      return {
        ...createInitialState(),
        phase: "app",
        account: true,
        user: { ...freshUser(), ...SAMPLE_USER, email: "alex@example.com" },
        permissions: { location: "allowed", notifications: "allowed" },
        onboarding: { step: 0, maxStep: 0, mode: "login", finishing: false },
        toasts: state.toasts,
      };
    case "RESET_ALL":
    case "DELETE_ACCOUNT":
      return { ...createInitialState(), toasts: state.toasts };
    case "LOGOUT":
      return {
        ...state,
        phase: "onboarding",
        stack: [],
        match: null,
        activeChat: null,
        onboarding: { step: 0, maxStep: 0, mode: "login", finishing: false },
      };

    // Profile, preferences, settings
    case "UPDATE_USER":
      return { ...state, user: { ...state.user, ...a.patch } };
    case "VERIFY":
      return { ...state, user: { ...state.user, verified: true } };
    case "SET_PREFS":
      return { ...state, prefs: { ...state.prefs, ...a.patch } };
    case "SET_SETTING":
      return {
        ...state,
        settings: { ...state.settings, [a.group]: { ...state.settings[a.group], [a.key]: a.value } },
      };
    case "SET_PERMISSION":
      return { ...state, permissions: { ...state.permissions, [a.key]: a.value } };

    // Discover
    case "SWIPE": {
      const p = PROFILE_MAP[a.id];
      const matched = a.action !== "pass" && !!p?.likesYou && !state.conversations[a.id];
      const fromDeck = state.deck.includes(a.id);
      return {
        ...state,
        deck: state.deck.filter((x) => x !== a.id),
        swiped: { ...state.swiped, [a.id]: a.action },
        history: fromDeck ? [...state.history, { id: a.id, action: a.action, matched }].slice(-20) : state.history,
        likesLeft: a.action === "like" && !state.premium ? Math.max(0, state.likesLeft - 1) : state.likesLeft,
        superLikesLeft: a.action === "super" ? Math.max(0, state.superLikesLeft - 1) : state.superLikesLeft,
        conversations: matched
          ? {
              ...state.conversations,
              [a.id]: { pid: a.id, matchedAt: Date.now(), unread: 0, messages: [], superLike: a.action === "super" },
            }
          : state.conversations,
        match: matched ? a.id : state.match,
      };
    }
    case "UNDO": {
      const last = state.history[state.history.length - 1];
      if (!last || last.matched) return state;
      const { [last.id]: _undone, ...swiped } = state.swiped;
      return {
        ...state,
        history: state.history.slice(0, -1),
        swiped,
        deck: [last.id, ...state.deck],
        likesLeft: last.action === "like" && !state.premium ? state.likesLeft + 1 : state.likesLeft,
        superLikesLeft: last.action === "super" ? state.superLikesLeft + 1 : state.superLikesLeft,
      };
    }
    case "RESET_DECK":
      return {
        ...state,
        deck: DECK_IDS.filter(
          (id) => !state.conversations[id] && !state.blocked.includes(id) && state.swiped[id] !== "unmatched"
        ),
        history: [],
        swiped: Object.fromEntries(Object.entries(state.swiped).filter(([, v]) => v !== "pass")),
      };
    case "QUEUE_SWIPE":
      return { ...state, queuedSwipe: { id: a.id, action: a.action } };
    case "CLEAR_QUEUED":
      return { ...state, queuedSwipe: null };
    case "CLOSE_MATCH":
      return { ...state, match: null };

    // Messaging
    case "SEND":
      return updConv(state, a.id, (c) => ({ ...c, messages: [...c.messages, a.msg] }));
    case "RECEIVE": {
      if (!state.conversations[a.id]) return state;
      const viewing = state.activeChat === a.id;
      const next = updConv(state, a.id, (c) => ({
        ...c,
        unread: viewing ? 0 : c.unread + 1,
        messages: [...c.messages.map((m) => (m.from === "me" ? { ...m, status: "read" } : m)), a.msg],
      }));
      return { ...next, typing: { ...state.typing, [a.id]: false } };
    }
    case "SET_STATUS":
      return updConv(state, a.id, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.from === "me" && STATUS_RANK[m.status] < STATUS_RANK[a.status] ? { ...m, status: a.status } : m
        ),
      }));
    case "UPDATE_MSG":
      return updConv(state, a.id, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === a.mid ? { ...m, ...a.patch } : m)),
      }));
    case "TYPING":
      return { ...state, typing: { ...state.typing, [a.id]: a.on } };
    case "OPEN_CHAT":
      return { ...updConv(state, a.id, (c) => ({ ...c, unread: 0 })), activeChat: a.id };
    case "CLOSE_CHAT":
      return state.activeChat === a.id ? { ...state, activeChat: null } : state;
    case "DISMISS_SAFETY":
      return { ...state, safetyDismissed: true };
    case "STATUS_TONE":
      return state.statusTone === a.tone ? state : { ...state, statusTone: a.tone };

    // Safety
    case "UNMATCH":
      return removeProfile(state, a.id, false);
    case "BLOCK":
      return removeProfile(state, a.id, true);
    case "UNBLOCK": {
      const blocked = state.blocked.filter((x) => x !== a.id);
      const { [a.id]: _unblocked, ...swiped } = state.swiped;
      const deck = DECK_IDS.includes(a.id) && !state.deck.includes(a.id) ? [...state.deck, a.id] : state.deck;
      return { ...state, blocked, swiped, deck };
    }

    // Navigation
    case "PUSH":
      return { ...state, stack: [...state.stack, { key: uid("screen"), screen: a.screen, params: a.params || {} }] };
    case "POP":
      return { ...state, stack: state.stack.slice(0, -1) };
    case "SET_TAB":
      return { ...state, tab: a.tab, stack: [] };

    // Monetization
    case "PURCHASE":
      return { ...state, premium: a.plan, likesLeft: FREE_LIKES, superLikesLeft: 5 };

    // Misc
    case "MARK_LOADED":
      return { ...state, loaded: { ...state.loaded, [a.key]: true } };
    case "LIKES_FAILED":
      return { ...state, likesFailedOnce: true };
    case "ADD_TOAST":
      return { ...state, toasts: [...state.toasts.slice(-2), a.toast] };
    case "REMOVE_TOAST":
      return { ...state, toasts: state.toasts.filter((t) => t.id !== a.id) };
    default:
      return state;
  }
}

const StoreContext = createContext(null);
const useStore = () => useContext(StoreContext);

function pickReply(id, text, type, counter) {
  const n = counter[id] || 0;
  counter[id] = n + 1;
  if (type === "image") return IMAGE_REPLIES[n % IMAGE_REPLIES.length];
  const t = text.toLowerCase();
  if (n === 0 && /\b(hi|hey|hello|hiya|yo)\b/.test(t)) return "Hey! So glad you messaged 😊 How's your week going?";
  if (/(coffee|drink|dinner|date|meet|weekend|free|saturday|sunday|tonight)/.test(t))
    return PLAN_REPLIES[n % PLAN_REPLIES.length];
  if (t.includes("?")) return QUESTION_REPLIES[n % QUESTION_REPLIES.length];
  return AUTO_REPLIES[n % AUTO_REPLIES.length];
}

function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const getState = useCallback(() => stateRef.current, []);

  const timers = useRef(new Set());
  useEffect(() => {
    const set = timers.current;
    return () => set.forEach(clearTimeout);
  }, []);

  // setTimeout wrapper used for all simulated async work.
  const later = useCallback((fn, ms) => {
    const t = setTimeout(() => {
      timers.current.delete(t);
      fn();
    }, ms);
    timers.current.add(t);
    return t;
  }, []);

  const toast = useCallback(
    (message, kind = "info", action) => {
      const id = uid("toast");
      dispatch({ type: "ADD_TOAST", toast: { id, message, kind, action } });
      later(() => dispatch({ type: "REMOVE_TOAST", id }), action ? 4200 : 2800);
    },
    [later]
  );

  const replyCount = useRef({});
  const pendingReply = useRef({});

  const sendMessage = useCallback(
    (id, { text = "", type = "text" }) => {
      const isImage = type === "image";
      const mid = uid("m");
      dispatch({
        type: "SEND",
        id,
        msg: {
          id: mid,
          from: "me",
          type,
          text,
          time: Date.now(),
          status: "sent",
          uploading: isImage,
          gradient: isImage ? Math.floor(Math.random() * GRADIENTS.length) : undefined,
        },
      });
      if (isImage) later(() => dispatch({ type: "UPDATE_MSG", id, mid, patch: { uploading: false } }), 1300);
      later(() => dispatch({ type: "SET_STATUS", id, status: "delivered" }), isImage ? 1500 : 700);

      if (pendingReply.current[id]) return;
      pendingReply.current[id] = true;
      const readAt = isImage ? 2400 : 1700;
      later(() => {
        if (!getState().conversations[id]) {
          pendingReply.current[id] = false;
          return;
        }
        dispatch({ type: "SET_STATUS", id, status: "read" });
        dispatch({ type: "TYPING", id, on: true });
      }, readAt);
      later(() => {
        pendingReply.current[id] = false;
        const s = getState();
        if (!s.conversations[id]) return;
        const reply = pickReply(id, text, type, replyCount.current);
        dispatch({ type: "RECEIVE", id, msg: { id: uid("m"), from: "them", type: "text", text: reply, time: Date.now() } });
        if (s.activeChat !== id && s.settings.notif.messages) {
          toast(`${PROFILE_MAP[id].name}: ${reply}`, "message", {
            label: "Open",
            run: () => dispatch({ type: "PUSH", screen: "chat", params: { id } }),
          });
        }
      }, readAt + 1500 + Math.random() * 1200);
    },
    [getState, later, toast]
  );

  // After a match, the other person sometimes opens the conversation first.
  const scheduleOpener = useCallback(
    (id) => {
      const p = PROFILE_MAP[id];
      if (!p?.opener) return;
      later(() => {
        const s = getState();
        const c = s.conversations[id];
        if (!c || c.messages.length > 0 || s.phase !== "app") return;
        dispatch({ type: "TYPING", id, on: true });
        later(() => {
          const s2 = getState();
          if (!s2.conversations[id] || s2.conversations[id].messages.length > 0) {
            dispatch({ type: "TYPING", id, on: false });
            return;
          }
          dispatch({ type: "RECEIVE", id, msg: { id: uid("m"), from: "them", type: "text", text: p.opener, time: Date.now() } });
          if (s2.activeChat !== id && s2.settings.notif.messages) {
            toast(`${p.name} sent you a message`, "message", {
              label: "Reply",
              run: () => dispatch({ type: "PUSH", screen: "chat", params: { id } }),
            });
          }
        }, 2200);
      }, 9000);
    },
    [getState, later, toast]
  );

  const value = useMemo(
    () => ({ state, dispatch, getState, later, toast, sendMessage, scheduleOpener }),
    [state, getState, later, toast, sendMessage, scheduleOpener]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// Shows a skeleton the first time a screen is visited.
function useFirstLoad(key, ms = 1000) {
  const { state, dispatch } = useStore();
  const [ready, setReady] = useState(!!state.loaded[key]);
  useEffect(() => {
    if (ready) return undefined;
    const t = setTimeout(() => {
      setReady(true);
      dispatch({ type: "MARK_LOADED", key });
    }, ms);
    return () => clearTimeout(t);
  }, [ready, key, ms, dispatch]);
  return ready;
}

function useEscape(handler, active = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        ref.current?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}

/* ============================================================================
   4. UI PRIMITIVES
   ========================================================================== */

const BUTTON_VARIANTS = {
  primary: `${T.gradient} text-white shadow-lg shadow-rose-600/20 hover:brightness-110`,
  secondary: "bg-violet-600 text-white hover:bg-violet-700",
  outline: "border border-stone-300 bg-white text-stone-900 hover:bg-stone-50",
  ghost: "text-stone-700 hover:bg-stone-100",
  soft: "bg-rose-50 text-rose-700 hover:bg-rose-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  dangerOutline: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  white: "bg-white text-rose-600 shadow-xl shadow-rose-900/20 hover:bg-rose-50",
  outlineWhite: "bg-white/10 text-white ring-1 ring-inset ring-white/60 backdrop-blur hover:bg-white/20",
  dark: "bg-stone-900 text-white hover:bg-stone-800",
};
const BUTTON_SIZES = {
  lg: "h-14 px-6 text-base w-full",
  md: "h-12 px-5 text-sm",
  sm: "h-11 px-4 text-sm",
};

const Button = React.forwardRef(function Button(
  { variant = "primary", size = "lg", loading = false, disabled, className, children, ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold transition duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        variant === "white" || variant === "outlineWhite" ? T.focusWhite : T.focus,
        BUTTON_SIZES[size],
        BUTTON_VARIANTS[variant],
        className
      )}
      {...rest}
    >
      {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});

function IconButton({ label, children, className, variant = "ghost", ...rest }) {
  const variants = {
    ghost: "text-stone-700 hover:bg-stone-100",
    glass: "bg-white/90 text-stone-900 shadow-md backdrop-blur hover:bg-white",
    dark: "bg-black/30 text-white backdrop-blur hover:bg-black/40",
  };
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90 cursor-pointer disabled:opacity-40 disabled:pointer-events-none",
        T.focus,
        variants[variant],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-red-600">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function TextField({ label, error, hint, icon: Icon, className, inputClassName, prefix, ...rest }) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={cx("mb-2 block", T.label)}>
          {label}
        </label>
      )}
      <div
        className={cx(
          "flex h-14 items-center gap-3 rounded-2xl border bg-white px-4 transition focus-within:ring-2",
          error ? "border-red-400 focus-within:ring-red-200" : "border-stone-300 focus-within:border-rose-500 focus-within:ring-rose-100"
        )}
      >
        {Icon && <Icon className="h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />}
        {prefix}
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={cx(error && errId, hint && hintId) || undefined}
          className={cx("h-full min-w-0 flex-1 bg-transparent text-base text-stone-900 placeholder-stone-400 outline-none", inputClassName)}
          {...rest}
        />
      </div>
      {hint && !error && (
        <p id={hintId} className="mt-2 text-sm text-stone-500">
          {hint}
        </p>
      )}
      <FieldError id={errId}>{error}</FieldError>
    </div>
  );
}

function TextArea({ label, ariaLabel, value, onChange, maxLength, rows = 4, placeholder, error, className }) {
  const id = useId();
  const len = value.length;
  const near = maxLength && len >= maxLength * 0.9;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={cx("mb-2 block", T.label)}>
          {label}
        </label>
      )}
      <div
        className={cx(
          "rounded-2xl border bg-white px-4 py-3 transition focus-within:ring-2",
          error ? "border-red-400 focus-within:ring-red-200" : "border-stone-300 focus-within:border-rose-500 focus-within:ring-rose-100"
        )}
      >
        <textarea
          id={id}
          rows={rows}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-label={ariaLabel}
          aria-invalid={!!error}
          aria-describedby={`${id}-count`}
          className="block w-full resize-none bg-transparent text-base text-stone-900 placeholder-stone-400 outline-none"
        />
        {maxLength && (
          <p
            id={`${id}-count`}
            aria-live="polite"
            className={cx("mt-1 text-right text-xs", len >= maxLength ? "text-red-600" : near ? "text-amber-700" : "text-stone-500")}
          >
            {len}/{maxLength}
          </p>
        )}
      </div>
      <FieldError>{error}</FieldError>
    </div>
  );
}

function Toggle({ checked, onChange, label, description, icon: Icon, badge }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center gap-3 py-2">
      {Icon && (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p id={`${id}-l`} className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          {label}
          {badge}
        </p>
        {description && (
          <p id={`${id}-d`} className="mt-0.5 text-xs text-stone-500">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={description ? `${id}-d` : undefined}
        onClick={() => onChange(!checked)}
        className={cx("relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full cursor-pointer", T.focus)}
      >
        <span className={cx("relative h-7 w-12 rounded-full transition-colors duration-200", checked ? "bg-rose-600" : "bg-stone-300")}>
          <span
            className={cx(
              "absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200",
              checked && "translate-x-5"
            )}
          />
        </span>
      </button>
    </div>
  );
}

function Chip({ selected, onClick, children, dim, role = "button", className }) {
  return (
    <button
      type="button"
      role={role === "radio" ? "radio" : undefined}
      aria-pressed={role === "button" ? !!selected : undefined}
      aria-checked={role === "radio" ? !!selected : undefined}
      onClick={onClick}
      className={cx(
        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition active:scale-95 cursor-pointer",
        T.focus,
        selected
          ? "border-rose-600 bg-rose-50 font-semibold text-rose-700"
          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400",
        dim && !selected && "opacity-50",
        className
      )}
    >
      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

function Tag({ children, highlight, className }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm",
        highlight ? "bg-rose-50 font-semibold text-rose-700" : "bg-stone-100 text-stone-700",
        className
      )}
    >
      {children}
    </span>
  );
}

function RangeSlider({ label, min, max, step = 1, value, onChange, format = (v) => v, minGap = 1 }) {
  const id = useId();
  const isRange = Array.isArray(value);
  const vals = isRange ? value : [value];
  const trackRef = useRef(null);
  const [active, setActive] = useState(null);
  const pct = (v) => ((v - min) / (max - min)) * 100;
  const clamp = (v) => Math.min(max, Math.max(min, v));

  const update = (idx, raw) => {
    const v = clamp(Math.round(raw / step) * step);
    if (!isRange) return onChange(v);
    const next = [...vals];
    if (idx === 0) next[0] = Math.min(v, vals[1] - minGap);
    else next[1] = Math.max(v, vals[0] + minGap);
    return onChange(next);
  };
  const valueAt = (clientX) => {
    const r = trackRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return min + ratio * (max - min);
  };
  const onPointerDown = (e) => {
    const v = valueAt(e.clientX);
    const idx = isRange ? (Math.abs(v - vals[0]) <= Math.abs(v - vals[1]) && v <= vals[1] ? 0 : 1) : 0;
    setActive(idx);
    update(idx, v);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onKeyDown = (idx) => (e) => {
    const map = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -step * 10, PageUp: step * 10 };
    if (e.key in map) {
      e.preventDefault();
      update(idx, vals[idx] + map[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      update(idx, min);
    } else if (e.key === "End") {
      e.preventDefault();
      update(idx, max);
    }
  };
  const display = isRange ? `${format(vals[0])} - ${format(vals[1])}` : format(vals[0]);

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span id={`${id}-label`} className={T.label}>
          {label}
        </span>
        <span className="text-sm font-semibold text-rose-700">{display}</span>
      </div>
      <div className="px-3">
        <div
          ref={trackRef}
          className="relative h-11 cursor-pointer touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={(e) => active !== null && update(active, valueAt(e.clientX))}
          onPointerUp={() => setActive(null)}
          onPointerCancel={() => setActive(null)}
        >
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-stone-200" />
          <div
            className={cx("absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full", T.gradient)}
            style={{ left: `${isRange ? pct(vals[0]) : 0}%`, right: `${100 - pct(vals[vals.length - 1])}%` }}
          />
          {vals.map((v, i) => (
            <div
              key={i}
              role="slider"
              tabIndex={0}
              aria-label={isRange ? `${label} ${i === 0 ? "minimum" : "maximum"}` : label}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={v}
              aria-valuetext={String(format(v))}
              onKeyDown={onKeyDown(i)}
              className={cx("absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full", T.focus)}
              style={{ left: `${pct(v)}%` }}
            >
              <span
                className={cx(
                  "h-7 w-7 rounded-full border-2 border-rose-600 bg-white shadow-md transition-transform",
                  active === i && "scale-125"
                )}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Segmented({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-stone-100 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cx(
            "flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm transition cursor-pointer",
            T.focus,
            value === o.id ? "bg-white font-semibold text-stone-900 shadow-sm" : "text-stone-600 hover:text-stone-900"
          )}
        >
          {o.icon && <o.icon className="h-4 w-4" aria-hidden="true" />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Placeholder "photo": gradient with a soft silhouette. No external images.
function Photo({ gradient = 0, className = "", blur, children, silhouette = true }) {
  // Tailwind can't resolve `relative` vs `absolute` by class order, so only one may be applied.
  const positioned = /\b(absolute|fixed)\b/.test(className);
  return (
    <div
      className={cx(
        !positioned && "relative",
        "overflow-hidden bg-gradient-to-br",
        GRADIENTS[gradient % GRADIENTS.length],
        className
      )}
    >
      <div className={cx("spark-grain absolute inset-0", blur && "scale-125 blur-xl")} aria-hidden="true">
        {/* Light: a warm sun flare and a cool shadow, placed per photo so each one feels different. */}
        <div
          className="absolute h-[90%] w-[90%] rounded-full bg-white/35 blur-3xl"
          style={{ left: `${-30 + ((gradient * 37) % 50)}%`, top: `${-35 + ((gradient * 23) % 30)}%` }}
        />
        <div className="absolute -bottom-1/4 -right-1/4 h-3/4 w-3/4 rounded-full bg-black/20 blur-3xl" />
        {/* Bokeh */}
        {[0, 1, 2].map((k) => (
          <span
            key={k}
            className="absolute rounded-full bg-white/20 blur-[2px]"
            style={{
              width: `${8 + ((gradient + k * 5) % 4) * 4}%`,
              aspectRatio: "1",
              left: `${(gradient * 29 + k * 31) % 85}%`,
              top: `${8 + ((gradient * 17 + k * 19) % 35)}%`,
            }}
          />
        ))}
        {silhouette && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[78%] w-full">
            <defs>
              <linearGradient id={`spark-sil-${gradient}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".42" />
                <stop offset="1" stopColor="#fff" stopOpacity=".12" />
              </linearGradient>
            </defs>
            <g fill={`url(#spark-sil-${gradient})`}>
              <ellipse cx="50" cy="38" rx="15" ry="18" />
              <path d="M50 58c-9 0-15-3-17-7l-2 8C17 62 8 72 6 100h88c-2-28-11-38-25-41l-2-8c-2 4-8 7-15 7z" />
            </g>
          </svg>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/15" />
      </div>
      {children}
    </div>
  );
}

function Avatar({ profile, size = 48, className, ring }) {
  const g = profile?.photos?.[0] ?? 0;
  return (
    <div
      aria-hidden="true"
      className={cx(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white shadow-inner",
        GRADIENTS[g % GRADIENTS.length],
        ring && "ring-2 ring-white",
        className
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
    >
      <span className="drop-shadow">{(profile?.name || "?").slice(0, 1).toUpperCase()}</span>
    </div>
  );
}

function VerifiedBadge({ className = "h-5 w-5" }) {
  return <BadgeCheck role="img" aria-label="Verified" className={cx(className, "shrink-0 fill-sky-500 text-white")} />;
}

function Spinner({ className = "h-6 w-6", label = "Loading" }) {
  return <Loader2 role="status" aria-label={label} className={cx("animate-spin text-rose-600", className)} />;
}

function Skeleton({ className }) {
  return <div className={cx("animate-pulse rounded-2xl bg-stone-200", className)} aria-hidden="true" />;
}

function EmptyState({ icon: Icon, title, body, children, tone = "rose" }) {
  return (
    <div className="spark-rise flex flex-1 flex-col items-center justify-center px-8 py-10 text-center">
      <div
        className={cx(
          "mb-5 flex h-20 w-20 items-center justify-center rounded-full",
          tone === "rose" ? "bg-rose-50 text-rose-600" : tone === "red" ? "bg-red-50 text-red-600" : "bg-violet-50 text-violet-700"
        )}
      >
        <Icon className="h-9 w-9" aria-hidden="true" />
      </div>
      <h2 className="font-display text-xl font-semibold text-stone-900">{title}</h2>
      {body && <p className="mt-2 max-w-xs text-sm text-stone-500">{body}</p>}
      {children && <div className="mt-6 flex w-full max-w-xs flex-col gap-3">{children}</div>}
    </div>
  );
}

function ErrorState({ title = "Something went wrong", body, onRetry }) {
  return (
    <EmptyState icon={Wifi} title={title} body={body} tone="red">
      <Button onClick={onRetry}>
        <RefreshCw className="h-5 w-5" aria-hidden="true" />
        Try again
      </Button>
    </EmptyState>
  );
}

function ScreenHeader({ title, onBack, right, subtitle, backLabel = "Go back", border = true, backIcon: BackIcon = ChevronLeft }) {
  return (
    <header className={cx("flex h-16 shrink-0 items-center gap-1 bg-white px-2", border && "border-b border-stone-100")}>
      {onBack ? (
        <IconButton label={backLabel} onClick={onBack}>
          <BackIcon className="h-6 w-6" aria-hidden="true" />
        </IconButton>
      ) : (
        <span className="w-3" />
      )}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold text-stone-900">{title}</h1>
        {subtitle && <p className="truncate text-xs text-stone-500">{subtitle}</p>}
      </div>
      <div className="flex items-center">{right}</div>
    </header>
  );
}

function Sheet({ open, onClose, title, children, footer, onBack }) {
  const id = useId();
  const ref = useRef(null);
  useEscape(onClose, open);
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <div className="spark-fade-in absolute inset-0 bg-stone-900/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="spark-slide-up relative flex flex-col rounded-t-3xl bg-white shadow-2xl outline-none"
        style={{ maxHeight: "90%" }}
      >
        <div className="flex justify-center pt-3" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-stone-300" />
        </div>
        <div className="flex items-center gap-1 px-3 pb-1 pt-1">
          {onBack && (
            <IconButton label="Back" onClick={onBack}>
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </IconButton>
          )}
          <h2 id={id} className={cx("flex-1 text-lg font-semibold text-stone-900", !onBack && "pl-2")}>
            {title}
          </h2>
          <IconButton label="Close" onClick={onClose}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="spark-scroll min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="border-t border-stone-100 px-5 pb-6 pt-4">{footer}</div>}
      </div>
    </div>
  );
}

function Modal({ open, onClose, title, body, icon: Icon, tone = "rose", children }) {
  const id = useId();
  const ref = useRef(null);
  useEscape(onClose, open);
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  if (!open) return null;
  const tones = { rose: "bg-rose-50 text-rose-600", red: "bg-red-50 text-red-600", violet: "bg-violet-50 text-violet-700", sky: "bg-sky-50 text-sky-600" };
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6">
      <div className="spark-fade-in absolute inset-0 bg-stone-900/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={id}
        className="spark-pop relative w-full rounded-3xl bg-white p-6 text-center shadow-2xl outline-none"
      >
        {Icon && (
          <div className={cx("mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full", tones[tone])}>
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
        )}
        <h2 id={id} className="font-display text-xl font-semibold text-stone-900">
          {title}
        </h2>
        {body && <p className="mt-2 text-sm text-stone-500">{body}</p>}
        <div className="mt-6 flex flex-col gap-3">{children}</div>
      </div>
    </div>
  );
}

function ConfirmModal({ open, title, body, icon = AlertCircle, confirmLabel, onConfirm, onCancel, danger = true, loading }) {
  return (
    <Modal open={open} onClose={onCancel} title={title} body={body} icon={icon} tone={danger ? "red" : "rose"}>
      <Button variant={danger ? "danger" : "primary"} size="md" loading={loading} onClick={onConfirm}>
        {confirmLabel}
      </Button>
      <Button variant="ghost" size="md" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
    </Modal>
  );
}

function ListRow({ icon: Icon, label, value, onClick, danger, badge, description }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 cursor-pointer",
        T.focus,
        "focus-visible:ring-inset focus-visible:ring-offset-0"
      )}
    >
      {Icon && (
        <span
          className={cx(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            danger ? "bg-red-50 text-red-600" : "bg-stone-100 text-stone-600"
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cx("flex items-center gap-2 text-sm font-semibold", danger ? "text-red-600" : "text-stone-900")}>
          {label}
          {badge}
        </span>
        {description && <span className="mt-0.5 block text-xs text-stone-500">{description}</span>}
      </span>
      {value && <span className="max-w-40 truncate text-sm text-stone-500">{value}</span>}
      {!danger && <ChevronRight className="h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />}
    </button>
  );
}

function GoldPill({ children = "Gold" }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
      <Crown className="h-3 w-3" aria-hidden="true" />
      {children}
    </span>
  );
}

function ToastHost() {
  const { state, dispatch } = useStore();
  const icons = {
    success: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />,
    error: <AlertCircle className="h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />,
    info: <Info className="h-5 w-5 shrink-0 text-sky-300" aria-hidden="true" />,
    match: <Heart className="h-5 w-5 shrink-0 fill-rose-400 text-rose-400" aria-hidden="true" />,
    message: <MessageCircle className="h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />,
  };
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-50 flex flex-col items-center gap-2 px-3 pt-3"
      role="status"
      aria-live="polite"
    >
      {state.toasts.map((t) => (
        <div
          key={t.id}
          className="spark-drop pointer-events-auto flex w-full items-center gap-3 rounded-2xl bg-stone-900 py-2 pl-4 pr-1 text-sm text-white shadow-xl"
        >
          {icons[t.kind] || icons.info}
          <span className="min-w-0 flex-1 py-1.5">{t.message}</span>
          {t.action && (
            <button
              type="button"
              onClick={() => {
                t.action.run();
                dispatch({ type: "REMOVE_TOAST", id: t.id });
              }}
              className={cx("h-11 rounded-full px-3 font-semibold text-rose-300 hover:bg-white/10 cursor-pointer", T.focusWhite)}
            >
              {t.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dispatch({ type: "REMOVE_TOAST", id: t.id })}
            className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 cursor-pointer", T.focusWhite)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ============================================================================
   5. SHARED PROFILE FORM SECTIONS (onboarding + edit profile)
   ========================================================================== */

const compactPhotos = (arr) => {
  const filled = arr.filter((p) => p !== null);
  return [...filled, ...Array(6 - filled.length).fill(null)];
};

function PhotoGrid({ photos, onChange }) {
  const { later } = useStore();
  const [uploading, setUploading] = useState(null);
  const firstEmpty = photos.findIndex((p) => p === null);

  const add = () => {
    if (uploading !== null || firstEmpty === -1) return;
    setUploading(firstEmpty);
    later(() => {
      const used = new Set(photos.filter((p) => p !== null));
      let g = (firstEmpty * 3 + 2) % GRADIENTS.length;
      for (let n = 0; used.has(g) && n < GRADIENTS.length; n += 1) g = (g + 1) % GRADIENTS.length;
      const next = [...photos];
      next[firstEmpty] = g;
      onChange(compactPhotos(next));
      setUploading(null);
    }, 900);
  };
  const remove = (i) => {
    const next = [...photos];
    next[i] = null;
    onChange(compactPhotos(next));
  };

  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.map((g, i) => (
        <div key={i} className={cx("relative", i === 0 ? "col-span-2 row-span-2" : "aspect-square")}>
          {g !== null ? (
            <>
              <Photo gradient={g} className="absolute inset-0 rounded-2xl" />
              {i === 0 && (
                <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-stone-900">
                  Main photo
                </span>
              )}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => remove(i)}
                className={cx("absolute -right-1 -top-1 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer", T.focus)}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-stone-900 shadow-md">
                  <X className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </>
          ) : uploading === i ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-stone-100" role="status">
              <Spinner label="Uploading photo" />
              <span className="text-xs text-stone-500">Uploading</span>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Add photo ${i + 1}`}
              onClick={add}
              disabled={uploading !== null}
              className={cx(
                "absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 transition hover:border-rose-400 hover:bg-rose-50 cursor-pointer disabled:opacity-60",
                T.focus
              )}
            >
              <span className={cx("flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md", T.gradient)}>
                <Plus className="h-5 w-5" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function BioField({ value, onChange, className }) {
  return (
    <TextArea
      className={className}
      label="About me"
      value={value}
      onChange={onChange}
      maxLength={300}
      rows={4}
      placeholder="A few lines about you, what you love, and what you're looking for."
    />
  );
}

function PromptEditor({ prompts, onChange }) {
  const [picking, setPicking] = useState(null);
  const setAt = (i, patch) => onChange(prompts.map((p, k) => (k === i ? { ...p, ...patch } : p)));
  return (
    <div className="space-y-4">
      {prompts.map((p, i) => (
        <div key={i} className="rounded-3xl border border-stone-200 bg-white p-4">
          <button
            type="button"
            onClick={() => setPicking(i)}
            aria-label={`Prompt ${i + 1}: ${p.q}. Change prompt`}
            className={cx("flex min-h-11 w-full items-center justify-between gap-2 rounded-xl text-left cursor-pointer", T.focus)}
          >
            <span className="text-sm font-semibold text-rose-700">{p.q}</span>
            <span className="flex shrink-0 items-center gap-1 text-xs text-stone-500">
              Change
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
          <TextArea
            className="mt-2"
            ariaLabel={`Answer to: ${p.q}`}
            value={p.a}
            onChange={(v) => setAt(i, { a: v })}
            maxLength={150}
            rows={2}
            placeholder="Write your answer"
          />
        </div>
      ))}
      <Sheet open={picking !== null} onClose={() => setPicking(null)} title="Choose a prompt">
        <div className="space-y-2">
          {PROMPTS.map((q) => {
            const current = picking !== null && prompts[picking]?.q === q;
            const taken = !current && prompts.some((p) => p.q === q);
            return (
              <button
                key={q}
                type="button"
                disabled={taken}
                onClick={() => {
                  setAt(picking, { q });
                  setPicking(null);
                }}
                className={cx(
                  "flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 text-left text-sm transition cursor-pointer disabled:cursor-not-allowed",
                  T.focus,
                  current ? "border-rose-600 bg-rose-50 font-semibold text-rose-700" : "border-stone-200 text-stone-900 hover:bg-stone-50",
                  taken && "opacity-50"
                )}
              >
                {q}
                {current && <Check className="h-5 w-5" aria-hidden="true" />}
                {taken && <span className="text-xs text-stone-500">In use</span>}
              </button>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}

function InterestPicker({ selected, onChange, min = 3, max = 8, error }) {
  const { toast } = useStore();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const toggle = (item) => {
    if (selected.includes(item)) onChange(selected.filter((x) => x !== item));
    else if (selected.length >= max) toast(`You can pick up to ${max} interests`, "info");
    else onChange([...selected, item]);
  };
  const groups = Object.entries(INTEREST_GROUPS)
    .map(([group, items]) => [group, items.filter((i) => i.toLowerCase().includes(q))])
    .filter(([, items]) => items.length);
  const ok = selected.length >= min;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-stone-500">
          {ok ? (selected.length >= max ? "That's the maximum. Nice picks!" : "Looking good. Add more if you like.") : `Pick at least ${min - selected.length} more`}
        </p>
        <span
          aria-live="polite"
          className={cx("rounded-full px-3 py-1 text-sm font-semibold", ok ? "bg-emerald-50 text-emerald-700" : "bg-stone-100 text-stone-600")}
        >
          {selected.length}/{max}
        </span>
      </div>
      <FieldError>{error}</FieldError>
      <TextField
        className="mt-3"
        icon={Search}
        placeholder="Search interests"
        aria-label="Search interests"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {groups.map(([group, items]) => (
        <fieldset key={group} className="mt-5">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">{group}</legend>
          <div className="flex flex-wrap gap-2">
            {items.map((it) => (
              <Chip key={it} selected={selected.includes(it)} dim={selected.length >= max} onClick={() => toggle(it)}>
                {it}
              </Chip>
            ))}
          </div>
        </fieldset>
      ))}
      {!groups.length && <p className="mt-6 text-center text-sm text-stone-500">No interests match "{query}".</p>}
    </div>
  );
}

function DetailsFields({ value, onChange }) {
  return (
    <div className="space-y-6">
      <TextField
        label="Job title"
        icon={Briefcase}
        placeholder="What do you do?"
        value={value.job}
        maxLength={40}
        onChange={(e) => onChange({ job: e.target.value })}
      />
      <TextField
        label="Education"
        icon={GraduationCap}
        placeholder="Where did you study?"
        value={value.education}
        maxLength={50}
        onChange={(e) => onChange({ education: e.target.value })}
      />
      <RangeSlider
        label="Height"
        min={140}
        max={210}
        value={value.height}
        onChange={(height) => onChange({ height })}
        format={(cm) => `${cm} cm (${cmToFeet(cm)})`}
      />
    </div>
  );
}

function IntentPicker({ value, onChange }) {
  const labelId = useId();
  return (
    <div>
      <p id={labelId} className={cx("mb-3", T.label)}>
        What are you looking for?
      </p>
      <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2 gap-2">
        {INTENTS.map((i) => (
          <button
            key={i.id}
            type="button"
            role="radio"
            aria-checked={value === i.id}
            onClick={() => onChange(i.id)}
            className={cx(
              "flex min-h-20 flex-col items-start justify-between gap-1 rounded-2xl border p-3 text-left text-sm transition active:scale-95 cursor-pointer",
              T.focus,
              value === i.id ? "border-rose-600 bg-rose-50 font-semibold text-rose-700" : "border-stone-200 bg-white text-stone-800 hover:border-stone-400"
            )}
          >
            <span className="text-xl" aria-hidden="true">
              {i.emoji}
            </span>
            {i.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function PreferenceFields({ prefs, onChange, showIntent = true }) {
  return (
    <div className="space-y-8">
      <RangeSlider
        label="Age range"
        min={18}
        max={70}
        value={[prefs.ageMin, prefs.ageMax]}
        onChange={([ageMin, ageMax]) => onChange({ ageMin, ageMax })}
        format={(v) => (v === 70 ? "70+" : v)}
      />
      <RangeSlider
        label="Maximum distance"
        min={1}
        max={150}
        value={prefs.distance}
        onChange={(distance) => onChange({ distance })}
        format={(v) => `${v} km`}
      />
      {showIntent && <IntentPicker value={prefs.intent} onChange={(intent) => onChange({ intent })} />}
    </div>
  );
}

/* ============================================================================
   6. ONBOARDING
   ========================================================================== */

const STEPS = ["welcome", "signup", "otp", "basics", "photos", "prompts", "interests", "details", "prefs", "location", "notifications"];
const LAST_STEP = STEPS.length - 1;
const STEP_LABELS = {
  welcome: "Welcome",
  signup: "Account",
  otp: "Verify code",
  basics: "About you",
  photos: "Photos and bio",
  prompts: "Prompts",
  interests: "Interests",
  details: "Details",
  prefs: "Preferences",
  location: "Location",
  notifications: "Notifications",
};
const AUTOFILL = {
  basics: () => ({ name: SAMPLE_USER.name, birthday: SAMPLE_USER.birthday, gender: SAMPLE_USER.gender, interestedIn: SAMPLE_USER.interestedIn }),
  photos: () => ({ photos: SAMPLE_USER.photos, bio: SAMPLE_USER.bio }),
  prompts: () => ({ prompts: SAMPLE_USER.prompts }),
  interests: () => ({ interests: SAMPLE_USER.interests }),
  details: () => ({ job: SAMPLE_USER.job, height: SAMPLE_USER.height }),
};

const formatPhone = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.49 12c0-.73.13-1.43.35-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" />
    </svg>
  );
}

function StepLayout({ title, subtitle, children, footer }) {
  return (
    <>
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-stone-900">{title}</h1>
        {subtitle && <p className="mt-2 text-base text-stone-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="shrink-0 space-y-2 border-t border-stone-100 bg-white px-6 pb-6 pt-4">{footer}</div>}
    </>
  );
}

function OnboardingHeader({ step, onBack, onAutofill }) {
  const pct = Math.round((step / LAST_STEP) * 100);
  return (
    <div className="shrink-0 px-2 pt-2">
      <div className="flex h-12 items-center gap-2">
        <IconButton label="Back" onClick={onBack}>
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </IconButton>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100"
          role="progressbar"
          aria-label="Sign up progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`Step ${step} of ${LAST_STEP}: ${STEP_LABELS[STEPS[step]]}`}
        >
          <div className={cx("h-full rounded-full transition-all duration-500", T.gradient)} style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
        <span className="w-10 text-right text-xs text-stone-500" aria-hidden="true">
          {step}/{LAST_STEP}
        </span>
        {onAutofill ? (
          <IconButton label="Fill with sample answers" onClick={onAutofill}>
            <Wand2 className="h-5 w-5 text-violet-700" aria-hidden="true" />
          </IconButton>
        ) : (
          <span className="w-11" />
        )}
      </div>
    </div>
  );
}

function OnboardingFlow() {
  const { state, dispatch, toast, later, getState } = useStore();
  const { step, finishing, mode } = state.onboarding;
  const [dir, setDir] = useState(1);

  const go = (s) => {
    setDir(s >= step ? 1 : -1);
    dispatch({ type: "ONB_STEP", step: s });
  };
  const back = () => {
    if (step === 3 && (state.user.method === "google" || state.user.method === "apple")) go(1);
    else go(Math.max(0, step - 1));
  };
  const complete = (isLogin) => {
    dispatch({ type: "ONB_FINISHING" });
    later(() => {
      dispatch({ type: "FINISH_ONBOARDING" });
      const name = getState().user.name || "friend";
      toast(isLogin ? `Welcome back, ${name}!` : `Welcome to Spark, ${name}!`, "success");
    }, isLogin ? 1400 : 2600);
  };

  if (finishing) return <FinishingScreen login={mode === "login"} />;
  const key = STEPS[step];
  if (key === "welcome") return <WelcomeStep go={go} />;

  const Step = {
    signup: SignUpStep,
    otp: OtpStep,
    basics: BasicInfoStep,
    photos: PhotosStep,
    prompts: PromptsStep,
    interests: InterestsStep,
    details: DetailsStep,
    prefs: PreferencesStep,
    location: PermissionStep,
    notifications: PermissionStep,
  }[key];
  const autofill = AUTOFILL[key];

  return (
    <div className="relative flex h-full flex-col bg-white">
      <OnboardingHeader
        step={step}
        onBack={back}
        onAutofill={
          autofill
            ? () => {
                dispatch({ type: "UPDATE_USER", patch: autofill() });
                toast("Filled with sample answers", "success");
              }
            : null
        }
      />
      <div key={key} className={cx("flex min-h-0 flex-1 flex-col", dir > 0 ? "spark-step-fwd" : "spark-step-back")}>
        <Step
          kind={key}
          next={() => go(step + 1)}
          go={go}
          finish={() => complete(false)}
          login={() => complete(true)}
        />
      </div>
    </div>
  );
}

function WelcomeStep({ go }) {
  const { state, dispatch, toast } = useStore();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1100);
    return () => clearTimeout(t);
  }, []);
  const { maxStep } = state.onboarding;
  const canResume = !state.account && maxStep >= 1;
  const avatars = ["maya", "kenji", "aisha", "marcus"].map((id) => PROFILE_MAP[id]);
  const legal = (what) => toast(`${what} would open here`, "info");

  return (
    <div className={cx("relative flex h-full flex-col overflow-hidden px-6 pb-8 text-white", T.gradientHero)}>
      <div aria-hidden="true" className="spark-aurora absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-400/40 blur-3xl" />
      <div aria-hidden="true" className="spark-aurora absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-amber-300/40 blur-3xl" style={{ animationDelay: "-8s" }} />
      <div aria-hidden="true" className="spark-grain absolute inset-0" />
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        {/* Floating collage of profile cards */}
        <div aria-hidden="true" className="relative mb-2 h-56 w-full">
          {[
            { id: "kenji", r: -12, x: "-translate-x-[118%]", top: "top-6", delay: "0s" },
            { id: "aisha", r: 10, x: "translate-x-[18%]", top: "top-8", delay: "-2.5s" },
            { id: "maya", r: -2, x: "-translate-x-1/2", top: "top-0", delay: "-1.2s", front: true },
          ].map((c) => {
            const p = PROFILE_MAP[c.id];
            return (
              <div key={c.id} className={cx("spark-rise absolute left-1/2", c.top, c.x, c.front && "z-10")}>
                <div
                  className="spark-bob w-32 overflow-hidden rounded-3xl bg-white p-1.5 shadow-2xl shadow-rose-900/30"
                  style={{ "--r": `${c.r}deg`, animationDelay: c.delay }}
                >
                  <Photo gradient={p.photos[0]} className="h-36 rounded-[20px]">
                    {c.front && (
                      <span className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow">
                        <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                      </span>
                    )}
                  </Photo>
                  <p className="px-1.5 pb-1 pt-1.5 text-left text-xs font-semibold text-stone-900">
                    {p.name}, {p.age}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="spark-pop flex items-center gap-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xl">
            <Flame className="h-7 w-7 fill-rose-500 text-rose-600" aria-hidden="true" />
          </span>
          <h1 className="font-display text-5xl font-semibold">spark</h1>
        </div>
        <p className="spark-rise spark-delay-1 mt-3 max-w-xs text-lg text-white">Date with intention. Meet people worth your time.</p>
        {!ready ? (
          <div className="mt-8 flex h-12 items-center gap-1.5" role="status" aria-label="Loading">
            {[0, 1, 2].map((i) => (
              <span key={i} className="spark-typing-dot h-2 w-2 rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        ) : (
          <div className="spark-rise mt-8 flex items-center gap-3 rounded-full bg-white/15 py-1.5 pl-1.5 pr-4 ring-1 ring-white/25 backdrop-blur">
            <div className="flex -space-x-3">
              {avatars.map((p) => (
                <Avatar key={p.id} profile={p} size={36} ring />
              ))}
            </div>
            <p className="text-left text-sm text-white">
              2M+ people found
              <br />
              real connections
            </p>
          </div>
        )}
      </div>
      {ready && (
        <div className="spark-rise relative space-y-3">
          {state.account ? (
            <>
              <Button
                variant="white"
                onClick={() => {
                  dispatch({ type: "ONB_MODE", mode: "login" });
                  go(1);
                }}
              >
                Log in
              </Button>
              <Button variant="outlineWhite" onClick={() => dispatch({ type: "ONB_RESET" })}>
                Create a new account
              </Button>
            </>
          ) : canResume ? (
            <>
              <p className="text-center text-sm text-white">You stopped at: {STEP_LABELS[STEPS[maxStep]]}</p>
              <Button variant="white" onClick={() => go(maxStep)}>
                Continue where you left off
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
              <Button
                variant="outlineWhite"
                onClick={() => {
                  dispatch({ type: "ONB_RESET" });
                  toast("Starting fresh", "info");
                }}
              >
                Start over
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="white"
                onClick={() => {
                  dispatch({ type: "ONB_MODE", mode: "signup" });
                  go(1);
                }}
              >
                Create account
              </Button>
              <Button
                variant="outlineWhite"
                onClick={() => {
                  dispatch({ type: "ONB_MODE", mode: "login" });
                  go(1);
                }}
              >
                I already have an account
              </Button>
            </>
          )}
          <p className="pt-2 text-center text-xs text-white">
            By continuing you agree to our{" "}
            <button type="button" onClick={() => legal("Terms of Service")} className={cx("underline cursor-pointer rounded", T.focusWhite)}>
              Terms
            </button>{" "}
            and{" "}
            <button type="button" onClick={() => legal("Privacy Policy")} className={cx("underline cursor-pointer rounded", T.focusWhite)}>
              Privacy Policy
            </button>
            .
          </p>
        </div>
      )}
    </div>
  );
}

function SignUpStep({ next, go, login }) {
  const { state, dispatch, toast, later } = useStore();
  const { user } = state;
  const isLogin = state.onboarding.mode === "login";
  const method = user.method === "phone" ? "phone" : "email";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(null);
  const value = method === "email" ? user.email : user.phone;

  const validate = (v) => {
    if (method === "email") {
      if (!v.trim()) return "Enter your email address.";
      if (!EMAIL_RE.test(v.trim())) return "That email doesn't look right. Check for typos.";
      return "";
    }
    const d = v.replace(/\D/g, "");
    if (!d) return "Enter your phone number.";
    if (d.length < 10) return "Phone numbers need 10 digits.";
    return "";
  };
  const setValue = (v) => {
    dispatch({ type: "UPDATE_USER", patch: method === "email" ? { email: v } : { phone: formatPhone(v) } });
    if (error) setError("");
  };
  const submit = (e) => {
    e.preventDefault();
    const err = validate(value);
    setError(err);
    if (err) return;
    setLoading("submit");
    later(() => {
      setLoading(null);
      if (!isLogin && value.trim().toLowerCase() === "taken@spark.app") {
        setError("An account with this email already exists. Try logging in instead.");
        return;
      }
      toast(`We sent a 6-digit code to ${method === "phone" ? `+1 ${value}` : value}`, "success");
      next();
    }, 1100);
  };
  const social = (provider) => {
    setLoading(provider);
    later(() => {
      setLoading(null);
      dispatch({
        type: "UPDATE_USER",
        patch: { method: provider, email: user.email || (provider === "google" ? "alex@gmail.com" : "alex@privaterelay.appleid.com") },
      });
      toast(`Signed in with ${provider === "google" ? "Google" : "Apple"}`, "success");
      if (isLogin && state.account) login();
      else go(3);
    }, 1200);
  };

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <StepLayout
        title={isLogin ? "Welcome back" : "Create your account"}
        subtitle={isLogin ? "Log in with the email or phone number you signed up with." : "We'll send a code to make sure it's really you."}
        footer={
          <Button type="submit" loading={loading === "submit"} disabled={!!loading && loading !== "submit"}>
            {loading === "submit" ? "Sending code" : "Continue"}
          </Button>
        }
      >
        <Segmented
          label="Sign up method"
          options={[
            { id: "email", label: "Email", icon: Mail },
            { id: "phone", label: "Phone", icon: Phone },
          ]}
          value={method}
          onChange={(m) => {
            dispatch({ type: "UPDATE_USER", patch: { method: m } });
            setError("");
          }}
        />
        {method === "email" ? (
          <TextField
            key="email"
            className="mt-5"
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={Mail}
            value={user.email}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => user.email && setError(validate(user.email))}
            error={error}
            hint={isLogin ? undefined : "Demo tip: taken@spark.app shows the error state."}
          />
        ) : (
          <TextField
            key="phone"
            className="mt-5"
            label="Phone number"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(555) 123-4567"
            prefix={<span className="border-r border-stone-200 pr-3 text-base text-stone-900">+1</span>}
            value={user.phone}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => user.phone && setError(validate(user.phone))}
            error={error}
            hint="Standard message rates may apply."
          />
        )}

        <div className="my-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-stone-200" />
          <span className="text-xs text-stone-500">or continue with</span>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
        <div className="space-y-3">
          <Button variant="outline" onClick={() => social("google")} loading={loading === "google"} disabled={!!loading && loading !== "google"}>
            {loading !== "google" && <GoogleIcon />}
            Continue with Google
          </Button>
          <Button variant="dark" onClick={() => social("apple")} loading={loading === "apple"} disabled={!!loading && loading !== "apple"}>
            {loading !== "apple" && <AppleIcon />}
            Continue with Apple
          </Button>
        </div>
        <p className="mt-6 flex items-start gap-2 text-xs text-stone-500">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          We never post to your social accounts or share your contact details.
        </p>
      </StepLayout>
    </form>
  );
}

function OtpStep({ next, go, login }) {
  const { state, dispatch, toast, later } = useStore();
  const { user } = state;
  const isLogin = state.onboarding.mode === "login";
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [status, setStatus] = useState("idle"); // idle | verifying | error | success
  const [shake, setShake] = useState(0);
  const [seconds, setSeconds] = useState(30);
  const refs = useRef([]);
  const contact = user.method === "phone" ? `+1 ${user.phone}` : user.email;

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);
  useEffect(() => {
    if (seconds <= 0) return undefined;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const done = () => {
    if (isLogin) {
      if (state.account) {
        login();
        return;
      }
      toast("No account found for that, so let's create one.", "info");
      dispatch({ type: "ONB_MODE", mode: "signup" });
    }
    next();
  };
  const verify = (code) => {
    setStatus("verifying");
    later(() => {
      if (code === "000000") {
        setStatus("error");
        setShake((s) => s + 1);
        setDigits(Array(6).fill(""));
        refs.current[0]?.focus();
        return;
      }
      setStatus("success");
      later(done, 600);
    }, 1000);
  };
  const apply = (d, focusIdx) => {
    setDigits(d);
    if (status === "error") setStatus("idle");
    if (focusIdx !== undefined) refs.current[Math.min(5, focusIdx)]?.focus();
    if (d.every(Boolean)) verify(d.join(""));
  };
  const onChange = (i, e) => {
    const v = e.target.value.replace(/\D/g, "").slice(-1);
    const d = [...digits];
    d[i] = v;
    apply(d, v && i < 5 ? i + 1 : undefined);
  };
  const onPaste = (i, e) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!text) return;
    e.preventDefault();
    const d = [...digits];
    text
      .slice(0, 6 - i)
      .split("")
      .forEach((c, k) => {
        d[i + k] = c;
      });
    apply(d, i + text.length);
  };
  const onKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const d = [...digits];
      d[i - 1] = "";
      setDigits(d);
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };
  const busy = status === "verifying" || status === "success";

  return (
    <StepLayout
      title="Enter your code"
      subtitle={`We sent a 6-digit code to ${contact}.`}
      footer={
        <Button onClick={() => verify(digits.join(""))} disabled={!digits.every(Boolean)} loading={status === "verifying"}>
          {status === "verifying" ? "Verifying" : status === "success" ? "Verified" : "Verify"}
        </Button>
      }
    >
      <div key={shake} className={cx("flex justify-between gap-2", shake > 0 && "spark-shake")} role="group" aria-label="Verification code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            disabled={busy}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1} of 6`}
            aria-invalid={status === "error"}
            onFocus={(e) => e.target.select()}
            onChange={(e) => onChange(i, e)}
            onPaste={(e) => onPaste(i, e)}
            onKeyDown={(e) => onKeyDown(i, e)}
            className={cx(
              "h-14 w-12 rounded-2xl border bg-white text-center text-2xl font-semibold text-stone-900 outline-none transition focus:ring-2",
              status === "error"
                ? "border-red-400 focus:ring-red-200"
                : status === "success"
                ? "border-emerald-500 bg-emerald-50"
                : d
                ? "border-rose-400 focus:ring-rose-100"
                : "border-stone-300 focus:border-rose-500 focus:ring-rose-100"
            )}
          />
        ))}
      </div>
      {status === "error" && <FieldError>That code isn't right. Check it and try again.</FieldError>}
      {status === "success" && (
        <p className="mt-3 flex items-center gap-2 text-sm text-emerald-700" role="status">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Verified
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        {seconds > 0 ? (
          <p className="text-sm text-stone-500" aria-live="polite">
            Resend code in 0:{String(seconds).padStart(2, "0")}
          </p>
        ) : (
          <Button
            variant="soft"
            size="sm"
            onClick={() => {
              setSeconds(30);
              toast("New code sent", "success");
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Resend code
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => go(1)}>
          Change {user.method === "phone" ? "number" : "email"}
        </Button>
      </div>

      <div className="mt-6 flex gap-3 rounded-2xl bg-violet-50 p-4 text-sm text-violet-800">
        <Lightbulb className="h-5 w-5 shrink-0" aria-hidden="true" />
        <p>Demo: any 6 digits work. Enter 000000 to see the error state.</p>
      </div>
    </StepLayout>
  );
}

function BasicInfoStep({ next }) {
  const { state, dispatch } = useStore();
  const { user } = state;
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState({});
  const age = ageFrom(user.birthday);
  const name = user.name.trim();
  const errors = {
    name: !name
      ? "Tell us your first name."
      : !/^[\p{L}' -]+$/u.test(name)
      ? "Use letters only."
      : name.length < 2
      ? "Your name needs at least 2 letters."
      : "",
    birthday: !user.birthday
      ? "Enter your birthday."
      : age === null
      ? "Enter a valid date."
      : age < 18
      ? "You must be 18 or older to use Spark."
      : age > 100
      ? "Please double-check the year."
      : "",
    gender: !user.gender ? "Select the option that fits you best." : "",
    interestedIn: !user.interestedIn ? "Select who you'd like to meet." : "",
  };
  const show = (k) => ((submitted || touched[k]) && errors[k]) || "";
  const set = (patch) => dispatch({ type: "UPDATE_USER", patch });
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));
  const submit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!Object.values(errors).some(Boolean)) next();
  };
  const genderId = useId();
  const interestId = useId();

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <StepLayout title="About you" subtitle="The basics. You can't change your name or birthday later, so make it count." footer={<Button type="submit">Continue</Button>}>
        <div className="space-y-6">
          <TextField
            label="First name"
            autoComplete="given-name"
            placeholder="Your first name"
            maxLength={30}
            value={user.name}
            onChange={(e) => set({ name: e.target.value })}
            onBlur={() => touch("name")}
            error={show("name")}
            hint="This is how you'll appear on Spark."
          />
          <TextField
            label="Birthday"
            type="date"
            min="1920-01-01"
            max={new Date().toISOString().slice(0, 10)}
            value={user.birthday}
            onChange={(e) => set({ birthday: e.target.value })}
            onBlur={() => touch("birthday")}
            error={show("birthday")}
            hint={age !== null && age >= 18 ? `You'll appear as ${age}. Your birthday itself is never shown.` : "Only your age is shown on your profile."}
          />
          <div>
            <p id={genderId} className={cx("mb-2", T.label)}>
              I am a
            </p>
            <div role="radiogroup" aria-labelledby={genderId} className="flex flex-wrap gap-2">
              {GENDERS.map((g) => (
                <Chip key={g} role="radio" selected={user.gender === g} onClick={() => set({ gender: g })}>
                  {g}
                </Chip>
              ))}
            </div>
            <FieldError>{show("gender")}</FieldError>
          </div>
          <div>
            <p id={interestId} className={cx("mb-2", T.label)}>
              Show me
            </p>
            <div role="radiogroup" aria-labelledby={interestId} className="flex flex-wrap gap-2">
              {INTERESTED_IN.map((g) => (
                <Chip key={g} role="radio" selected={user.interestedIn === g} onClick={() => set({ interestedIn: g })}>
                  {g}
                </Chip>
              ))}
            </div>
            <FieldError>{show("interestedIn")}</FieldError>
          </div>
        </div>
      </StepLayout>
    </form>
  );
}

function PhotosStep({ next }) {
  const { state, dispatch } = useStore();
  const { user } = state;
  const [error, setError] = useState("");
  const count = user.photos.filter((p) => p !== null).length;
  const submit = () => {
    if (!count) setError("Add at least one photo to continue.");
    else next();
  };
  return (
    <StepLayout
      title="Show yourself off"
      subtitle="Tap a slot to add a photo. Profiles with 4 or more photos get up to 3x more likes."
      footer={<Button onClick={submit}>Continue{count ? ` with ${count} photo${count > 1 ? "s" : ""}` : ""}</Button>}
    >
      <PhotoGrid
        photos={user.photos}
        onChange={(photos) => {
          dispatch({ type: "UPDATE_USER", patch: { photos } });
          setError("");
        }}
      />
      <FieldError>{error}</FieldError>
      <p className="mt-3 text-xs text-stone-500">Demo: uploads are simulated with placeholder images.</p>
      <BioField className="mt-8" value={user.bio} onChange={(bio) => dispatch({ type: "UPDATE_USER", patch: { bio } })} />
    </StepLayout>
  );
}

function PromptsStep({ next }) {
  const { state, dispatch } = useStore();
  const [error, setError] = useState("");
  const answered = state.user.prompts.filter((p) => p.a.trim()).length;
  const submit = () => {
    if (!answered) setError("Answer at least one prompt. They're the best conversation starters.");
    else next();
  };
  return (
    <StepLayout
      title="Break the ice"
      subtitle="Pick 3 prompts and answer in your own words. Matches love having something to reply to."
      footer={<Button onClick={submit}>Continue ({answered}/3 answered)</Button>}
    >
      <PromptEditor
        prompts={state.user.prompts}
        onChange={(prompts) => {
          dispatch({ type: "UPDATE_USER", patch: { prompts } });
          setError("");
        }}
      />
      <FieldError>{error}</FieldError>
    </StepLayout>
  );
}

function InterestsStep({ next }) {
  const { state, dispatch } = useStore();
  const [error, setError] = useState("");
  const n = state.user.interests.length;
  const submit = () => {
    if (n < 3) setError(`Pick ${3 - n} more to continue.`);
    else next();
  };
  return (
    <StepLayout
      title="What are you into?"
      subtitle="Choose 3 to 8 interests. We'll use them to highlight what you have in common."
      footer={<Button onClick={submit}>Continue</Button>}
    >
      <InterestPicker
        selected={state.user.interests}
        error={n < 3 ? error : ""}
        onChange={(interests) => dispatch({ type: "UPDATE_USER", patch: { interests } })}
      />
    </StepLayout>
  );
}

function DetailsStep({ next }) {
  const { state, dispatch } = useStore();
  return (
    <StepLayout
      title="A few more details"
      subtitle="Optional, but they help people get to know you."
      footer={
        <>
          <Button onClick={next}>Continue</Button>
          <Button variant="ghost" size="md" className="w-full" onClick={next}>
            Skip for now
          </Button>
        </>
      }
    >
      <DetailsFields value={state.user} onChange={(patch) => dispatch({ type: "UPDATE_USER", patch })} />
    </StepLayout>
  );
}

function PreferencesStep({ next }) {
  const { state, dispatch } = useStore();
  return (
    <StepLayout title="Your preferences" subtitle="Who would you like to see? You can change this anytime." footer={<Button onClick={next}>Continue</Button>}>
      <PreferenceFields prefs={state.prefs} onChange={(patch) => dispatch({ type: "SET_PREFS", patch })} />
    </StepLayout>
  );
}

const PERMISSION_COPY = {
  location: {
    icon: MapPin,
    title: "Enable location",
    body: "Spark uses your location to show people nearby. Your exact location is never shared.",
    benefits: [
      [Navigation, "See people near you first"],
      [EyeOff, "Hide your distance anytime in settings"],
      [Shield, "Your exact location stays private"],
    ],
    allow: "Allow location",
    sysTitle: "Allow \u201cSpark\u201d to use your location?",
    sysBody: "Your location is used to show you people nearby.",
    options: ["Allow While Using App", "Allow Once", "Don't Allow"],
  },
  notifications: {
    icon: BellRing,
    title: "Never miss a match",
    body: "Get notified when someone likes you or sends you a message.",
    benefits: [
      [Heart, "Know the moment you match"],
      [MessageCircle, "Reply while the conversation is fresh"],
      [SlidersHorizontal, "Choose exactly what you get in settings"],
    ],
    allow: "Turn on notifications",
    sysTitle: "\u201cSpark\u201d would like to send you notifications",
    sysBody: "Notifications may include alerts, sounds and icon badges.",
    options: ["Allow", "Don't Allow"],
  },
};

function SystemPrompt({ title, body, options, onChoose }) {
  const id = useId();
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector("button")?.focus();
  }, []);
  const device = typeof document !== "undefined" ? document.querySelector(".spark-device") : null;
  const dialog = (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-10">
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={id} className="spark-pop w-full overflow-hidden rounded-3xl bg-stone-50 text-center shadow-2xl">
        <div className="px-5 pb-4 pt-5">
          <h2 id={id} className="text-base font-semibold text-stone-900">
            {title}
          </h2>
          <p className="mt-1 text-sm text-stone-600">{body}</p>
        </div>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChoose(o)}
            className={cx("block min-h-12 w-full border-t border-stone-200 text-base text-blue-600 hover:bg-stone-100 cursor-pointer", T.focus, "focus-visible:ring-inset focus-visible:ring-offset-0")}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
  return device ? createPortal(dialog, device) : dialog;
}

function PermissionStep({ kind, next, finish }) {
  const { dispatch, toast } = useStore();
  const cfg = PERMISSION_COPY[kind];
  const [sysOpen, setSysOpen] = useState(false);
  const proceed = kind === "location" ? next : finish;
  const choose = (opt) => {
    setSysOpen(false);
    const allowed = opt !== "Don't Allow";
    dispatch({ type: "SET_PERMISSION", key: kind, value: allowed ? "allowed" : "denied" });
    toast(
      allowed ? (kind === "location" ? "Location enabled" : "Notifications enabled") : "No problem. You can change this in Settings.",
      allowed ? "success" : "info"
    );
    proceed();
  };
  const Icon = cfg.icon;
  return (
    <>
      <StepLayout
        title={cfg.title}
        subtitle={cfg.body}
        footer={
          <>
            <Button onClick={() => setSysOpen(true)}>{cfg.allow}</Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => {
                dispatch({ type: "SET_PERMISSION", key: kind, value: "skipped" });
                proceed();
              }}
            >
              Not now
            </Button>
          </>
        }
      >
        <div className="relative mx-auto my-4 flex h-40 w-40 items-center justify-center" aria-hidden="true">
          <span className="spark-ring absolute inset-0 rounded-full bg-rose-200" />
          <span className="spark-ring spark-delay-3 absolute inset-0 rounded-full bg-rose-100" />
          <span className={cx("relative flex h-28 w-28 items-center justify-center rounded-full text-white shadow-xl", T.gradient)}>
            <Icon className="h-12 w-12" />
          </span>
        </div>
        <ul className="mt-8 space-y-3">
          {cfg.benefits.map(([BIcon, text]) => (
            <li key={text} className="flex items-center gap-3 rounded-2xl bg-stone-50 p-4 text-sm text-stone-800">
              <BIcon className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </StepLayout>
      {sysOpen && <SystemPrompt title={cfg.sysTitle} body={cfg.sysBody} options={cfg.options} onChoose={choose} />}
    </>
  );
}

function FinishingScreen({ login }) {
  const msgs = login ? ["Logging you in"] : ["Creating your profile", "Finding people near you", "Almost there"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, msgs.length - 1)), 850);
    return () => clearInterval(t);
  }, [msgs.length]);
  return (
    <div className={cx("flex h-full flex-col items-center justify-center text-white", T.gradientHero)} role="status" aria-live="polite">
      <div className="relative flex h-32 w-32 items-center justify-center" aria-hidden="true">
        <span className="spark-ring absolute inset-0 rounded-full bg-white/40" />
        <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-white shadow-2xl">
          <Flame className="h-11 w-11 fill-rose-500 text-rose-600" />
        </span>
      </div>
      <p key={i} className="spark-rise mt-8 text-lg font-semibold">
        {msgs[i]}
      </p>
    </div>
  );
}

/* ============================================================================
   7. MAIN APP: TAB BAR, DISCOVER, PROFILE DETAIL, MATCH
   ========================================================================== */

function MainApp() {
  const { state } = useStore();
  const Tab = TAB_SCREENS[state.tab];
  const topIdx = state.stack.length - 1;
  return (
    <div className="relative flex h-full flex-col bg-white">
      <div className="relative min-h-0 flex-1" aria-hidden={topIdx >= 0 || undefined}>
        <div key={state.tab} className="spark-fade-in h-full">
          <Tab />
        </div>
      </div>
      <TabBar />
      {state.stack.map((entry, i) => {
        const Screen = STACK_SCREENS[entry.screen];
        return (
          <div
            key={entry.key}
            aria-hidden={i !== topIdx || undefined}
            className={cx("absolute inset-0 z-30 flex flex-col bg-white", entry.screen === "paywall" ? "spark-slide-up" : "spark-slide-in")}
          >
            <Screen {...entry.params} />
          </div>
        );
      })}
      {state.match && <MatchOverlay id={state.match} />}
    </div>
  );
}

function TabBar() {
  const { state, dispatch } = useStore();
  const unread = Object.values(state.conversations).reduce((n, c) => n + c.unread, 0);
  const likes = likedYouList(state).length;
  const tabs = [
    { id: "discover", label: "Discover", icon: Flame },
    { id: "likes", label: "Likes", icon: Heart, badge: likes, tone: "bg-amber-400 text-amber-950" },
    { id: "messages", label: "Messages", icon: MessageCircle, badge: unread, tone: "bg-rose-600 text-white" },
    { id: "profile", label: "Profile", icon: User },
  ];
  return (
    <nav
      aria-label="Main"
      className="shrink-0 bg-gradient-to-t from-white via-white to-white/0 px-4 pb-3 pt-2"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
    >
      <ul className="flex items-center gap-1 rounded-full bg-stone-900 p-1.5 shadow-[0_16px_40px_-12px_rgba(28,25,23,0.55)] ring-1 ring-white/10">
        {tabs.map((t) => {
          const active = state.tab === t.id;
          return (
            <li key={t.id} className={cx("transition-[flex-grow] duration-300 ease-out", active ? "flex-[1.9]" : "flex-1")}>
              <button
                type="button"
                aria-current={active ? "page" : undefined}
                aria-label={t.badge ? `${t.label}, ${t.badge} new` : t.label}
                onClick={() => dispatch({ type: "SET_TAB", tab: t.id })}
                className={cx(
                  "relative flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm transition-colors duration-300 cursor-pointer",
                  T.focusWhite,
                  "focus-visible:ring-offset-stone-900",
                  active ? "bg-white font-semibold text-stone-900" : "text-stone-400 hover:text-white"
                )}
              >
                <span className="relative">
                  <t.icon
                    className={cx("h-[22px] w-[22px] transition-transform duration-300", active && "fill-rose-500 text-rose-500")}
                    aria-hidden="true"
                  />
                  {t.badge > 0 && (
                    <span
                      className={cx(
                        "absolute -right-2.5 -top-2 flex h-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold ring-2",
                        active ? "ring-white" : "ring-stone-900",
                        t.tone
                      )}
                      style={{ minWidth: 18 }}
                      aria-hidden="true"
                    >
                      {t.badge > 9 ? "9+" : t.badge}
                    </span>
                  )}
                </span>
                {active && <span className="spark-fade-in whitespace-nowrap">{t.label}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));

function CardFace({ profile, sharedWith = [], onOpen, interactive, photoIdx = 0 }) {
  const shared = profile.interests.filter((i) => sharedWith.includes(i));
  const ordered = [...shared, ...profile.interests.filter((i) => !shared.includes(i))].slice(0, 4);
  return (
    <div className="absolute inset-0 select-none overflow-hidden rounded-[28px] bg-stone-200 shadow-2xl shadow-stone-900/20 ring-1 ring-black/5">
      {profile.photos.map((g, k) => (
        <Photo
          key={k}
          gradient={g}
          className={cx("absolute inset-0 transition-opacity duration-300", k === photoIdx ? "opacity-100" : "opacity-0")}
        />
      ))}
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/25 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
        {profile.photos.map((_, k) => (
          <span
            key={k}
            className={cx("h-1 flex-1 rounded-full transition-colors duration-300", k === photoIdx ? "bg-white shadow" : "bg-white/35")}
          />
        ))}
      </div>
      {profile.superLikedYou && (
        <span className="absolute left-3 top-7 inline-flex items-center gap-1 rounded-full bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white shadow">
          <Star className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
          Super liked you
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-5 pt-32 text-white">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display flex items-center gap-2 text-3xl font-semibold">
              <span className="truncate">{profile.name}</span>
              <span className="font-normal">{profile.age}</span>
              {profile.verified && <VerifiedBadge className="h-6 w-6" />}
            </h2>
            {profile.online && (
              <p className="mt-1 flex items-center gap-1.5 text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                Active now
              </p>
            )}
            <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
              <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{profile.job}</span>
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/90">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {profile.distance} km away
            </p>
          </div>
          {interactive && (
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Open ${profile.name}'s full profile`}
              className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:bg-white/30 cursor-pointer", T.focusWhite)}
            >
              <Info className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-white/90">{profile.bio}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {ordered.map((i) => (
            <span
              key={i}
              className={cx(
                "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs backdrop-blur-md",
                shared.includes(i) ? "bg-white font-semibold text-rose-700" : "bg-white/15 text-white ring-1 ring-inset ring-white/25"
              )}
            >
              {shared.includes(i) && <Sparkles className="h-3 w-3" aria-hidden="true" />}
              {i}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SwipeCard({ profile, depth, isTop, leaving, returning, onRequest, onOpen, sharedWith }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [photoIdx, setPhotoIdx] = useState(0);
  const start = useRef(null);

  const onPointerDown = (e) => {
    if (!isTop || leaving || e.target.closest("button")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ x: 0, y: 0, active: true });
  };
  const onPointerMove = (e) => {
    if (!start.current) return;
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true });
  };
  const end = (e, cancelled) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    const dt = Math.max(1, performance.now() - start.current.t);
    start.current = null;
    if (cancelled) {
      setDrag({ x: 0, y: 0, active: false });
      return;
    }
    if (Math.hypot(dx, dy) < 6) {
      setDrag({ x: 0, y: 0, active: false });
      // Tap zones: left third = previous photo, right third = next photo, middle = open profile.
      const r = e.currentTarget.getBoundingClientRect();
      const fx = (e.clientX - r.left) / r.width;
      const n = profile.photos.length;
      if (n > 1 && fx < 0.33) setPhotoIdx((i) => Math.max(0, i - 1));
      else if (n > 1 && fx > 0.67) setPhotoIdx((i) => Math.min(n - 1, i + 1));
      else onOpen();
      return;
    }
    const vx = dx / dt;
    let action = null;
    if (dx > 110 || (vx > 0.6 && dx > 40)) action = "like";
    else if (dx < -110 || (vx < -0.6 && dx < -40)) action = "pass";
    else if (dy < -120 && Math.abs(dx) < 100) action = "super";
    if (action && onRequest(action)) setDrag({ x: dx, y: dy, active: false });
    else setDrag({ x: 0, y: 0, active: false });
  };

  let x = drag.x;
  let y = drag.y;
  let r = drag.x / 16;
  let scale = 1;
  if (leaving === "like") {
    x = 560;
    y = drag.y + 40;
    r = 28;
  } else if (leaving === "pass") {
    x = -560;
    y = drag.y + 40;
    r = -28;
  } else if (leaving === "super") {
    y = -900;
    r = 0;
  }
  if (!isTop) {
    x = 0;
    y = depth * 14;
    r = 0;
    scale = 1 - depth * 0.05;
  }
  const likeO = leaving === "like" ? 1 : clamp01(drag.x / 100);
  const passO = leaving === "pass" ? 1 : clamp01(-drag.x / 100);
  const superO = leaving === "super" ? 1 : Math.abs(drag.x) < 80 ? clamp01(-drag.y / 110) : 0;

  return (
    <div
      role={isTop ? "group" : undefined}
      aria-roledescription={isTop ? "profile card" : undefined}
      aria-label={isTop ? `${profile.name}, ${profile.age}. Drag right to like, left to pass, up to super like.` : undefined}
      aria-hidden={!isTop || undefined}
      className={cx("absolute inset-0", isTop && !leaving && "cursor-grab active:cursor-grabbing")}
      style={{
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${r}deg) scale(${scale})`,
        transition: drag.active ? "none" : "transform 320ms cubic-bezier(.2,.8,.2,1)",
        touchAction: "none",
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => end(e, false)}
      onPointerCancel={(e) => end(e, true)}
    >
      <div className={cx("absolute inset-0", returning && "spark-pop")}>
        <CardFace profile={profile} sharedWith={sharedWith} onOpen={onOpen} interactive={isTop} photoIdx={photoIdx} />
        {/* Colour wash that follows the drag direction */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-r from-transparent to-emerald-400/40"
          style={{ opacity: likeO }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-l from-transparent to-rose-500/40"
          style={{ opacity: passO }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-t from-transparent to-sky-400/40"
          style={{ opacity: superO }}
        />
        <span
          aria-hidden="true"
          className="font-display absolute left-6 top-14 inline-flex items-center gap-2 rounded-2xl border-4 border-emerald-400 bg-emerald-400/15 px-4 py-1 text-4xl font-semibold uppercase text-emerald-300 backdrop-blur-sm"
          style={{ opacity: likeO, transform: `rotate(-12deg) scale(${0.8 + likeO * 0.2})` }}
        >
          <Heart className="h-7 w-7 fill-current" aria-hidden="true" />
          Like
        </span>
        <span
          aria-hidden="true"
          className="font-display absolute right-6 top-14 inline-flex items-center gap-2 rounded-2xl border-4 border-rose-500 bg-rose-500/15 px-4 py-1 text-4xl font-semibold uppercase text-rose-400 backdrop-blur-sm"
          style={{ opacity: passO, transform: `rotate(12deg) scale(${0.8 + passO * 0.2})` }}
        >
          Nope
          <X className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </span>
        <span
          aria-hidden="true"
          className="font-display absolute bottom-52 left-1/2 inline-flex items-center gap-2 whitespace-nowrap rounded-2xl border-4 border-sky-400 bg-sky-400/15 px-4 py-1 text-3xl font-semibold uppercase text-sky-300 backdrop-blur-sm"
          style={{ opacity: superO, transform: `translateX(-50%) rotate(-6deg) scale(${0.8 + superO * 0.2})` }}
        >
          <Star className="h-6 w-6 fill-current" aria-hidden="true" />
          Super like
        </span>
      </div>
    </div>
  );
}

function ActionButton({ label, size = "md", onClick, disabled, className, children, badge }) {
  const sizes = { sm: "h-12 w-12", md: "h-14 w-14", lg: "h-16 w-16" };
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cx(
        "relative flex shrink-0 items-center justify-center rounded-full bg-white shadow-[0_10px_30px_-8px_rgba(28,25,23,0.25)] ring-1 ring-stone-200/80 transition duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-90 cursor-pointer disabled:opacity-40 disabled:pointer-events-none",
        T.focus,
        sizes[size],
        className
      )}
    >
      {children}
      {badge !== undefined && (
        <span className="absolute -right-1 -top-1 flex h-5 items-center justify-center rounded-full bg-sky-600 px-1.5 text-xs font-semibold text-white ring-2 ring-white" style={{ minWidth: 20 }} aria-hidden="true">
          {badge}
        </span>
      )}
    </button>
  );
}

function DeckSkeleton({ me }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-3" role="status" aria-label="Finding people near you">
      <div className="relative flex-1 overflow-hidden rounded-3xl bg-stone-200">
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <span className="spark-ring absolute inset-0 rounded-full bg-rose-300" />
            <span className="spark-ring spark-delay-3 absolute inset-0 rounded-full bg-rose-200" />
            <Avatar profile={me} size={80} ring />
          </div>
          <p className="mt-6 text-sm font-semibold text-stone-600">Finding people near you</p>
        </div>
        <div className="absolute inset-x-5 bottom-6 animate-pulse space-y-3">
          <div className="h-7 w-1/2 rounded-full bg-stone-300" />
          <div className="h-4 w-2/3 rounded-full bg-stone-300" />
          <div className="h-4 w-1/3 rounded-full bg-stone-300" />
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 py-4" aria-hidden="true">
        {["h-12 w-12", "h-16 w-16", "h-14 w-14", "h-16 w-16", "h-12 w-12"].map((s, i) => (
          <div key={i} className={cx("animate-pulse rounded-full bg-stone-200", s)} />
        ))}
      </div>
    </div>
  );
}

function DiscoverScreen() {
  const { state, dispatch, toast, scheduleOpener } = useStore();
  const ready = useFirstLoad("discover", 1400);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [leaving, setLeaving] = useState(null);
  const [returning, setReturning] = useState(null);
  const cards = useMemo(() => visibleDeck(state.deck, state.prefs, state.blocked), [state.deck, state.prefs, state.blocked]);
  const top = cards[0];
  const lastSwipe = state.history[state.history.length - 1];
  const me = userToProfile(state.user, state.prefs);

  const openPaywall = (reason) => dispatch({ type: "PUSH", screen: "paywall", params: { reason } });
  const request = (action, id = top?.id) => {
    if (!id || leaving) return false;
    if (action === "like" && !state.premium && state.likesLeft <= 0) {
      openPaywall("likes");
      return false;
    }
    if (action === "super" && state.superLikesLeft <= 0) {
      openPaywall("super");
      return false;
    }
    setReturning(null);
    setLeaving({ id, action });
    return true;
  };

  useEffect(() => {
    if (!leaving) return undefined;
    const t = setTimeout(() => {
      const { id, action } = leaving;
      const p = PROFILE_MAP[id];
      const willMatch = action !== "pass" && p.likesYou && !state.conversations[id];
      dispatch({ type: "SWIPE", id, action });
      setLeaving(null);
      if (willMatch) scheduleOpener(id);
      else if (action === "super") toast(`Super Like sent! ${p.name} will see you first.`, "info");
      else if (action === "like" && !state.premium && state.likesLeft - 1 === 2) toast("2 likes left today", "info");
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  useEffect(() => {
    const q = state.queuedSwipe;
    if (!q) return;
    dispatch({ type: "CLEAR_QUEUED" });
    if (top && top.id === q.id) request(q.action, q.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.queuedSwipe]);

  const undo = () => {
    if (!lastSwipe) return;
    if (lastSwipe.matched) {
      toast("You can't undo a match. Say hi instead!", "info");
      return;
    }
    dispatch({ type: "UNDO" });
    setReturning(lastSwipe.id);
    toast(`Brought back ${PROFILE_MAP[lastSwipe.id].name}`, "success");
  };
  const boost = () => {
    if (!state.premium) openPaywall("boost");
    else toast("Boost on! You'll be seen by up to 10x more people for 30 minutes.", "success");
  };
  const leavingTop = leaving && top && leaving.id === top.id;
  const filtered = cards.length < visibleDeck(state.deck, { ageMin: 18, ageMax: 70, distance: 150 }, state.blocked).length;

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-rose-50/70 via-stone-50 to-stone-50">
      <header className="flex h-16 shrink-0 items-center justify-between pl-4 pr-2">
        <div className="flex items-center gap-1.5">
          <Flame className="h-7 w-7 fill-rose-500 text-rose-600" aria-hidden="true" />
          <span className="font-display text-2xl font-semibold tracking-tight text-stone-900">spark</span>
        </div>
        <div className="flex items-center gap-1">
          {state.premium ? (
            <GoldPill>{PLAN_MAP[state.premium].name}</GoldPill>
          ) : (
            <button
              type="button"
              onClick={() => openPaywall("likes-info")}
              aria-label={`${state.likesLeft} likes left today. Get unlimited likes`}
              className={cx("flex h-11 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-stone-700 shadow-sm ring-1 ring-stone-200 cursor-pointer", T.focus)}
            >
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden="true" />
              {state.likesLeft}
            </button>
          )}
          <IconButton label="Discovery filters" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </header>

      {!ready ? (
        <DeckSkeleton me={me} />
      ) : cards.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="You're all caught up"
          body={
            filtered
              ? "No one else matches your filters right now. Try widening your age range or distance."
              : "You've seen everyone nearby for now. New people join every day, so check back soon."
          }
        >
          <Button onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            Adjust filters
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              dispatch({ type: "RESET_DECK" });
              toast("Showing people you passed on", "info");
            }}
          >
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
            Start over
          </Button>
          {lastSwipe && !lastSwipe.matched && (
            <Button variant="ghost" size="md" onClick={undo}>
              Undo last swipe
            </Button>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="relative mx-3 min-h-0 flex-1">
            {cards
              .slice(0, 3)
              .map((p, i) => (
                <SwipeCard
                  key={p.id}
                  profile={p}
                  depth={Math.max(0, i - (leavingTop ? 1 : 0))}
                  isTop={i === 0}
                  leaving={leaving?.id === p.id ? leaving.action : null}
                  returning={returning === p.id}
                  sharedWith={state.user.interests}
                  onRequest={(a) => request(a, p.id)}
                  onOpen={() => dispatch({ type: "PUSH", screen: "profile", params: { id: p.id, from: "discover" } })}
                />
              ))
              .reverse()}
          </div>
          <div className="flex shrink-0 items-center justify-center gap-3 px-4 pb-4 pt-4">
            <ActionButton label="Undo last swipe" size="sm" onClick={undo} disabled={!lastSwipe}>
              <RotateCcw className="h-5 w-5 text-amber-500" strokeWidth={2.5} aria-hidden="true" />
            </ActionButton>
            <ActionButton label="Pass" size="lg" onClick={() => request("pass")} className="hover:shadow-[0_12px_32px_-6px_rgba(225,29,72,0.45)]">
              <X className="h-8 w-8 text-rose-600" strokeWidth={2.5} aria-hidden="true" />
            </ActionButton>
            <ActionButton
              label={`Super like, ${state.superLikesLeft} left`}
              size="md"
              onClick={() => request("super")}
              badge={state.superLikesLeft}
              className="hover:shadow-[0_12px_32px_-6px_rgba(14,165,233,0.5)]"
            >
              <Star className="h-6 w-6 fill-sky-500 text-sky-500" aria-hidden="true" />
            </ActionButton>
            <ActionButton
              label="Like"
              size="lg"
              onClick={() => request("like")}
              className={cx(T.gradient, "spark-shine ring-0 shadow-[0_14px_34px_-8px_rgba(225,29,72,0.65)]")}
            >
              <Heart className="h-8 w-8 fill-white text-white" aria-hidden="true" />
            </ActionButton>
            <ActionButton label="Boost your profile" size="sm" onClick={boost}>
              <Zap className="h-5 w-5 fill-violet-600 text-violet-600" aria-hidden="true" />
            </ActionButton>
          </div>
        </>
      )}
      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </div>
  );
}

const DEFAULT_FILTERS = { ageMin: 21, ageMax: 40, distance: 50, verifiedOnly: false };

function FilterSheet({ open, onClose }) {
  const { state, dispatch, toast } = useStore();
  const [draft, setDraft] = useState(state.prefs);
  useEffect(() => {
    if (open) setDraft(state.prefs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const count = visibleDeck(state.deck, draft, state.blocked).length;
  const people = `${count} ${count === 1 ? "person" : "people"}`;
  const apply = () => {
    dispatch({ type: "SET_PREFS", patch: draft });
    onClose();
    toast(`Filters applied. ${people} to discover.`, "success");
  };
  const locked = [
    ["Height", Ruler],
    ["Education level", GraduationCap],
    ["Relationship goals", Heart],
    ["Lifestyle and habits", Sparkles],
  ];
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-3">
          <Button variant="ghost" size="md" onClick={() => setDraft((d) => ({ ...d, ...DEFAULT_FILTERS }))}>
            Reset
          </Button>
          <Button size="md" className="flex-1" onClick={apply}>
            Show {people}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 pt-2">
        <PreferenceFields prefs={draft} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} showIntent={false} />
        <Toggle
          icon={BadgeCheck}
          label="Verified profiles only"
          description="Only show people who completed photo verification"
          checked={draft.verifiedOnly}
          onChange={(v) => setDraft((d) => ({ ...d, verifiedOnly: v }))}
        />
        <div>
          <p className={T.label}>Advanced filters</p>
          <div className="mt-2 divide-y divide-stone-100 overflow-hidden rounded-2xl ring-1 ring-stone-200">
            {locked.map(([label, Icon]) => (
              <ListRow
                key={label}
                icon={Icon}
                label={label}
                value={state.premium ? "Any" : undefined}
                badge={state.premium ? undefined : <GoldPill />}
                onClick={() => {
                  if (state.premium) toast(`${label} filter: any (demo)`, "info");
                  else {
                    onClose();
                    dispatch({ type: "PUSH", screen: "paywall", params: { reason: "filters" } });
                  }
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function ProfileView({ profile, hideAge, hideDistance, sharedWith = [] }) {
  const [idx, setIdx] = useState(0);
  const photos = profile.photos.length ? profile.photos : [0];
  const shared = profile.isMe ? [] : profile.interests.filter((i) => sharedWith.includes(i));
  const intent = INTENT_MAP[profile.intent];
  const facts = [
    profile.job && [Briefcase, profile.job],
    profile.education && [GraduationCap, profile.education],
    profile.height && [Ruler, `${profile.height} cm (${cmToFeet(profile.height)})`],
    !profile.isMe && !hideDistance && [MapPin, `${profile.distance} km away`],
  ].filter(Boolean);
  const inlinePhotos = photos.slice(1);

  return (
    <div className="bg-stone-50 pb-4">
      <div className="relative" style={{ height: 470 }}>
        <Photo gradient={photos[idx]} className="absolute inset-0" />
        <div className="absolute inset-x-3 top-3 flex gap-1" aria-hidden="true">
          {photos.map((_, k) => (
            <span key={k} className={cx("h-1 flex-1 rounded-full transition", k === idx ? "bg-white" : "bg-white/40")} />
          ))}
        </div>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => setIdx((i) => (i - 1 + photos.length) % photos.length)}
              className="absolute inset-y-0 left-0 w-1/3 cursor-pointer focus:outline-none focus-visible:bg-white/10"
            />
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setIdx((i) => (i + 1) % photos.length)}
              className="absolute inset-y-0 right-0 w-1/3 cursor-pointer focus:outline-none focus-visible:bg-white/10"
            />
            <p className="sr-only" aria-live="polite">
              Photo {idx + 1} of {photos.length}
            </p>
          </>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 pb-5 pt-24 text-white">
          <h1 className="font-display flex items-center gap-2 text-3xl font-semibold">
            {profile.name}
            {!hideAge && profile.age !== "" && <span className="font-normal">{profile.age}</span>}
            {profile.verified && <VerifiedBadge className="h-6 w-6" />}
          </h1>
          {profile.online && (
            <p className="mt-1 flex items-center gap-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              Active now
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4 px-4 pt-5">
        {(facts.length > 0 || intent) && (
          <div className="flex flex-wrap gap-2">
            {intent && (
              <Tag highlight>
                <span aria-hidden="true">{intent.emoji}</span>
                {intent.label}
              </Tag>
            )}
            {facts.map(([Icon, text]) => (
              <Tag key={text} className="bg-white ring-1 ring-stone-200">
                <Icon className="h-4 w-4 text-stone-500" aria-hidden="true" />
                {text}
              </Tag>
            ))}
          </div>
        )}
        {profile.bio && (
          <section className={cx(T.card, "p-5")}>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">About {profile.isMe ? "me" : profile.name}</h2>
            <p className="mt-2 text-base text-stone-800">{profile.bio}</p>
          </section>
        )}
        {profile.prompts.map((p, k) => (
          <React.Fragment key={p.q}>
            <section className={cx(T.card, "p-5")}>
              <h2 className="text-sm font-semibold text-rose-700">{p.q}</h2>
              <p className="font-display mt-2 text-xl font-semibold leading-snug text-stone-900">{p.a}</p>
            </section>
            {inlinePhotos[k] !== undefined && <Photo gradient={inlinePhotos[k]} className="h-80 rounded-3xl" />}
          </React.Fragment>
        ))}
        {inlinePhotos.slice(profile.prompts.length).map((g, k) => (
          <Photo key={k} gradient={g} className="h-80 rounded-3xl" />
        ))}
        {profile.interests.length > 0 && (
          <section className={cx(T.card, "p-5")}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">Interests</h2>
              {shared.length > 0 && <span className="text-xs font-semibold text-rose-700">{shared.length} in common</span>}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.interests.map((i) => (
                <Tag key={i} highlight={shared.includes(i)}>
                  {shared.includes(i) && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                  {i}
                </Tag>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function ProfileDetailScreen({ id, from }) {
  const { state, dispatch, toast } = useStore();
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const isMe = id === "me";
  const profile = isMe ? userToProfile(state.user, state.prefs) : PROFILE_MAP[id];
  const pop = () => dispatch({ type: "POP" });
  const inDeck = state.deck.includes(id);
  const showLikeActions = from === "likes" && !state.conversations[id] && !state.swiped[id];

  if (!profile || state.blocked.includes(id)) {
    return (
      <>
        <ScreenHeader title="Profile" onBack={pop} />
        <EmptyState icon={User} title="Profile unavailable" body="This person is no longer on Spark or you've blocked them.">
          <Button onClick={pop}>Go back</Button>
        </EmptyState>
      </>
    );
  }

  const act = (action) => {
    pop();
    if (from === "discover") {
      dispatch({ type: "QUEUE_SWIPE", id, action });
      return;
    }
    if (action === "like" && !state.premium && state.likesLeft <= 0) {
      dispatch({ type: "PUSH", screen: "paywall", params: { reason: "likes" } });
      return;
    }
    dispatch({ type: "SWIPE", id, action });
    if (action === "pass") toast(`You passed on ${profile.name}`, "info");
  };

  return (
    <div className="relative flex h-full flex-col">
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto">
        {isMe && (
          <div className="flex items-center gap-2 bg-violet-50 px-4 py-3 text-sm text-violet-800">
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            This is how others see your profile.
          </div>
        )}
        <ProfileView
          profile={profile}
          hideAge={isMe && state.settings.privacy.hideAge}
          hideDistance={isMe && state.settings.privacy.hideDistance}
          sharedWith={state.user.interests}
        />
        {!isMe && (
          <div className="space-y-1 px-4 pb-32 pt-2">
            <Button
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => toast(`Link to ${profile.name}'s profile copied`, "success")}
            >
              Share {profile.name}'s profile
            </Button>
            <Button variant="ghost" size="md" className="w-full text-red-600" onClick={() => setReportOpen(true)}>
              <Flag className="h-4 w-4" aria-hidden="true" />
              Report {profile.name}
            </Button>
            <Button variant="ghost" size="md" className="w-full text-red-600" onClick={() => setBlockOpen(true)}>
              <Ban className="h-4 w-4" aria-hidden="true" />
              Block {profile.name}
            </Button>
          </div>
        )}
        {isMe && (
          <div className="px-4 pb-8">
            <Button
              onClick={() => {
                pop();
                dispatch({ type: "PUSH", screen: "editProfile" });
              }}
            >
              <Pencil className="h-5 w-5" aria-hidden="true" />
              Edit profile
            </Button>
          </div>
        )}
      </div>

      <IconButton label="Close profile" variant="glass" className="absolute left-3 top-3 z-10" onClick={pop}>
        <ChevronDown className="h-6 w-6" aria-hidden="true" />
      </IconButton>

      {from === "discover" && inDeck && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-4 bg-gradient-to-t from-white via-white/90 to-transparent pb-6 pt-10">
          <div className="pointer-events-auto flex items-center gap-4">
            <ActionButton label={`Pass on ${profile.name}`} size="lg" onClick={() => act("pass")}>
              <X className="h-8 w-8 text-rose-600" strokeWidth={2.5} aria-hidden="true" />
            </ActionButton>
            <ActionButton label={`Super like ${profile.name}`} size="md" onClick={() => act("super")}>
              <Star className="h-6 w-6 fill-sky-500 text-sky-500" aria-hidden="true" />
            </ActionButton>
            <ActionButton label={`Like ${profile.name}`} size="lg" onClick={() => act("like")} className={cx(T.gradient, "ring-0")}>
              <Heart className="h-8 w-8 fill-white text-white" aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      )}
      {showLikeActions && (
        <div className="absolute inset-x-0 bottom-0 flex gap-3 border-t border-stone-100 bg-white px-4 pb-6 pt-4">
          <Button variant="outline" size="md" className="flex-1" onClick={() => act("pass")}>
            <X className="h-5 w-5" aria-hidden="true" />
            Pass
          </Button>
          <Button size="md" className="flex-1" onClick={() => act("like")}>
            <Heart className="h-5 w-5 fill-white" aria-hidden="true" />
            Like back
          </Button>
        </div>
      )}

      <ReportFlow
        open={reportOpen}
        profile={profile}
        onClose={() => setReportOpen(false)}
        onDone={(alsoBlock) => {
          setReportOpen(false);
          if (alsoBlock) dispatch({ type: "BLOCK", id });
          toast(alsoBlock ? `Report sent and ${profile.name} blocked` : "Report sent. Thanks for keeping Spark safe.", "success");
        }}
      />
      <ConfirmModal
        open={blockOpen}
        icon={Ban}
        title={`Block ${profile.name}?`}
        body="They won't be able to see your profile or message you, and they won't be notified."
        confirmLabel="Block"
        onCancel={() => setBlockOpen(false)}
        onConfirm={() => {
          setBlockOpen(false);
          dispatch({ type: "BLOCK", id });
          toast(`${profile.name} has been blocked`, "success");
        }}
      />
    </div>
  );
}

function FloatingHearts({ count = 16 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37) % 100,
        size: 14 + ((i * 7) % 20),
        delay: (i * 0.35) % 4,
        duration: 4 + ((i * 3) % 4),
      })),
    [count]
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((h, i) => (
        <Heart
          key={i}
          className="spark-float absolute fill-white/40 text-transparent"
          style={{ left: `${h.left}%`, bottom: -40, width: h.size, height: h.size, animationDelay: `${h.delay}s`, animationDuration: `${h.duration}s` }}
        />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ["#fda4af", "#fde68a", "#ffffff", "#c4b5fd", "#fdba74", "#f9a8d4"];

function ConfettiBurst({ count = 44 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 140 + ((i * 53) % 140);
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist + 120,
          rot: ((i * 97) % 720) - 360,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          w: 6 + (i % 3) * 3,
          h: i % 2 ? 6 : 12,
          round: i % 4 === 0,
          delay: 0.35 + (i % 5) * 0.03,
        };
      }),
    [count]
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[34%] h-0 w-0">
      {pieces.map((c, i) => (
        <span
          key={i}
          className={cx("spark-confetti absolute", c.round ? "rounded-full" : "rounded-sm")}
          style={{
            width: c.w,
            height: c.round ? c.w : c.h,
            background: c.color,
            "--dx": `${c.dx}px`,
            "--dy": `${c.dy}px`,
            "--rot": `${c.rot}deg`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function MatchOverlay({ id }) {
  const { state, dispatch } = useStore();
  const p = PROFILE_MAP[id];
  const me = userToProfile(state.user, state.prefs);
  const btnRef = useRef(null);
  const close = () => dispatch({ type: "CLOSE_MATCH" });
  useEscape(close, true);
  useEffect(() => {
    const t = setTimeout(() => btnRef.current?.focus(), 400);
    return () => clearTimeout(t);
  }, []);
  const superLike = state.conversations[id]?.superLike;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-title"
      className={cx("spark-fade-in absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden px-6 text-center text-white", T.gradientHero)}
    >
      <div aria-hidden="true" className="spark-grain absolute inset-0" />
      <div aria-hidden="true" className="spark-aurora absolute -left-24 top-10 h-80 w-80 rounded-full bg-fuchsia-400/40 blur-3xl" />
      <div aria-hidden="true" className="spark-aurora absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-amber-300/40 blur-3xl" style={{ animationDelay: "-7s" }} />
      <FloatingHearts />
      <ConfettiBurst />
      <p className="spark-rise relative text-xs font-semibold uppercase tracking-[0.3em] text-white/90">New connection</p>
      <div className="relative mt-4 flex h-60 w-full items-center justify-center">
        <div className="spark-left-in absolute h-52 w-36 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white">
          <Photo gradient={me.photos[0] ?? 0} className="h-full w-full" />
        </div>
        <div className="spark-right-in absolute h-52 w-36 overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white">
          <Photo gradient={p.photos[0]} className="h-full w-full" />
        </div>
        <div className="spark-pop spark-delay-3 absolute flex h-16 w-16 items-center justify-center">
          <span className="spark-ring absolute inset-0 rounded-full bg-white/60" aria-hidden="true" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-xl">
            <Heart className="h-8 w-8 fill-rose-500 text-rose-500" aria-hidden="true" />
          </span>
        </div>
      </div>
      <h2 id="match-title" className="font-display spark-pop spark-delay-2 relative mt-8 text-5xl font-semibold tracking-tight">
        It's a <em>match!</em>
      </h2>
      <p className="spark-rise spark-delay-3 relative mt-3 text-lg text-white">
        You and {p.name} liked each other{superLike ? ", and you sent a Super Like" : ""}.
      </p>
      <div className="spark-rise spark-delay-3 relative mt-10 w-full space-y-3">
        <Button
          ref={btnRef}
          variant="white"
          onClick={() => {
            close();
            dispatch({ type: "PUSH", screen: "chat", params: { id } });
          }}
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          Send {p.name} a message
        </Button>
        <Button variant="outlineWhite" onClick={close}>
          Keep swiping
        </Button>
      </div>
    </div>
  );
}

/* ============================================================================
   8. MESSAGES AND CHAT
   ========================================================================== */

function MessagesScreen() {
  const { state, dispatch } = useStore();
  const ready = useFirstLoad("messages", 900);
  const [query, setQuery] = useState("");
  const convs = Object.values(state.conversations);
  const newMatches = convs.filter((c) => c.messages.length === 0).sort((a, b) => b.matchedAt - a.matchedAt);
  const q = query.trim().toLowerCase();
  const threads = convs
    .filter((c) => c.messages.length > 0)
    .sort((a, b) => b.messages[b.messages.length - 1].time - a.messages[a.messages.length - 1].time)
    .filter((c) => !q || PROFILE_MAP[c.pid].name.toLowerCase().includes(q));
  const likes = likedYouList(state);
  const openChat = (id) => dispatch({ type: "PUSH", screen: "chat", params: { id } });

  return (
    <div className="flex h-full flex-col bg-white">
      <header className="shrink-0 px-4 pb-2 pt-3">
        <h1 className="font-display text-2xl font-semibold text-stone-900">Messages</h1>
        <TextField
          className="mt-3"
          icon={Search}
          placeholder="Search matches"
          aria-label="Search matches"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      {!ready ? (
        <div className="space-y-4 px-4 pt-4" role="status" aria-label="Loading conversations">
          <div className="flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-20" />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-14 w-14 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : convs.length === 0 ? (
        <EmptyState icon={MessageCircle} title="No matches yet" body="When you and someone like each other, you can start chatting here.">
          <Button onClick={() => dispatch({ type: "SET_TAB", tab: "discover" })}>Start swiping</Button>
        </EmptyState>
      ) : (
        <div className="spark-scroll min-h-0 flex-1 overflow-y-auto pb-4">
          {!q && (
            <section aria-labelledby="new-matches" className="pt-2">
              <h2 id="new-matches" className="px-4 text-sm font-semibold text-stone-900">
                New matches
              </h2>
              <div className="spark-scroll flex gap-3 overflow-x-auto px-4 pb-2 pt-3">
                <button
                  type="button"
                  onClick={() => dispatch({ type: "SET_TAB", tab: "likes" })}
                  className={cx("flex w-20 shrink-0 flex-col items-center gap-2 rounded-2xl cursor-pointer", T.focus)}
                  aria-label={`${likes.length} people like you. Open Likes`}
                >
                  <span className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-amber-100 ring-2 ring-amber-400">
                    {likes[0] && <Photo gradient={likes[0].photos[0]} blur className="absolute inset-0" />}
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-sm font-semibold text-amber-950">
                      {likes.length}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-stone-900">Likes</span>
                </button>
                {newMatches.map((c) => {
                  const p = PROFILE_MAP[c.pid];
                  return (
                    <button
                      key={c.pid}
                      type="button"
                      onClick={() => openChat(c.pid)}
                      className={cx("flex w-20 shrink-0 flex-col items-center gap-2 rounded-2xl cursor-pointer", T.focus)}
                      aria-label={`New match: ${p.name}. Start a conversation`}
                    >
                      <span className={cx("relative rounded-2xl p-0.5", T.gradient)}>
                        <Photo gradient={p.photos[0]} className="h-20 w-20 rounded-2xl ring-2 ring-white" />
                        {state.typing[c.pid] && (
                          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-white px-2 py-0.5 text-xs text-rose-600 shadow">typing</span>
                        )}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-stone-900">
                        {p.name}
                        {p.verified && <VerifiedBadge className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
                {newMatches.length === 0 && (
                  <p className="flex items-center text-sm text-stone-500">Keep swiping to make new matches.</p>
                )}
              </div>
            </section>
          )}

          <section aria-labelledby="conversations" className="pt-3">
            <h2 id="conversations" className="px-4 pb-1 text-sm font-semibold text-stone-900">
              Conversations
            </h2>
            {threads.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-stone-500">
                {q ? `No conversations match "${query}".` : "No conversations yet. Say hi to a new match!"}
              </p>
            ) : (
              <ul>
                {threads.map((c) => (
                  <li key={c.pid}>
                    <ConversationRow conv={c} typing={!!state.typing[c.pid]} onOpen={() => openChat(c.pid)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function ConversationRow({ conv, typing, onOpen }) {
  const p = PROFILE_MAP[conv.pid];
  const last = conv.messages[conv.messages.length - 1];
  const unread = conv.unread > 0;
  const preview = last.type === "image" ? "Sent a photo" : last.text;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${p.name}${unread ? `, ${conv.unread} unread` : ""}. ${last.from === "me" ? "You" : p.name}: ${preview}. ${formatListTime(last.time)}`}
      className={cx("flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-stone-50 active:bg-stone-100 cursor-pointer", T.focus, "focus-visible:ring-inset focus-visible:ring-offset-0")}
    >
      <span className="relative">
        <Avatar profile={p} size={56} />
        {p.online && <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-white" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1">
          <span className={cx("truncate text-base", unread ? "font-semibold text-stone-900" : "font-semibold text-stone-800")}>{p.name}</span>
          {p.verified && <VerifiedBadge className="h-4 w-4" />}
          <span className={cx("ml-auto shrink-0 text-xs", unread ? "font-semibold text-rose-600" : "text-stone-500")}>{formatListTime(last.time)}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          {typing ? (
            <span className="truncate text-sm text-rose-600">typing...</span>
          ) : (
            <span className={cx("flex min-w-0 items-center gap-1 truncate text-sm", unread ? "font-semibold text-stone-900" : "text-stone-500")}>
              {last.from === "me" && (
                <>
                  {last.status === "read" ? (
                    <CheckCheck className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
                  ) : last.status === "delivered" ? (
                    <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="shrink-0">You:</span>
                </>
              )}
              <span className="truncate">{preview}</span>
            </span>
          )}
          {unread && (
            <span className="ml-auto flex h-6 shrink-0 items-center justify-center rounded-full bg-rose-600 px-2 text-xs font-semibold text-white" style={{ minWidth: 24 }}>
              {conv.unread}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

function Receipt({ status }) {
  if (status === "read")
    return (
      <span className="flex items-center gap-0.5 text-sky-700">
        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Read
      </span>
    );
  if (status === "delivered")
    return (
      <span className="flex items-center gap-0.5">
        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Delivered
      </span>
    );
  return (
    <span className="flex items-center gap-0.5">
      <Check className="h-3.5 w-3.5" aria-hidden="true" />
      Sent
    </span>
  );
}

function MessageBubble({ m, startsGroup, endsGroup, profile, showReceipt }) {
  const mine = m.from === "me";
  const tail = endsGroup ? (mine ? "rounded-br-lg" : "rounded-bl-lg") : "";
  return (
    <div className={cx("flex items-end gap-2", mine ? "justify-end" : "justify-start", startsGroup ? "mt-3" : "mt-1")}>
      {!mine && (endsGroup ? <Avatar profile={profile} size={28} /> : <span className="w-7 shrink-0" />)}
      <div className={cx("flex flex-col", mine ? "items-end" : "items-start")} style={{ maxWidth: "78%" }}>
        {m.type === "image" ? (
          <div className={cx("relative h-48 w-40 overflow-hidden rounded-3xl", tail)}>
            <Photo gradient={m.gradient} className="absolute inset-0" silhouette={false}>
              <span className="absolute inset-0 flex items-center justify-center text-white/80">
                <ImageIcon className="h-10 w-10" aria-hidden="true" />
              </span>
            </Photo>
            {m.uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-xs text-white" role="status">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                Sending photo
              </div>
            )}
            <span className="sr-only">Photo</span>
          </div>
        ) : (
          <p
            className={cx(
              "spark-rise whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 text-[15px] leading-snug",
              mine
                ? "bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/25"
                : "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/80",
              tail
            )}
          >
            {m.text}
          </p>
        )}
        {endsGroup && (
          <span className="mt-1 flex items-center gap-1.5 px-1 text-xs text-stone-500">
            {formatClock(m.time)}
            {mine && showReceipt && (
              <>
                <span aria-hidden="true">·</span>
                <Receipt status={m.status} />
              </>
            )}
          </span>
        )}
      </div>
    </div>
  );
}

function SafetyTipsList() {
  return (
    <ul className="space-y-3">
      {SAFETY_TIPS.map((t) => (
        <li key={t.title} className="flex gap-3 rounded-2xl bg-stone-50 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-rose-600 shadow-sm">
            <t.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-stone-900">{t.title}</span>
            <span className="mt-0.5 block text-sm text-stone-600">{t.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function ChatScreen({ id }) {
  const { state, dispatch, sendMessage, toast, later } = useStore();
  const conv = state.conversations[id];
  const p = PROFILE_MAP[id];
  const me = userToProfile(state.user, state.prefs);
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const firstScroll = useRef(true);
  const typing = !!state.typing[id];
  const count = conv?.messages.length ?? 0;
  const pop = () => dispatch({ type: "POP" });

  useEffect(() => {
    dispatch({ type: "OPEN_CHAT", id });
    return () => dispatch({ type: "CLOSE_CHAT", id });
  }, [id, dispatch]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: firstScroll.current ? "auto" : "smooth" });
    firstScroll.current = false;
  }, [count, typing]);
  useEffect(() => {
    if (menuOpen) menuRef.current?.querySelector("button")?.focus();
  }, [menuOpen]);
  useEscape(() => setMenuOpen(false), menuOpen);

  if (!conv || !p) {
    return (
      <>
        <ScreenHeader title="Chat" onBack={pop} />
        <EmptyState icon={HeartCrack} title="This conversation is gone" body="You or your match ended this conversation.">
          <Button onClick={pop}>Back to messages</Button>
        </EmptyState>
      </>
    );
  }

  const send = (e) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    sendMessage(id, { text: t });
    setText("");
    setEmojiOpen(false);
    inputRef.current?.focus();
  };
  const openProfile = () => dispatch({ type: "PUSH", screen: "profile", params: { id, from: "chat" } });
  const runConfirm = () => {
    const kind = confirm;
    setConfirmLoading(true);
    later(() => {
      dispatch({ type: kind === "block" ? "BLOCK" : "UNMATCH", id });
      toast(kind === "block" ? `${p.name} has been blocked` : `You unmatched with ${p.name}`, "success");
    }, 700);
  };

  const shared = p.interests.filter((i) => state.user.interests.includes(i));
  const icebreakers = [
    p.prompts[0] ? `Okay, I need the full story behind "${p.prompts[0].a.split(/[.,!]/)[0].slice(0, 48)}"` : null,
    shared[0] ? `A fellow ${shared[0].toLowerCase()} fan! How did you get into it?` : `What's the best thing that happened to you this week?`,
    "If we grabbed coffee this week, where would you take me?",
  ].filter(Boolean);

  const items = [];
  conv.messages.forEach((m, i) => {
    const prev = conv.messages[i - 1];
    const next = conv.messages[i + 1];
    if (!prev || !sameDay(prev.time, m.time)) items.push({ kind: "day", key: `day-${m.id}`, label: dayLabel(m.time) });
    const startsGroup = !prev || prev.from !== m.from || m.time - prev.time > 5 * MIN || !sameDay(prev.time, m.time);
    const endsGroup = !next || next.from !== m.from || next.time - m.time > 5 * MIN || !sameDay(next.time, m.time);
    items.push({ kind: "msg", key: m.id, m, startsGroup, endsGroup });
  });
  const lastMineId = [...conv.messages].reverse().find((m) => m.from === "me")?.id;

  const menuItems = [
    { label: "View profile", icon: User, run: openProfile },
    { label: "Safety tips", icon: ShieldCheck, run: () => setTipsOpen(true) },
    { label: `Unmatch ${p.name}`, icon: HeartCrack, run: () => setConfirm("unmatch") },
    { label: `Report ${p.name}`, icon: Flag, run: () => setReportOpen(true), danger: true },
    { label: `Block ${p.name}`, icon: Ban, run: () => setConfirm("block"), danger: true },
  ];

  return (
    <div className="relative flex h-full flex-col bg-white">
      <header className="flex h-16 shrink-0 items-center gap-1 border-b border-stone-100 bg-white px-2">
        <IconButton label="Back to messages" onClick={pop}>
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </IconButton>
        <button
          type="button"
          onClick={openProfile}
          aria-label={`View ${p.name}'s profile`}
          className={cx("flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-full pr-2 text-left cursor-pointer", T.focus)}
        >
          <span className="relative">
            <Avatar profile={p} size={40} />
            {p.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-1 font-semibold text-stone-900">
              <span className="truncate">{p.name}</span>
              {p.verified && <VerifiedBadge className="h-4 w-4" />}
            </span>
            <span className={cx("block text-xs", typing ? "text-rose-600" : "text-stone-500")} aria-live="polite">
              {typing ? "typing..." : p.online ? "Active now" : "Active today"}
            </span>
          </span>
        </button>
        <IconButton label="Video call" onClick={() => toast("Video chat unlocks after you've exchanged a few more messages", "info")}>
          <Video className="h-5 w-5" aria-hidden="true" />
        </IconButton>
        <IconButton label="More options" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      </header>

      <div ref={scrollRef} className="spark-scroll min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-stone-50 to-rose-50/40 px-3 pb-3">
        <div className="flex flex-col items-center pb-2 pt-6 text-center">
          <div className="flex -space-x-4">
            <Avatar profile={me} size={60} ring />
            <Avatar profile={p} size={60} ring />
          </div>
          <p className="mt-3 font-semibold text-stone-900">You matched with {p.name}</p>
          <p className="text-xs text-stone-500">{relativeDays(conv.matchedAt).replace(/^./, (c) => c.toUpperCase())}</p>
        </div>

        {!state.safetyDismissed && (
          <div className="mx-1 my-3 flex gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0 flex-1 text-sm text-amber-900">
              <p className="font-semibold">Stay safe while you chat</p>
              <p className="mt-1">Keep conversations on Spark until you feel comfortable, and never send money to someone you haven't met.</p>
              <button
                type="button"
                onClick={() => setTipsOpen(true)}
                className={cx("mt-1 min-h-11 font-semibold underline cursor-pointer rounded", T.focus)}
              >
                Read safety tips
              </button>
            </div>
            <IconButton label="Dismiss safety banner" className="-mr-2 -mt-2 text-amber-900 hover:bg-amber-100" onClick={() => dispatch({ type: "DISMISS_SAFETY" })}>
              <X className="h-4 w-4" aria-hidden="true" />
            </IconButton>
          </div>
        )}

        {count === 0 && !typing && (
          <div className="mt-4 px-1">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              Need an icebreaker?
            </p>
            <div className="flex flex-col items-start gap-2">
              {icebreakers.map((ib) => (
                <button
                  key={ib}
                  type="button"
                  onClick={() => {
                    setText(ib);
                    inputRef.current?.focus();
                  }}
                  className={cx("min-h-11 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-left text-sm text-rose-800 transition hover:bg-rose-100 cursor-pointer", T.focus)}
                >
                  {ib}
                </button>
              ))}
            </div>
          </div>
        )}

        <div role="log" aria-label={`Conversation with ${p.name}`} aria-live="polite">
          {items.map((it) =>
            it.kind === "day" ? (
              <p key={it.key} className="my-4 text-center text-xs font-semibold text-stone-500">
                {it.label}
              </p>
            ) : (
              <MessageBubble
                key={it.key}
                m={it.m}
                startsGroup={it.startsGroup}
                endsGroup={it.endsGroup}
                profile={p}
                showReceipt={it.m.id === lastMineId}
              />
            )
          )}
        </div>
        {typing && (
          <div className="mt-3 flex items-end gap-2" role="status" aria-label={`${p.name} is typing`}>
            <Avatar profile={p} size={28} />
            <div className="flex items-center gap-1 rounded-3xl rounded-bl-lg bg-white px-4 shadow-sm ring-1 ring-stone-200/80 py-3.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="spark-typing-dot h-2 w-2 rounded-full bg-stone-500" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={send} className="shrink-0 border-t border-stone-100 bg-white px-2 pb-3 pt-2">
        {emojiOpen && (
          <div className="spark-rise mb-2 grid grid-cols-8 gap-1 rounded-2xl bg-stone-50 p-2" role="group" aria-label="Emoji picker">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                aria-label={`Insert ${e}`}
                onClick={() => {
                  setText((t) => t + e);
                  inputRef.current?.focus();
                }}
                className={cx("flex h-11 items-center justify-center rounded-xl text-2xl transition hover:bg-white active:scale-90 cursor-pointer", T.focus)}
              >
                {e}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          <IconButton
            label={emojiOpen ? "Close emoji picker" : "Open emoji picker"}
            aria-expanded={emojiOpen}
            className={emojiOpen ? "text-rose-600" : undefined}
            onClick={() => setEmojiOpen((o) => !o)}
          >
            <Smile className="h-6 w-6" aria-hidden="true" />
          </IconButton>
          <IconButton label="Send a photo" onClick={() => sendMessage(id, { type: "image" })}>
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
          </IconButton>
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message ${p.name}`}
            aria-label={`Message ${p.name}`}
            maxLength={1000}
            className="h-11 min-w-0 flex-1 rounded-full bg-stone-100 px-4 text-base text-stone-900 placeholder-stone-500 outline-none transition focus:bg-white focus:ring-2 focus:ring-rose-300"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!text.trim()}
            className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition active:scale-90 disabled:opacity-40 cursor-pointer", T.gradient, T.focus)}
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </form>

      {menuOpen && (
        <>
          <div className="absolute inset-0 z-20" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div ref={menuRef} role="menu" aria-label="Conversation options" className="spark-pop absolute right-3 top-14 z-30 w-60 overflow-hidden rounded-2xl bg-white py-1 shadow-xl ring-1 ring-stone-200">
            {menuItems.map((mi) => (
              <button
                key={mi.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  mi.run();
                }}
                className={cx(
                  "flex min-h-12 w-full items-center gap-3 px-4 text-left text-sm transition hover:bg-stone-50 cursor-pointer",
                  T.focus,
                  "focus-visible:ring-inset focus-visible:ring-offset-0",
                  mi.danger ? "text-red-600" : "text-stone-900"
                )}
              >
                <mi.icon className="h-5 w-5" aria-hidden="true" />
                {mi.label}
              </button>
            ))}
          </div>
        </>
      )}

      <Sheet open={tipsOpen} onClose={() => setTipsOpen(false)} title="Dating safely" footer={<Button onClick={() => setTipsOpen(false)}>Got it</Button>}>
        <SafetyTipsList />
      </Sheet>
      <ReportFlow
        open={reportOpen}
        profile={p}
        onClose={() => setReportOpen(false)}
        onDone={(alsoBlock) => {
          setReportOpen(false);
          if (alsoBlock) dispatch({ type: "BLOCK", id });
          toast(alsoBlock ? `Report sent and ${p.name} blocked` : "Report sent. Thanks for keeping Spark safe.", "success");
        }}
      />
      <ConfirmModal
        open={confirm === "unmatch"}
        icon={HeartCrack}
        title={`Unmatch with ${p.name}?`}
        body="You'll disappear from each other's matches and this conversation will be deleted. This can't be undone."
        confirmLabel="Unmatch"
        loading={confirmLoading}
        onCancel={() => setConfirm(null)}
        onConfirm={runConfirm}
      />
      <ConfirmModal
        open={confirm === "block"}
        icon={Ban}
        title={`Block ${p.name}?`}
        body="They won't be able to see your profile or message you, and they won't be notified."
        confirmLabel="Block"
        loading={confirmLoading}
        onCancel={() => setConfirm(null)}
        onConfirm={runConfirm}
      />
    </div>
  );
}

/* ============================================================================
   9. SAFETY: REPORT, VERIFICATION
   ========================================================================== */

function ReportFlow({ open, profile, onClose, onDone }) {
  const { later } = useStore();
  const [step, setStep] = useState(0);
  const [reason, setReason] = useState(null);
  const [note, setNote] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setReason(null);
    setNote("");
    setAlsoBlock(true);
    setLoading(false);
  }, [open]);
  const submit = () => {
    setLoading(true);
    later(() => {
      setLoading(false);
      setStep(2);
    }, 1200);
  };
  const titles = [`Report ${profile.name}`, "Add details", "Report received"];
  const reasonLabel = REPORT_REASONS.find((r) => r.id === reason)?.label;
  const finish = () => onDone(alsoBlock);

  return (
    <Sheet
      open={open}
      onClose={step === 2 ? finish : onClose}
      onBack={step === 1 && !loading ? () => setStep(0) : undefined}
      title={titles[step]}
      footer={
        step === 0 ? (
          <Button disabled={!reason} onClick={() => setStep(1)}>
            Continue
          </Button>
        ) : step === 1 ? (
          <Button variant="danger" loading={loading} onClick={submit}>
            {loading ? "Submitting" : "Submit report"}
          </Button>
        ) : (
          <Button onClick={finish}>Done</Button>
        )
      }
    >
      {step === 0 && (
        <>
          <p className="mb-4 text-sm text-stone-500">Reports are confidential. {profile.name} won't know who reported them.</p>
          <div role="radiogroup" aria-label="Reason for report" className="space-y-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={reason === r.id}
                onClick={() => setReason(r.id)}
                className={cx(
                  "flex min-h-16 w-full items-center gap-3 rounded-2xl border p-4 text-left transition cursor-pointer",
                  T.focus,
                  reason === r.id ? "border-rose-600 bg-rose-50" : "border-stone-200 hover:bg-stone-50"
                )}
              >
                <span
                  className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2", reason === r.id ? "border-rose-600" : "border-stone-300")}
                  aria-hidden="true"
                >
                  {reason === r.id && <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-stone-900">{r.label}</span>
                  <span className="block text-xs text-stone-500">{r.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {step === 1 && (
        <div className="space-y-5">
          <p className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-700">
            Reason: <span className="font-semibold text-stone-900">{reasonLabel}</span>
          </p>
          <TextArea
            label="Anything else we should know? (optional)"
            value={note}
            onChange={setNote}
            maxLength={500}
            rows={4}
            placeholder="Describe what happened. Include dates or details if you can."
          />
          <Toggle
            icon={Ban}
            label={`Also block ${profile.name}`}
            description="They won't be able to see you or message you."
            checked={alsoBlock}
            onChange={setAlsoBlock}
          />
        </div>
      )}
      {step === 2 && (
        <div className="flex flex-col items-center py-6 text-center" role="status">
          <div className="spark-pop flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-5 text-xl font-semibold text-stone-900">Thanks for letting us know</h3>
          <p className="mt-2 text-sm text-stone-500">
            Our safety team reviews every report within 24 hours.
            {alsoBlock ? ` ${profile.name} will be blocked and can no longer contact you.` : ""}
          </p>
        </div>
      )}
    </Sheet>
  );
}

const POSES = [
  { emoji: "✌️", label: "Peace sign", text: "Hold up a peace sign next to your face" },
  { emoji: "👍", label: "Thumbs up", text: "Give a thumbs up beside your chin" },
  { emoji: "🖐️", label: "Open hand", text: "Raise an open hand next to your face" },
];

function VerificationFlow() {
  const { state, dispatch, toast, later } = useStore();
  const [step, setStep] = useState(state.user.verified ? "done" : "intro"); // intro | pose | camera | review | checking | done
  const [pose, setPose] = useState(0);
  const [aligned, setAligned] = useState(false);
  const [flash, setFlash] = useState(false);
  const [check, setCheck] = useState(0);
  const [wasVerified] = useState(state.user.verified);
  const pop = () => dispatch({ type: "POP" });
  const p = POSES[pose];

  const dark = step === "camera" || step === "review";
  useEffect(() => {
    if (!dark) return undefined;
    dispatch({ type: "STATUS_TONE", tone: "dark" });
    return () => dispatch({ type: "STATUS_TONE", tone: null });
  }, [dark, dispatch]);
  useEffect(() => {
    if (step !== "camera") return undefined;
    setAligned(false);
    const t = setTimeout(() => setAligned(true), 1600);
    return () => clearTimeout(t);
  }, [step]);
  useEffect(() => {
    if (step !== "checking") return undefined;
    setCheck(0);
    const ts = [1, 2, 3].map((n) => setTimeout(() => setCheck(n), n * 900));
    const done = setTimeout(() => {
      dispatch({ type: "VERIFY" });
      setStep("done");
    }, 3300);
    return () => {
      ts.forEach(clearTimeout);
      clearTimeout(done);
    };
  }, [step, dispatch]);

  const capture = () => {
    setFlash(true);
    later(() => {
      setFlash(false);
      setStep("review");
    }, 450);
  };

  if (step === "camera" || step === "review") {
    const review = step === "review";
    return (
      <div className="relative flex h-full flex-col bg-stone-950 text-white">
        <div className="flex h-16 shrink-0 items-center justify-between px-2">
          <IconButton label="Back" variant="dark" onClick={() => setStep(review ? "camera" : "pose")}>
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </IconButton>
          <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm">
            <span aria-hidden="true">{p.emoji}</span> {p.label}
          </span>
          <IconButton label="Close verification" variant="dark" onClick={pop}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center">
          <Photo gradient={state.user.photos.find((x) => x !== null) ?? 3} className="absolute inset-0 opacity-30" />
          <div
            className={cx(
              "relative h-80 w-60 overflow-hidden rounded-full border-4 transition-colors duration-500",
              review ? "border-white" : aligned ? "border-emerald-400" : "border-dashed border-white/70"
            )}
          >
            {review ? (
              <Photo gradient={state.user.photos.find((x) => x !== null) ?? 3} className="absolute inset-0">
                <span className="absolute bottom-10 right-8 text-5xl" aria-hidden="true">
                  {p.emoji}
                </span>
              </Photo>
            ) : (
              <span className="spark-scan-line absolute inset-x-4 h-0.5 rounded-full bg-emerald-300 shadow-lg" aria-hidden="true" />
            )}
          </div>
          <p className="relative mt-6 px-8 text-center text-base" role="status" aria-live="polite">
            {review ? "Does this look clear? Your face and the pose should be visible." : aligned ? "Looking good. Hold still and take the photo." : "Position your face inside the oval"}
          </p>
          {flash && <div className="spark-flash absolute inset-0 bg-white" aria-hidden="true" />}
        </div>
        <div className="flex shrink-0 items-center justify-center gap-4 px-6 pb-8 pt-4">
          {review ? (
            <div className="flex w-full flex-col gap-3">
              <Button variant="white" onClick={() => setStep("checking")}>
                Submit for verification
              </Button>
              <Button variant="outlineWhite" onClick={() => setStep("camera")}>
                Retake
              </Button>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Take selfie"
              disabled={!aligned}
              onClick={capture}
              className={cx("flex h-20 w-20 items-center justify-center rounded-full border-4 border-white transition active:scale-90 disabled:opacity-40 cursor-pointer", T.focusWhite)}
            >
              <span className="h-16 w-16 rounded-full bg-white" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title="Photo verification" onBack={pop} border={false} />
      {step === "intro" && (
        <StepLayout
          title="Show us it's really you"
          subtitle="Take a quick selfie copying a pose. We'll compare it with your profile photos."
          footer={<Button onClick={() => setStep("pose")}>Get started</Button>}
        >
          <div className={cx("mx-auto flex h-28 w-28 items-center justify-center rounded-full text-white shadow-xl", T.gradient)}>
            <ScanFace className="h-14 w-14" aria-hidden="true" />
          </div>
          <ul className="mt-8 space-y-3">
            {[
              [Camera, "Takes less than a minute"],
              [BadgeCheck, "Get a blue checkmark on your profile"],
              [Heart, "Verified profiles get up to 30% more matches"],
              [Lock, "Your selfie is never shown on your profile"],
            ].map(([I, t]) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl bg-stone-50 p-4 text-sm text-stone-800">
                <I className="h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </StepLayout>
      )}
      {step === "pose" && (
        <StepLayout
          title="Copy this pose"
          subtitle={p.text}
          footer={
            <>
              <Button onClick={() => setStep("camera")}>
                <Camera className="h-5 w-5" aria-hidden="true" />
                I'm ready
              </Button>
              <Button variant="ghost" size="md" className="w-full" onClick={() => setPose((x) => (x + 1) % POSES.length)}>
                Try a different pose
              </Button>
            </>
          }
        >
          <div key={pose} className="spark-pop mx-auto flex h-56 w-56 items-center justify-center rounded-full bg-rose-50 text-9xl" role="img" aria-label={p.label}>
            {p.emoji}
          </div>
        </StepLayout>
      )}
      {step === "checking" && (
        <div className="flex flex-1 flex-col items-center justify-center px-8" role="status" aria-live="polite">
          <Spinner className="h-12 w-12" label="Verifying" />
          <h2 className="font-display mt-6 text-xl font-semibold text-stone-900">Verifying your selfie</h2>
          <ul className="mt-6 w-full space-y-3">
            {["Detecting your face", "Matching the pose", "Comparing with your photos"].map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-sm">
                {check > i ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Loader2 className={cx("h-5 w-5 text-stone-400", check === i && "animate-spin")} aria-hidden="true" />
                )}
                <span className={check > i ? "text-stone-900" : "text-stone-500"}>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {step === "done" && (
        <EmptyState
          icon={BadgeCheck}
          title={wasVerified ? "You're already verified" : "You're verified!"}
          body="The blue checkmark now appears on your profile, so matches know you're the real deal."
        >
          <Button
            onClick={() => {
              pop();
              if (!wasVerified) toast("Blue checkmark added to your profile", "success");
            }}
          >
            Done
          </Button>
        </EmptyState>
      )}
    </div>
  );
}

/* ============================================================================
   10. LIKES, MY PROFILE, EDIT PROFILE
   ========================================================================== */

const FREE_VISIBLE_LIKES = 2;

function LikesScreen() {
  const { state, dispatch, getState } = useStore();
  const [status, setStatus] = useState(state.loaded.likes ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (status !== "loading") return undefined;
    const t = setTimeout(() => {
      if (attempt === 0 && !getState().likesFailedOnce) {
        dispatch({ type: "LIKES_FAILED" });
        setStatus("error");
      } else {
        dispatch({ type: "MARK_LOADED", key: "likes" });
        setStatus("ready");
      }
    }, 1100);
    return () => clearTimeout(t);
  }, [status, attempt, dispatch, getState]);

  const list = likedYouList(state);
  const canSee = state.premium === "gold" || state.premium === "platinum";
  const hidden = canSee ? 0 : Math.max(0, list.length - FREE_VISIBLE_LIKES);
  const paywall = () => dispatch({ type: "PUSH", screen: "paywall", params: { reason: "likesGrid" } });

  return (
    <div className="flex h-full flex-col bg-white">
      <header className="shrink-0 px-4 pb-2 pt-3">
        <h1 className="font-display text-2xl font-semibold text-stone-900">Likes</h1>
        <p className="text-sm text-stone-500">
          {status === "ready" ? `${list.length} ${list.length === 1 ? "person likes" : "people like"} you` : "People who already like you"}
        </p>
      </header>
      {status === "loading" ? (
        <div className="grid grid-cols-2 gap-3 p-4" role="status" aria-label="Loading likes">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-56 rounded-3xl" />
          ))}
        </div>
      ) : status === "error" ? (
        <ErrorState
          title="Couldn't load your likes"
          body="Check your connection and try again. (This error is simulated once so you can see the state.)"
          onRetry={() => {
            setAttempt((a) => a + 1);
            setStatus("loading");
          }}
        />
      ) : list.length === 0 ? (
        <EmptyState icon={Heart} title="No new likes yet" body="Add more photos and answer all three prompts to get noticed faster.">
          <Button onClick={() => dispatch({ type: "SET_TAB", tab: "profile" })}>Improve my profile</Button>
          <Button variant="outline" onClick={() => dispatch({ type: "PUSH", screen: "paywall", params: { reason: "boost" } })}>
            <Zap className="h-5 w-5" aria-hidden="true" />
            Boost my profile
          </Button>
        </EmptyState>
      ) : (
        <div className="spark-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          {hidden > 0 && (
            <div className={cx("mb-4 mt-2 flex items-center gap-3 rounded-3xl p-4 text-white", T.gradient)}>
              <Crown className="h-8 w-8 shrink-0 fill-amber-300 text-amber-300" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">See everyone who likes you</p>
                <p className="text-sm text-white">Match instantly with {hidden} more {hidden === 1 ? "person" : "people"}.</p>
              </div>
              <Button variant="white" size="sm" onClick={paywall}>
                Upgrade
              </Button>
            </div>
          )}
          <ul className="grid grid-cols-2 gap-3 pt-2">
            {list.map((p, i) => {
              const locked = !canSee && i >= FREE_VISIBLE_LIKES;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => (locked ? paywall() : dispatch({ type: "PUSH", screen: "profile", params: { id: p.id, from: "likes" } }))}
                    aria-label={locked ? "Hidden like. Upgrade to see who it is" : `${p.name}, ${p.age}${p.superLikedYou ? ", super liked you" : ""}. View profile`}
                    className={cx("relative block h-56 w-full overflow-hidden rounded-3xl text-left shadow-sm transition active:scale-95 cursor-pointer", T.focus)}
                  >
                    <Photo gradient={p.photos[0]} blur={locked} className="absolute inset-0" />
                    {locked ? (
                      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/30 backdrop-blur">
                          <Lock className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-semibold drop-shadow">Upgrade to see</span>
                      </span>
                    ) : (
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-12 text-white">
                        <span className="flex items-center gap-1 font-semibold">
                          {p.name}, {p.age}
                          {p.verified && <VerifiedBadge className="h-4 w-4" />}
                        </span>
                        <span className="block text-xs text-white/90">{p.distance} km away</span>
                      </span>
                    )}
                    {p.superLikedYou && (
                      <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white shadow">
                        <Star className="h-4 w-4 fill-white" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function CompletionRing({ pct, size = 132, stroke = 6, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" className="stroke-stone-200" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          className="stroke-rose-600 transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function ProfileScreen() {
  const { state, dispatch } = useStore();
  const ready = useFirstLoad("profile", 700);
  const me = userToProfile(state.user, state.prefs);
  const { pct, missing } = profileCompletion(state.user);
  const push = (screen, params) => dispatch({ type: "PUSH", screen, params });
  const fix = (key) => (key === "verified" ? push("verify") : push("editProfile"));
  const hideAge = state.settings.privacy.hideAge;

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-rose-50/70 via-stone-50 to-stone-50">
      <header className="flex h-16 shrink-0 items-center justify-between pl-4 pr-2">
        <h1 className="font-display text-2xl font-semibold text-stone-900">Profile</h1>
        <IconButton label="Settings" onClick={() => push("settings")}>
          <Settings className="h-6 w-6" aria-hidden="true" />
        </IconButton>
      </header>
      {!ready ? (
        <div className="flex flex-col items-center gap-4 px-4 pt-4" role="status" aria-label="Loading profile">
          <Skeleton className="h-32 w-32 rounded-full" />
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-4 h-40 w-full rounded-3xl" />
        </div>
      ) : (
        <div className="spark-scroll min-h-0 flex-1 overflow-y-auto pb-8">
          <div className="flex flex-col items-center px-4 pt-2 text-center">
            <div className="relative">
              <CompletionRing pct={pct}>
                {me.photos.length ? <Photo gradient={me.photos[0]} className="h-28 w-28 rounded-full" /> : <Avatar profile={me} size={112} />}
              </CompletionRing>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white">
                {pct}% complete
              </span>
              <IconButton label="Edit profile" variant="glass" className="absolute -right-1 top-1" onClick={() => push("editProfile")}>
                <Pencil className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            </div>
            <h2 className="font-display mt-6 flex items-center gap-2 text-2xl font-semibold text-stone-900">
              {me.name}
              {!hideAge && me.age !== "" ? `, ${me.age}` : ""}
              {me.verified && <VerifiedBadge className="h-6 w-6" />}
            </h2>
            <p className="text-sm text-stone-500">{me.job || "Add your job to stand out"}</p>
            <div className="mt-5 flex w-full gap-3">
              <Button variant="outline" size="md" className="flex-1" onClick={() => push("profile", { id: "me" })}>
                <Eye className="h-4 w-4" aria-hidden="true" />
                Preview
              </Button>
              <Button size="md" className="flex-1" onClick={() => push("editProfile")}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit profile
              </Button>
            </div>
          </div>

          <section className={cx(T.card, "mx-4 mt-6 p-5")} aria-labelledby="strength">
            <div className="flex items-center justify-between">
              <h3 id="strength" className="font-semibold text-stone-900">
                Profile strength
              </h3>
              <span className="text-sm font-semibold text-rose-700">{pct}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-100" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <div className={cx("h-full rounded-full transition-all duration-700", T.gradient)} style={{ width: `${pct}%` }} />
            </div>
            {missing.length ? (
              <>
                <p className="mt-2 text-xs text-stone-500">Complete profiles get up to 4x more matches.</p>
                <ul className="-mx-2 mt-2">
                  {missing.slice(0, 4).map((m) => (
                    <li key={m.key}>
                      <button
                        type="button"
                        onClick={() => fix(m.key)}
                        className={cx("flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left transition hover:bg-stone-50 cursor-pointer", T.focus)}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="flex-1 text-sm text-stone-800">{m.label}</span>
                        <span className="text-xs font-semibold text-emerald-700">+{Math.round(m.weight * (1 - m.score))}%</span>
                        <ChevronRight className="h-4 w-4 text-stone-400" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-3 flex items-center gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Your profile is complete. Nice work!
              </p>
            )}
          </section>

          {!me.verified && (
            <section className="mx-4 mt-4 flex items-center gap-4 rounded-3xl bg-violet-50 p-5 ring-1 ring-violet-100">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white">
                <ScanFace className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-violet-900">Get verified</h3>
                <p className="text-sm text-violet-800">Build trust and get up to 30% more matches.</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => push("verify")}>
                Verify
              </Button>
            </section>
          )}

          <section className={cx("relative mx-4 mt-4 overflow-hidden rounded-3xl p-5 text-white", T.gradientHero)}>
            <div className="flex items-center gap-2">
              <Crown className="h-6 w-6 fill-amber-300 text-amber-300" aria-hidden="true" />
              <h3 className="text-lg font-semibold">{state.premium ? `Spark ${PLAN_MAP[state.premium].name}` : "Spark Gold"}</h3>
            </div>
            <p className="mt-1 text-sm text-white">
              {state.premium ? "Your membership is active. Enjoy unlimited likes and more." : "See who likes you, get unlimited likes, Super Likes and a monthly Boost."}
            </p>
            <Button variant="white" size="sm" className="mt-4" onClick={() => push("paywall", { reason: "profile" })}>
              {state.premium ? "Manage membership" : "Upgrade"}
            </Button>
          </section>

          <div className="mx-4 mt-4 divide-y divide-stone-100 overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200">
            <ListRow icon={ShieldCheck} label="Safety center" onClick={() => push("info", { kind: "safety" })} />
            <ListRow icon={Lock} label="Privacy" onClick={() => push("settings", { section: "privacy" })} />
            <ListRow icon={HelpCircle} label="Help center" onClick={() => push("info", { kind: "help" })} />
            <ListRow icon={Settings} label="All settings" onClick={() => push("settings")} />
          </div>
        </div>
      )}
    </div>
  );
}

const EDIT_KEYS = ["photos", "bio", "prompts", "interests", "job", "education", "height"];

function EditSection({ title, hint, children }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-stone-500">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function EditProfileScreen() {
  const { state, dispatch, toast, later } = useStore();
  const [initial] = useState(() => Object.fromEntries(EDIT_KEYS.map((k) => [k, state.user[k]])));
  const [draft, setDraft] = useState(initial);
  const [tab, setTab] = useState("edit");
  const [saving, setSaving] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const patch = (p) => setDraft((d) => ({ ...d, ...p }));
  const close = () => (dirty ? setDiscardOpen(true) : dispatch({ type: "POP" }));
  const save = () => {
    if (!dirty) {
      toast("No changes to save", "info");
      return;
    }
    const e = {};
    if (!draft.photos.some((p) => p !== null)) e.photos = "Keep at least one photo on your profile.";
    if (draft.interests.length < 3) e.interests = "Pick at least 3 interests.";
    setErrors(e);
    if (Object.keys(e).length) {
      setTab("edit");
      toast("Fix the highlighted fields to save", "error");
      return;
    }
    setSaving(true);
    later(() => {
      dispatch({ type: "UPDATE_USER", patch: draft });
      dispatch({ type: "POP" });
      toast("Profile saved", "success");
    }, 800);
  };
  const preview = userToProfile({ ...state.user, ...draft }, state.prefs);

  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader
        title="Edit profile"
        subtitle={dirty ? "Unsaved changes" : undefined}
        onBack={close}
        backIcon={X}
        backLabel="Cancel editing"
        right={
          <Button size="sm" onClick={save} loading={saving} className="mr-1">
            Save
          </Button>
        }
      />
      <div className="shrink-0 px-4 py-3">
        <Segmented
          label="Edit or preview"
          options={[
            { id: "edit", label: "Edit", icon: Pencil },
            { id: "preview", label: "Preview", icon: Eye },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto">
        {tab === "edit" ? (
          <div className="space-y-10 px-4 pb-12 pt-2">
            <EditSection title="Photos" hint="Your first photo is your main photo.">
              <PhotoGrid photos={draft.photos} onChange={(photos) => patch({ photos })} />
              <FieldError>{errors.photos}</FieldError>
            </EditSection>
            <EditSection title="About">
              <BioField value={draft.bio} onChange={(bio) => patch({ bio })} />
            </EditSection>
            <EditSection title="Prompts" hint="Answer all three for a stronger profile.">
              <PromptEditor prompts={draft.prompts} onChange={(prompts) => patch({ prompts })} />
            </EditSection>
            <EditSection title="Interests">
              <InterestPicker selected={draft.interests} onChange={(interests) => patch({ interests })} error={errors.interests} />
            </EditSection>
            <EditSection title="Details">
              <DetailsFields value={draft} onChange={patch} />
            </EditSection>
          </div>
        ) : (
          <ProfileView profile={preview} hideAge={state.settings.privacy.hideAge} hideDistance />
        )}
      </div>
      <ConfirmModal
        open={discardOpen}
        icon={AlertCircle}
        title="Discard changes?"
        body="You have unsaved edits to your profile."
        confirmLabel="Discard"
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          setDiscardOpen(false);
          dispatch({ type: "POP" });
        }}
      />
    </div>
  );
}

/* ============================================================================
   11. SETTINGS AND INFO PAGES
   ========================================================================== */

function SettingsCard({ children, className }) {
  return <div className={cx("divide-y divide-stone-100 overflow-hidden rounded-3xl bg-white ring-1 ring-stone-200", className)}>{children}</div>;
}
function ToggleCard({ children }) {
  return <div className="divide-y divide-stone-100 rounded-3xl bg-white px-4 ring-1 ring-stone-200">{children}</div>;
}
function SettingsGroup({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-stone-500">{title}</h2>
      {children}
    </section>
  );
}

function LogoutButton() {
  const { dispatch, toast } = useStore();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <LogOut className="h-5 w-5" aria-hidden="true" />
        Log out
      </Button>
      <ConfirmModal
        open={open}
        danger={false}
        icon={LogOut}
        title="Log out of Spark?"
        body="Your matches and messages will be here when you log back in."
        confirmLabel="Log out"
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          dispatch({ type: "LOGOUT" });
          toast("You've been logged out", "info");
        }}
      />
    </>
  );
}

function SettingsScreen({ section }) {
  const { state, dispatch } = useStore();
  const pop = () => dispatch({ type: "POP" });
  const push = (screen, params) => dispatch({ type: "PUSH", screen, params });
  const open = (s) => push("settings", { section: s });

  if (section) {
    const { title, Component } = SETTINGS_SECTIONS[section];
    return (
      <div className="relative flex h-full flex-col">
        <ScreenHeader title={title} onBack={pop} />
        <div className="spark-scroll min-h-0 flex-1 overflow-y-auto bg-stone-50 px-4 pb-10 pt-4">
          <Component />
        </div>
      </div>
    );
  }

  const { prefs, user } = state;
  return (
    <div className="relative flex h-full flex-col">
      <ScreenHeader title="Settings" onBack={pop} />
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto bg-stone-50 px-4 pb-10 pt-2">
        {!state.premium && (
          <button
            type="button"
            onClick={() => push("paywall", { reason: "settings" })}
            className={cx("mt-4 flex w-full items-center gap-3 rounded-3xl p-4 text-left text-white cursor-pointer", T.gradient, T.focus)}
          >
            <Crown className="h-8 w-8 shrink-0 fill-amber-300 text-amber-300" aria-hidden="true" />
            <span className="flex-1">
              <span className="block font-semibold">Get Spark Gold</span>
              <span className="block text-sm text-white">See who likes you and match faster</span>
            </span>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <SettingsGroup title="Account">
          <SettingsCard>
            <ListRow icon={User} label="Account" value={user.email || user.phone} onClick={() => open("account")} />
          </SettingsCard>
        </SettingsGroup>
        <SettingsGroup title="Preferences">
          <SettingsCard>
            <ListRow icon={Bell} label="Notifications" onClick={() => open("notifications")} />
            <ListRow icon={SlidersHorizontal} label="Discovery" value={`${prefs.ageMin}-${prefs.ageMax}, ${prefs.distance} km`} onClick={() => open("discovery")} />
          </SettingsCard>
        </SettingsGroup>
        <SettingsGroup title="Privacy and safety">
          <SettingsCard>
            <ListRow icon={Lock} label="Privacy and security" onClick={() => open("privacy")} />
            <ListRow icon={ScanFace} label="Photo verification" value={user.verified ? "Verified" : "Not verified"} onClick={() => push("verify")} />
            <ListRow icon={ShieldCheck} label="Safety center" onClick={() => push("info", { kind: "safety" })} />
          </SettingsCard>
        </SettingsGroup>
        <SettingsGroup title="Support">
          <SettingsCard>
            <ListRow icon={HelpCircle} label="Help center" onClick={() => push("info", { kind: "help" })} />
            <ListRow icon={FileText} label="Terms of service" onClick={() => push("info", { kind: "terms" })} />
            <ListRow icon={FileText} label="Privacy policy" onClick={() => push("info", { kind: "privacy" })} />
          </SettingsCard>
        </SettingsGroup>
        <div className="mt-8">
          <LogoutButton />
        </div>
        <p className="mt-6 text-center text-xs text-stone-500">Spark 1.0.0 (prototype build)</p>
      </div>
    </div>
  );
}

function AccountSettings() {
  const { state, dispatch, toast, later } = useStore();
  const [edit, setEdit] = useState(null);
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { user, settings } = state;

  const openEdit = (k) => {
    setEdit(k);
    setVal(k === "email" ? user.email : user.phone);
    setErr("");
  };
  const save = () => {
    const field = edit;
    const e =
      field === "email"
        ? EMAIL_RE.test(val.trim())
          ? ""
          : "Enter a valid email address."
        : val.replace(/\D/g, "").length === 10
        ? ""
        : "Enter a 10-digit phone number.";
    setErr(e);
    if (e) return;
    setSaving(true);
    later(() => {
      setSaving(false);
      dispatch({ type: "UPDATE_USER", patch: { [field]: field === "phone" ? formatPhone(val) : val.trim() } });
      setEdit(null);
      toast(field === "email" ? "Email updated. Check your inbox to confirm." : "Phone number updated", "success");
    }, 900);
  };
  const remove = () => {
    setDeleting(true);
    later(() => {
      dispatch({ type: "DELETE_ACCOUNT" });
      toast("Your account has been deleted", "info");
    }, 1300);
  };

  return (
    <div className="space-y-6">
      <SettingsCard>
        <ListRow icon={Mail} label="Email" value={user.email || "Add email"} onClick={() => openEdit("email")} />
        <ListRow icon={Phone} label="Phone number" value={user.phone ? `+1 ${user.phone}` : "Add phone"} onClick={() => openEdit("phone")} />
        <ListRow
          icon={Globe}
          label="Connected accounts"
          value={user.method === "google" ? "Google" : user.method === "apple" ? "Apple" : "None"}
          onClick={() => toast("Connecting Google or Apple would open their sign-in here", "info")}
        />
      </SettingsCard>
      <ToggleCard>
        <Toggle
          icon={Pause}
          label="Pause my account"
          description="Hide your profile from Discover. You keep your matches and chats."
          checked={settings.account.paused}
          onChange={(v) => {
            dispatch({ type: "SET_SETTING", group: "account", key: "paused", value: v });
            toast(v ? "Account paused. You're hidden from Discover." : "Welcome back! You're visible again.", "info");
          }}
        />
      </ToggleCard>
      <div className="space-y-3">
        <LogoutButton />
        <Button variant="dangerOutline" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="h-5 w-5" aria-hidden="true" />
          Delete account
        </Button>
      </div>

      <Sheet
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit === "email" ? "Change email" : "Change phone number"}
        footer={
          <Button onClick={save} loading={saving}>
            {saving ? "Saving" : "Save"}
          </Button>
        }
      >
        <TextField
          label={edit === "email" ? "Email" : "Phone number"}
          type={edit === "email" ? "email" : "tel"}
          icon={edit === "email" ? Mail : Phone}
          value={val}
          onChange={(e) => {
            setVal(edit === "phone" ? formatPhone(e.target.value) : e.target.value);
            setErr("");
          }}
          error={err}
          hint={edit === "email" ? "We'll send a confirmation link." : "We'll text you a code to confirm."}
        />
      </Sheet>

      <Modal
        open={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        icon={Trash2}
        tone="red"
        title="Delete your account?"
        body="This permanently deletes your profile, matches and messages. This can't be undone."
      >
        <TextField
          label='Type "DELETE" to confirm'
          value={deleteText}
          onChange={(e) => setDeleteText(e.target.value)}
          autoComplete="off"
          className="text-left"
        />
        <Button variant="danger" size="md" disabled={deleteText.trim().toUpperCase() !== "DELETE"} loading={deleting} onClick={remove}>
          Delete my account
        </Button>
        <Button variant="ghost" size="md" disabled={deleting} onClick={() => setDeleteOpen(false)}>
          Keep my account
        </Button>
      </Modal>
    </div>
  );
}

function NotificationSettings() {
  const { state, dispatch, toast } = useStore();
  const n = state.settings.notif;
  const set = (key) => (value) => dispatch({ type: "SET_SETTING", group: "notif", key, value });
  const off = state.permissions.notifications !== "allowed";
  return (
    <div className="space-y-6">
      {off && (
        <div className="flex items-center gap-3 rounded-3xl bg-amber-50 p-4 ring-1 ring-amber-200">
          <BellRing className="h-6 w-6 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="flex-1 text-sm text-amber-900">Notifications are turned off on this device.</p>
          <Button
            variant="dark"
            size="sm"
            onClick={() => {
              dispatch({ type: "SET_PERMISSION", key: "notifications", value: "allowed" });
              toast("Notifications enabled", "success");
            }}
          >
            Turn on
          </Button>
        </div>
      )}
      <SettingsGroup title="Push notifications">
        <ToggleCard>
          <Toggle icon={Heart} label="New matches" checked={n.matches} onChange={set("matches")} />
          <Toggle icon={MessageCircle} label="Messages" description="Includes message previews" checked={n.messages} onChange={set("messages")} />
          <Toggle icon={Eye} label="New likes" checked={n.likes} onChange={set("likes")} />
          <Toggle icon={Star} label="Super Likes" checked={n.superLikes} onChange={set("superLikes")} />
          <Toggle icon={Sparkles} label="Tips and offers" checked={n.promos} onChange={set("promos")} />
        </ToggleCard>
      </SettingsGroup>
      <SettingsGroup title="Email">
        <ToggleCard>
          <Toggle icon={Mail} label="News and updates" description="A monthly roundup, never spam" checked={n.email} onChange={set("email")} />
        </ToggleCard>
      </SettingsGroup>
    </div>
  );
}

function DiscoverySettings() {
  const { state, dispatch, toast } = useStore();
  const groupId = useId();
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
        <PreferenceFields prefs={state.prefs} onChange={(patch) => dispatch({ type: "SET_PREFS", patch })} />
      </div>
      <div className="rounded-3xl bg-white p-5 ring-1 ring-stone-200">
        <p id={groupId} className={cx("mb-3", T.label)}>
          Show me
        </p>
        <div role="radiogroup" aria-labelledby={groupId} className="flex flex-wrap gap-2">
          {INTERESTED_IN.map((g) => (
            <Chip key={g} role="radio" selected={state.user.interestedIn === g} onClick={() => dispatch({ type: "UPDATE_USER", patch: { interestedIn: g } })}>
              {g}
            </Chip>
          ))}
        </div>
      </div>
      <ToggleCard>
        <Toggle
          icon={BadgeCheck}
          label="Verified profiles only"
          checked={state.prefs.verifiedOnly}
          onChange={(v) => dispatch({ type: "SET_PREFS", patch: { verifiedOnly: v } })}
        />
      </ToggleCard>
      <SettingsCard>
        <ListRow icon={MapPin} label="Location" value="Brooklyn, NY" onClick={() => toast("Location refreshed: Brooklyn, NY", "success")} />
        <ListRow
          icon={Globe}
          label="Global mode"
          description="Match with people anywhere in the world"
          badge={state.premium ? undefined : <GoldPill />}
          onClick={() =>
            state.premium ? toast("Global mode is on (demo)", "success") : dispatch({ type: "PUSH", screen: "paywall", params: { reason: "filters" } })
          }
        />
      </SettingsCard>
    </div>
  );
}

function PrivacySettings() {
  const { state, dispatch, toast } = useStore();
  const [blockedOpen, setBlockedOpen] = useState(false);
  const pv = state.settings.privacy;
  const set = (key, msg) => (value) => {
    dispatch({ type: "SET_SETTING", group: "privacy", key, value });
    if (msg) toast(value ? msg[0] : msg[1], "info");
  };
  return (
    <div className="space-y-6">
      <SettingsGroup title="Profile visibility">
        <ToggleCard>
          <Toggle icon={EyeOff} label="Hide my age" description="Your age won't appear on your profile" checked={pv.hideAge} onChange={set("hideAge")} />
          <Toggle icon={MapPin} label="Hide my distance" description="Others won't see how far away you are" checked={pv.hideDistance} onChange={set("hideDistance")} />
          <Toggle
            icon={Ghost}
            label="Incognito mode"
            description="Only people you've liked can see your profile"
            checked={pv.incognito}
            onChange={set("incognito", ["Incognito on. Only people you like can see you.", "Incognito off. You're visible in Discover."])}
          />
          <Toggle icon={CheckCheck} label="Read receipts" description="Let matches see when you've read their messages" checked={pv.readReceipts} onChange={set("readReceipts")} />
        </ToggleCard>
        <Button variant="ghost" size="md" className="mt-2 w-full" onClick={() => dispatch({ type: "PUSH", screen: "profile", params: { id: "me" } })}>
          <Eye className="h-4 w-4" aria-hidden="true" />
          Preview how others see you
        </Button>
      </SettingsGroup>
      <SettingsGroup title="Security">
        <ToggleCard>
          <Toggle
            icon={KeyRound}
            label="Two-step verification"
            description="Require a code when logging in on a new device"
            checked={state.settings.account.twoStep}
            onChange={(v) => {
              dispatch({ type: "SET_SETTING", group: "account", key: "twoStep", value: v });
              if (v) toast("Two-step verification is on", "success");
            }}
          />
        </ToggleCard>
        <SettingsCard className="mt-3">
          <ListRow icon={ScanFace} label="Photo verification" value={state.user.verified ? "Verified" : "Not verified"} onClick={() => dispatch({ type: "PUSH", screen: "verify" })} />
          <ListRow icon={Ban} label="Blocked people" value={String(state.blocked.length)} onClick={() => setBlockedOpen(true)} />
          <ListRow icon={Download} label="Download my data" onClick={() => toast("We'll email you a copy of your data within 48 hours", "success")} />
        </SettingsCard>
      </SettingsGroup>
      <Sheet open={blockedOpen} onClose={() => setBlockedOpen(false)} title="Blocked people">
        {state.blocked.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-500">You haven't blocked anyone.</p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {state.blocked.map((id) => {
              const p = PROFILE_MAP[id];
              return (
                <li key={id} className="flex items-center gap-3 py-3">
                  <Avatar profile={p} size={44} />
                  <span className="flex-1 font-semibold text-stone-900">{p.name}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      dispatch({ type: "UNBLOCK", id });
                      toast(`${p.name} unblocked`, "info");
                    }}
                  >
                    Unblock
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </Sheet>
    </div>
  );
}

const SETTINGS_SECTIONS = {
  account: { title: "Account", Component: AccountSettings },
  notifications: { title: "Notifications", Component: NotificationSettings },
  discovery: { title: "Discovery", Component: DiscoverySettings },
  privacy: { title: "Privacy and security", Component: PrivacySettings },
};

const FAQ = [
  ["How does matching work?", "When you and someone both like each other, it's a match and you can start chatting."],
  ["Why can't I see who liked me?", "Free members see a couple of likes. Gold and Platinum members see everyone who likes them."],
  ["How do I get verified?", "Go to Profile, tap Get verified and copy a pose in a quick selfie."],
  ["How do I pause my account?", "Settings, then Account, then turn on Pause my account."],
];

function InfoPage({ kind }) {
  const { dispatch, toast } = useStore();
  const pop = () => dispatch({ type: "POP" });
  const titles = { safety: "Safety center", help: "Help center", terms: "Terms of service", privacy: "Privacy policy" };
  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={titles[kind]} onBack={pop} />
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {kind === "safety" && (
          <>
            <p className="mb-4 text-sm text-stone-600">Your safety comes first. Here's how to date with confidence.</p>
            <SafetyTipsList />
            <div className="mt-6 rounded-3xl bg-red-50 p-5 ring-1 ring-red-100">
              <h2 className="font-semibold text-red-800">In an emergency</h2>
              <p className="mt-1 text-sm text-red-800">If you're in immediate danger, call your local emergency number first.</p>
            </div>
            <Button className="mt-6" variant="outline" onClick={() => toast("Our safety team would be contacted here", "info")}>
              <Shield className="h-5 w-5" aria-hidden="true" />
              Contact the safety team
            </Button>
          </>
        )}
        {kind === "help" && (
          <>
            <div className="space-y-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="group rounded-2xl bg-stone-50 p-4">
                  <summary className={cx("flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm font-semibold text-stone-900", T.focus)}>
                    {q}
                    <ChevronDown className="h-5 w-5 shrink-0 text-stone-500 transition group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-2 text-sm text-stone-600">{a}</p>
                </details>
              ))}
            </div>
            <Button className="mt-6" onClick={() => toast("Support chat would open here", "info")}>
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Contact support
            </Button>
          </>
        )}
        {(kind === "terms" || kind === "privacy") && (
          <article className="space-y-4 text-sm text-stone-700">
            <p className="rounded-2xl bg-violet-50 p-4 text-violet-800">Placeholder copy for the prototype. Final legal text will be supplied by the client.</p>
            <p className="text-xs text-stone-500">Last updated December 2026</p>
            {(kind === "terms"
              ? ["Using Spark", "Your account", "Community guidelines", "Paid features", "Ending your account"]
              : ["What we collect", "How we use it", "Who we share it with", "Your choices", "Contact us"]
            ).map((h) => (
              <section key={h}>
                <h2 className="text-base font-semibold text-stone-900">{h}</h2>
                <p className="mt-1">
                  This section will explain {h.toLowerCase()} in plain language. Spark is designed to give members control over what they share and who they meet.
                </p>
              </section>
            ))}
          </article>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   12. PREMIUM PAYWALL
   ========================================================================== */

const PAYWALL_COPY = {
  likes: { icon: Heart, title: "You're out of likes", body: "Get unlimited likes with any paid plan, or wait for your free likes to refresh.", timer: true, plan: "plus" },
  "likes-info": { icon: Heart, title: "Like as much as you want", body: `Free members get ${FREE_LIKES} likes a day. Upgrade for unlimited likes.`, plan: "plus" },
  likesGrid: { icon: Eye, title: "See who likes you", body: "Upgrade to Gold to see everyone who's already into you and match instantly.", plan: "gold" },
  super: { icon: Star, title: "Out of Super Likes", body: "Gold members get 5 Super Likes every week. Super Likes are 3x more likely to match.", plan: "gold" },
  boost: { icon: Zap, title: "Be seen first", body: "A Boost puts you at the front of the line in your area for 30 minutes.", plan: "gold" },
  filters: { icon: SlidersHorizontal, title: "Find exactly your type", body: "Filter by height, education, goals and lifestyle with any paid plan.", plan: "plus" },
  default: { icon: Crown, title: "Upgrade to Spark Gold", body: "More matches, less waiting. Cancel anytime.", plan: "gold" },
};

function RefreshTimer() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((midnight - now) / 1000));
  const pad = (n) => String(n).padStart(2, "0");
  return (
    <p className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">
      Free likes refresh in {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
    </p>
  );
}

// FEATURES rows are [label, free, plus, gold, platinum].
const unlockedFeatures = (planId) => {
  const col = PLANS.findIndex((p) => p.id === planId) + 2;
  return FEATURES.filter((f) => f[col] && f[col] !== f[1]).map((f) =>
    typeof f[col] === "string" ? `${f[col]} ${f[0].replace(/^Daily /, "").toLowerCase()}` : f[0]
  );
};

function PaywallScreen({ reason }) {
  const { state, dispatch, toast, later } = useStore();
  const copy = PAYWALL_COPY[reason] || PAYWALL_COPY.default;
  const [plan, setPlan] = useState(state.premium || copy.plan);
  const [stage, setStage] = useState(state.premium ? "owned" : "choose"); // choose | processing | success | owned
  const pop = () => dispatch({ type: "POP" });
  const selected = PLAN_MAP[plan];
  const purchase = () => {
    setStage("processing");
    later(() => {
      dispatch({ type: "PURCHASE", plan });
      setStage("success");
    }, 1600);
  };

  if (stage === "success" || stage === "owned") {
    const success = stage === "success";
    return (
      <div className={cx("relative h-full overflow-hidden text-center text-white", T.gradientHero)}>
        <FloatingHearts count={success ? 18 : 8} />
        {!success && (
          <IconButton label="Close" variant="dark" className="absolute left-3 top-3 z-10" onClick={pop}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        )}
        <div className="spark-scroll relative flex h-full flex-col items-center overflow-y-auto px-6 py-16">
          <div className="spark-pop relative mt-auto flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white shadow-2xl">
            <Crown className="h-12 w-12 fill-amber-400 text-amber-500" aria-hidden="true" />
          </div>
          <h1 className="font-display relative mt-6 text-3xl font-semibold" role={success ? "status" : undefined}>
            {success ? `Welcome to Spark ${selected.name}` : `You're on Spark ${selected.name}`}
          </h1>
          <p className="relative mt-2 text-white">{success ? "Your upgrade is active. Here's what you unlocked:" : "Your membership includes:"}</p>
          <ul className="relative mt-6 w-full space-y-2 text-left">
            {unlockedFeatures(plan).map((f) => (
              <li key={f} className="spark-rise flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 text-sm backdrop-blur">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          <div className="relative mb-auto mt-8 w-full space-y-3">
            {success ? (
              <Button
                variant="white"
                onClick={() => {
                  pop();
                  toast(`Spark ${selected.name} is active`, "success");
                }}
              >
                Start exploring
              </Button>
            ) : (
              <>
                <Button variant="white" onClick={() => setStage("choose")}>
                  Change plan
                </Button>
                <Button variant="outlineWhite" onClick={() => toast("Subscriptions are managed in your app store account", "info")}>
                  Manage subscription
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const columns = ["Free", ...PLANS.map((p) => p.name)];
  return (
    <div className="relative flex h-full flex-col bg-white">
      <div className="spark-scroll min-h-0 flex-1 overflow-y-auto">
        <div className={cx("relative overflow-hidden px-6 pb-8 pt-16 text-center text-white", T.gradientHero)}>
          <FloatingHearts count={8} />
          <IconButton label="Close" variant="dark" className="absolute left-3 top-3" onClick={pop}>
            <X className="h-5 w-5" aria-hidden="true" />
          </IconButton>
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <copy.icon className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="font-display relative mt-4 text-3xl font-semibold">{copy.title}</h1>
          <p className="relative mt-2 text-white">{copy.body}</p>
          {copy.timer && <RefreshTimer />}
        </div>

        <div className="px-4 pb-6 pt-6">
          <div role="radiogroup" aria-label="Choose a plan" className="grid grid-cols-3 gap-2">
            {PLANS.map((pl) => {
              const on = plan === pl.id;
              const [dollars, cents] = pl.price.toFixed(2).split(".");
              return (
                <button
                  key={pl.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={`${pl.name}, $${pl.price} per month${pl.popular ? ", most popular" : ""}`}
                  onClick={() => setPlan(pl.id)}
                  className={cx(
                    "relative flex flex-col items-center rounded-2xl border-2 px-2 pb-3 pt-5 text-center transition active:scale-95 cursor-pointer",
                    T.focus,
                    on ? "border-rose-600 bg-rose-50" : "border-stone-200 bg-white hover:border-stone-300"
                  )}
                >
                  {pl.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
                      Most popular
                    </span>
                  )}
                  <span className={cx("text-sm font-semibold", on ? "text-rose-700" : "text-stone-900")}>{pl.name}</span>
                  <span className="mt-2 text-2xl font-semibold text-stone-900">
                    ${dollars}
                    <span className="text-sm">.{cents}</span>
                  </span>
                  <span className="text-xs text-stone-500">per month</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-sm text-stone-600">{selected.note}</p>

          <h2 className="mt-8 text-sm font-semibold text-stone-900">Compare plans</h2>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200">
                <th scope="col" className="py-2 text-left text-xs font-normal text-stone-500">
                  Feature
                </th>
                {columns.map((c, i) => (
                  <th
                    key={c}
                    scope="col"
                    className={cx("w-14 py-2 text-center text-xs font-semibold", i > 0 && PLANS[i - 1].id === plan ? "rounded-t-xl bg-rose-50 text-rose-700" : "text-stone-500")}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {FEATURES.map(([label, ...vals]) => (
                <tr key={label}>
                  <th scope="row" className="py-3 pr-2 text-left font-normal text-stone-800">
                    {label}
                  </th>
                  {vals.map((v, i) => (
                    <td key={i} className={cx("py-3 text-center", i > 0 && PLANS[i - 1].id === plan && "bg-rose-50")}>
                      {v === true ? (
                        <Check role="img" aria-label="Included" className="mx-auto h-5 w-5 text-emerald-600" />
                      ) : v === false ? (
                        <Minus role="img" aria-label="Not included" className="mx-auto h-4 w-4 text-stone-300" />
                      ) : v === "Unlimited" ? (
                        <span className="text-base font-semibold text-stone-900" aria-label="Unlimited">
                          ∞
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-stone-900">{v}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="shrink-0 border-t border-stone-100 bg-white px-4 pb-4 pt-3">
        <Button onClick={purchase} loading={stage === "processing"}>
          {stage === "processing" ? "Processing payment" : `Get ${selected.name} for $${selected.price}/month`}
        </Button>
        <div className="mt-1 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => toast("No previous purchases found", "info")}>
            Restore purchases
          </Button>
          <Button variant="ghost" size="sm" onClick={pop}>
            Not now
          </Button>
        </div>
        <p className="text-center text-xs text-stone-500">Prototype only. No real payment is taken. Cancel anytime.</p>
      </div>
    </div>
  );
}

/* ============================================================================
   13. APP SHELL
   ========================================================================== */

const TAB_SCREENS = {
  discover: DiscoverScreen,
  likes: LikesScreen,
  messages: MessagesScreen,
  profile: ProfileScreen,
};

const STACK_SCREENS = {
  profile: ProfileDetailScreen,
  chat: ChatScreen,
  editProfile: EditProfileScreen,
  settings: SettingsScreen,
  paywall: PaywallScreen,
  verify: VerificationFlow,
  info: InfoPage,
};

const SPARK_CSS = `
@keyframes spark-slide-in { from { transform: translateX(100%); } to { transform: none; } }
@keyframes spark-slide-up { from { transform: translateY(100%); } to { transform: none; } }
@keyframes spark-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes spark-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes spark-step-fwd { from { opacity: 0; transform: translateX(32px); } to { opacity: 1; transform: none; } }
@keyframes spark-step-back { from { opacity: 0; transform: translateX(-32px); } to { opacity: 1; transform: none; } }
@keyframes spark-pop { 0% { opacity: 0; transform: scale(.6); } 60% { opacity: 1; transform: scale(1.06); } 100% { opacity: 1; transform: none; } }
@keyframes spark-drop { from { opacity: 0; transform: translateY(-16px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes spark-shake { 10%, 90% { transform: translateX(-1px); } 20%, 80% { transform: translateX(3px); } 30%, 50%, 70% { transform: translateX(-6px); } 40%, 60% { transform: translateX(6px); } 100% { transform: none; } }
@keyframes spark-float { 0% { opacity: 0; transform: translateY(0) scale(.7); } 15% { opacity: 1; } 100% { opacity: 0; transform: translateY(-900px) scale(1.1); } }
@keyframes spark-left-in { from { opacity: 0; transform: translateX(-260px) rotate(-30deg); } to { opacity: 1; transform: translateX(-58px) rotate(-8deg); } }
@keyframes spark-right-in { from { opacity: 0; transform: translateX(260px) rotate(30deg); } to { opacity: 1; transform: translateX(58px) rotate(8deg); } }
@keyframes spark-typing { 0%, 60%, 100% { opacity: .35; transform: translateY(0); } 30% { opacity: 1; transform: translateY(-4px); } }
@keyframes spark-scan { 0%, 100% { top: 12%; } 50% { top: 86%; } }
@keyframes spark-ring { 0% { opacity: .8; transform: scale(.85); } 100% { opacity: 0; transform: scale(1.6); } }
@keyframes spark-flash { from { opacity: 1; } to { opacity: 0; } }

.spark-slide-in { animation: spark-slide-in .34s cubic-bezier(.22,.9,.3,1) both; }
.spark-slide-up { animation: spark-slide-up .36s cubic-bezier(.22,.9,.3,1) both; }
.spark-fade-in { animation: spark-fade-in .25s ease-out both; }
.spark-rise { animation: spark-rise .45s cubic-bezier(.22,.9,.3,1) both; }
.spark-step-fwd { animation: spark-step-fwd .32s cubic-bezier(.22,.9,.3,1) both; }
.spark-step-back { animation: spark-step-back .32s cubic-bezier(.22,.9,.3,1) both; }
.spark-pop { animation: spark-pop .5s cubic-bezier(.34,1.56,.64,1) both; }
.spark-drop { animation: spark-drop .3s cubic-bezier(.22,.9,.3,1) both; }
.spark-shake { animation: spark-shake .45s both; }
.spark-float { animation: spark-float 6s linear infinite both; }
.spark-left-in { animation: spark-left-in .7s cubic-bezier(.34,1.3,.64,1) both; }
.spark-right-in { animation: spark-right-in .7s cubic-bezier(.34,1.3,.64,1) both; }
.spark-typing-dot { animation: spark-typing 1.2s ease-in-out infinite; }
.spark-scan-line { animation: spark-scan 2.4s ease-in-out infinite; }
.spark-ring { animation: spark-ring 2s ease-out infinite; }
.spark-flash { animation: spark-flash .45s ease-out both; }
@keyframes spark-aurora { 0% { transform: translate(0,0) scale(1); } 33% { transform: translate(8%,-6%) scale(1.15); } 66% { transform: translate(-6%,8%) scale(.95); } 100% { transform: translate(0,0) scale(1); } }
@keyframes spark-bob { 0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); } 50% { transform: translateY(-10px) rotate(var(--r, 0deg)); } }
@keyframes spark-shine { from { transform: translateX(-120%) skewX(-20deg); } to { transform: translateX(220%) skewX(-20deg); } }
@keyframes spark-confetti { 0% { opacity: 1; transform: translate(0,0) rotate(0); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--rot)); } }
.spark-aurora { animation: spark-aurora 18s ease-in-out infinite; }
.spark-bob { animation: spark-bob 5s ease-in-out infinite; }
.spark-shine { position: relative; overflow: hidden; }
.spark-shine::after { content: ""; position: absolute; inset: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); animation: spark-shine 3.2s ease-in-out infinite; pointer-events: none; }
.spark-confetti { animation: spark-confetti 1.4s cubic-bezier(.15,.7,.3,1) both; }
.spark-delay-1 { animation-delay: .15s; }
.spark-delay-2 { animation-delay: .3s; }
.spark-delay-3 { animation-delay: .5s; }

.spark-device { width: 100%; height: 100vh; height: 100dvh; }
@media (min-width: 640px) {
  .spark-device {
    width: 390px; height: 844px; max-height: calc(100vh - 48px); border-radius: 54px;
    box-shadow:
      0 0 0 10px #1c1917,
      0 0 0 11px #57534e,
      0 0 0 13px #0c0a09,
      0 50px 100px -20px rgba(136, 19, 55, .45),
      0 30px 60px -30px rgba(0, 0, 0, .6);
  }
}
.spark-scroll { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.spark-scroll::-webkit-scrollbar { display: none; }
.spark-root summary::-webkit-details-marker { display: none; }

@media (prefers-reduced-motion: reduce) {
  .spark-root *, .spark-root *::before, .spark-root *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;

function StatusBar() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const onColor =
    (state.phase === "onboarding" && (state.onboarding.step === 0 || state.onboarding.finishing)) ||
    (state.phase === "app" && (!!state.match || top?.screen === "paywall"));
  return (
    <div
      aria-hidden="true"
      className={cx(
        "relative hidden h-12 shrink-0 items-center justify-between px-9 pt-1 text-sm font-semibold transition-colors sm:flex",
        state.statusTone === "dark" ? "bg-stone-950 text-white" : onColor ? "bg-rose-600 text-white" : "bg-white text-stone-900"
      )}
    >
      <span>9:41</span>
      <span className="absolute left-1/2 top-2.5 h-[30px] w-[118px] -translate-x-1/2 rounded-full bg-black" />

      <span className="flex items-center gap-1.5">
        <Signal className="h-4 w-4" />
        <Wifi className="h-4 w-4" />
        <BatteryFull className="h-5 w-5" />
      </span>
    </div>
  );
}

const DEMO_TIPS = [
  "Tap the wand icon during sign-up to fill in sample answers",
  "Any 6-digit code works. 000000 shows the error state",
  "Like Maya, Priya, Aisha, Kenji or Marcus to get a match",
  "Drag cards left, right or up, or use the buttons",
  "Free plan: 8 likes a day, then the paywall appears",
  "Send a chat message to see typing and auto-replies",
];

function PrototypeNotes() {
  const { dispatch, toast } = useStore();
  return (
    <aside className="relative mr-20 hidden w-80 shrink-0 lg:block" aria-label="About this prototype">
      <div className="flex items-center gap-3">
        <span className={cx("flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg shadow-rose-600/30", T.gradient)}>
          <Flame className="h-7 w-7 fill-white text-white" aria-hidden="true" />
        </span>
        <span className="font-display text-4xl font-semibold text-stone-900">spark</span>
      </div>
      <p className="font-display mt-6 text-3xl leading-tight text-stone-900">
        Date with <em className="bg-gradient-to-r from-rose-600 to-orange-500 bg-clip-text text-transparent">intention.</em>
      </p>
      <p className="mt-3 text-stone-600">An interactive dating app prototype. Everything runs in your browser with mock data, so click around freely.</p>
      <div className="mt-8 rounded-3xl bg-white/60 p-5 shadow-sm ring-1 ring-white backdrop-blur-xl">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-rose-600">Try this</h2>
        <ul className="mt-3 space-y-3 text-sm text-stone-700">
          {DEMO_TIPS.map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-[11px] font-semibold text-rose-700">
                {i + 1}
              </span>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-8 flex flex-col gap-2">
        <Button
          size="md"
          onClick={() => {
            dispatch({ type: "DEMO_SKIP" });
            toast("Signed in as Alex with sample data", "success");
          }}
        >
          Skip to the app
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="md"
          onClick={() => {
            dispatch({ type: "RESET_ALL" });
            toast("Prototype reset", "info");
          }}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset prototype
        </Button>
      </div>
    </aside>
  );
}

function AppRouter() {
  const { state } = useStore();
  return (
    <div key={state.phase} className="spark-fade-in h-full">
      {state.phase === "app" ? <MainApp /> : <OnboardingFlow />}
    </div>
  );
}

export default function SparkApp() {
  return (
    <StoreProvider>
      <style>{SPARK_CSS}</style>
      <div className="spark-root relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#fbf7f4] font-sans text-stone-900 antialiased sm:p-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block">
          <div className="spark-aurora absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] rounded-full bg-rose-300/40 blur-[120px]" />
          <div className="spark-aurora absolute -bottom-[25%] -right-[10%] h-[55vmax] w-[55vmax] rounded-full bg-orange-200/60 blur-[120px]" style={{ animationDelay: "-6s" }} />
          <div className="spark-aurora absolute left-[40%] top-[30%] h-[35vmax] w-[35vmax] rounded-full bg-violet-200/40 blur-[120px]" style={{ animationDelay: "-12s" }} />
          <div className="spark-grain absolute inset-0 opacity-60" />
        </div>
        <PrototypeNotes />
        <div className="spark-device relative flex shrink-0 flex-col overflow-hidden bg-white">
          <StatusBar />
          <main className="relative min-h-0 flex-1">
            <AppRouter />
            <ToastHost />
          </main>
        </div>
      </div>
    </StoreProvider>
  );
}
