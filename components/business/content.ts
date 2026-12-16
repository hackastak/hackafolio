/**
 * Single source of truth for the /business ("AI Coaching by Hackastak") page.
 *
 * Copy rules (brand voice, see issue #35): short sentences, everyday words,
 * no dev jargon, no em dashes. The reader may be a business owner or a
 * stay-at-home parent; write so both feel the page is for them.
 *
 * Decisions: #25 (name/headline/tagline), #26 (Cal.com + business email),
 * #27 (three ways to work together, no prices).
 */

// TODO(#26): replace with the real Cal.com event link once the account exists.
export const BOOKING_URL = "https://cal.com/hackastak/30min"
export const BUSINESS_EMAIL = "hunter@hackastak.com"

export const PAGE_NAME = "AI Coaching by Hackastak"
export const HEADLINE = "Get AI working for you. No tech background needed."
export const SUBHEAD =
  "I'm Hunter, an AI coach in Arlington, TN. I help business owners, parents, and busy professionals use AI to save real hours every week. In person around Memphis, or online from anywhere."
export const TAGLINE = "Practical AI coaching, in plain English."

export type AudienceId = "business" | "home" | "work" | "builders"

export const audiences: ReadonlyArray<{
  id: AudienceId
  title: string
  blurb: string
}> = [
  {
    id: "business",
    title: "Business owners",
    blurb: "Spend less time on calls, quotes, and paperwork, and more time on the work you're good at.",
  },
  {
    id: "home",
    title: "Parents and household managers",
    blurb: "Get help with the calendar, meal plans, and the flood of school emails.",
  },
  {
    id: "work",
    title: "Busy professionals",
    blurb: "Write, research, and plan faster, without handing your judgment to a robot.",
  },
  {
    id: "builders",
    title: "People already building with AI",
    blurb: "You made something with AI and people rely on it. Let's make it safe and reliable.",
  },
]

export const exampleGroups: ReadonlyArray<{
  audience: AudienceId
  heading: string
  examples: ReadonlyArray<{ title: string; before: string; after: string }>
}> = [
  {
    audience: "business",
    heading: "For your business",
    examples: [
      {
        title: "Missed calls",
        before: "Calls go to voicemail while you're on a job, and some people never call back.",
        after: "Every missed call gets a quick text back, and you get a note of who called and what they need.",
      },
      {
        title: "Quote follow-up",
        before: "Quotes go out and nobody has time to follow up.",
        after: "Friendly follow-ups go out on a schedule. You only step in when someone replies.",
      },
      {
        title: "New client intake",
        before: "New clients fill out paper forms and you type it all in again.",
        after: "One simple online form fills in your records, and a welcome email is drafted for you.",
      },
    ],
  },
  {
    audience: "home",
    heading: "For your home",
    examples: [
      {
        title: "Family schedule",
        before: "Practices, appointments, and school events live in five different places.",
        after: "One shared family calendar, plus a short weekly summary of what's coming up.",
      },
      {
        title: "Meal planning",
        before: "\"What's for dinner?\" every night, and a grocery list that's always missing something.",
        after: "A week of meals your family will eat, with the grocery list made for you.",
      },
      {
        title: "School emails",
        before: "Long school emails and newsletters pile up, and a form slips through.",
        after: "The dates, forms, and to-dos get pulled out for you, so nothing gets missed.",
      },
    ],
  },
  {
    audience: "work",
    heading: "For your work",
    examples: [
      {
        title: "Writing",
        before: "Reports, emails, and proposals eat your whole afternoon.",
        after: "AI drafts the first version in your voice. You edit instead of starting from a blank page.",
      },
      {
        title: "Getting started",
        before: "You keep hearing about ChatGPT and Claude but don't know where to start.",
        after: "You know which tool to use, how to ask it well, and what never to share with it.",
      },
    ],
  },
  {
    audience: "builders",
    heading: "For what you've already built",
    examples: [
      {
        title: "Make it safe to rely on",
        before: "You built a tool with AI, and now customers or money depend on it.",
        after: "It gets checked for security, surprise bills, and backups, then fixed, so you can trust it.",
      },
    ],
  },
]

export const steps: ReadonlyArray<{ title: string; body: string }> = [
  {
    title: "Free 30-minute call",
    body: "Tell me what eats up your time. No prep and no tech talk.",
  },
  {
    title: "A plan in plain English",
    body: "You get a short plan: what AI can help with, what it can't, and what it would take.",
  },
  {
    title: "Coaching or a build",
    body: "We work through it together, or I set it up for you. Either way, you own it.",
  },
]

export const offers: ReadonlyArray<{ title: string; bestFor: string; body: string }> = [
  {
    title: "1:1 coaching",
    bestFor: "You want to learn to do it yourself.",
    body: "Sessions at your pace, in person or online, built around your real tasks. You leave each one able to do something new.",
  },
  {
    title: "Done-with-you setup",
    bestFor: "You want it set up, and you want to understand it.",
    body: "We set up your tools side by side, so you know how it all works and can change it later.",
  },
  {
    title: "Done-for-you build",
    bestFor: "You want it handled.",
    body: "I build the automation, or fix up the app you already made. Fixed scope, fixed price, handed over in your own accounts.",
  },
]

export const faqs: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "Do I need to be technical?",
    answer:
      "No. If you can send an email, you can do this. I explain everything in plain English and we go at your pace.",
  },
  {
    question: "Which AI tools do you use?",
    answer:
      "Mostly ChatGPT and Claude, plus the apps you already use, like your email and calendar. I pick the simplest tool that does the job. You never pay me for software.",
  },
  {
    question: "Do you work in person or online?",
    answer: "Both. In person around Arlington and the Memphis area, and online from anywhere.",
  },
  {
    question: "What does it cost?",
    answer:
      "The first 30-minute call is free. After that, you'll know the price before we start, based on what you actually need. No surprises.",
  },
  {
    question: "What happens to my data?",
    answer:
      "Everything stays in accounts you own. I never share your information, and I never paste private or customer data into AI tools.",
  },
  {
    question: "I already built something with AI. Can you help?",
    answer:
      "Yes. I'll look it over, tell you plainly what could go wrong, and fix what matters most so you can rely on it.",
  },
]
