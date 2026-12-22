export type Step = { id: string; do: string; why: string }
export type Stage = { when: string; name: string; steps: Step[] }
export type Blueprint = {
  id: string; name: string; for: string; first: string; offers: { name: string; price: string; job: string }[]
  pages: { page: string; job: string; href: string }[]; stages: Stage[]; numbers: { watch: string; act: string }[]
}

/** Prices here are places to start, not proven figures. Each one says what it is for. */
export const blueprints: Blueprint[] = [
  {
    id: 'author', name: 'Fantasy author', for: 'You have a series and want readers who come back without an algorithm.', first: 'Put one finished story behind the newsletter form this week.',
    offers: [
      { name: 'A free story from your world', price: 'Free', job: 'Turns a visitor into someone you can write to.' },
      { name: 'The book', price: '€5 to €24', job: 'The reason everything else exists. Link the shops, do not hide them.' },
      { name: 'A special edition', price: '€45 to €60', job: 'For readers who already own it. Open it for a fixed number of weeks.' },
      { name: 'A patron edition', price: '€120 and up', job: 'A name in the book, a line in the hand. Keep the number you can sign.' },
    ],
    pages: [
      { page: 'Home', job: 'One new book and one way in for a stranger.', href: '/author' },
      { page: 'Book page', job: 'First pages, editions, shops.', href: '/author/books/the-falling-country' },
      { page: 'The world', job: 'The map and codex. This is the page people stay on.', href: '/author/world' },
      { page: 'About', job: 'Who writes this, and how to invite you.', href: '/author/about' },
      { page: 'Press', job: 'Copy-ready bios, covers, advance copies.', href: '/author/press' },
    ],
    stages: [
      { when: 'Weeks 1 and 2', name: 'Open the door', steps: [
        { id: 'a1', do: 'Choose one short story or an unused opening as the gift.', why: 'A chapter of a book people can already sample is a weak gift.' },
        { id: 'a2', do: 'Fill in ten codex entries with a safe first line each.', why: 'Ten is enough for the map to feel lived in.' },
        { id: 'a3', do: 'Write the welcome email in your own voice.', why: 'It will be the most opened message you ever send.' } ] },
      { when: 'Weeks 3 to 6', name: 'Give them a reason to return', steps: [
        { id: 'a4', do: 'Turn on draft progress and update it every Friday.', why: 'A small true number is better company than silence.' },
        { id: 'a5', do: 'Unlock one map place with each newsletter.', why: 'It gives the email a job other than selling.' },
        { id: 'a6', do: 'Open advance-reader applications.', why: 'Ask where they review. Choose readers, not followers.' } ] },
      { when: 'Weeks 7 and 8', name: 'Launch', steps: [
        { id: 'a7', do: 'Swap the home page to the new book and its shops.', why: 'One page, one decision.' },
        { id: 'a8', do: 'Open the special edition for four weeks.', why: 'A closing date you keep is the only honest hurry.' } ] },
    ],
    numbers: [
      { watch: 'Visitors who take the free story', act: 'Under 3 in 100? Change the gift before you change the button.' },
      { watch: 'Readers who set their progress on the world page', act: 'This is your most loyal group. Offer them the special edition first.' },
    ],
  },
  {
    id: 'studio', name: 'Game studio', for: 'You have a game people can see, and need wishlists before launch day.', first: 'Put one real clip of play above the fold.',
    offers: [
      { name: 'Wishlist', price: 'Free', job: 'The number the shop looks at. Every page should lead here.' },
      { name: 'Playtest place', price: 'Free', job: 'Finds the people who will argue about your doors.' },
      { name: 'The game', price: '€15 to €30', job: 'Set it from games people already compare you to.' },
      { name: 'Supporter pack', price: '€8 to €12', job: 'Music and an art book. Make it once, sell it for years.' },
    ],
    pages: [
      { page: 'Home', job: 'What you do in the game, in one breath.', href: '/game' },
      { page: 'Devlog', job: 'Proof that someone is home.', href: '/game/devlog' },
      { page: 'Studio', job: 'Who makes it and what they made before.', href: '/game/studio' },
      { page: 'Press', job: 'Facts, stills and keys without an email chain.', href: '/game/press' },
    ],
    stages: [
      { when: 'Months 1 and 2', name: 'Announce', steps: [
        { id: 'g1', do: 'Write the one sentence that says what the player does.', why: 'If it could describe another game, write it again.' },
        { id: 'g2', do: 'Put the press kit up on the same day as the announcement.', why: 'Writers work on the day they see you.' },
        { id: 'g3', do: 'Publish the faction quiz.', why: 'People share a result about themselves sooner than a trailer about you.' } ] },
      { when: 'Months 3 to 6', name: 'Test in public', steps: [
        { id: 'g4', do: 'Open the playtest and ask one question at the end.', why: 'What would you tell a friend? Use the answers as your copy.' },
        { id: 'g5', do: 'Write one devlog a month about a decision.', why: 'Decisions are interesting. Lists of features are not.' } ] },
      { when: 'Demo and launch', name: 'Change one setting', steps: [
        { id: 'g6', do: 'Switch the launch phase to demo, then to launch.', why: 'Every button on the site follows.' },
        { id: 'g7', do: 'Send the list one email on the day.', why: 'You promised one.' } ] },
    ],
    numbers: [
      { watch: 'Visitors who press wishlist', act: 'Low, with long visits? They like it and do not know what it is. Fix the sentence.' },
      { watch: 'Playtesters who come back a second night', act: 'This predicts more than any score they give you.' },
    ],
  },
  {
    id: 'product', name: 'AI product', for: 'You sell software that acts on its own, to people who have been burned.', first: 'Publish one complete run, including the part where it stopped.',
    offers: [
      { name: 'One real run to read', price: 'Free', job: 'Answers the question every buyer has: what does it do when I am not looking?' },
      { name: 'A month on one team', price: 'Low, or free', job: 'Long enough for one bad night.' },
      { name: 'Per unit of work', price: 'From €49 a month', job: 'Charge for what grows with the buyer. Show the sum.' },
    ],
    pages: [
      { page: 'Home', job: 'A run, a mandate, a price.', href: '/product' },
      { page: 'Pricing', job: 'A total for their own size.', href: '/product/pricing' },
      { page: 'About', job: 'Why these people should be trusted with it.', href: '/product/about' },
    ],
    stages: [
      { when: 'Weeks 1 and 2', name: 'Show the work', steps: [
        { id: 'p1', do: 'Record a real run and remove the private parts.', why: 'Buyers can tell a staged one.' },
        { id: 'p2', do: 'List what the agent may never do.', why: 'The refusals sell it.' } ] },
      { when: 'Weeks 3 to 6', name: 'Let ten teams in', steps: [
        { id: 'p3', do: 'Sit with each team while they set the mandate.', why: 'Where they hesitate is your next feature.' },
        { id: 'p4', do: 'Ask each what they would have paid for last week.', why: 'Price against a real week, never a survey.' } ] },
      { when: 'Weeks 7 and 8', name: 'Open the price', steps: [
        { id: 'p5', do: 'Publish the price with the sum behind it.', why: '“Contact us” reads as “you will not like it”.' },
        { id: 'p6', do: 'Make the site usable by the buyer’s own agent.', why: 'Some of your first visitors will be software.' } ] },
    ],
    numbers: [
      { watch: 'People who open the evidence in the run', act: 'These are your buyers. Offer the trial right there.' },
      { watch: 'Teams who widen the mandate in the first month', act: 'Trust, measured. If nobody does, the agent asks too often or explains too little.' },
    ],
  },
]
