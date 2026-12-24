export const FAQS: { group: string; items: { q: string; a: string }[] }[] = [
  { group: "Getting started", items: [
    { q: "Do I need an account to try FlowSync?", a: "No. Open the app and a sample workspace is ready. You can edit it, empty it or build your own from scratch." },
    { q: "What does a line show me?", a: "One project from its start date to its deadline. The solid part is behind you, the pale part is ahead, and each ring is a stop: a result the team agreed to reach by a certain day." },
    { q: "How many stops should a project have?", a: "Two to five works well. If you need more, the project is probably two projects." },
    { q: "Can I use it without project lines?", a: "Yes. Tasks, the board and the calendar work on their own. Lines are built from the dates you already set, so they cost no extra work." },
  ] },
  { group: "Your data", items: [
    { q: "Where is my work saved?", a: "In this browser, using local storage. Nothing leaves your device, and other browsers or devices will not see your changes." },
    { q: "Can I get my data out?", a: "Yes. Settings has a button that downloads the whole workspace as a JSON file." },
    { q: "What happens if I clear my browser data?", a: "The workspace goes with it, and the sample workspace returns on your next visit. Download a copy first if you want to keep your changes." },
  ] },
  { group: "Working with a team", items: [
    { q: "Can several people work in the same workspace?", a: "Not in this version. FlowSync is a frontend concept without a server, so each browser has its own workspace. You can still assign work, invite people and see how it would feel." },
    { q: "Do invitations send an email?", a: "No. The person appears on your team page as invited, and you can mark them as joined." },
    { q: "Who can change access levels?", a: "Owners and admins would. In this concept you are the owner, so you can change everyone except yourself." },
  ] },
  { group: "Plans", items: [
    { q: "Will I be charged if I pick a plan?", a: "No. There is no payment step. Choosing a plan only changes the plan shown in your settings." },
    { q: "Do guests count as seats?", a: "On the Free plan they do. On Pro and Business, guests are free on any project." },
    { q: "What is the difference between monthly and yearly?", a: "Yearly prices are lower per person per month. You can switch between them on the pricing page to compare." },
  ] },
];

export const QUOTES = [
  { quote: "Our Monday meeting used to be forty minutes of people reading lists aloud. Now we look at the lines, talk about the one that slipped, and we're done.", name: "Hannah Brandt", role: "Studio director, Fernweh Studio", color: "l2" },
  { quote: "Clients ask \"where are we?\" I send them one picture. It shows what's behind us, what's next and when.", name: "Kofi Mensah", role: "Freelance producer", color: "l3" },
  { quote: "The missed stop turns red before anyone has to admit it's late. That changed how early we talk about problems.", name: "Ines Moreau", role: "Head of delivery, Atelier Nord", color: "l1" },
] as const;

export interface Post { slug: string; title: string; summary: string; topic: "Planning" | "Teamwork" | "Product"; date: string; minutes: number; seed: number; body: { h?: string; p?: string; list?: string[] }[] }
export const POSTS: Post[] = [
  { slug: "why-we-draw-projects-as-lines", title: "Why we draw projects as lines", summary: "Lists are good at holding things. They are bad at showing where those things are going.", topic: "Product", date: "2026-12-08", minutes: 4, seed: 1, body: [
    { p: "Open any project tool and you will find a list. Lists are honest and flexible, and they hold everything you put in them. They also have a blind spot: a list of forty tasks looks the same on day three as it does the week before launch." },
    { p: "What people want to know is rarely \"what is on the list\". They want to know whether the thing they care about will arrive, and when." },
    { h: "What transit maps get right", p: "A transit map throws away almost everything. Streets, distances and buildings are gone. What remains is the order of the stops, where the lines meet and where you are now. That is enough to make a decision." },
    { p: "Projects have the same shape. There is a start, a handful of results you need to reach on the way, and an end. Everything else is detail that matters to the person doing it, on the day they do it." },
    { h: "Three rules for a useful line" },
    { list: ["A stop is a result, not an activity. \"Design complete\" is a stop. \"Work on design\" is not.", "Every stop has a date. A stop without a date is a wish.", "Two to five stops per line. More than that and people stop looking."] },
    { h: "What changes when you see it", p: "The most useful part of the line is the gap between today and the next stop. A short gap with open work is a conversation worth having now. A long gap is permission to leave people alone." },
    { p: "Lists still matter. Each line in FlowSync opens into its tasks. But the line comes first, because the question it answers comes first." },
  ] },
  { slug: "a-better-monday-meeting", title: "A better Monday meeting in fifteen minutes", summary: "Replace the round of updates with three questions and one shared picture.", topic: "Teamwork", date: "2026-11-24", minutes: 3, seed: 2, body: [
    { p: "Most status meetings exist because nobody can see the status. If everyone can, the meeting has a different job: deciding what to do about it." },
    { h: "Before the meeting", p: "Each project lead takes two minutes to check that their stops are right. If a date has moved, they move it. No slides and no written report." },
    { h: "Three questions" },
    { list: ["Which stop did we miss, and what does it affect?", "Which stop is closest, and is anything in its way?", "Who needs help from someone in this room?"] },
    { p: "That is the whole agenda. Projects that are on track are not discussed. This feels rude the first time and wonderful the second." },
    { h: "After the meeting", p: "Decisions become tasks with an owner and a date before anyone leaves. If a decision has no owner, it was a topic, and it can wait for next week." },
    { p: "Teams often worry they will lose something by skipping updates. Try it for a month. If someone misses the old meeting, bring it back." },
  ] },
  { slug: "how-to-write-a-task", title: "How to write a task someone else can finish", summary: "A good task answers three questions, so nobody has to ask them.", topic: "Planning", date: "2026-11-10", minutes: 3, seed: 3, body: [
    { p: "\"Homepage\" is not a task. Neither is \"look into the bug\". Both are notes to yourself, and they work only as long as you are the one reading them." },
    { h: "Start with a verb", p: "Write, check, move, decide, call. A verb tells the reader what kind of work this is before they reach the details. \"Check the sign-up form on small phones\" is a task." },
    { h: "Say what finished looks like", p: "One sentence is enough. \"Finished when the form works on the five phones in the test drawer.\" It prevents both stopping too early and polishing for ever." },
    { h: "Add only what cannot be guessed" },
    { list: ["The link to the file, not directions to the folder", "The constraint that is not obvious, such as a legal deadline", "The person to ask when it gets strange"] },
    { h: "Keep it under a day or two", p: "If a task takes longer than two days, it hides progress. Split it at the point where you would naturally show someone your work." },
  ] },
  { slug: "when-a-project-is-at-risk", title: "What to do in the first hour a project is at risk", summary: "Marking a project at risk should start something. Here is what.", topic: "Planning", date: "2026-10-27", minutes: 4, seed: 4, body: [
    { p: "Changing a status is easy to postpone, because it feels like admitting failure. It helps to see it as a request. \"At risk\" means \"I would like some help while help is still useful\"." },
    { h: "Minute 0 to 15: name the stop", p: "Projects are rarely late in general. One stop is late. Say which one, by how much, and what comes after it." },
    { h: "Minute 15 to 40: list the choices", p: "There are usually four, and most teams consider only the first." },
    { list: ["Move the date", "Do less before the date", "Move someone over to help, and accept what they leave behind", "Release in two parts"] },
    { h: "Minute 40 to 60: tell the people who depend on it", p: "Tell them what changed, what you chose and when they will hear from you again. Bad news with a plan is received far better than good news that later changes." },
    { p: "Then change the status, so nobody has to ask." },
  ] },
  { slug: "agencies-one-map-many-clients", title: "One map for many clients", summary: "How a small studio can see every client project without a planning department.", topic: "Teamwork", date: "2026-10-13", minutes: 3, seed: 5, body: [
    { p: "Studios do not struggle with one project. They struggle with the week when three projects need the same designer." },
    { h: "Give each client project a line", p: "Use the same few stops every time: brief agreed, first round, final round, handover. When the names match, you can compare projects at a glance." },
    { h: "Look down, not across", p: "Across a line you see one project. Look down through the coming two weeks and you see where stops pile up. That column is your real workload." },
    { h: "Invite the client as a guest", p: "Clients who can see the next stop send fewer emails asking about it. Share the project they are part of and nothing else." },
    { h: "Close lines properly", p: "Mark finished projects as done on the day of handover. A map full of nearly finished lines is as hard to read as a messy desk." },
  ] },
  { slug: "designing-for-the-second-week", title: "Designing for the second week", summary: "First impressions sell a tool. The second week decides whether people keep it.", topic: "Product", date: "2026-09-29", minutes: 4, seed: 6, body: [
    { p: "A new tool is always tidy on the first day. By the second week there are late tasks, abandoned filters and a project called \"Test 2\". That is the state we design for." },
    { h: "Empty states teach, full states calm", p: "An empty screen should offer the first step. A full one should answer one question before it shows you everything. In FlowSync the overview starts with four numbers and a map, then your next six tasks. The rest is one click away." },
    { h: "Mistakes should be cheap", p: "People tidy up only if tidying up is safe. Deleting a task, a project or a person asks first and then offers an undo, because the regret usually arrives a second after the click." },
    { h: "Colour has one job", p: "Every project keeps its colour everywhere: on the map, the board, the calendar and in search. After two weeks you stop reading the labels. Because not everyone sees colour the same way, the name is always there too." },
    { h: "Speed is a feature you feel", p: "Press the slash key and start typing. Press N for a new task. These are small things that add up to a tool you do not have to think about." },
  ] },
];
export const longDay = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
