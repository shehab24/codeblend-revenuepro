export const en = {
  common: {
    brandTagline: "Digital Solutions",
    nav: {
      work: "Work",
      about: "About",
      quote: "Get a free quote",
      services: "Services",
      products: "Products",
      features: "Features",
      pricing: "Pricing",
      fraudCheck: "Fraud Check",
      blog: "Blog",
      contact: "Contact",
      bookCall: "Book a call",
      getStarted: "Get Started",
      login: "Log in",
      dashboard: "Dashboard",
      menu: "Menu",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    serviceMenu: {
      wordpress: { title: "WordPress & WooCommerce", desc: "Plugins, stores & integrations" },
      ai: { title: "AI Automation", desc: "Chatbots, agents & workflows" },
      shopify: { title: "Shopify", desc: "Stores, themes & custom apps" },
      all: "View all services",
    },
    productMenu: {
      revenuepro: { title: "RevenuePro", desc: "WooCommerce fraud & order automation" },
      codepay: { title: "CodePay", desc: "0% commission MFS payment gateway" },
      expense: { title: "Expense Tracker", desc: "Automated cashflow ledger" },
    },
    switcher: {
      label: "Language & currency",
      en: "English · USD",
      bn: "বাংলা · BDT",
    },
    footer: {
      about:
        "A web development and AI automation studio. We build fast WordPress and Shopify sites, landing pages and custom apps, and automate the busywork with AI.",
      services: "Services",
      products: "Products",
      company: "Company",
      contact: "Contact",
      location: "Dhaka, Bangladesh",
      rights: "All rights reserved.",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      connect: "Connect",
      aboutUs: "About",
      faq: "FAQ",
      worldwide: "Working with clients worldwide",
      tagline: "Websites and AI automation that grow your business.",
    },
    lead: {
      title: "Let's talk about your project",
      subtitle: "Tell us what you need and we'll get back to you within 24 hours.",
      service: "Service",
      name: "Full name",
      namePlaceholder: "Your full name",
      email: "Email",
      phone: "Phone / WhatsApp",
      phonePlaceholder: "With country code",
      website: "Website URL",
      message: "Message",
      messagePlaceholder: "Briefly describe what you want to build or automate",
      submit: "Send request",
      submitting: "Sending...",
      successTitle: "Request received",
      successBody: "We've sent a confirmation to your email. Sign in to track the status of your request.",
      signIn: "Sign in",
      close: "Close",
      bookTitle: "Book a free call",
      bookSubtitle: "Share your contact details, then pick a time that suits you for a 30-minute call.",
      bookSubmit: "Continue to pick a time",
      scheduleTitle: "Pick a time for your call",
      scheduleSubtitle: "Your details are saved. Choose a slot below and you'll get a calendar invite.",
      scheduledTitle: "Your call is booked",
      scheduledBody: "A calendar invite is on its way to your email. Talk soon!",
    },
    faqAside: {
      eyebrow: "FAQ",
      subtitle: "Quick answers to what clients ask us most. Can't find yours?",
      title: "Still have questions?",
      desc: "Talk directly to the people who will build your project.",
      whatsapp: "Chat on WhatsApp",
      email: "Email us",
      reply: "Replies within 24 hours",
    },
    cta: {
      startProject: "Start a project",
      bookCall: "Get a free consultation",
      openDashboard: "Open dashboard",
      learnMore: "Learn more",
      getQuote: "Get a quote",
      viewPricing: "View pricing",
    },
  },

  home: {
    meta: {
      title: "CodeBlend — Websites, Shopify Stores & AI Automation for Growing Businesses",
      description: "We design and build WordPress and Shopify websites, high-converting landing pages and AI automation for businesses worldwide — with fixed prices and support after launch.",
    },
    hero: {
      // TODO(owner): confirm how many new projects you take each month.
      available: "Taking 3 new projects this month",
      // Headline reads: titleA + em (green italic) + titleB.
      titleA: "Fast websites that",
      em: "grow",
      titleB: "your business",
      subtitle:
        "WordPress, Shopify and Next.js sites, landing pages and AI automation, built by a senior team. Fixed price, fixed timeline, and we stay after launch.",
      primary: "Get a free quote",
      secondary: "See pricing",
      reply: "Fixed quote within 24 hours · No obligation",
      // TODO(owner): confirm the number of countries.
      proof: ["Clients in 6 countries", "You own all the code"],
      trust: ["Fixed-price quotes", "90+ PageSpeed guarantee", "30 days of free fixes"],
      rating: "{avg} from {count} client reviews",
      // Hero version B (preview at /en?hero=b).
      b: {
        titleA: "Websites that sell, live in",
        em: "7 days",
        titleB: "",
        // {price} comes from the landing-page package in serviceOffers.ts.
        subtitle: "WordPress, Shopify and landing pages built by a senior team, at a fixed price starting at {price}.",
        primary: "Get a quote in 24 hours",
        // TODO(owner): confirm your working days and hours.
        reply: "We reply within 24 hours · Mon–Sat",
        // TODO(owner): confirm the number of websites launched.
        launched: "50+ websites launched",
      },
      // Hero version B: the problems a buyer arrives with, and what we do about each.
      problems: [
        { problem: "Your site is slow and visitors leave", fix: "We make it load in under 2 seconds", href: "/services/wordpress" },
        { problem: "Ads get clicks but no enquiries", fix: "A landing page built to turn clicks into leads", href: "/pricing" },
        { problem: "Leads wait hours for a reply", fix: "AI answers and follows up in minutes", href: "/services/ai-automation" },
      ],
      build: {
        title: "Landing page build",
        status: "On schedule",
        steps: [
          { day: "Day 1", label: "Brief and fixed quote" },
          { day: "Day 2–3", label: "Design you approve" },
          { day: "Day 4–6", label: "Build and speed tuning" },
          { day: "Day 7", label: "Live on your domain" },
        ],
        // Index of the step shown as "in progress".
        current: 2,
        footer: "Typical agency: 6–8 weeks",
      },
    },
    about: {
      eyebrow: "Who we are",
      // **text** is highlighted.
      statement: "We're a **small team** of developers and designers. We build **websites and AI automation** that run real businesses, and we **stay after launch**.",
    },
    film: {
      eyebrow: "The film",
      title: "From brief to live website.",
      highlight: "In 7 days.",
      caption: "A short look at how we plan, build and launch your site.",
      cover: "See how we build in 42 seconds",
    },
    how: {
      eyebrow: "How it works",
      title: "From brief to live in",
      highlight: "7 days.",
      subtitle: "A clear, day-by-day process for landing pages. No endless back-and-forth.",
      agency: "Typical agency",
      agencyTime: "6–8 weeks",
      us: "CodeBlend",
      usTime: "7 days",
      steps: [
        { day: "Day 1", title: "Kickoff call", desc: "A free 30-minute call. We agree on goals, pages and content.", tag: "30-min call" },
        { day: "Day 2", title: "Design", desc: "A custom design for your brand. You review it before we build.", tag: "Design preview" },
        { day: "Day 3–4", title: "Build", desc: "Built on WordPress, Shopify or Next.js. Fast and fully responsive.", tag: "Staging link" },
        { day: "Day 5–6", title: "Speed & SEO", desc: "90+ PageSpeed, on-page SEO, forms and tracking set up.", tag: "Speed report" },
        { day: "Day 7", title: "Launch", desc: "Live on your domain, with a handover so you can edit it yourself.", tag: "You're live" },
      ],
      cta: "Start your 7-day launch",
      note: "Full websites and stores get their own timeline in your quote.",
    },
    pricing: {
      eyebrow: "Pricing",
      title: "Pick a package.",
      highlight: "We'll handle the rest.",
      subtitle: "Fixed prices. Clear timelines. No agency fluff.",
      compare: "Compare all prices",
    },
    automation: {
      eyebrow: "AI automation",
      title: "Every lead answered in minutes,",
      highlight: "even at 2am.",
      body: "AI agents and n8n workflows that reply to enquiries, qualify leads, update your CRM and follow up, so nothing slips through while you sleep.",
      points: ["AI chatbots for your website, WhatsApp and Messenger", "Lead scoring and instant first replies", "CRM, Google Sheets and Slack updates", "Automatic follow-ups when a lead goes quiet"],
      button: "Book an automation call",
    },
    caseStudy: {
      eyebrow: "Latest case study",
      read: "Read the case study",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Questions,",
      highlight: "answered.",
      button: "Ask us anything",
    },
    contact: {
      checks: ["Fixed price, no surprise invoices", "Custom design, not a template", "You own everything"],
      formTitle: "Get a free quote",
    },
    flow: {
      title: "Live automation",
      status: "Running",
      steps: [
        { label: "New lead", detail: "Website form · Facebook ad" },
        { label: "AI qualifies it", detail: "Scores the lead and drafts a reply" },
        { label: "CRM updated", detail: "HubSpot · Google Sheets" },
        { label: "Follow-up sent", detail: "Email + WhatsApp" },
      ],
      // TODO(owner): demo figure — confirm or change.
      footer: "Saved 3.5 hours of manual work today",
    },
    stats: [
      // TODO(owner): confirm "50+" and the 90+ PageSpeed guarantee.
      { value: "50+", label: "Brands served" },
      { value: "7 days", label: "Landing page delivery" },
      { value: "90+", label: "PageSpeed score guaranteed" },
      { value: "30 days", label: "Free fixes after launch" },
    ],
    pillars: {
      eyebrow: "What we do",
      title: "Three ways we grow",
      highlight: "your business",
      subtitle: "Pick one or combine them — most clients start with a website and add automation as they grow.",
      explore: "Explore",
      items: {
        wordpress: {
          title: "WordPress & WooCommerce",
          desc: "Fast, secure stores and custom plugins built around how your business actually works.",
          points: ["Custom plugins & integrations", "WooCommerce stores & checkout", "Speed & security hardening"],
        },
        ai: {
          title: "AI Automation",
          desc: "Put repetitive work on autopilot with AI agents, chatbots and connected workflows.",
          points: ["AI chatbots & support agents", "n8n / Make / Zapier workflows", "AI content & product data"],
        },
        shopify: {
          title: "Shopify",
          desc: "Conversion-focused Shopify stores, themes and apps — with local payment and courier support.",
          points: ["Store setup & custom themes", "Custom Shopify apps", "Migrations from WooCommerce"],
        },
      },
    },
    process: {
      eyebrow: "How we work",
      title: "From idea to live",
      highlight: "in weeks, not months",
      steps: [
        { title: "Discover", desc: "A free call to understand your goals, current tools and bottlenecks." },
        { title: "Plan & quote", desc: "A clear scope, timeline and fixed price before any work starts." },
        { title: "Build & automate", desc: "We design, develop and connect everything, with regular previews." },
        { title: "Launch & support", desc: "We go live together and stay on for updates, fixes and growth." },
      ],
    },
    products: {
      eyebrow: "Our products",
      title: "Ready-made tools for",
      highlight: "e-commerce teams",
      subtitle: "Built from what we learned running stores for our clients. Use them on their own or as part of a project.",
      explore: "Explore",
      items: {
        revenuepro: {
          tag: "WooCommerce plugin",
          title: "RevenuePro",
          desc: "Courier-based fraud detection, OTP verification, partial payments and courier auto-booking.",
        },
        codepay: {
          tag: "Payment gateway",
          title: "CodePay",
          desc: "Accept bKash, Nagad, Rocket and bank transfers with 0% commission and automatic TrxID matching.",
        },
        expense: {
          tag: "Cashflow ledger",
          title: "Expense Tracker",
          desc: "Turn MFS SMS alerts into a live inflow/outflow dashboard with exports and multi-device sync.",
        },
      },
    },
    why: {
      eyebrow: "Why CodeBlend",
      title: "A partner who understands",
      highlight: "growing businesses",
      items: [
        { title: "Engineers, not just designers", desc: "We build and run our own software that handles real orders every day, so your project gets production-grade engineering." },
        { title: "Local and global ready", desc: "bKash, Nagad and Bangladeshi couriers, or Stripe, PayPal and international shipping — we've done both." },
        { title: "Automation-first", desc: "Every project looks for manual work we can remove with AI or a well-built workflow." },
        { title: "Support that stays", desc: "Direct WhatsApp access to the people who built your system, not a ticket queue." },
      ],
    },
    logos: "Trusted by growing businesses",
    work: {
      title: "Brands we've",
      em: "built for",
      subtitle: "Stores, landing pages and business sites, live and taking orders today.",
      visit: "Visit site",
    },
    services: {
      title: "What we build, and",
      em: "what it costs",
      subtitle: "Every project starts with a fixed quote. These are the starting prices.",
      custom: "Custom quote",
      all: "See all packages",
      items: [
        { title: "Landing pages", desc: "One page built to turn ad clicks into leads or sales.", offer: "landing-page", href: "/pricing" },
        { title: "WordPress & WooCommerce", desc: "Business sites and stores you can edit yourself.", offer: "website", href: "/services/wordpress" },
        { title: "Shopify", desc: "Stores, themes and apps that make checkout easy.", offer: "shopify", href: "/services/shopify" },
        { title: "Next.js development", desc: "Fast custom sites and web apps for when a theme won't do.", offer: "custom-app", href: "/pricing" },
        { title: "WordPress Speed Fix", desc: "A slow site made fast, at a fixed price.", offer: "speed-fix", href: "/pricing" },
        { title: "AI & workflow automation", desc: "Leads answered, CRMs updated and follow-ups sent for you.", offer: "ai-automation", href: "/services/ai-automation" },
        { title: "White-label for agencies", desc: "Your brand, our developers. Built quietly and on time.", offer: "", href: "/contact" },
        { title: "Care plan", desc: "Updates, backups, fixes and small changes every month.", offer: "care-plan", href: "/pricing" },
      ],
    },
    bento: {
      title: "Not sure where to start?",
      desc: "Tell us what slows your business down. We'll recommend the right mix of store, automation and tools — free.",
      button: "Book a free consultation",
      note: "No obligation · Reply within 24 hours",
      steps: [
        { title: "Free 30-min call", detail: "Share your goals" },
        { title: "Written plan", detail: "Scope & timeline" },
        { title: "Fixed quote", detail: "Within 24 hours" },
      ],
    },
    testimonials: {
      eyebrow: "Testimonials",
      title: "What clients say",
      highlight: "about working with us",
      subtitle: "Real feedback from business owners we have built for.",
      source: "View review",
      rating: "{avg} average from {count} client reviews",
    },
    faqTitle: "Frequently asked questions",
    // {speed} {landing} {website} {shopify} {care} are filled from the price config (serviceOffers.ts).
    faqItems: [
      { q: "How much does a website cost?", a: "We work at fixed prices. A WordPress Speed Fix starts at {speed}, a landing page at {landing}, a WordPress website at {website} and a Shopify store at {shopify}. AI automation is quoted per workflow. Anything custom gets a fixed quote within 24 hours, and the price doesn't change mid-project." },
      { q: "How long does it take?", a: "A landing page goes live in 7 days. A WordPress website or Shopify store usually takes 2–3 weeks. Your quote states the exact timeline." },
      // TODO(owner): confirm the hours you overlap with clients.
      { q: "You're in Bangladesh. How do we work across time zones?", a: "We overlap with UK and EU working hours and book calls in your time zone, including US mornings. Day to day we use email, WhatsApp or Slack, and you get a progress update at every step." },
      // TODO(owner): confirm payment methods and the deposit split.
      { q: "How do I pay?", a: "You get a USD invoice. Pay by bank transfer (Wise), PayPal or card. Most projects are 50% to start and 50% at launch." },
      { q: "Who owns the website and the code?", a: "You do. At handover you get the code, design files and every account in your name. No lock-in." },
      { q: "What happens after launch?", a: "Every project includes 30 days of free fixes. After that you can stay on a care plan from {care} for updates, backups and small changes." },
      { q: "Do you work with agencies?", a: "Yes. We build white-label for agencies under your brand, and we're happy to sign an NDA." },
    ],
    showcase: {
      eyebrow: "Our network",
      title: "Trusted by growing brands",
      subtitle: "Powering stores, payments and logistics for e-commerce teams.",
    },
    finalCta: {
      title: "Let's build something that grows your business",
      subtitle: "Book a free 30-minute call. You'll get a clear plan and a fixed quote within 24 hours — no obligation.",
      primary: "Book a free call",
      secondary: "Chat on WhatsApp",
    },
  },

  contact: {
    meta: {
      title: "Contact CodeBlend — Book a Free Call or Get a Quote",
      description: "Talk to CodeBlend about a WordPress or Shopify website, a landing page or AI automation. Book a free 30-minute call, message us on WhatsApp or send a request.",
    },
    eyebrow: "Contact",
    title: "Let's talk about",
    highlight: "your project",
    subtitle: "Tell us what you need. You'll hear back within 24 hours with next steps — or book a call and pick a time right now.",
    formTitle: "Send us a request",
    service: "What do you need?",
    budget: "Budget",
    budgetOptions: ["Under $500", "$500–1,500", "$1,500–5,000", "$5,000+", "Not sure yet"],
    serviceOptions: ["Landing page", "WordPress website", "Shopify store", "WordPress speed fix", "AI automation", "Website care plan", "Web or mobile app", "Something else"],
    submit: "Send request",
    submitting: "Sending...",
    successTitle: "Thanks — we got your request",
    successBody: "We'll reply within 24 hours. Check your email for a confirmation.",
    callTitle: "Book a free call",
    callDesc: "30 minutes, no obligation. Pick a time that suits you.",
    callButton: "Pick a time",
    whatsappTitle: "WhatsApp",
    whatsappDesc: "Fastest way to reach us for quick questions.",
    emailTitle: "Email",
    locationTitle: "Based in Dhaka",
    locationDesc: "Working with clients worldwide, in English and Bangla.",
  },

  blog: {
    meta: {
      title: "Blog — WordPress, Shopify & AI Automation Guides | CodeBlend",
      description: "Practical guides on website speed, WordPress, Shopify and AI automation from the CodeBlend team.",
    },
    eyebrow: "Blog",
    title: "Guides for growing",
    highlight: "your website",
    subtitle: "Practical advice on speed, conversions and automation — from the team that builds them.",
    readMore: "Read article",
    minRead: "min read",
    englishOnly: "",
    by: "By",
    empty: "New articles are on the way. Check back soon.",
    latest: "Latest from the blog",
    viewAll: "View all articles",
    backToBlog: "All articles",
    ctaTitle: "Want us to do this for you?",
    ctaBody: "Book a free call and get a fixed quote within 24 hours.",
  },

  services: {
    meta: {
      title: "Services — WordPress, Shopify & AI Automation | CodeBlend",
      description: "WordPress and WooCommerce development, Shopify stores and apps, and AI automation for e-commerce businesses.",
    },
    hero: {
      eyebrow: "Services",
      title: "Everything your store needs,",
      highlight: "built by one team",
      subtitle: "From the first page of your store to the AI agent answering customers at 2 AM — we design, build and maintain it.",
    },
    pillars: {
      wordpress: {
        tag: "WordPress & WooCommerce",
        title: "WordPress that works the way you do",
        desc: "We've built and maintained WooCommerce stores for years — including our own RevenuePro plugin. We know where stores lose money and how to fix it.",
        items: [
          { title: "Custom plugin development", desc: "Features no off-the-shelf plugin offers, built cleanly and update-safe." },
          { title: "WooCommerce stores", desc: "Product catalogues, checkout flows, subscriptions and multi-vendor setups." },
          { title: "Payment & courier integrations", desc: "bKash, Nagad, SSLCommerz, Stripe, Steadfast, Pathao, RedX and more." },
          { title: "Speed & security", desc: "Core Web Vitals tuning, caching, hardening and malware clean-up." },
          { title: "Theme customization", desc: "Pixel-accurate designs on Elementor, Gutenberg or custom themes." },
          { title: "Care plans", desc: "Updates, backups, monitoring and small changes every month." },
        ],
        cta: "Discuss a WordPress project",
        lead: "WordPress Development",
      },
      ai: {
        tag: "AI Automation",
        title: "Let AI handle the repetitive work",
        desc: "We connect AI models to your store, inbox and tools so orders, leads and customer questions are handled automatically — with a human in the loop where it matters.",
        items: [
          { title: "AI chatbots & support agents", desc: "Trained on your products and policies, on your website, Messenger or WhatsApp." },
          { title: "Workflow automation", desc: "n8n, Make and Zapier flows that connect your store, CRM, sheets and email." },
          { title: "AI for WordPress & Shopify", desc: "Generate product descriptions, SEO content and translations in bulk." },
          { title: "Order & lead automation", desc: "Auto-confirm orders, score leads, book couriers and send follow-ups." },
          { title: "Custom AI integrations", desc: "OpenAI, Claude and Gemini APIs wired into your own apps and dashboards." },
          { title: "Reporting assistants", desc: "Daily sales, stock and ad-spend summaries delivered to your phone." },
        ],
        cta: "Automate my business",
        lead: "AI Automation",
      },
      shopify: {
        tag: "Shopify",
        title: "Shopify stores built to convert",
        desc: "Launch fast on Shopify with a store that looks like your brand, not a template — and connect it to the local payment and courier services your customers use.",
        items: [
          { title: "Store setup & design", desc: "Complete store builds with collections, navigation and brand styling." },
          { title: "Custom theme development", desc: "Liquid and Online Store 2.0 sections tailored to your products." },
          { title: "Custom Shopify apps", desc: "Private and public apps for features your store needs." },
          { title: "Migrations", desc: "Move products, customers and orders from WooCommerce or other platforms." },
          { title: "Local payments & couriers", desc: "bKash, Nagad and Bangladeshi courier integrations for Shopify." },
          { title: "Conversion optimization", desc: "Faster pages, better product pages and a smoother checkout." },
        ],
        cta: "Start a Shopify project",
        lead: "Shopify Development",
      },
    },
    extras: {
      eyebrow: "Also available",
      title: "More ways we can help",
      items: [
        { title: "API integration", desc: "Connect couriers, SMS gateways, ERPs and payment providers.", lead: "API Integration" },
        { title: "Landing pages & funnels", desc: "High-converting pages for ad campaigns and product launches.", lead: "Landing Page Design" },
        { title: "Maintenance & support", desc: "Ongoing fixes, updates and performance work for any stack.", lead: "Maintenance & Support" },
      ],
    },
    stack: {
      title: "Tools & platforms we work with",
    },
    faq: {
      title: "Frequently asked questions",
      items: [
        { q: "How much does a project cost?", a: "Every project gets a fixed quote after a free call, so the price never changes mid-project. Our common packages and their starting prices are listed on the Services page." },
        { q: "How long does it take?", a: "Most automations go live in 1–2 weeks. A complete store usually takes 3–6 weeks." },
        { q: "Do you work with clients outside Bangladesh?", a: "Yes. We work with clients worldwide and invoice in USD or BDT." },
        { q: "What happens after launch?", a: "You get a support period with every project, and optional monthly care plans after that." },
      ],
    },
  },

  serviceDetail: {
    labels: {
      breadcrumb: "Services",
      offeringsEyebrow: "What we build",
      offeringsTitle: "Everything you need,",
      offeringsHighlight: "handled by specialists",
      useCasesEyebrow: "Who it's for",
      useCasesTitle: "Built for teams like yours",
      processEyebrow: "How it works",
      processTitle: "A simple, predictable process",
      includedEyebrow: "Every project",
      includedTitle: "What's always included",
      included: [
        "Free discovery call & written scope",
        "Fixed price and timeline up front",
        "Design previews before development",
        "Clean, documented, update-safe code",
        "Launch support and full handover",
        "30 days of free fixes after launch",
      ],
      engagementTitle: "Ways to work with us",
      engagements: [
        { title: "Fixed-scope project", desc: "A clear scope, timeline and price. Best for new builds and one-off automations." },
        { title: "Monthly care plan", desc: "A set number of hours each month for improvements, updates and support." },
        { title: "Dedicated developer", desc: "A developer from our team working with you part-time or full-time." },
      ],
      stackEyebrow: "Tools & platforms",
      stackTitle: "The stack we work with",
      faqTitle: "Frequently asked questions",
      relatedTitle: "Explore other services",
      viewService: "View service",
      ctaTitle: "Let's build it together",
      ctaSubtitle: "Book a free call. You'll get a clear plan and a fixed quote within 24 hours.",
    },
    wordpress: {
      meta: {
        title: "WordPress & WooCommerce Development | CodeBlend",
        description: "Custom WordPress plugins, WooCommerce stores, payment and courier integrations, speed optimization and care plans.",
      },
      heroTitle: "WordPress & WooCommerce,",
      heroHighlight: "engineered for growth",
      bullets: ["Custom plugins, no bloat", "Local & global payment gateways", "Core Web Vitals optimized"],
      visual: {
        url: "yourstore.com/wp-admin",
        plugin: "Store Automation",
        active: "Active",
        toggles: ["Courier auto-booking", "Fraud check at checkout", "Order SMS alerts"],
        speed: "PageSpeed",
        score: "98",
        orders: "Orders today",
        ordersValue: "126",
      },
      useCases: [
        { title: "Growing WooCommerce stores", desc: "Your store has outgrown off-the-shelf plugins and needs features built for how you sell." },
        { title: "Businesses with custom workflows", desc: "Bookings, memberships, B2B pricing or internal tools that need to live inside WordPress." },
        { title: "Agencies that need a dev partner", desc: "White-label plugin and WooCommerce development for your client projects." },
      ],
      stack: ["WordPress", "WooCommerce", "PHP", "Elementor", "Gutenberg", "ACF", "REST API", "MySQL", "Cloudflare", "bKash", "SSLCommerz", "Stripe", "Steadfast", "Pathao"],
      faq: [
        { q: "Can you work on my existing WordPress site?", a: "Yes. We start with a quick audit, then improve, extend or fix what you already have — no rebuild unless it's genuinely needed." },
        { q: "Will custom plugins break when WordPress updates?", a: "We follow WordPress coding standards and use hooks instead of editing core or theme files, so updates stay safe." },
        { q: "Can you connect bKash, Nagad and local couriers?", a: "Yes — we built RevenuePro and CodePay, so bKash, Nagad, Steadfast, Pathao and RedX integrations are our everyday work." },
      ],
    },
    ai: {
      meta: {
        title: "AI Automation for E-commerce & Businesses | CodeBlend",
        description: "AI chatbots and support agents, n8n/Make/Zapier workflows, AI content and custom OpenAI, Claude and Gemini integrations.",
      },
      heroTitle: "AI automation that",
      heroHighlight: "works while you sleep",
      bullets: ["Answers customers 24/7", "Connects all your tools", "Human-in-the-loop by design"],
      visual: {
        agent: "AI Assistant",
        online: "Online",
        q1: "Is the blue hoodie available in XL?",
        a1: "Yes — 4 left in XL. Shall I reserve one and send you a payment link?",
        q2: "Yes please!",
        action: "Order #1042 created · payment link sent",
        flow: ["Messenger", "AI agent", "WooCommerce", "Sheets"],
      },
      useCases: [
        { title: "Online stores", desc: "Answer product questions, confirm COD orders and recover carts automatically, day and night." },
        { title: "Service businesses", desc: "Qualify leads, book appointments and follow up without anyone copying data between apps." },
        { title: "Teams buried in admin", desc: "Turn reports, data entry and routine emails into workflows that run on their own." },
      ],
      stack: ["OpenAI", "Claude", "Gemini", "n8n", "Make", "Zapier", "LangChain", "WhatsApp Business API", "Messenger", "Google Sheets", "HubSpot", "Python", "Node.js"],
      faq: [
        { q: "Will the AI give customers wrong answers?", a: "We ground the assistant in your own products and policies, limit what it can do, and hand over to a human whenever it isn't sure." },
        { q: "Do I need to change the tools I already use?", a: "Usually not. We connect the tools you already have — your store, inbox, sheets and CRM — rather than replacing them." },
        { q: "What does it cost to run?", a: "AI usage costs are typically small and paid directly to the provider. We estimate them for you before we build." },
      ],
    },
    shopify: {
      meta: {
        title: "Shopify Store, Theme & App Development | CodeBlend",
        description: "Shopify store setup and design, custom Liquid themes, custom apps, migrations and local payment and courier integrations.",
      },
      heroTitle: "Shopify stores that",
      heroHighlight: "look premium and sell more",
      bullets: ["Custom Online Store 2.0 themes", "Custom apps & integrations", "Migrations without downtime"],
      visual: {
        url: "yourbrand.com",
        collection: "New arrivals",
        product: "Linen Overshirt",
        price: "$24.00",
        add: "Add to cart",
        pay: "Checkout with",
        methods: ["bKash", "Card", "COD"],
        badge: "Online Store 2.0",
      },
      useCases: [
        { title: "New brands launching", desc: "Go live quickly with a store that feels like your brand from the first visit." },
        { title: "Stores moving from WooCommerce", desc: "Move products, customers, orders and SEO safely, with redirects in place." },
        { title: "Bangladeshi brands on Shopify", desc: "Add bKash, Nagad and local courier booking that Shopify doesn't offer out of the box." },
      ],
      stack: ["Shopify", "Liquid", "Online Store 2.0", "Shopify Functions", "Polaris", "Remix", "GraphQL Admin API", "Hydrogen", "Klaviyo", "Meta Pixel", "bKash", "Pathao"],
      faq: [
        { q: "Do you use templates or design from scratch?", a: "Both are possible. We can customise a premium theme to save time, or build a fully custom theme for a unique brand." },
        { q: "Can you migrate my WooCommerce store?", a: "Yes. We move products, variants, customers and order history, and set up redirects so you keep your search rankings." },
        { q: "Can Shopify accept bKash and Nagad?", a: "Yes, through a custom integration. We also connect local couriers so orders are booked automatically." },
      ],
    },
  },

  features: {
    meta: {
      title: "Features — RevenuePro, CodePay & Expense Tracker | CodeBlend",
      description: "Courier fraud checks, OTP verification, auto-verified MFS payments and automated cashflow tracking — every feature of RevenuePro, CodePay and Expense Tracker.",
    },
    hero: {
      eyebrow: "Product features",
      title: "Every feature across",
      highlight: "our product suite",
      subtitle: "A detailed look at what RevenuePro, CodePay and Expense Tracker can do for your store.",
    },
    explore: "Explore",
    sections: {
      revenuepro: {
        tag: "Product 01 · RevenuePro",
        title: "RevenuePro features",
        desc: "WooCommerce protection, automated fraud prevention, courier syncing and order verification.",
        items: [
          { title: "Automated fraud detection", desc: "Block duplicate orders, suspicious IPs, blacklisted numbers and serial returners automatically." },
          { title: "OTP mobile verification", desc: "Send an SMS code to confirm the buyer's number before an order is placed." },
          { title: "Abandoned cart recovery", desc: "Capture checkout details in real time and send SMS and email recovery alerts." },
          { title: "One-click courier upload", desc: "Send orders straight to courier portals with automatic status updates." },
          { title: "Bulk printing", desc: "Print shipping labels, stickers and invoices in bulk with one click." },
          { title: "Delivery history in WP admin", desc: "See each buyer's delivery success rate and previous order flags inside WooCommerce." },
        ],
      },
      codepay: {
        tag: "Product 02 · CodePay",
        title: "CodePay features",
        desc: "Direct MFS payments, zero gateway commission and Android SMS auto-matching.",
        items: [
          { title: "Direct MFS payments", desc: "Receive bKash, Nagad, Rocket and Upay payments straight to your own wallet." },
          { title: "0% gateway commission", desc: "Save 2–3% on every order by removing traditional gateway fees." },
          { title: "Android SMS sync app", desc: "Forward incoming payment SMS from your phone to your store in real time." },
          { title: "Real-time TrxID matching", desc: "Verify submitted transaction IDs instantly against incoming SMS." },
          { title: "Brand customizer", desc: "Match the checkout page to your store's logo and colours." },
          { title: "Multi-channel switching", desc: "Turn individual wallets and bank accounts on or off at any time." },
        ],
      },
      expense: {
        tag: "Product 03 · Expense Tracker",
        title: "Expense Tracker features",
        desc: "Automated SMS cashflow ledger, BDT & USD analytics and spreadsheet exports.",
        items: [
          { title: "Automated SMS cashflow sync", desc: "Turn bKash and Nagad SMS into a structured inflow/outflow ledger." },
          { title: "BDT & USD views", desc: "Switch every chart between BDT (৳) and USD ($)." },
          { title: "Category breakdowns", desc: "See spending by shopping, utilities, transfers and custom categories." },
          { title: "Period comparisons", desc: "Compare this month, the last 15 days and this week side by side." },
          { title: "Sender search", desc: "Filter by wallet number to audit payments to a supplier or customer." },
          { title: "Excel & CSV export", desc: "Download clean ledgers for bookkeeping and taxes." },
        ],
      },
    },
    cta: {
      title: "Want these features on your store?",
      subtitle: "Start with a product, or let us set everything up for you as part of a project.",
    },
  },

  pricing: {
    meta: {
      title: "Pricing — WordPress, Shopify & AI Automation Services | CodeBlend",
      description: "Clear starting prices for WordPress speed fixes, care plans, landing pages, WordPress and Shopify websites, AI automation and custom apps.",
    },
    eyebrow: "Simple, transparent pricing",
    title: "Plans for every stage",
    subtitle: "Pick the product and plan that fits your business. Prices shown in your selected currency.",
    usdNote: "USD prices are approximate conversions. Payments are processed in BDT.",
    tabs: { revenuepro: "RevenuePro", codepay: "CodePay", expense: "Expense Tracker" },
    periods: {
      month: "/month",
      sixMonths: "/6 months",
      year: "/year",
      lifetime: "one-time",
      included: "with RevenuePro",
    },
    free: "Free",
    popular: "Best value",
    subscribe: "Get started",
    goToDashboard: "Subscribe",
    servicesNote: "Need a custom WordPress, Shopify or AI automation project?",
    servicesLink: "Get a fixed quote",
    plans: {
      revenuepro: {
        monthly: { badge: "Start smart", name: "Monthly", desc: "The best start for new and small e-commerce stores." },
        sixMonths: { badge: "Most popular", name: "6 Months", desc: "All advanced automation and priority support." },
        yearly: { badge: "Ultimate protection", name: "1 Year", desc: "Complete fraud protection at the lowest monthly cost." },
        features: [
          "Built-in bKash payments (no merchant account)",
          "bKash API-style payment verification",
          "Partial (advance) payments",
          "Automated fraud detection & blocking",
          "Automatic payment method switcher",
          "IP, email & browser blocking",
          "OTP mobile number verification",
          "Cart recovery with SMS/email alerts",
          "Courier auto-booking & status updates",
          "Pixel, Conversions API & UTM tracking",
          "Improved COD checkout",
          "Instant warning popup on suspicious orders",
        ],
      },
      codepay: {
        monthly: { badge: "Direct MFS", name: "Monthly", desc: "Start accepting 0% commission payments to your own wallet." },
        sixMonths: { badge: "Most popular", name: "6 Months Pro", desc: "Faster auto-confirmation and priority support." },
        lifetime: { badge: "Unlimited", name: "Lifetime", desc: "Pay once and route MFS payments forever." },
        featuresMonthly: [
          "bKash, Nagad, Rocket & Upay wallets",
          "0% gateway commission",
          "Android SMS sync app",
          "Real-time TrxID matching",
          "Brand colour customizer",
          "Email support",
        ],
        featuresSixMonths: [
          "Everything in Monthly",
          "Bank transfer accounts",
          "Multi-channel switcher",
          "Merchant QR payments",
          "Priority technical support",
        ],
        featuresLifetime: [
          "All MFS channels included",
          "Unlimited transaction syncing",
          "Lifetime updates & security",
          "Android SMS app licence",
          "Included free with RevenuePro",
        ],
      },
      expense: {
        local: { badge: "On-device", name: "Local Lifetime", desc: "Unlimited entries and cashflow tracking on one device." },
        cloud: { badge: "Most popular", name: "Cloud Lifetime", desc: "Cloud storage, multi-device sync and automatic SMS sync." },
        bundle: { badge: "Suite bundle", name: "RevenuePro Bundle", desc: "Cloud Expense Tracker is free with any RevenuePro plan." },
        featuresLocal: [
          "Offline / on-device storage",
          "Manual & SMS auto-sync (local)",
          "Inflow & outflow metrics",
          "BDT & USD views",
          "Excel / CSV export",
          "Single-device lifetime licence",
        ],
        featuresCloud: [
          "Secure cloud database",
          "Multi-device & web sync",
          "Automatic MFS SMS cloud sync",
          "bKash & Nagad detection",
          "Full ledger export",
          "Custom date filters",
          "Priority support & backups",
        ],
        featuresBundle: [
          "Included with RevenuePro",
          "Automatic MFS SMS sync",
          "Full ledger export",
          "Unlimited accounts",
          "Priority support",
        ],
        bundleCta: "Explore RevenuePro",
      },
    },
  },

  revenuepro: {
    meta: {
      title: "RevenuePro — WooCommerce Fraud Prevention & Order Automation | CodeBlend",
      description: "Courier-based fraud detection, OTP verification, partial payments, cart recovery and courier auto-booking for WooCommerce.",
    },
    hero: {
      badge: "WooCommerce protection suite",
      title: "Protect your WooCommerce sales",
      highlight: "with automated fraud intelligence",
      subtitle:
        "Check buyers' delivery records automatically, recover abandoned carts, require OTP verification and send orders to couriers — all from one plugin.",
      primary: "Get RevenuePro",
      secondary: "Plans & pricing",
    },
    mock: {
      panel: "WooCommerce admin",
      title: "Order verification",
      pending: "Pending review",
      customer: "Customer",
      phone: "Phone",
      location: "Location",
      stats: "Courier delivery history",
      riskTitle: "High-risk return rate detected",
      riskDesc: "This customer cancelled 29 of 41 previous courier parcels.",
      warning: "High-risk warning",
      verify: "Verify by phone call",
    },
    sections: [
      {
        tag: "Payment automation",
        title: "Built-in bKash payments",
        desc: "Connect a personal bKash wallet without a merchant account. When the customer pays and enters the TrxID at checkout, the plugin verifies it automatically and confirms the order.",
        points: ["bKash API-style payment verification", "Sandbox mode for testing payments"],
      },
      {
        tag: "Upfront commitment",
        title: "Partial payments",
        desc: "Require cash-on-delivery customers to pay part of the order — for example the delivery charge — in advance through bKash before the order is confirmed.",
        points: ["Fixed amount or percentage", "Orders stay on hold until the advance is paid"],
      },
      {
        tag: "Buyer verification",
        title: "OTP mobile verification",
        desc: "Stop fake and dummy COD orders by asking buyers to verify their mobile number with a one-time code.",
        points: ["Optional advance payment prompt", "SMS integration with OTP countdown"],
        steps: ["Step 1: Send OTP", "Step 2: Enter code"],
      },
      {
        tag: "Fraud prevention",
        title: "Automated fraud detection & blocking",
        desc: "For suspicious orders, RevenuePro checks the buyer's delivery history and shows an instant warning or blocks the order automatically.",
        points: ["IP, email, phone & browser fingerprint blocking", "Automatic payment method switch on failed payments"],
      },
      {
        tag: "Cart recovery",
        title: "Abandoned cart recovery & logs",
        desc: "If a buyer fills in the checkout but doesn't finish, RevenuePro sends recovery email and SMS reminders after a set time.",
        points: ["Custom email & SMS templates", "Abandoned cart logs with recovery status"],
        tabs: ["Settings", "Cart logs"],
      },
      {
        tag: "Messaging",
        title: "SMS notifications",
        desc: "Order confirmation and status messages are sent to the customer's phone automatically through BulkSMSBD.",
        points: ["BulkSMSBD gateway integration", "Triggers on any order status"],
      },
      {
        tag: "Logistics",
        title: "Courier dispatch automation",
        desc: "Orders are booked with your courier as soon as they're placed, and order notes update automatically when the delivery status changes.",
        points: ["Securely stored API keys", "Automatic delivery status tracking"],
      },
      {
        tag: "Analytics",
        title: "Meta Pixel & UTM tracking",
        desc: "Facebook Pixel and server-side Conversions API (CAPI) for accurate conversion tracking and campaign optimization.",
        points: ["Server-side Conversions API & domain verification", "UTM attribution saved on every order"],
      },
      {
        tag: "Checkout UX",
        title: "Quick COD order form",
        desc: "Give buyers a fast, one-click popup order form and customise every checkout field from the admin panel.",
        points: ["Custom field labels & placeholders", "Popup checkout with delivery charge rules"],
      },
    ],
    featureList: {
      title: "Everything in one plugin",
      subtitle: "All the features you need to automate your store and stop losing money.",
      items: [
        "Built-in bKash payments (no merchant account)",
        "bKash API-style payment verification",
        "Partial (advance) payments",
        "Automated fraud detection & blocking",
        "Automatic payment method switcher",
        "IP, email & browser blocking",
        "OTP mobile number verification",
        "Cart recovery with SMS/email alerts",
        "SMS integration",
        "Courier auto-booking & status updates",
        "Pixel, Conversions API & UTM tracking",
        "Improved COD checkout",
        "Instant warning popup on suspicious orders",
        "And many more premium features",
      ],
    },
    pricing: {
      title: "Simple, transparent licensing",
      subtitle: "No transaction fees. Pick the licence length that suits you.",
    },
  },

  codepay: {
    meta: {
      title: "CodePay — 0% Commission MFS Payment Gateway | CodeBlend",
      description: "Accept bKash, Nagad, Rocket, Upay and bank transfers directly to your own wallet with automatic TrxID verification.",
    },
    hero: {
      badge: "MFS payment gateway",
      title: "Accept MFS payments directly",
      highlight: "without gateway commission",
      subtitle:
        "Receive checkout payments straight to your bKash, Nagad or Rocket wallet. Payments are verified automatically using SMS from our Android sync app.",
      primary: "Get started free",
      dashboard: "Open dashboard",
      secondary: "View pricing",
    },
    customizer: {
      title: "Make the checkout yours",
      subtitle: "Pick your brand name and colour and see the checkout update live.",
      brandName: "1. Brand name",
      brandPlaceholder: "e.g. Trendy BD",
      defaultBrand: "My Store",
      presets: "2. Theme colour",
      custom: "Or pick a custom colour:",
      policyTitle: "Zero commission",
      policy: "Merchant accounts charge up to 2.5% per sale. CodePay charges no commission — money moves wallet-to-wallet.",
      paySafe: "Secure",
      amountDue: "Amount due",
      amount: "$10.25",
      sendTo: "Send money to",
      copy: "Copy",
      trx: "Enter TrxID",
      verify: "Verify payment ✓",
      colors: ["Teal", "bKash Pink", "Nagad Orange", "Indigo"],
    },
    sections: [
      {
        tag: "Smart checkout",
        title: "One screen for every payment method",
        desc: "Customers pick their preferred mobile wallet or bank transfer in a single click.",
        points: ["bKash, Nagad, Rocket, Upay, CellFin & Tap", "One-click redirect to complete payment"],
      },
      {
        tag: "bKash",
        title: "bKash payment instructions",
        desc: "After choosing bKash, customers see clear, step-by-step instructions for sending money from the bKash app — personal or merchant QR.",
        points: ["One-tap copy for number and amount", "Session countdown and automatic sync"],
      },
      {
        tag: "Nagad",
        title: "Nagad payment instructions",
        desc: "A Nagad-themed instruction screen. The customer sends money from the app, submits the TrxID and the payment is verified automatically.",
        points: ["Easy number copy", "Commission-free wallet-to-wallet payments"],
      },
      {
        tag: "Rocket",
        title: "Rocket payment instructions",
        desc: "A clean payment screen for Rocket users with notification sync and automatic transaction matching.",
        points: ["One-tap transaction copy", "Money arrives directly in your Rocket wallet"],
      },
      {
        tag: "Upay",
        title: "Upay payment instructions",
        desc: "A direct payment form for Upay wallets, with validated account input.",
        points: ["Upay theme with input validation", "Clear terms and secure submission"],
      },
    ],
    pricing: {
      title: "Choose your gateway plan",
      subtitle: "No percentage commission, ever.",
    },
  },

  expense: {
    meta: {
      title: "Expense Tracker — Automated Cashflow Ledger | CodeBlend",
      description: "Turn bKash, Nagad and Rocket SMS into a live cashflow dashboard with BDT/USD views and exports.",
    },
    hero: {
      badge: "Cashflow ledger automation",
      title: "Automate personal & business",
      highlight: "cashflow bookkeeping",
      subtitle:
        "Stop logging inflows and outflows by hand. Payments from MFS SMS are synced automatically to a visual financial dashboard.",
      primary: "Get started free",
      dashboard: "Open my ledger",
      secondary: "View plans",
    },
    chart: {
      eyebrow: "Money dashboard",
      title: "Cashflow trends",
      weekly: "Weekly",
      monthly: "Monthly",
      inflow: "Inflows",
      outflow: "Outflows",
      in: "In",
      out: "Out",
      weekLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      monthLabels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    },
    tools: {
      title: "Detailed auditing tools",
      subtitle: "Review your cashflow with custom periods, filters and exports.",
      items: [
        { title: "Period filters", desc: "Compare this month, the last 15 days and this week in dedicated tabs." },
        { title: "Sender search", desc: "Filter by wallet number to check payments to a supplier or customer." },
        { title: "Excel / CSV export", desc: "Download a clean ledger of synced transactions for bookkeeping." },
      ],
    },
    web: {
      tag: "Web dashboard",
      title: "Automated web dashboard",
      desc: "Monitor bKash, Nagad and Rocket cashflow from your browser, with currency conversion and a detailed breakdown of business and personal spending.",
      points: ["BDT & USD switching", "Synced transaction ledger by source"],
      tabs: ["BDT (৳) view", "USD ($) view"],
    },
    mobile: {
      tag: "Mobile app",
      title: "Mobile bookkeeping app",
      desc: "The Android app detects bKash SMS in real time and logs cash-in and cash-out entries automatically.",
      points: ["Category allocation charts", "Activity history and offline entries"],
      screens: ["Allocations", "Add record", "Activity"],
    },
    pricing: {
      title: "Choose your tracker plan",
      subtitle: "Track on one device or sync MFS alerts to the cloud automatically.",
    },
  },

  fraud: {
    meta: {
      title: "Free Courier Fraud Check for Bangladesh | CodeBlend",
      description: "Check any Bangladeshi mobile number's delivery history across Steadfast, Pathao, RedX and more before you ship an order.",
    },
    title: "Courier fraud check",
    subtitle: "Check any Bangladeshi mobile number's delivery history across major couriers before you ship.",
    successRate: "Success rate",
    placeholder: "Mobile number (e.g. 01712345678)",
    search: "Check report",
    searching: "Checking...",
    invalid: "Please enter a valid 11-digit mobile number.",
    failed: "Failed to fetch data.",
    unexpected: "An unexpected error occurred.",
    orders: "Orders",
    delivered: "Delivered",
    cancelled: "Cancelled",
    courier: "Courier",
    rate: "Delivery rate",
    empty: "No data yet — search a number to see its report.",
    upsell: {
      title: "Check every order automatically",
      desc: "RevenuePro runs this check on every WooCommerce order and warns you or blocks high-risk buyers.",
      cta: "Explore RevenuePro",
    },
    more: {
      title: "More from CodeBlend",
      subtitle: "Products and services to make your e-commerce business easier.",
      items: [
        { title: "Custom development", desc: "WordPress, Shopify and AI automation projects built for you.", cta: "View services" },
        { title: "CodePay gateway", desc: "Accept bKash, Nagad and Rocket with 0% commission.", cta: "Learn more" },
        { title: "Expense Tracker", desc: "Automatic cashflow ledger from your MFS SMS.", cta: "Learn more" },
      ],
    },
    why: {
      title: "Why is courier fraud a problem?",
      subtitle: "In Bangladesh e-commerce, Cash on Delivery (COD) order cancellations are a major issue.",
      stats: [
        { value: "30-40%", label: "COD orders get cancelled" },
        { value: "৳150-300", label: "Average loss per cancellation" },
        { value: "80%", label: "Cancellations are from repeat offenders" },
      ],
      problems: [
        {
          title: "Courier charges wasted",
          desc: "When an order is cancelled after shipping, the courier charge is lost. Each return means ৳100-200 direct loss."
        },
        {
          title: "Packaging & time wasted",
          desc: "Packaging costs, staff time, inventory blocked — hidden costs add up significantly."
        },
        {
          title: "Product damage",
          desc: "Returned products often come back damaged and cannot be resold."
        },
        {
          title: "Cashflow problems",
          desc: "Money stays blocked while products are in transit. Cancellations delay returns even more."
        },
      ],
    },
    howItWorks: {
      title: "How does fraud check work?",
      subtitle: "Our tool checks delivery data from 6 major courier companies at once.",
      steps: [
        {
          title: "Enter number",
          desc: "Input the buyer's mobile number — any Bangladeshi number."
        },
        {
          title: "Auto scan",
          desc: "System checks Steadfast, Pathao, RedX, PaperFly, CarryBee and ParcelDex."
        },
        {
          title: "View report",
          desc: "Total orders, deliveries, cancellations and success rate — all in one place."
        },
        {
          title: "Decide",
          desc: "If success rate is low, take advance payment or cancel the order."
        },
      ],
      couriers: "Supported couriers: Steadfast, Pathao, RedX, PaperFly, CarryBee, ParcelDex"
    },
    benefits: {
      title: "Benefits of using fraud check",
      items: [
        {
          title: "Reduce losses",
          desc: "Identify risky buyers before shipping."
        },
        {
          title: "Save time",
          desc: "Don't waste time processing fake orders."
        },
        {
          title: "Improve cashflow",
          desc: "Ship only to good buyers, get paid faster."
        },
        {
          title: "100% Free",
          desc: "This tool is completely free, no limits."
        },
      ],
    },
    faq: {
      title: "Frequently Asked Questions",
      items: [
        {
          q: "Is this tool free?",
          a: "Yes, completely free. You can check any number as many times as you want."
        },
        {
          q: "Where does the data come from?",
          a: "We use public delivery data from Steadfast, Pathao, RedX, PaperFly, CarryBee and ParcelDex."
        },
        {
          q: "What success rate is good?",
          a: "Generally 70%+ is good. Below 50% is risky — take advance payment."
        },
        {
          q: "What if a new buyer has no data?",
          a: "No data means they're a new customer. Use OTP verification or partial payment."
        },
        {
          q: "Can I check automatically?",
          a: "Yes! RevenuePro plugin runs auto fraud check on every WooCommerce order."
        },
      ],
    },
  },
};

export type Dictionary = typeof en;
