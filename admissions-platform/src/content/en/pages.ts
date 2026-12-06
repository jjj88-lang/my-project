import type { PageContent } from "../types";

const about: PageContent = {
  metaTitle: "About us",
  metaDescription: "Why three Cornell students started an admissions mentorship service, what we believe, and what we will never do.",
  eyebrow: "About",
  title: "The help we wished we'd had, built for the students coming next.",
  body: "Proxima was started in 2026 by three first-year Cornell students. The name is Latin for nearest: we think the most useful guide is often the person closest to where you are.",
  blocks: [
    {
      kind: "prose",
      eyebrow: "Why we started",
      title: "The best advice we got came from people one step ahead.",
      paragraphs: [
        "When we were applying, each of us had a different version of the same experience. The official guidance was general. The expensive guidance was out of reach or out of date. And the advice that actually changed what we did came from a student a year or two older who said: here is what I did, here is what I'd do differently, here is what nobody tells you.",
        "That kind of help shouldn't depend on happening to know the right older student. So we organized it: a clear method, written plans, honest reporting to parents, and prices a family can read on a website.",
        "We're also realistic about what we are. We are students, not former admissions officers. We've been through one cycle, our own. We think that perspective is valuable precisely because it's fresh, and we'll always be straightforward about its limits.",
      ],
    },
    {
      kind: "points",
      eyebrow: "What we believe",
      title: "Five commitments.",
      style: "numbered",
      tone: "paper-2",
      items: [
        { title: "The student does the work", body: "We coach, question and give feedback. We never write essays, invent activities or submit anything on a student's behalf." },
        { title: "Real interests beat manufactured ones", body: "We help students go deeper in what they genuinely care about, not collect credentials they think colleges want." },
        { title: "Honesty over reassurance", body: "If a college list is unrealistic or an essay isn't working, we say so, kindly and early." },
        { title: "Parents deserve visibility", body: "You'll always know what we're doing and why, without us breaking your child's trust." },
        { title: "No promises we can't keep", body: "We don't guarantee admissions or score increases. We guarantee effort, structure and candor." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Where we're going",
      title: "Small on purpose, for now.",
      body: "Our long-term aim is to make near-peer admissions mentorship available to students everywhere. Today we're three founders taking on a limited number of families so that each one gets real attention.",
      style: "columns",
      items: [
        { title: "Today", body: "Founder-led mentorship, test prep and essay coaching, in English and Korean." },
        { title: "Next", body: "Carefully selected mentors from other universities, trained in our method and code of conduct." },
        { title: "Later", body: "Group programs, workshops and tools that bring the cost down further." },
      ],
    },
    {
      kind: "note",
      title: "Independent, and clear about it",
      body: "Proxima is an independent business. It is not affiliated with, sponsored by or endorsed by Cornell University or any other institution. We mention Cornell only because it is where we study.",
    },
  ],
};

const methodology: PageContent = {
  metaTitle: "Our methodology",
  metaDescription: "How Proxima mentorship works: assessment, a written roadmap, weekly execution, honest reporting and clear ethical boundaries.",
  eyebrow: "Methodology",
  title: "A method you can inspect.",
  body: "Good mentoring shouldn't be a black box. This is exactly how we work with a student, what we produce, and where we draw the line.",
  blocks: [
    {
      kind: "steps",
      eyebrow: "The process",
      title: "Five stages, repeated as the student grows.",
      items: [
        { meta: "Week 1", title: "Understand", body: "A structured intake with the student, and separately with parents: courses and grades, testing, activities, interests, constraints, and what the family actually wants from college. We read before we advise." },
        { meta: "Week 2", title: "Plan", body: "A written roadmap with three to five priorities, dated milestones and a clear division of who does what. Parents receive a copy. Nothing proceeds until the student agrees it is their plan." },
        { meta: "Ongoing", title: "Do", body: "Regular one-to-one sessions with a consistent mentor. Each session ends with specific tasks and a short written summary. Between sessions, the student can message their mentor." },
        { meta: "Monthly", title: "Report", body: "A progress report for parents: sessions held, tasks completed, what changed, what's next. Facts, not adjectives." },
        { meta: "Each term", title: "Adjust", body: "We revisit the roadmap against results. Interests change, scores come back, a new opportunity appears. The plan should follow the student, not the other way around." },
      ],
    },
    {
      kind: "points",
      eyebrow: "What we look at",
      title: "Six areas, one student.",
      body: "Selective U.S. colleges read applications holistically. So do we.",
      style: "columns",
      tone: "paper-2",
      items: [
        { title: "Academics", body: "Course rigor in the context of what the school offers, grade trends and teacher relationships." },
        { title: "Testing", body: "Which test, when, and whether submitting scores helps at each college on the list." },
        { title: "Activities", body: "Depth, initiative and impact in a few things, rather than membership in many." },
        { title: "Story", body: "What connects the student's choices, and how the essays can show it truthfully." },
        { title: "List and fit", body: "A balanced set of colleges chosen for academic fit, cost and the life the student wants." },
        { title: "Logistics", body: "Deadlines, recommendations, financial aid forms and interviews, tracked so nothing slips." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Boundaries",
      title: "What we will not do.",
      body: "These rules protect the student, and they aren't negotiable at any price.",
      style: "check",
      items: [
        { title: "Write, rewrite or supply essay text", body: "Applications require the work to be the applicant's own. We ask questions and give feedback; the student writes every sentence." },
        { title: "Invent or inflate", body: "No exaggerated hours, no paper organizations, no purchased awards. If it didn't happen, it doesn't go on the application." },
        { title: "Guarantee outcomes", body: "No admission guarantees, no promised score gains, no \"success rates\" we can't substantiate." },
        { title: "Submit for a student", body: "The student submits their own applications from their own accounts." },
        { title: "Contact colleges on a family's behalf", body: "Admissions offices want to hear from students, not from consultants." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Safeguarding",
      title: "Working responsibly with young people.",
      style: "columns",
      tone: "paper-2",
      items: [
        { title: "Official channels only", body: "Sessions and messages happen on our platform and scheduled video calls, not on personal social media." },
        { title: "Parents in the loop", body: "For students under 18, a parent or guardian knows who the mentor is and when sessions happen." },
        { title: "A way to raise concerns", body: "Any student or parent can report a concern to the founders directly. A concern about one founder goes to the other two. We aim to respond within one business day." },
      ],
    },
  ],
};

const how: PageContent = {
  metaTitle: "How it works",
  metaDescription: "From a free first call to ongoing mentorship: each step of working with Proxima, with timing and what you receive.",
  eyebrow: "How it works",
  title: "From first call to first session in about a week.",
  body: "No long sales process. Here is every step, and what you'll have in hand after each one.",
  blocks: [
    {
      kind: "steps",
      title: "Step by step.",
      items: [
        { meta: "Day 0 · free", title: "Book an intro call", body: "Choose a time that works in your time zone. Tell us the student's grade and what's on your mind. Students and parents are both welcome on the call." },
        { meta: "30 minutes", title: "Talk with a founder", body: "We ask about the student, answer your questions and give you our honest read on priorities. If we're not the right fit, we'll say so and point you elsewhere." },
        { meta: "Within 24 hours", title: "Get a written recommendation", body: "A short email: what we'd focus on, which service fits (if any), the price, and what the first month would look like." },
        { meta: "When you're ready", title: "Choose and pay online", body: "A parent or guardian completes checkout and agrees to the terms. There are no automatic renewals." },
        { meta: "Week 1", title: "Onboarding", body: "The student and parent each get an account. The student completes a short questionnaire; we hold the first full session and begin the roadmap." },
        { meta: "Ongoing", title: "Sessions, tasks and reports", body: "Regular sessions with the same mentor, a shared task list, and a monthly report for parents." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Practical details",
      title: "Good to know.",
      style: "columns",
      tone: "paper-2",
      items: [
        { title: "Where", body: "Online, by video. All you need is a laptop and a quiet place." },
        { title: "When", body: "Each mentor lists their own open times, mostly evenings and weekends, U.S. Eastern Time. The booking page shows only times that are really open, in your time zone." },
        { title: "Who", body: "A founder, matched to the student's background and goals. You keep the same mentor." },
        { title: "Languages", body: "Sessions are in English. Korean is available with Brian. Our Chinese pages are for reading; sessions are not yet offered in Chinese." },
        { title: "Rescheduling", body: "Free with 24 hours' notice." },
        { title: "Stopping", body: "Any time. Unused sessions are refunded under our published policy." },
      ],
    },
  ],
};

const parents: PageContent = {
  metaTitle: "For parents",
  metaDescription: "What parents can expect from Proxima: who we are, what your child receives, how progress is reported, what it costs and how student information is protected.",
  eyebrow: "For parents",
  title: "You're allowed to be skeptical. Here are straight answers.",
  body: "You've probably never heard of us, and you're considering trusting us with your child's time and your money. This page is everything we'd want to know in your position.",
  blocks: [
    {
      kind: "points",
      eyebrow: "The short version",
      title: "What you're getting.",
      style: "columns",
      items: [
        { title: "Who", body: "Three current Cornell students who applied to college in 2025–26. Their scores, honors and results are on their profiles." },
        { title: "What", body: "One-to-one mentorship, test preparation and essay coaching, with written plans and reports." },
        { title: "How much", body: "Published on our pricing page. Single sessions, packages and programs; the first call is free." },
        { title: "How you'll know it's working", body: "A parent dashboard and a written report every month." },
        { title: "If it isn't working", body: "Stop any time. Unused sessions are refunded under a plain-language policy." },
        { title: "How to reach us", body: "Message a founder directly. We reply within two business days." },
      ],
    },
    {
      kind: "prose",
      eyebrow: "An honest assessment",
      title: "What our experience does and doesn't give you.",
      tone: "paper-2",
      paragraphs: [
        "What it gives you: mentors who navigated the current process themselves, with strong results, a year ago. We know how the Common App works today, what the current SAT and ACT are like, how supplements are really written, and how it feels to be seventeen and doing all of it at once. Students tend to open up to someone close to their own age, and that honesty is what makes mentoring work.",
        "What it doesn't give you: decades of client outcomes, inside knowledge of how any admissions office decides, or professional counseling credentials. We have read thousands fewer applications than a former admissions officer has. If that depth of experience is what your family needs, an established firm or an independent educational consultant may be the better choice.",
        "Often the right answer is a combination: a school counselor for official guidance, and a near-peer mentor for the week-to-week work of actually getting it done.",
      ],
    },
    {
      kind: "steps",
      eyebrow: "Communication",
      title: "What you'll see, and when.",
      items: [
        { meta: "Week 2", title: "The roadmap", body: "A written plan with priorities and dates. You receive a copy and can ask for changes." },
        { meta: "After each session", title: "Session summary", body: "What was covered and what the student agreed to do next, visible in your dashboard." },
        { meta: "Monthly", title: "Progress report", body: "Sessions held, tasks completed, test results if relevant, and upcoming deadlines." },
        { meta: "Each term", title: "Parent review call", body: "Included in year-long and senior-year programs. Available on request for any family." },
        { meta: "Any time", title: "Direct messages", body: "Write to a founder from your dashboard. We reply within two business days." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Privacy",
      title: "What you can see, and what stays your child's.",
      body: "Teenagers do their best thinking when they aren't being watched. We balance your right to know how the service is going with your child's need for some private space.",
      style: "check",
      tone: "paper-2",
      items: [
        { title: "You can see", body: "The service you bought, the assigned mentor, session dates and summaries, milestones, task completion, test scores your child has logged, progress reports and billing." },
        { title: "You can't see by default", body: "Essay drafts, brainstorming notes and personal reflections. Your child can choose to share any of them with you." },
        { title: "We will always tell you", body: "If we have a serious concern about your child's wellbeing or safety." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Protecting your child",
      title: "Safety and data.",
      style: "columns",
      items: [
        { title: "Minimal data", body: "We collect what we need to mentor well, and nothing else. No advertising trackers. We do not sell personal information." },
        { title: "Under 13", body: "Children under 13 cannot create accounts or send us their details. A parent contacts us instead." },
        { title: "Under 18", body: "A parent or guardian is the customer, agrees to the terms and is told who the mentor is." },
        { title: "Professional channels", body: "Mentors communicate through our platform and scheduled video calls." },
        { title: "Your rights", body: "Ask to see, correct or delete your family's data at any time from our privacy requests page." },
        { title: "Honest marketing", body: "We will never publish your child's name, results or words without written consent." },
      ],
    },
    {
      kind: "faq",
      eyebrow: "Parent questions",
      title: "What parents should ask us.",
      tone: "paper-2",
      items: [
        { q: "My child's school has a counselor. Why would we need this?", a: "School counselors are essential and they submit official documents we never touch. But many are responsible for hundreds of students. We add time: an hour every week or two focused entirely on your child's plan and progress." },
        { q: "How much time will this take from my child's week?", a: "Typically one session every week or two, plus one to three hours of follow-up work. In testing season or the autumn of senior year, more. We plan around school, not on top of it." },
        { q: "Can I join the sessions?", a: "You're welcome on the first call and on review calls. Regular sessions work better one-to-one, and you'll see a summary of each." },
        { q: "What if my child doesn't get along with their mentor?", a: "Tell us. We'll switch mentors or refund unused sessions, without argument." },
        { q: "Do you help with financial aid?", a: "We help families understand the process, find each college's net price calculator and track deadlines. We don't complete financial aid forms or give financial or tax advice." },
        { q: "You're all students. What happens during your exams?", a: "We plan to limit how many families each mentor takes so that sessions aren't squeezed, and to post availability well ahead of exam periods. If a mentor must move a session, you'll get notice and a choice between a new time and a refund for that session." },
      ],
    },
  ],
};

const students: PageContent = {
  metaTitle: "For students",
  metaDescription: "Admissions mentoring from people who were in your position a year ago. What working with a Proxima mentor is actually like.",
  eyebrow: "For students",
  title: "We were you, about a year ago.",
  body: "Same Common App. Same deadlines. Same 11 p.m. feeling that everyone else has it figured out. They don't, and neither did we. Here's what we can do for you.",
  blocks: [
    {
      kind: "points",
      eyebrow: "What you get",
      title: "Someone in your corner who's done this recently.",
      style: "columns",
      items: [
        { title: "A plan that fits your life", body: "We start from what you actually care about and how much time you actually have." },
        { title: "Straight answers", body: "Is this essay topic any good? Should I retake the ACT? Is my list too top-heavy? We'll tell you what we really think." },
        { title: "Less wasted effort", body: "We'll help you drop the things that don't matter so you can go deeper on the ones that do." },
        { title: "Your voice, improved", body: "We don't write your essays. We help you find what you want to say and say it well." },
        { title: "Accountability without nagging", body: "A short task list, a regular check-in, and someone who notices when you follow through." },
        { title: "Your private space", body: "Your drafts and notes are yours. Parents see progress, not your first attempts." },
      ],
    },
    {
      kind: "prose",
      eyebrow: "Real talk",
      title: "Things we wish someone had told us.",
      tone: "paper-2",
      paragraphs: [
        "You don't need a hook, a nonprofit or a patent. You need to do a few things you care about, properly, for long enough that they change you a little.",
        "The essay isn't about the most impressive thing you've done. It's about how you think. Some of the best ones are about very small things.",
        "A test score is a skill you can practice, not a measure of who you are. Most improvement comes from reviewing mistakes, not from doing more tests.",
        "The college that's hardest to get into isn't automatically the best one for you. A list you'd be happy with at every level is worth more than one dream school and eight afterthoughts.",
      ],
    },
    {
      kind: "steps",
      eyebrow: "What a session looks like",
      title: "Sixty minutes, no lecture.",
      items: [
        { meta: "5 min", title: "Check in", body: "How was the week? What got done, what didn't, and why." },
        { meta: "40 min", title: "Work on the thing", body: "A practice section, an essay draft, a college list, an email to a professor. We work on it together, live." },
        { meta: "10 min", title: "Decide what's next", body: "Two or three tasks you agree are doable before we meet again." },
        { meta: "5 min", title: "Anything else", body: "Questions about college life, classes, whatever's on your mind." },
      ],
    },
    {
      kind: "note",
      title: "Not ready to commit? Use the free stuff.",
      body: "The College Explorer, readiness check, timeline planner and score planner are free and don't need an account. Start there.",
    },
  ],
};

const international: PageContent = {
  metaTitle: "International students",
  metaDescription: "U.S. college admissions explained for international families: holistic review, testing, the IB and other curricula, timelines, costs and financial aid.",
  eyebrow: "International applicants",
  title: "U.S. admissions works differently. We'll translate.",
  body: "If you grew up with exam-based university entry, the American system can seem vague, even arbitrary. It isn't, but it does follow different rules. One of our founders applied from an international school in Indonesia with the IB Diploma and knows the confusion first-hand.",
  blocks: [
    {
      kind: "points",
      eyebrow: "The main differences",
      title: "What surprises most families.",
      style: "numbered",
      items: [
        { title: "There is no single entrance exam", body: "Grades over four years, course difficulty, essays, activities, recommendations and (sometimes) test scores are read together. This is called holistic review." },
        { title: "Activities are part of the evaluation", body: "Not because colleges want busy students, but because they want to see initiative, commitment and character. Depth matters more than quantity." },
        { title: "Essays are personal, not academic", body: "The personal statement is a story about who you are, written in your own voice. It is very different from an exam essay." },
        { title: "Every college has its own requirements", body: "Testing policies, English proficiency rules, deadlines and financial aid for international students all vary by college. Always check each college's official site." },
        { title: "The price on the website is rarely what everyone pays", body: "But financial aid for international students is far more limited than for U.S. citizens, and at many colleges asking for aid affects your chances. Plan for this early." },
      ],
    },
    {
      kind: "points",
      eyebrow: "How we help",
      title: "Support built for applicants abroad.",
      style: "columns",
      tone: "paper-2",
      items: [
        { title: "Curriculum translation", body: "Presenting IB, A-Level or national-curriculum results, predicted grades and school context so a U.S. reader understands them." },
        { title: "Testing plan", body: "SAT or ACT, English proficiency tests, and where each is required, optional or not considered." },
        { title: "A realistic college list", body: "Chosen with cost and international aid policies in view from the beginning." },
        { title: "Essays in a second language", body: "Coaching that keeps your voice and your story, without flattening it into something generic." },
        { title: "Parent briefings", body: "Clear explanations of how the system works, so the whole family can make decisions together." },
        { title: "Time zones", body: "Session times that work for mornings in East and Southeast Asia." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Languages",
      title: "What we can and can't offer today.",
      style: "check",
      items: [
        { title: "English", body: "All services, with all three founders." },
        { title: "Korean", body: "Sessions and parent conversations with Brian, a native Korean speaker." },
        { title: "Chinese", body: "This website is available in Simplified Chinese to help parents read about us. We don't yet have a Chinese-speaking mentor, so sessions and parent calls are in English. We'll say so clearly rather than pretend otherwise." },
      ],
    },
    {
      kind: "note",
      title: "What we don't advise on",
      body: "We provide educational mentoring only. We can't give visa, immigration, legal or financial advice. For visa questions, rely on the U.S. Department of State, the college's international student office or a qualified immigration attorney.",
    },
  ],
};

const dataMethodology: PageContent = {
  metaTitle: "Data methodology",
  metaDescription: "Where the figures in the College Explorer come from, which years they describe, how they are defined and what they cannot tell you.",
  eyebrow: "Data methodology",
  title: "Where our numbers come from.",
  body: "Families make expensive decisions with admissions data, so we hold ours to a simple standard: every figure has an official source, a year and a retrieval date. If we can't source it, we don't show it.",
  blocks: [
    {
      kind: "points",
      eyebrow: "Principles",
      title: "Four rules we follow.",
      style: "numbered",
      items: [
        { title: "Official sources only", body: "College data comes from the U.S. Department of Education's College Scorecard and the federal IPEDS surveys that colleges are required to complete. We don't use rankings, forums or estimates." },
        { title: "The year is always shown", body: "Admissions figures describe a specific entering class and cost figures a specific academic year. Both are printed beside the numbers." },
        { title: "Missing means missing", body: "When a college did not report a value, we show \"Not published\". We never fill gaps with guesses or older numbers presented as current." },
        { title: "No predictions", body: "We describe how selective a college is overall. We do not estimate any individual's chance of admission, because no honest method exists." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Definitions",
      title: "What each figure means.",
      style: "columns",
      tone: "paper-2",
      items: [
        { title: "Admit rate", body: "First-year applicants admitted divided by first-year applicants, for the fall entering class shown. Rates differ by round, program and applicant group; this is the overall figure." },
        { title: "Test score ranges", body: "The 25th and 75th percentile scores of enrolled first-year students who submitted scores. At test-optional colleges, submitters tend to have higher scores, so ranges can overstate what is typical." },
        { title: "SAT total range", body: "Where we show a combined SAT range, it is the sum of the two section percentiles. It approximates, but is not identical to, the true composite range." },
        { title: "Cost of attendance", body: "The college's published annual budget for a full-time student living on campus: tuition, fees, housing, food, books and personal expenses, before any aid." },
        { title: "Average net price", body: "Cost of attendance minus average grants and scholarships, for first-time full-time students receiving federal aid. For public universities it covers in-state students only." },
        { title: "Net price by income", body: "The same calculation for five family-income bands. It reflects U.S. students who received federal aid, not international students." },
        { title: "Graduation rate", body: "Share of first-time, full-time students completing a bachelor's degree within six years at the same college." },
        { title: "Median earnings", body: "Median earnings ten years after entering, for former students who received federal aid and are working. It varies greatly by field of study." },
        { title: "Testing policy", body: "The policy each college reported in the most recent federal survey. Policies have changed often, so we label this clearly and link to the official site rather than present it as current." },
      ],
    },
    {
      kind: "points",
      eyebrow: "Limits",
      title: "What this data cannot tell you.",
      style: "check",
      items: [
        { title: "Your own chances", body: "Admission depends on the whole application in the context of a particular year's pool." },
        { title: "Your own price", body: "Use each college's net price calculator, linked from its page, for an estimate based on your family's finances." },
        { title: "This year's numbers", body: "Federal data is published one to two years after the fact. Colleges' own sites and Common Data Sets may be more recent." },
        { title: "Deadlines and requirements", body: "We have not yet verified application deadlines or current testing requirements college by college, so we don't display them. Check each college's admissions site." },
      ],
    },
    {
      kind: "note",
      title: "Found an error?",
      body: "Tell us through the contact page. We will check it against the source and correct it, and we keep a record of every correction.",
    },
  ],
};

const faq = {
  metaTitle: "Frequently asked questions",
  metaDescription: "Answers about Proxima's mentors, services, pricing, essay ethics, privacy and how sessions work.",
  eyebrow: "FAQ",
  title: "Questions, answered plainly.",
  body: "If yours isn't here, ask us. A founder will reply.",
  groups: [
    {
      title: "About us",
      items: [
        { q: "Who are the mentors?", a: "Right now, the three founders: Justin, Taiyo and Brian, all first-year students at Cornell University. Each profile lists scores, honors and experience." },
        { q: "Are you affiliated with Cornell?", a: "No. We are students there. Proxima is an independent business and Cornell has no connection to it." },
        { q: "Are you former admissions officers?", a: "No, and we won't imply it. We're near-peer mentors: students who recently and successfully went through the process ourselves." },
        { q: "Why are there no testimonials?", a: "Because we're new and haven't completed a full admissions cycle with clients. We'll publish reviews only when they're real, attributed with permission, and labeled with the service they relate to." },
      ],
    },
    {
      title: "Services",
      items: [
        { q: "Which grades do you work with?", a: "Grades 8 through 12, and gap-year applicants. Students under 13 cannot have accounts; a parent contacts us instead." },
        { q: "Do you guarantee admission or a score?", a: "No. Anyone who does is misleading you. We commit to the work and to honest advice." },
        { q: "Do you write essays?", a: "Never. We coach brainstorming, structure and revision. The student writes every word." },
        { q: "Can you help with only one thing?", a: "Yes. Book a single session, a test prep package or an essay package without committing to a program." },
        { q: "Do you work with international students?", a: "Yes. Brian applied from an international school with the IB Diploma and mentors in English and Korean." },
        { q: "Do you help with the SAT and the ACT?", a: "Both. Two founders scored 35 and 36 on the ACT, and Taiyo has tutored both tests professionally. We don't have official SAT scores of our own to publish, and we say so." },
      ],
    },
    {
      title: "Sessions and logistics",
      items: [
        { q: "How do sessions happen?", a: "By video call, one-to-one, usually 60 minutes." },
        { q: "What time zone are you in?", a: "U.S. Eastern Time. The booking page shows every slot in your local time." },
        { q: "What if we need to reschedule?", a: "Reschedule free of charge up to 24 hours before the session." },
        { q: "How do we communicate between sessions?", a: "Through messages in your account. We reply within two business days." },
      ],
    },
    {
      title: "Payment and privacy",
      items: [
        { q: "How do we pay?", a: "By card through a secure checkout page run by our payment provider. We never see or store card numbers." },
        { q: "What's your refund policy?", a: "Unused sessions are refundable. The full policy is linked in the footer of every page." },
        { q: "What data do you collect about my child?", a: "Contact details, grade level, academic and activity information the student chooses to enter, and the work they do with us. No advertising trackers, and we don't sell data." },
        { q: "Can we delete our data?", a: "Yes. Use the privacy requests page, or ask a founder." },
      ],
    },
  ],
};

export const pages = { about, methodology, how, parents, students, international, dataMethodology, faq };
