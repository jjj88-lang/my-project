/**
 * DRAFT legal documents. They describe how the product actually behaves so a
 * lawyer has an accurate starting point, but they have NOT been reviewed by one
 * and must not be treated as final. See docs/LAUNCH_CHECKLIST.md.
 */
export interface LegalDoc {
  title: string;
  summary: string;
  sections: { heading: string; paragraphs?: string[]; list?: string[] }[];
}

export const LEGAL_VERSION = "2026-12-06-draft";
const ENTITY = "[Legal entity name and mailing address to be added before launch]";

const privacy: LegalDoc = {
  title: "Privacy policy",
  summary: "We collect only what we need to mentor students, we don't use advertising trackers, and we never sell personal information. Parents control accounts for students under 18.",
  sections: [
    { heading: "Who we are", paragraphs: [`Proxima Admissions Mentorship ("Proxima", "we") provides educational mentoring. ${ENTITY}. Proxima is independent and is not affiliated with any college or university.`] },
    {
      heading: "What we collect",
      list: [
        "Account details: name, email address, password (stored only as a one-way hash), role (student, parent or mentor), language and time zone.",
        "For students: date of birth (to determine whether a parent or guardian must be involved), school year, and the information a student or parent chooses to enter, such as courses, test scores, activities and goals.",
        "Work produced with us: tasks, essay drafts and feedback, session notes, progress reports and messages.",
        "Bookings: name, email, the student's grade and country, the time selected and anything written in the notes field.",
        "Payments: handled by our payment processor. We receive confirmation that a payment succeeded and its amount. We never receive or store card numbers.",
        "Technical data: a session cookie that keeps you signed in, a cookie remembering your language, and short-lived security logs. For rate limiting and audit logs we store a salted hash of the IP address, not the address itself.",
      ],
    },
    { heading: "What we don't collect", list: ["No advertising or cross-site tracking cookies.", "No social-media pixels.", "No sale or rental of personal information, to anyone, for any purpose.", "No government ID numbers, and we ask families not to upload them."] },
    { heading: "How we use information", list: ["To provide mentoring and the tools in your account.", "To schedule sessions and send confirmations and reminders.", "To report progress to parents and guardians.", "To process payments and refunds.", "To keep the service secure and prevent abuse.", "To send our newsletter, only if you subscribed, with an unsubscribe link in every email."] },
    {
      heading: "Children and teenagers",
      paragraphs: [
        "Children under 13 may not create an account or submit personal information. If we learn that we have collected information from a child under 13 without verified parental consent, we delete it.",
        "For students aged 13 to 17, a parent or guardian is the customer, agrees to these terms and can see who the mentor is and when sessions take place. We use a student's information only as needed to provide the service the family asked for.",
        "Parents can see session summaries, task completion, logged scores, reports and billing. Essay drafts and private notes are visible to parents only if the student shares them. We will always tell a parent if we have a serious concern about a student's safety.",
      ],
    },
    { heading: "Who we share it with", paragraphs: ["Only the service providers needed to run the platform, on terms that limit their use of the data: website hosting, database hosting, payment processing and email delivery. The current list is available on request. We may disclose information if required by law or to protect someone's safety."] },
    { heading: "Where it is stored", paragraphs: ["Our systems are hosted in the United States. If you use Proxima from another country, your information is transferred to and processed in the United States."] },
    { heading: "How long we keep it", list: ["Account and student work: while the account is active, and deleted from our live systems within 30 days of a confirmed deletion request. Copies in backups expire on the backup schedule.", "Booking requests from people who never become clients: 12 months.", "Payment records: as long as tax and accounting law requires.", "Security logs: 12 months."] },
    { heading: "Your choices and rights", paragraphs: ["You can ask to see, correct, export or delete your information at any time using the privacy requests page or by writing to us. A parent or guardian can make these requests for a child. Depending on where you live you may have additional rights under local law, including the right to complain to a regulator. We do not discriminate against anyone for exercising these rights."] },
    { heading: "Security", paragraphs: ["We use encrypted connections, hashed passwords, role-based access checks on every request and audit logs of sensitive actions. No system is perfectly secure; if a breach affects your information we will notify you as the law requires."] },
    { heading: "Changes", paragraphs: ["If we change this policy in a way that matters, we will tell account holders by email before the change takes effect."] },
  ],
};

const terms: LegalDoc = {
  title: "Terms of service",
  summary: "We provide educational mentoring. We don't write students' work, we can't guarantee any result, and a parent or guardian must agree to these terms for anyone under 18.",
  sections: [
    { heading: "The service", paragraphs: [`Proxima provides educational mentoring, test preparation coaching and feedback on students' own work. ${ENTITY}.`, "Our mentors are current university students. They are not former admissions officers, licensed counselors, lawyers or financial advisers."] },
    { heading: "Who can use it", list: ["You must be at least 13 to have an account.", "If you are under 18, a parent or guardian must agree to these terms, is the customer and is responsible for payment.", "Parents may create and manage accounts for their children."] },
    { heading: "No guarantees", paragraphs: ["Admissions decisions are made solely by colleges. We do not and cannot guarantee admission to any institution, any test score, any scholarship or any other outcome. Anything on this site about selectivity or scores describes public data and is not a prediction about any person."] },
    {
      heading: "Academic integrity",
      list: [
        "All application materials must be the student's own work. We give feedback and ask questions; we do not write, rewrite or supply text.",
        "Students must not submit false or exaggerated information to any institution.",
        "We may end the service, without refund for sessions already delivered, if a student asks us to break these rules.",
      ],
    },
    { heading: "Sessions", list: ["Sessions are held online at the times you book.", "You may reschedule free of charge up to 24 hours before a session.", "A session missed or cancelled with less notice counts as used, except in an emergency.", "If a mentor has to move a session, we will offer a replacement time or a refund for that session."] },
    { heading: "Payment", paragraphs: ["Prices are shown before you pay. Payments are processed by our payment provider. Nothing renews automatically. Refunds are described in our cancellation and refund policy, which forms part of these terms."] },
    { heading: "Conduct and safety", list: ["Communication between mentors and students happens through our platform and scheduled video sessions.", "Be respectful. We may suspend an account for abusive behavior.", "Report any concern about a mentor's conduct to the founders through the contact page. We will respond within one business day."] },
    { heading: "Your content", paragraphs: ["Students own their work. You give us permission to store and display it within your account so that we can provide the service. We will never publish a student's work, name or results without written consent."] },
    { heading: "Our content", paragraphs: ["Guides, tools and other materials on this site are for personal, non-commercial use. College data comes from public U.S. government sources and is provided for information only; always confirm important details with the college."] },
    { heading: "Liability", paragraphs: ["To the extent the law allows, our total liability for any claim is limited to the amount you paid us in the twelve months before the claim arose. Nothing in these terms limits rights that cannot be limited by law."] },
    { heading: "Ending the agreement", paragraphs: ["You may stop at any time. We may stop providing the service with notice, and will refund unused sessions if we do."] },
    { heading: "Governing law", paragraphs: ["[Governing law and dispute resolution to be confirmed with counsel before launch.]"] },
  ],
};

const refunds: LegalDoc = {
  title: "Cancellation and refund policy",
  summary: "You can stop at any time. Sessions you haven't used are refundable, and you can see the calculation before you decide.",
  sections: [
    { heading: "Free consultation", paragraphs: ["The introductory call is free. Cancel or reschedule it from the link in your confirmation email at any time."] },
    { heading: "Rescheduling", list: ["Move any session free of charge up to 24 hours before it starts.", "Inside 24 hours, or if a session is missed, the session counts as used. We waive this for genuine emergencies; just tell us.", "If a mentor cancels, you choose between a new time and a refund for that session."] },
    { heading: "Single sessions", paragraphs: ["Refundable in full if cancelled at least 24 hours before the session."] },
    {
      heading: "Packages and programs",
      list: [
        "Within 14 days of purchase and before the second session: a full refund, minus the per-session share for one session if it has taken place.",
        "After that: we refund the unused share of what you paid. The per-session share is the amount paid divided by the number of sessions in the package; you are refunded that share for every session not yet used.",
        "Written work already delivered, such as a completed application review, is not refundable.",
      ],
    },
    { heading: "Monthly mentorship", paragraphs: ["Billed one month at a time and never renewed automatically. Unused sessions in the current month are refundable on the same basis as packages."] },
    { heading: "If we end the service", paragraphs: ["If we cannot continue, for example because a mentor becomes unavailable and no replacement suits you, we refund every unused session in full at the price you paid."] },
    { heading: "How to request a refund", paragraphs: ["Use the contact page or reply to any email from us. We confirm within two business days and send refunds to the original payment method, normally within ten business days."] },
    { heading: "Your legal rights", paragraphs: ["Nothing here limits any refund or cancellation right you have under the law where you live."] },
  ],
};

const disclaimer: LegalDoc = {
  title: "Educational services disclaimer",
  summary: "We offer educational mentoring from current university students. We are independent of every college, and we cannot promise results.",
  sections: [
    { heading: "Independence", paragraphs: ["Proxima is an independent business. It is not affiliated with, sponsored by or endorsed by Cornell University or any other college or university. University names appear on this site only to state where our mentors study and to present public data. No university logos or seals are used."] },
    { heading: "Who our mentors are", paragraphs: ["Our mentors are current undergraduates who recently went through the admissions process themselves. They are not former admissions officers and have no inside knowledge of, or influence over, any admissions decision. The scores, honors and admissions results shown on mentor profiles are the mentors' own and are not client outcomes."] },
    { heading: "No guarantee of results", paragraphs: ["Admission to any college depends on many factors that no adviser controls. We do not guarantee admission, test scores, scholarships or financial aid. Past results, ours or anyone's, do not predict future ones."] },
    { heading: "Not professional advice", list: ["We do not provide legal, immigration or visa advice.", "We do not provide financial, tax or investment advice, and we do not complete financial aid forms.", "We do not provide medical, psychological or mental-health services. If a student is in distress, please contact a qualified professional or local emergency services."] },
    { heading: "Data on this site", paragraphs: ["College statistics come from the U.S. Department of Education and are shown with their year. They can be out of date or contain reporting errors. Always confirm requirements, deadlines and costs with the college."] },
    { heading: "The student's own work", paragraphs: ["We never write application essays or other submissions. Every student is responsible for the truth and authorship of what they submit."] },
  ],
};

const cookies: LegalDoc = {
  title: "Cookie policy",
  summary: "We use three strictly necessary cookies and nothing else. No advertising, analytics or social-media cookies.",
  sections: [
    {
      heading: "Cookies we set",
      list: [
        "sid: keeps you signed in. Set only when you log in; removed when you sign out; expires after 30 days. It cannot be read by scripts.",
        "signed_in: a marker that holds no personal information. It lets the page header show “Dashboard” instead of “Sign in”. Set and removed together with sid.",
        "locale: remembers the language you chose so the site opens in it next time. Expires after one year.",
      ],
    },
    { heading: "Browser storage for the free tools", paragraphs: ["The College Explorer and planning tools save your selections in your browser's local storage so they are still there when you come back. This information stays on your device and is never sent to us."] },
    { heading: "Third parties", paragraphs: ["If you pay for a service, you are redirected to our payment provider's own checkout page, which sets its own cookies under its own policy. We load no third-party scripts on our pages."] },
    { heading: "Why there is no cookie banner", paragraphs: ["Because we use only cookies that are strictly necessary for the site to work, there is nothing to opt in to. If that ever changes, we will ask first."] },
  ],
};

const accessibility: LegalDoc = {
  title: "Accessibility statement",
  summary: "We want this site to work for everyone. Our target is the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.",
  sections: [
    { heading: "What we've done", list: ["Semantic headings, landmarks and labels throughout.", "Full keyboard access, with a visible focus indicator and a skip link.", "Color contrast tested with automated tools against WCAG 2.2 AA.", "Motion is reduced automatically when your device asks for it.", "Forms announce errors and never rely on color alone.", "Data tables and charts have text equivalents.", "The site works without JavaScript for reading content."] },
    { heading: "Known limitations", list: ["The site has been tested with automated tools and by keyboard, but has not yet had a full audit with assistive technology by an independent specialist.", "Chinese and Korean translations are drafts awaiting review by fluent editors.", "Video sessions take place on third-party video software with its own accessibility features."] },
    { heading: "Tell us what's not working", paragraphs: ["If any part of the site is difficult to use, please tell us through the contact page. Say what you were trying to do and what technology you use. We aim to reply within two business days and to fix confirmed problems promptly."] },
    { heading: "Accommodations", paragraphs: ["Tell us how we can make sessions work better for a student, whether that's captions, shorter sessions, written follow-ups or anything else. One of our founders co-founded a mentoring organization for students with ADHD and learning differences, and we take this seriously."] },
  ],
};

export const legal = {
  page: {
    draftBanner: "Draft. This document has not yet been reviewed by a lawyer and is not final.",
    version: "Version {v}",
    summary: "In short",
    other: "Other policies",
    englishOnly: "Legal documents are currently provided in English. Translations will follow legal review; the English text governs.",
  },
  docs: { privacy, terms, refunds, disclaimer, cookies, accessibility },
};
