export interface Article {
  slug: string;
  category: "planning" | "testing" | "essays" | "activities" | "costs" | "international" | "parents";
  title: string;
  description: string;
  minutes: number;
  takeaways: string[];
  sections: { heading: string; paragraphs: string[]; list?: string[] }[];
  /** Official pages a reader should check; facts that change are linked rather than restated. */
  sources: { label: string; url: string }[];
}

const articles: Article[] = [
  {
    slug: "four-year-timeline",
    category: "planning",
    title: "The four-year timeline, without the panic",
    description: "What actually matters in each year of high school, and what can safely wait.",
    minutes: 7,
    takeaways: ["Grades and course choices matter from ninth grade; everything else can start small.", "Junior year carries the most weight. Protect it.", "The summer before senior year is for essays, not for starting from zero."],
    sections: [
      { heading: "Ninth grade: build the base", paragraphs: ["Nobody needs an application strategy at fourteen. What you need is a good start: solid grades, a sensible course sequence and a few activities you tried because they looked interesting.", "The most valuable habit this year is unglamorous. Keep a simple running record of what you do, with dates and rough hours. Three years from now you'll be asked to list it all, and memory is unreliable."] },
      { heading: "Tenth grade: narrow and deepen", paragraphs: ["By now you know which activities you look forward to and which you endure. Drop the second kind. Use the time to take on more responsibility in what remains, or to start something small of your own.", "It's also a good year to take one practice SAT and one practice ACT under timed conditions. You're not preparing yet; you're finding out which test suits you and how far you are from where you'd like to be."] },
      { heading: "Eleventh grade: the year that counts most", paragraphs: ["Junior-year grades are the last full year a college sees before deciding. Schedule the hardest courses you can do well in, then defend your study time.", "Aim to take your first official test by winter or early spring so there's room for a second attempt. In spring, ask two teachers who know you well for recommendations, and start a draft college list that includes colleges you're likely to get into and can afford."] },
      { heading: "The summer before senior year", paragraphs: ["Write your personal statement now. It takes several drafts and it's far easier without homework competing for attention. Finalize your list and note each college's essays and requirements in one document."] },
      { heading: "Twelfth grade: execute", paragraphs: ["Early applications are typically due in the autumn and regular ones around the turn of the year, but dates vary by college and change, so check each one. Financial aid forms have their own deadlines, sometimes earlier than you'd expect.", "Keep your grades up. Offers are conditional on finishing the year the way you started it."] },
    ],
    sources: [
      { label: "Common App: first-year application guide", url: "https://www.commonapp.org/apply/first-year-students" },
      { label: "Federal Student Aid: applying for aid", url: "https://studentaid.gov/h/apply-for-aid/fafsa" },
    ],
  },
  {
    slug: "sat-or-act",
    category: "testing",
    title: "SAT or ACT? How to choose, and how to prepare",
    description: "Colleges that consider scores accept either test. Here's a simple way to pick one and a study method that works.",
    minutes: 6,
    takeaways: ["Take one timed official practice test of each, then commit to the one that suits you.", "Improvement comes from reviewing errors, not from volume.", "Check every college's current testing policy on its own website."],
    sections: [
      { heading: "They're more alike than different", paragraphs: ["Both tests measure reading, writing and math skills you've been building for years, and colleges that consider scores accept either without preference. The SAT is taken digitally and adapts in difficulty as you go. The ACT has been shortened and its science section made optional. Formats change, so read the current description on each test maker's site before you start."] },
      { heading: "Choosing between them", paragraphs: ["Don't choose by reputation. Take one full official practice test of each under real timing, a week apart. Compare the results using an official concordance table, and notice which one felt more natural. Most students have a mild preference; a few have a strong one.", "Then commit. Preparing for two tests at once is the most common way to waste a semester."] },
      { heading: "A study method that works", paragraphs: ["Use official practice material. After every timed section, review each wrong answer and each lucky guess, and write down why you missed it: a content gap, a misread question, a careless slip or running out of time. This error log is the entire point. Patterns appear within a couple of weeks, and those patterns tell you what to study.", "Eight to twelve weeks of steady work, a few hours a week, beats a frantic month."], list: ["Diagnose with a full official test", "Review every error and log its cause", "Drill the two or three most common causes", "Take another full test and repeat"] },
      { heading: "Should you submit your score?", paragraphs: ["Policies differ: some colleges require scores, some consider them if submitted, and a few don't look at them at all. Policies have also been changing from year to year. Check each college's admissions page, and compare your score with the middle 50% range it publishes. Our College Explorer shows the most recent federally reported ranges."] },
    ],
    sources: [
      { label: "College Board: the SAT", url: "https://satsuite.collegeboard.org/sat" },
      { label: "ACT: the ACT test", url: "https://www.act.org/content/act/en/products-and-services/the-act.html" },
      { label: "College Board: free official practice", url: "https://satsuite.collegeboard.org/practice" },
    ],
  },
  {
    slug: "personal-statement",
    category: "essays",
    title: "Writing a personal statement that sounds like you",
    description: "The essay isn't a résumé in paragraphs. It's the one place a reader hears your voice.",
    minutes: 8,
    takeaways: ["Choose a topic that shows how you think, not the most impressive thing you've done.", "Small, specific moments beat grand summaries.", "Your own words, start to finish. That is both the rule and the point."],
    sections: [
      { heading: "What the essay is for", paragraphs: ["A reader already has your grades, courses, activities and recommendations. The personal statement answers a different question: what is this person like? What do they notice, care about, find funny or hard?", "That's why the best essays are often about ordinary things. A shift at a restaurant, a failed experiment, a conversation in a car. The subject is a vehicle. You are the topic."] },
      { heading: "Finding a topic", paragraphs: ["Start by collecting, not choosing. List moments when you changed your mind, kept going when it would have been easier to stop, taught someone something, or felt out of place. List things you do that nobody asked you to do.", "Then test each idea: could only you have written this? If a thousand other applicants could tell the same story with the names changed, look for the angle that's yours."] },
      { heading: "Drafting", paragraphs: ["Write the first draft fast and too long. Open in the middle of a specific moment rather than with a general statement about life. Spend more words on what you thought and did than on what happened to you.", "Then cut. Expect to lose a good part of the first draft; that is normal."], list: ["Open with a concrete scene", "Show a real change in thinking", "Cut every sentence that could appear in anyone's essay", "End on something specific, not a moral"] },
      { heading: "Getting feedback the right way", paragraphs: ["Ask readers what they learned about you and where they got bored. Don't let anyone rewrite your sentences. An essay edited into polished adult prose stops sounding like a seventeen-year-old, and experienced readers notice.", "Colleges require the essay to be your own work. That includes help from tutors, parents and AI tools: advice is fine, authorship is not."] },
      { heading: "Common mistakes", paragraphs: ["Listing achievements already in the application. Writing what you think a college wants to hear. Choosing a dramatic topic you haven't really reflected on. Using a thesaurus. Trying to cover your whole life in one page."] },
    ],
    sources: [{ label: "Common App: essay prompts", url: "https://www.commonapp.org/apply/essay-prompts" }],
  },
  {
    slug: "extracurricular-depth",
    category: "activities",
    title: "Extracurriculars: why depth beats breadth",
    description: "Colleges aren't counting clubs. They're looking for evidence of initiative, commitment and effect on other people.",
    minutes: 6,
    takeaways: ["Two or three sustained commitments are stronger than ten memberships.", "Jobs and family responsibilities count.", "Never inflate. Real and modest beats grand and hollow."],
    sections: [
      { heading: "What readers look for", paragraphs: ["An activities list is read for three things: how long you stayed, how much responsibility you took, and whether anything changed because you were there. A student who spent three years building one program has more to show than one who joined a new club every term."] },
      { heading: "What counts", paragraphs: ["Far more than clubs. A part-time job, looking after siblings, translating for your family, a self-taught skill, a small business, a long-running personal project. Applications give you space to explain these, and readers value them because they show maturity."] },
      { heading: "How to go deeper", paragraphs: ["Pick the thing you'd keep doing even if it didn't appear on an application. Then ask what the next level of responsibility looks like. Could you teach newer members? Fix something that's broken? Extend it to people it doesn't reach yet? Measure what you do so you can describe it honestly later."], list: ["Stay with it for years, not months", "Take on a role with real responsibility", "Start something that fills a real need", "Keep numbers: people reached, hours, money raised"] },
      { heading: "What to avoid", paragraphs: ["Founding an organization that exists only on paper. Paying for a program because it sounds prestigious. Exaggerating hours or titles. These are easier to spot than students think, and misrepresentation can cost an offer of admission."] },
    ],
    sources: [{ label: "Common App: first-year application guide", url: "https://www.commonapp.org/apply/first-year-students" }],
  },
  {
    slug: "balanced-college-list",
    category: "planning",
    title: "How to build a balanced college list",
    description: "A good list has colleges at every level of selectivity that you'd be glad to attend and can afford.",
    minutes: 7,
    takeaways: ["At very selective colleges, most well-qualified applicants are turned away. Treat them all as reaches.", "Choose likely colleges as carefully as dream colleges.", "Put cost into the list from the start."],
    sections: [
      { heading: "Start with fit, not rank", paragraphs: ["Before looking at any list, write down what matters: fields you might study, size, setting, distance from home, cost, and the kind of people you want around you. Rankings measure things that may have little to do with your four years."] },
      { heading: "Reach, target, likely", paragraphs: ["A reach is a college where admission is uncertain for nearly everyone, or where your record sits below its typical range. A target is one where your record matches most admitted students. A likely is one where your record is clearly above the typical range and the admit rate is reasonably high.", "When a college admits fewer than one in five applicants, treat it as a reach no matter how strong you are. There are simply more qualified applicants than places."], list: ["2–4 reaches", "3–5 targets", "2–3 likelies you would genuinely attend"] },
      { heading: "Use real data", paragraphs: ["Look up each college's admit rate and the middle 50% of test scores for enrolled students. The U.S. Department of Education publishes both, and our College Explorer presents them with the year attached. Remember these describe everyone; they aren't a forecast for you."] },
      { heading: "Check the price before you fall in love", paragraphs: ["Run each college's net price calculator with your family. The result is an estimate, but it's far closer to what you'd pay than the published cost. A list with no affordable option is not a balanced list."] },
      { heading: "Early plans", paragraphs: ["Early Decision is binding: if admitted, you're committed to attend, so only use it for a clear first choice whose cost you've checked. Early Action is not binding. Some colleges have restrictive versions with their own rules, so read each policy carefully."] },
    ],
    sources: [
      { label: "U.S. Department of Education: College Scorecard", url: "https://collegescorecard.ed.gov/" },
      { label: "NACAC: guide to the college admission process", url: "https://www.nacacnet.org/" },
    ],
  },
  {
    slug: "sticker-price-vs-net-price",
    category: "costs",
    title: "Sticker price vs. net price: what college really costs",
    description: "The number on a college's website is rarely what a family pays. Here's how to find the number that matters.",
    minutes: 6,
    takeaways: ["Net price is cost of attendance minus grants and scholarships.", "Colleges that take part in federal student aid must offer a net price calculator. Use it.", "Aid for international students follows different, usually tighter, rules."],
    sections: [
      { heading: "Two very different numbers", paragraphs: ["Cost of attendance is a college's full annual budget: tuition, fees, housing, food, books and personal expenses. Net price is what remains after grants and scholarships, which don't have to be repaid. At many private universities with large endowments, families with modest incomes pay a small fraction of the published cost."] },
      { heading: "Need-based and merit aid", paragraphs: ["Need-based aid depends on your family's finances. Merit aid rewards achievement regardless of need. Many of the most selective colleges offer only need-based aid, while others use merit scholarships to attract strong students. Knowing which kind a college offers tells you what to expect."] },
      { heading: "How to estimate your own price", paragraphs: ["Use the net price calculator on each college's website. You'll need recent tax and income information, and about fifteen minutes. Do it for every college on your list before applying, not after."], list: ["Find the calculator on the college's financial aid page", "Enter real figures, not guesses", "Save the result with the date", "Compare colleges on net price, not sticker price"] },
      { heading: "The forms", paragraphs: ["U.S. citizens and eligible non-citizens apply for federal aid with the FAFSA. Many private colleges also ask for the CSS Profile. Each has its own opening date and deadlines, and colleges set their own priority dates. Check the official sites each year."] },
      { heading: "A note for international families", paragraphs: ["International students aren't eligible for U.S. federal aid, and many colleges consider ability to pay when reviewing international applications. A small number meet full need for international students. Policies vary widely, so read each college's international financial aid page."] },
      { heading: "What we can't do", paragraphs: ["We can help you understand the process and find the right calculators. We aren't financial advisers and can't advise on taxes, loans or completing aid forms."] },
    ],
    sources: [
      { label: "Federal Student Aid: how aid is calculated", url: "https://studentaid.gov/complete-aid-process/how-calculated" },
      { label: "College Board: CSS Profile", url: "https://cssprofile.collegeboard.org/" },
      { label: "U.S. Department of Education: net price calculator center", url: "https://collegecost.ed.gov/net-price" },
    ],
  },
  {
    slug: "us-admissions-for-international-families",
    category: "international",
    title: "U.S. admissions for international families: a plain-language primer",
    description: "If you grew up with exam-based university entry, the American system works on different logic. Here's the logic.",
    minutes: 8,
    takeaways: ["There is no single entrance exam. Applications are read as a whole.", "Requirements differ by college. Always read the international applicant page.", "Plan for cost early; aid for international students is limited."],
    sections: [
      { heading: "Holistic review", paragraphs: ["Selective U.S. colleges read each application in full: four years of grades, the difficulty of courses, essays, activities, teacher recommendations and sometimes test scores. No single element decides the outcome, and a perfect exam score doesn't secure a place.", "This can feel subjective. It helps to see it from the college's side: they are assembling a community, and they want evidence of how a student thinks and what they contribute, not only how they score."] },
      { heading: "Your curriculum in context", paragraphs: ["Colleges evaluate students within their own system, whether that's the IB Diploma, A-Levels or a national curriculum. They receive a profile of your school and understand predicted grades. What they look for is that you took a demanding path among those available to you and did well."] },
      { heading: "Tests", paragraphs: ["Some colleges require the SAT or ACT, some make it optional, and some don't consider it. Most also require proof of English proficiency from applicants whose schooling wasn't in English, and accept several different tests. Each college states its own rules and minimums."] },
      { heading: "Activities and essays", paragraphs: ["What you do outside class is part of the evaluation. This isn't about collecting certificates. Readers want to see sustained interest and initiative. The personal essay is equally unfamiliar to many families: it's a first-person story in the student's own voice, not an academic composition."] },
      { heading: "Timeline", paragraphs: ["Applications are submitted in the final year of secondary school, usually between autumn and early January, for entry the following autumn. Preparation ideally starts two years earlier. Exam sessions and school calendars outside the U.S. often don't align neatly, so map the dates early."] },
      { heading: "Cost and visas", paragraphs: ["Budget realistically and read each college's policy on aid for international students before applying. After admission, the college's international office guides students through the visa process. For authoritative information use official sources: EducationUSA, run by the U.S. Department of State, offers free advising in most countries."] },
    ],
    sources: [
      { label: "EducationUSA: your five steps to U.S. study", url: "https://educationusa.state.gov/your-5-steps-us-study" },
      { label: "U.S. Department of State: student visas", url: "https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html" },
    ],
  },
  {
    slug: "parents-how-to-help",
    category: "parents",
    title: "For parents: how to help without taking over",
    description: "Your support matters more than any consultant's. Here's where it helps most, and where to step back.",
    minutes: 5,
    takeaways: ["Own the logistics and the money conversation; leave the voice and the choices to your child.", "Ask questions rather than give answers.", "Agree on one check-in a week, and keep the rest of the week free of college talk."],
    sections: [
      { heading: "Where parents are irreplaceable", paragraphs: ["Three areas: honesty about money, help with logistics, and calm. Tell your child early what the family can afford. Help keep track of forms and dates. And be the one person in their life who is not adding pressure."] },
      { heading: "Where to step back", paragraphs: ["The essays must be the student's own, in substance and in voice. The list should be theirs too, within the limits you've set together. An application assembled by adults reads that way, and more importantly, it teaches a seventeen-year-old that they can't be trusted with their own future."] },
      { heading: "A weekly check-in", paragraphs: ["Constant reminders damage relationships and don't speed anything up. Agree on one set time each week to talk about college: fifteen minutes, with a list. Outside that slot, the subject is closed unless your child raises it."], list: ["What did you finish this week?", "What's next, and when?", "Is there anything you need from me?"] },
      { heading: "Choosing outside help", paragraphs: ["If you bring in a mentor or counselor, ask plain questions. Who exactly will work with my child? What will they produce? How will I know it's working? What does it cost in total? Be wary of anyone who guarantees admission, offers to write essays or pressures you to decide on the spot."] },
    ],
    sources: [{ label: "NACAC: resources for families", url: "https://www.nacacnet.org/" }],
  },
];

export const resources = {
  page: {
    metaTitle: "Resources",
    metaDescription: "Clear, honest guides to U.S. college admissions: timelines, testing, essays, activities, college lists, costs and advice for international families and parents.",
    eyebrow: "Resources",
    title: "Straight answers, written by people who just did this.",
    body: "No sign-up needed. Where rules or dates change from year to year, we link to the official source instead of repeating a number that may go stale.",
    categories: { planning: "Planning", testing: "Testing", essays: "Essays", activities: "Activities", costs: "Costs", international: "International", parents: "Parents" },
    minutes: "{n} min read",
    byline: "By the Trailmark team",
    takeaways: "Key points",
    sources: "Official sources to check",
    sourcesNote: "Requirements, formats and dates change. Confirm anything important on the official site before relying on it.",
    more: "Keep reading",
    all: "All resources",
    educational: "This guide is general educational information, not individual advice.",
  },
  articles,
};
