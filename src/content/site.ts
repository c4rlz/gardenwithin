// All page copy and links. Edit words here; layout lives in src/pages and src/components.
// Field Notes posts are Markdown files in src/content/blog/<slug>/index.md.

import type { ShelfItem } from '../lib/shelf';

export const site = {
  name: 'The Garden Within',
  description:
    'Tending the magic within: field notes, tools and sessions with Carly for women ready to trust their own wisdom and live by their cycles.',
  instagram: 'https://instagram.com/tend.gardenwithin',
  // The K'ómoks First Nation's recommended wording, in the first person.
  landAcknowledgement:
    'I respectfully acknowledge that I live, write and work on the Unceded Traditional Territory of the K’ómoks First Nation, the traditional keepers of this land.',

  // The Garden Within app. Its address moves to https://app.gardenwithin.ca with app ticket 06.
  app: {
    url: 'https://garden-within.ewasiuk-carly.workers.dev',
    // How the quiz at /tools/priorities ends. Off while the app is by invitation: the early access
    // sign-up. On: "Open my garden", with her answers in the link.
    open: false,
  },

  nav: [
    { href: '/', label: 'Home' },
    { href: '/blog', label: 'Field Notes' },
    { href: '/tools', label: 'Tools' },
    { href: '/work-with-me', label: 'Work with me' },
    { href: '/contact', label: 'Contact' },
  ],

  home: {
    title: 'Tending the magic within',
    lede: 'For the women who are tired of looking outside of themselves for answers.',
    intro: [
      'Society taught us women to be good. Agreeable, productive, easy to be around. A little smaller than we really are. We get to where we think we “should” be. Then the light goes dim, and none of the answers out there fit.',
      'Tending is how we come back to our power. We live by our cycles, not the calendar. We honour the bright seasons and the slow ones. We embrace the goddess within and we move from inner knowing. Some days that’s a cacao ceremony. Some days it’s a nap.',
      'Here you’ll find field notes from my own tending, tools for yours, and ways we can work together.',
    ],
    // The cards' titles and lines come from the sky on the reader's day (src/lib/today.ts).
    today: {
      title: 'Today in the garden',
      lede: 'Where we are in the turning of the year.',
      moon: { label: 'The moon' },
      year: { label: 'The astrological year' },
      wheel: { label: 'The wheel of the year' },
      chinese: { label: 'The Chinese year' },
      // The questions themselves are in src/content/questions.json, edited in Pages CMS.
      question: { label: 'A question to sit with' },
    },
    notes: {
      title: 'Field Notes',
      body: [
        'Honest notes on honouring the goddess within, one cycle at a time: what I’m noticing, what I’m letting go of, and what’s starting to bloom.',
      ],
    },
    about: {
      title: 'Honouring the creature within',
      body: [
        'I’m Carly. The people closest to me would call me an independent thinker with insatiable curiosity and a quirky sense of humour. The people I’ve worked with in the corporate world get a much more toned-down version. My life outside work feels like me. What I’ve done for money asks me to be someone else, and that takes the magic out of my days.',
        'I’ve always seen things differently than the people around me. Inside, I often felt like some sort of alien because of it, but I know that when I share my thoughts with a trusted person it tends to lead to a fruitful discussion.',
        'To be seen as credible, I’ve learned to hide my full self. I performed, produced and pushed past what my body was asking for. The wild, whimsical, magical parts of me stayed tucked away whenever it counted. And over time, that disconnect took a real toll on my nervous system.',
        'Now I’m honouring my full self, and looking for tech work that fits around who I am. I live with my cycle, the moon and the turning year. I lean on ritual, Reiki, yoga, women’s circles and a lot of journaling. It all comes down to three steps: hear your own wisdom, understand it, live by it.',
        'My hope is that something here helps you trust yours.',
      ],
    },
  },

  // The /blog scrapbook. The intro is home.notes.body; season names and dates come from src/lib/seasons.ts.
  fieldNotes: {
    strip: 'Seasons this year',
    now: 'now',
    // "Show 3 more pressed in Libra"
    more: 'Show {n} more pressed in',
    resting: 'resting, nothing pressed',
    empty: 'nothing pressed here yet…',
    follow: 'Follow on Instagram',
    began: 'this is where the garden began',
    // aria-labels for the year tabs and the "turn the page" links between years.
    years: 'Field Notes by year',
    turnPage: 'Other years of Field Notes',
    // The search field under the intro (src/components/FieldNotesSearch.astro).
    search: {
      label: 'Search the field notes',
      placeholder: 'Search the garden…',
      clear: 'Clear search',
      everyYear: 'Searching every year',
      none: 'nothing growing under that name…',
      tryAnother: 'Try another word, or one of these:',
      suggestions: ['moon', 'grief', 'rejection', 'Libra'],
      // Shown in `npm run dev`, where there's no search index yet.
      devNote: 'Search works on the built site.',
    },
  },

  tools: {
    eyebrow: 'Tools',
    title: 'Tools for tending your inner landscape',
    // Used as the page's description in search results and link previews.
    lede: 'Simple practices for hearing your own wisdom, and actually living by it.',
    intro: 'Simple practices for hearing your own wisdom. I wanted something that helped me pay attention to my life. Not another thing to optimize.',
    app: {
      chip: 'New · Early access',
      title: 'The Garden Within app',
      lede: 'Your daily practice, in your pocket.',
      body: 'Check in each morning. Notice what’s taking root each week. It follows the moon, the seasons and your cycle.',
      // What screen readers hear for the phone drawing.
      phoneLabel: 'A preview of the Garden Within app’s Today screen, with the moon, your cycle day and a daily check-in',
    },
    // Sign-ups are emailed through the contact form's Web3Forms key, with this subject.
    earlyAccess: {
      label: 'Email',
      placeholder: 'Your email',
      button: 'Join early access',
      note: 'A small circle first. I’ll email you when there’s a spot.',
      subject: 'Early access: Garden Within app',
      error: 'That didn’t go through. Check your email address and try again, or write to me through the contact page.',
      // Shown in place of the form, and on /tools/thanks when JavaScript is off.
      thanks: {
        title: 'Thank you ♡',
        body: 'You’re on the list. I’ll email you when there’s a spot.',
      },
    },
    // The quiz at /tools/priorities. Its intro, choices and writing levels come from the app's quiz file
    // (src/content/app-quiz.json); these are the words around them.
    quiz: {
      // The link to it in the app card above.
      link: 'Find what you want more of',
      // The page's tab title and its description in search results.
      title: 'Find your priorities',
      lede: 'A short quiz to find what you want more of. Your answers set up your garden in the Garden Within app.',
      privacy: 'Your answers stay in your browser, unless you ask for an invitation.',
      // Shown only when JavaScript is off.
      worksheet: 'This page works as a worksheet. Note your answers as you go. The app asks these questions too.',
      wants: {
        number: 'One',
        title: 'What do you want more of?',
        note: 'Pick up to three. Your garden grows from these.',
        full: 'Three picked. Tap one again to swap it out.',
      },
      gets: {
        number: 'Two',
        title: 'What gets in the way?',
        note: 'Pick any that fit. Or none.',
        empty: 'Pick something above, and what gets in the way shows here.',
      },
      write: {
        number: 'Three',
        title: 'How much do you want to write each day?',
        // The line under each writing level, by its id in the quiz file.
        hints: {
          taps: 'Energy, stress and mood, plus body notes. No writing.',
          one: 'The taps, plus one question each morning.',
          few: 'Up to four, morning and evening.',
        },
      },
      garden: {
        label: 'Your garden',
        // Before she picks anything.
        empty: 'Pick what you want more of, and your garden takes shape here.',
        // In place of her summary when JavaScript is off.
        worksheet: 'The app plants your garden from these answers.',
        plantedLabel: 'What’s planted',
        cycle: { name: 'Your cycle', note: 'The app asks about it next.' },
        weekly: { name: 'Each week', note: 'The full look-back and look-ahead.' },
        button: 'Open my garden',
        openNote: 'Your answers travel in the link to the app. This site keeps nothing.',
        // While the app is invitation only: above the early access sign-up.
        closedNote: 'Your garden is ready to plant. Leave your email, and I’ll send your invitation with these answers.',
      },
    },
    shelfHeading: {
      eyebrow: 'The shelf',
      title: 'Sheets and templates',
      note: 'New tools get planted here as they’re ready.',
    },
    // One card each. A `ready` item has a cover, price and button; a `seedling` is still growing.
    // To sell the template later, change its price, button and href.
    shelf: [
      {
        status: 'ready',
        kind: 'Notion template',
        title: 'The Garden Within',
        description: 'Daily Seeds, Weekly Roots and Blossoms. Duplicate it tonight.',
        image: 'garden-within-template',
        alt: 'The Garden Within template in Notion, with Daily Seeds, Weekly Roots and Blossoms',
        price: 'Free for now',
        button: 'Get the template',
        href: 'https://rattle-layer-d9a.notion.site/The-Garden-Within-509258cd448282cc883e816a3577324a',
      },
      {
        status: 'seedling',
        kind: 'Reflection sheets',
        title: 'More is growing',
        description: 'Moon, cycle and seasonal sheets, planted here as they’re ready.',
      },
    ] satisfies ShelfItem[],
  },

  // New page for launch. [Bracketed] text is placeholder for Carly to replace.
  workWithMe: {
    title: 'Work with me',
    lede: 'What if the visions you carry are there because you’re meant to bring them to life?',
    // Short sections under the lede, each with its own heading. Every second one sits on the soft pink band.
    sections: [
      {
        heading: 'My vision',
        body: [
          'I believe every woman carries a deep inner knowing. Most of us were taught to quiet it. We learned to be good, agreeable and a little smaller than we really are, and to look outside ourselves for the answers. My vision is a world where women stop shrinking. Where we honour our cycles, trust what we already know, and build lives that feel like ours, not the ones we were handed.',
        ],
      },
      {
        heading: 'Stronger together',
        body: [
          'None of us is meant to do this alone. For most of history, women gathered. We shared our stories, held each other through the hard seasons, and celebrated the bright ones. I want to bring that back. When women come together and are truly seen, we remember our strength in each other. Your wisdom helps me trust mine, and mine helps you trust yours. And together, we build a future that’s more aligned with the vision we each carry inside.',
        ],
      },
      {
        heading: 'How we work',
        body: [
          'This is the work I want to do with you, one-to-one and in circle. Together we come back to your power. We clear away what isn’t yours, listen for what your wisdom is asking for, and give your dreams room to grow. Not all at once, and not by forcing it. Season by season, one small, doable step at a time.',
          'Everyone is different, so I don’t follow a set formula. We start by talking about where you are and what you’d like to work on. From there, I tailor each session to you. That might be Reiki, some coaching, or working through a worksheet together, and often it’s a mix. I adjust as we go, based on what’s helping.',
          'I’m still shaping the details of my offerings, so the best place to start is a free 15-minute call. We’ll talk about what you’re looking for and whether working together feels right.',
        ],
      },
      {
        heading: 'Is this for you?',
        body: [
          'This is for you if you’ve hidden parts of yourself to be taken seriously, or spent years being who everyone needed. It’s for the dreamer who struggles to bring ideas down to Earth. And it’s for anyone whom a layoff, burnout or big change has cracked open, and who is ready to take her power back.',
          'This isn’t therapy or medical care, and it isn’t a productivity program. If you’re looking for a quick fix or someone to keep you hustling, I’m probably not your person.',
        ],
      },
    ],
    // What I offer, shown as cards with illustrated icons. `soon` shows "Coming soon" and links to Contact.
    offerings: {
      title: 'Ways to work together',
      items: [
        {
          icon: 'sessions',
          title: '1:1 tending sessions',
          body: 'One-to-one time to untangle what you’re carrying and hear your own wisdom. Then we find one small step for the season you’re in.',
          soon: false,
        },
        {
          icon: 'reiki',
          title: 'Reiki',
          body: 'Usui and Holy Fire Reiki. An hour to rest, clear what isn’t yours, and come home to yourself.',
          soon: false,
        },
        {
          icon: 'circles',
          title: 'Women’s circles',
          body: 'Gatherings on the new and full moon. We slow down, share what’s stirring, and meet the wild woman in each of us.',
          soon: true,
        },
        {
          icon: 'yoga',
          title: 'Yoga',
          body: 'Cyclical yoga that moves with your energy, not against it. Classes begin once my teacher training is complete.',
          soon: true,
        },
      ],
    },
    call: {
      title: 'A free 15-minute call',
      body: 'A short, no-pressure conversation to see whether working together feels right.',
      // Cal.com event link, e.g. 'https://cal.com/<username>/15min'. Empty shows a contact link instead.
      bookingUrl: '',
    },
  },

  notFound: {
    title: 'This path is overgrown.',
    body: 'The page you were looking for isn’t here, but there’s plenty growing elsewhere.',
  },

  contact: {
    title: 'I would love to hear from you ♡',
    lede: 'Booking a free call, asking about Reiki, or just saying hi? Write me a note and I’ll get back to you soon.',
    // Web3Forms access key (web3forms.com): messages are emailed to the address it was made with. Safe to be public.
    formKey: '7b9a867f-dcad-4c99-b803-1e0a76e5742f',
    thanks: {
      title: 'Thank you ♡',
      body: 'Your note is on its way to me. I’ll write back soon.',
    },
  },
};
