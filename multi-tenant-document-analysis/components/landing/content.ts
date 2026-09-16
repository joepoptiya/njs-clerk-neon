// Landing page copy, ported verbatim from fp-design-system/v3
// ui_kits/flippositive-site/content.js. Kept separate from layout so copy
// stays reviewable on its own. See that file for the copy-voice rules.
export const CONTENT = {
  nav: [
    { label: "What it does", href: "#features" },
    { label: "Deal math", href: "#math" },
    { label: "Who it's for", href: "#who" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],

  hero: {
    kicker: "Fix & flip · New residential construction",
    headline: "Every property, every trade, every dollar — in one place.",
    sub: "FlipPositive runs a residential project from acquisition to closing. Schedule, scope, budget, draws, documents and e-signatures — connected to your books and your bank, so the numbers on the dashboard are the numbers in your account.",
    stats: [
      { value: "10", label: "Connected modules" },
      { value: "4", label: "Role-based views" },
      { value: "1", label: "Budget of record" },
    ],
  },

  shot: {
    kpis: [
      { label: "ARV", value: "$280,000", tone: "var(--text-numeric)" },
      { label: "INVESTED", value: "$218,600", tone: "var(--accent-ink)" },
      { label: "NET PROFIT", value: "$39,000", tone: "var(--status-ontrack-fg)" },
      { label: "NET ROI", value: "17.84%", tone: "var(--status-ontrack-fg)" },
    ],
    rows: [
      { name: "Drywall & paint", amount: "$4,100", status: "In progress", tone: "var(--status-pending-fg)" },
      { name: "Draw 3 request", amount: "$4,630", status: "In review", tone: "var(--status-pending-fg)" },
      { name: "Rough electrical", amount: "$4,460", status: "Complete", tone: "var(--status-ontrack-fg)" },
      { name: "CO-003 vanity", amount: "+$620", status: "Awaiting sig", tone: "var(--status-pending-fg)" },
    ],
  },

  integrations: [
    { abbr: "QB", name: "QuickBooks", color: "#2CA01C" },
    { abbr: "PL", name: "Plaid", color: "#0A85EA" },
    { abbr: "DS", name: "DocuSign", color: "#F5910E" },
    { abbr: "MB", name: "Lender portals", color: "#93C5FD" },
    { abbr: "ST", name: "Stripe", color: "#635BFF" },
  ],

  problem: {
    headline: "A flip loses money in the gaps between tools.",
    lead: "The schedule lives in one app, the budget in a spreadsheet, the contracts in email, and the actual cash in QuickBooks. By the time a variance shows up in the books, the drywall is already hung. Holding costs accrue every single day the gap stays open.",
    items: [
      { title: "The budget is always out of date", body: "Actuals land in the accounting system days after the work happens, so variance surfaces too late to act on." },
      { title: "Trades work off a schedule nobody updated", body: "A one-week slip in rough-in quietly becomes a three-week slip by finishes." },
      { title: "Change orders live in text messages", body: "Unsigned scope changes are the single most common source of a disputed final invoice." },
      { title: "Holding cost is invisible until closing", body: "At $284 a day, a month of drift is $8,520 that never appeared on any report." },
    ],
  },

  features: {
    headline: "Acquisition to closing, without leaving the platform.",
    lead: "Ten connected modules. Every one of them writes to the same budget and the same schedule, so a change in the field shows up in the pro forma the same day.",
    items: [
      { icon: "⌂", title: "Acquisition analyzer", body: "Model ARV, purchase, rehab, hold and closing costs before you make an offer. Every deal scored against your buy-box floor." },
      { icon: "▤", title: "Scheduling", body: "Week-by-week trade schedule with baseline tracking, so you see slip the day it happens, not at closing." },
      { icon: "✎", title: "Scope & change orders", body: "A signed scope of record. Every change order priced, approved and folded back into the budget automatically." },
      { icon: "$", title: "Budget & job costing", body: "Line-item budget versus actual, synced to your ledger by property class. Variance shown only where work is complete." },
      { icon: "◈", title: "Draw management", body: "Build, submit and track lender draws. Approvals gated by role, disbursements reconciled against the bank feed." },
      { icon: "▥", title: "Documents & e-signing", body: "Generate contracts, scopes and change orders from project data, then sign them in place with a full audit trail." },
      { icon: "☰", title: "Team & vendors", body: "One directory for GCs, subs, lenders and accountants — with W-9 and COI expiry tracked and access suspended automatically." },
      { icon: "◉", title: "Daily field log", body: "Dated site notes and photos from the crew, tied to the schedule task they belong to." },
      { icon: "⚠", title: "Progress alerts", body: "Every alert states the consequence and the dollar impact. No notification without a number attached." },
      { icon: "⇄", title: "Accounting & banking", body: "Two-way QuickBooks sync and live bank data through Plaid, so the dashboard and the ledger never disagree." },
    ],
  },

  math: {
    headline: "Net ROI, not gross. Modeled before you buy.",
    lead: "Most tools show you gross profit and stop. FlipPositive carries holding costs, project management, financing and closing costs all the way through — so the number you underwrite against is the number you actually clear.",
    // The client's real deal. Do not substitute invented figures.
    proforma: [
      { label: "After-repair value", value: "$280,000" },
      { label: "Purchase price", value: "$168,000" },
      { label: "Rehab budget", value: "$40,000" },
      { label: "Project management · 6 mo", value: "$7,200" },
      { label: "Insurance, holding, inspection", value: "$3,400" },
      { label: "Total investment", value: "$218,600", kind: "total" },
      { label: "Gross profit · ROI", value: "$61,400 · 28.09%" },
      { label: "Sale closing cost · 8%", value: "$22,400" },
      { label: "Net profit · Net ROI", value: "$39,000 · 17.84%", kind: "net" },
    ],
    points: [
      { figure: "$284/day", title: "Holding cost, surfaced daily", body: "Project management, insurance, utilities and taxes divided down to the day — the number that punishes delay." },
      { figure: "10.25 pts", title: "The gap between gross and net", body: "28.09% gross against 17.84% net on this deal. Underwriting on gross is how a good flip becomes a break-even one." },
      { figure: "8%", title: "Closing costs, modeled up front", body: "Set as a percentage of ARV from the first offer, not discovered on the settlement statement." },
      { figure: "+$180", title: "Variance you can actually act on", body: "Budget variance reported only against completed lines, so an in-progress trade never reads as an overrun." },
    ],
  },

  who: {
    headline: "One project, four sets of eyes, four sets of permissions.",
    lead: "Multi-tenant from the ground up. Invite a GC, a lender rep or an accountant and they see exactly their slice — nothing else.",
    items: [
      { initials: "DR", title: "Investor / owner", color: "var(--trade-1)", body: "Portfolio ROI, capital deployed, holding cost per day and net profit across every active property.", access: "Full admin · approves draws and change orders" },
      { initials: "MK", title: "General contractor", color: "var(--trade-2)", body: "The schedule, the signed scope, and the draw requests for the jobs assigned to them. Nothing about your margin.", access: "Assigned projects · submits draws" },
      { initials: "TB", title: "Project manager", color: "var(--trade-3)", body: "Every project's schedule, field log and vendor list, with change orders raised for owner approval.", access: "All projects · cannot release funds" },
      { initials: "LN", title: "Lender / capital partner", color: "var(--trade-5)", body: "Draw packages, inspection status and funding burndown for the deals they financed.", access: "Draws and documents only" },
    ],
  },

  pricing: {
    headline: "Priced per active project, not per seat.",
    lead: "Invite every trade, lender and accountant on the job at no extra cost — charging per seat is what keeps the people who need the schedule off the schedule.",
    note: "A project is active from acquisition through closing. Archived projects stay readable at no charge, so your records and audit trail never go behind a paywall.",
    // PLACEHOLDER PRICING — not supplied by the client. Confirm before publishing.
    plans: [
      {
        name: "Single project", price: "$99", unit: "/ project / mo", featured: false,
        who: "One flip at a time. Everything in the platform, no modules held back.",
        items: ["All 10 modules", "Unlimited collaborators", "QuickBooks & Plaid sync", "E-signing included", "Archived projects stay readable"],
        ctaLabel: "Start a project",
      },
      {
        name: "Portfolio", price: "$79", unit: "/ project / mo", featured: true,
        who: "Three or more active projects. Portfolio dashboard and cross-project reporting.",
        items: ["Everything in Single project", "Portfolio ROI dashboard", "Cross-project capital burndown", "Custom buy-box rules", "Lender portal integrations"],
        ctaLabel: "Start a project",
      },
      {
        name: "Builder services", price: "Talk to us", unit: "", featured: false,
        who: "We run the project management for other builders and investors, on your budget and schedule.",
        items: ["Dedicated project manager", "We build the scope and schedule", "Draw administration handled", "White-labelled owner reporting", "Fixed monthly fee per project"],
        ctaLabel: "Book a walkthrough",
      },
    ],
  },

  faqs: [
    { q: "How is this different from Buildertrend or CoConstruct?", a: "Those are built for builders running client jobs, where the money question is \"did we bill it\". FlipPositive is built for the investor side, where the question is net ROI after holding, financing and closing costs. The pro forma is the centre of the product, not a report bolted on." },
    { q: "Do my subs have to pay for a seat?", a: "No. Pricing is per active project and collaborators are unlimited. Charging per seat is what keeps the people who need the schedule off the schedule." },
    { q: "What does the QuickBooks sync actually do?", a: "Two-way. Bills and draws post to your ledger classed by property, and actuals flow back into the job budget, so the dashboard and the books reconcile without manual entry." },
    { q: "Is the e-signature legally binding?", a: "Yes — compliant with ESIGN and UETA, with a recorded audit trail of signer, timestamp and IP. DocuSign is available as a fallback where a lender requires it." },
    { q: "Can I use it for new construction, not just flips?", a: "Yes. New residential construction is a first-class project type with its own phase set, permitting milestones and draw schedule." },
    { q: "What happens to a project after I sell?", a: "It archives and stays fully readable at no charge. Your records, documents and audit trail never go behind a paywall — that matters at tax time and in a dispute." },
  ],

  cta: "Set up your first property in under an hour — address, ARV, purchase, rehab budget and hold period. The pro forma, schedule and draw plan build themselves from there.",

  footer: {
    blurb: "Project and portfolio management for residential real-estate investors, developers and contractors.",
    columns: [
      { title: "PLATFORM", links: [
        { label: "Acquisition analyzer", href: "#features" },
        { label: "Scheduling", href: "#features" },
        { label: "Budget & draws", href: "#features" },
        { label: "Documents & e-signing", href: "#features" },
        { label: "Integrations", href: "#features" },
      ] },
      { title: "WHO IT'S FOR", links: [
        { label: "Fix & flip investors", href: "#who" },
        { label: "Home builders", href: "#who" },
        { label: "General contractors", href: "#who" },
        { label: "Lenders & capital partners", href: "#who" },
        { label: "Builder services", href: "#pricing" },
      ] },
      { title: "COMPANY", links: [
        { label: "About FlipPositive", href: "#top" },
        { label: "Pricing", href: "#pricing" },
        { label: "Contact sales", href: "#start" },
        { label: "Book a walkthrough", href: "#start" },
        { label: "Careers", href: "#top" },
      ] },
      { title: "SUPPORT", links: [
        { label: "Help centre", href: "#faq" },
        { label: "FAQ", href: "#faq" },
        { label: "System status", href: "#top" },
        { label: "Security", href: "#top" },
        { label: "Sign in", href: "#top" },
      ] },
    ],
    legal: [
      { label: "Privacy policy", href: "#top" },
      { label: "Terms of service", href: "#top" },
      { label: "Accessibility", href: "#top" },
      { label: "Cookie preferences", href: "#top" },
    ],
  },
};
