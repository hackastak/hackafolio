/**
 * Single source of truth for the /books page.
 *
 * Source list: `3. Resources/Books/Books_List.md` in the vault (books marked
 * as read). Spec: `1. Projects/Hackafolio/spec.md` (issues #40 to #46).
 *
 * Copy rules: `blurb` is a neutral, factual one-liner about the book. `why` is
 * Hunter's personal take and is only ever written by Hunter, never invented.
 * No em dashes. `featured` marks the (at most 12) books shown in the orbit;
 * the current set is provisional until #46. Covers live in `public/books/covers`
 * (from Open Library, resized to 480x640).
 */

export const PAGE_NAME = "Books by Hackastak"
export const HEADLINE = "Books that shaped how I build, lead, and think."
export const SUBHEAD =
  "Everything I've read and would hand to a friend. For engineers, leaders, designers, product people, and anyone who just wants a good story."

export type TopicId = "engineering" | "leadership" | "design" | "product" | "mind" | "everyday"

export type Topic = {
  id: TopicId
  label: string
  /** Tokyo Night hex, used for chips, spines, and section markers. */
  color: string
}

export const topics: ReadonlyArray<Topic> = [
  { id: "engineering", label: "Engineering", color: "#7AA2F7" },
  { id: "leadership", label: "Leadership", color: "#9ECE6A" },
  { id: "design", label: "Design", color: "#BB9AF7" },
  { id: "product", label: "Product & Business", color: "#E0AF68" },
  { id: "mind", label: "Mind & Growth", color: "#7DCFFF" },
  { id: "everyday", label: "Everyday Reads", color: "#F7768E" },
]

export type Book = {
  slug: string
  title: string
  author: string
  topic: TopicId
  blurb: string
  why?: string
  featured?: boolean
  /** Public path of the local cover image, or null to draw a typographic cover. */
  cover: string | null
  /** Where "Get the book" goes (https). Optional; defaults to a Bookshop.org search. Picked per book in #46. */
  link?: string
}

/** "Get the book" destination: the book's own link, or a Bookshop.org search (stable, not an affiliate link). */
export function bookLink(book: Book): string {
  if (book.link) return book.link
  const url = new URL("https://bookshop.org/search")
  url.searchParams.set("keywords", `${book.title} ${book.author}`)
  return url.toString()
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function topicById(id: TopicId): Topic {
  const topic = topics.find((t) => t.id === id)
  if (!topic) throw new Error(`Unknown topic: ${id}`)
  return topic
}

type BookEntry = Omit<Book, "slug" | "cover">

/** Books with no usable cover image on Open Library; they get a drawn cover instead. */
const NO_COVER: ReadonlySet<string> = new Set(["beyond-the-basic-stuff-with-python"])

const entries: ReadonlyArray<BookEntry> = [
  // ── Engineering ────────────────────────────────────────────────
  { topic: "engineering", featured: true, title: "AI Engineering: Building Applications with Foundation Models", author: "Chip Huyen", blurb: "How to build applications on foundation models: evaluation, prompting, RAG, agents, and fine-tuning." },
  { topic: "engineering", title: "Automate the Boring Stuff with Python", author: "Al Sweigart", blurb: "Practical Python for everyday tasks like renaming files, scraping websites, and filling in spreadsheets." },
  { topic: "engineering", title: "Beyond the Basic Stuff with Python", author: "Al Sweigart", blurb: "The next step for intermediate Python: clean style, common pitfalls, tooling, and object-oriented design." },
  { topic: "engineering", title: "Bug Bounty Bootcamp", author: "Vickie Li", blurb: "A hands-on guide to finding and reporting web vulnerabilities through bug bounty programs." },
  { topic: "engineering", title: "Clean Architecture", author: "Robert C. Martin", blurb: "Principles for structuring software so business rules stay independent of frameworks, databases, and UI." },
  { topic: "engineering", title: "Clean Code", author: "Robert C. Martin", blurb: "Habits for writing readable code: naming, small functions, honest comments, and steady refactoring." },
  { topic: "engineering", title: "A Common-Sense Guide to Data Structures and Algorithms", author: "Jay Wengrow", blurb: "Big O, data structures, and algorithms explained in plain language, without heavy math." },
  { topic: "engineering", title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", blurb: "189 programming questions plus a walkthrough of how tech companies run technical interviews." },
  { topic: "engineering", featured: true, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", blurb: "How modern data systems work under the hood: replication, partitioning, transactions, and consistency." },
  { topic: "engineering", title: "Fundamentals of Software Architecture", author: "Mark Richards, Neal Ford", blurb: "A survey of architecture styles and characteristics, and the trade-offs behind each decision." },
  { topic: "engineering", title: "Introduction to Networking: How the Internet Works", author: "Charles R. Severance", blurb: "A short, approachable tour of how the internet works, from links and packets up to applications." },
  { topic: "engineering", title: "Linux Basics for Hackers", author: "OccupyTheWeb", blurb: "Learning Linux from the command line, through the lens of security and penetration testing." },
  { topic: "engineering", title: "Machine Learning for Absolute Beginners", author: "Oliver Theobald", blurb: "A gentle, math-light introduction to core machine learning concepts and algorithms." },
  { topic: "engineering", title: "The Passionate Programmer", author: "Chad Fowler", blurb: "Career advice for developers: choosing what to learn, staying relevant, and investing in yourself." },
  { topic: "engineering", title: "A Philosophy of Software Design", author: "John Ousterhout", blurb: "Managing complexity with deep modules, information hiding, and interfaces that stay simple." },
  { topic: "engineering", title: "PoC or GTFO", author: "Manul Laphroaig", blurb: "Collected issues of the hacker journal: reverse engineering, exploits, and file-format tricks." },
  { topic: "engineering", title: "Practical Social Engineering", author: "Joe Gray", blurb: "How attackers manipulate people, and how to run ethical social engineering and OSINT assessments." },
  { topic: "engineering", featured: true, title: "The Pragmatic Programmer", author: "David Thomas, Andrew Hunt", blurb: "Lasting habits for working developers, from DRY and tracer bullets to owning your career." },
  {
    topic: "engineering",
    featured: true,
    title: "Prompt Engineering for LLMs",
    author: "John Berryman, Albert Ziegler",
    blurb: "How LLMs read a prompt, and how to build the context and structure behind reliable LLM applications.",
    why: "Distilled it into my 3-part Demystifying Prompt Engineering blog series.",
  },
  { topic: "engineering", title: "Refactoring: Improving the Design of Existing Code", author: "Martin Fowler", blurb: "A catalog of small, safe changes for improving the design of existing code, backed by tests." },
  { topic: "engineering", title: "The Self-Taught Computer Scientist", author: "Cory Althoff", blurb: "Computer science fundamentals, data structures and algorithms, for programmers without a CS degree." },
  { topic: "engineering", title: "System Design Interview: An Insider's Guide", author: "Alex Xu", blurb: "A step-by-step framework for system design interviews, worked through real examples like a chat system." },

  // ── Leadership ─────────────────────────────────────────────────
  { topic: "leadership", title: "The 33 Strategies of War", author: "Robert Greene", blurb: "Lessons from military history, applied to conflict and competition in everyday life." },
  { topic: "leadership", featured: true, title: "Multipliers", author: "Liz Wiseman", blurb: "Why some leaders amplify their team's intelligence while others drain it, and how to be the first kind." },
  { topic: "leadership", title: "The Software Engineer's Guidebook", author: "Gergely Orosz", blurb: "Navigating an engineering career from junior to staff: teams, promotions, and engineering practices." },
  { topic: "leadership", featured: true, title: "Staff Engineer: Leadership Beyond the Management Track", author: "Will Larson", blurb: "What staff-plus engineers actually do, and how to grow into technical leadership without managing people." },
  { topic: "leadership", title: "Supercommunicators", author: "Charles Duhigg", blurb: "Better conversations come from noticing whether a talk is practical, emotional, or social." },
  { topic: "leadership", title: "Trillion Dollar Coach", author: "Eric Schmidt, Jonathan Rosenberg, Alan Eagle", blurb: "The leadership lessons of Bill Campbell, the coach behind leaders at Google, Apple, and Intuit." },

  // ── Design ─────────────────────────────────────────────────────
  { topic: "design", title: "Blood, Sweat, and Pixels", author: "Jason Schreier", blurb: "Behind-the-scenes stories of how ten video games were made, crunch and all." },
  { topic: "design", featured: true, title: "How Design Makes the World", author: "Scott Berkun", blurb: "How design decisions shape everyday life, and how to judge whether a design actually serves people." },
  { topic: "design", title: "Leonardo's Notebooks: Writing and Art of the Great Master", author: "Leonardo da Vinci", blurb: "Selected writings and drawings from Leonardo's notebooks on art, science, and invention." },
  { topic: "design", featured: true, title: "Reality Is Broken", author: "Jane McGonigal", blurb: "Why games engage us so deeply, and how game design could make real life better." },
  { topic: "design", title: "Thing Explainer: Complicated Stuff in Simple Words", author: "Randall Munroe", blurb: "Blueprints of complex things explained using only the thousand most common English words." },

  // ── Product & Business ─────────────────────────────────────────
  { topic: "product", title: "The 4-Hour Workweek", author: "Timothy Ferriss", blurb: "Escaping the 9-to-5 through automation and outsourcing, and designing life around time instead of money." },
  { topic: "product", title: "Blue Ocean Strategy", author: "W. Chan Kim, Renée Mauborgne", blurb: "Creating uncontested market space instead of fighting rivals head-on in crowded markets." },
  { topic: "product", title: "Disrupt or Die", author: "Jedidiah Yueh", blurb: "A founder's playbook for building startup-style innovation into an established company." },
  { topic: "product", title: "Elon Musk", author: "Ashlee Vance", blurb: "A biography of Elon Musk and the rise of Tesla, SpaceX, and SolarCity." },
  { topic: "product", title: "It Doesn't Have to Be Crazy at Work", author: "Jason Fried, David Heinemeier Hansson", blurb: "The case for calm companies: reasonable hours, fewer meetings, and a sustainable pace." },
  { topic: "product", title: "The Psychology of Money", author: "Morgan Housel", featured: true, blurb: "Short stories on how behavior, not math, drives good and bad financial decisions." },
  { topic: "product", featured: true, title: "Rework", author: "Jason Fried, David Heinemeier Hansson", blurb: "Short, contrarian essays on starting and running a business with less planning and more doing." },
  { topic: "product", title: "Way of the Wolf: Straight Line Selling", author: "Jordan Belfort", blurb: "The Straight Line sales system for guiding a conversation from first contact to close." },
  { topic: "product", title: "The Wealth of Nations", author: "Adam Smith", blurb: "The 1776 foundation of modern economics: markets, the division of labor, and free trade." },

  // ── Mind & Growth ──────────────────────────────────────────────
  { topic: "mind", title: "As a Man Thinketh", author: "James Allen", blurb: "A short 1903 essay on how our thoughts shape our character and circumstances." },
  { topic: "mind", featured: true, title: "Atomic Habits", author: "James Clear", blurb: "Building good habits and breaking bad ones through small changes and better systems." },
  { topic: "mind", title: "Building a Second Brain", author: "Tiago Forte", blurb: "A system for capturing and organizing what you learn so you can turn it into creative work." },
  { topic: "mind", title: "The Courage to Be Disliked", author: "Ichiro Kishimi, Fumitake Koga", blurb: "A dialogue on Adlerian psychology about freedom, self-acceptance, and letting go of others' approval." },
  { topic: "mind", title: "Dopamine Detox", author: "Thibaut Meurisse", blurb: "A short guide to cutting overstimulation so focus and hard work feel easier again." },
  { topic: "mind", title: "Inner Excellence", author: "Jim Murphy", blurb: "Mental training for elite performance, built on mindset, presence, and self-mastery." },
  { topic: "mind", title: "Master Your Emotions", author: "Thibaut Meurisse", blurb: "Practical tools for understanding your emotions and handling the negative ones." },
  { topic: "mind", title: "Mindset: The New Psychology of Success", author: "Carol S. Dweck", blurb: "Fixed versus growth mindsets, and how each one shapes learning and success." },
  { topic: "mind", title: "The PARA Method", author: "Tiago Forte", blurb: "A four-part system for organizing digital files and notes around what you're acting on." },
  { topic: "mind", title: "Science and Human Behavior", author: "B. F. Skinner", blurb: "Skinner's 1953 case for studying human behavior scientifically, through reinforcement." },
  { topic: "mind", title: "Speed Reading", author: "Kam Knight", blurb: "Techniques for reading faster while keeping your comprehension." },
  { topic: "mind", title: "Think and Grow Rich", author: "Napoleon Hill", blurb: "A 1937 classic on desire, persistence, and the habits of successful people." },
  { topic: "mind", title: "Thinking, Fast and Slow", author: "Daniel Kahneman", blurb: "The two systems that drive how we think, and the biases that trip up our judgment." },
  { topic: "mind", title: "Ultralearning", author: "Scott Young", blurb: "Strategies for learning hard skills fast through intense, self-directed projects." },
  { topic: "mind", title: "The Undercover Edge", author: "Derrick Levasseur", blurb: "A former undercover detective's playbook for confidence, reading people, and reaching your goals." },
  { topic: "mind", title: "Unlimited Memory", author: "Kevin Horsley", blurb: "Memory techniques from a memory champion for learning faster and remembering more." },

  // ── Everyday Reads ─────────────────────────────────────────────
  { topic: "everyday", title: "Greenlights", author: "Matthew McConaughey", blurb: "McConaughey's memoir, drawn from decades of journals, on catching more of life's greenlights." },
  { topic: "everyday", title: "The Hitchhiker's Guide to the Galaxy", author: "Douglas Adams", blurb: "A comic science fiction series that begins when Earth is demolished to make way for a hyperspace bypass." },
  { topic: "everyday", title: "Lord of the Flies", author: "William Golding", blurb: "Schoolboys stranded on an island try to govern themselves, with dark results." },
  { topic: "everyday", title: "Of Boys and Men", author: "Richard V. Reeves", blurb: "Why boys and men are falling behind in school, work, and family life, and what could help." },
  { topic: "everyday", title: "A People's History of the United States", author: "Howard Zinn", blurb: "American history told from the side of workers, women, enslaved people, and others usually left out." },
  { topic: "everyday", featured: true, title: "The Witcher", author: "Andrzej Sapkowski", blurb: "A fantasy series following monster hunter Geralt of Rivia through a morally gray world." },
]

export const books: ReadonlyArray<Book> = entries.map((entry) => {
  const slug = slugify(entry.title)
  return { ...entry, slug, cover: NO_COVER.has(slug) ? null : `/books/covers/${slug}.jpg` }
})
