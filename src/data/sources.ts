// Lessons come from Nielsen Norman Group articles (Act 1) and classic 0–1 startup practice (Act 2).
export const SRC = {
  u101: { t: 'Usability 101: Introduction to Usability', u: 'https://www.nngroup.com/articles/usability-101-introduction-to-usability/' },
  interviews: { t: 'User Interviews 101', u: 'https://www.nngroup.com/articles/user-interviews/' },
  leading: { t: 'Avoid Leading Questions', u: 'https://www.nngroup.com/articles/leading-questions/' },
  open: { t: 'Open-Ended vs. Closed Questions', u: 'https://www.nngroup.com/articles/open-ended-questions/' },
  talking: { t: 'Talking with Participants During a Usability Test', u: 'https://www.nngroup.com/articles/talking-to-users/' },
  firstrule: { t: "First Rule of Usability? Don't Listen to Users", u: 'https://www.nngroup.com/articles/first-rule-of-usability-dont-listen-to-users/' },
  thinkaloud: { t: 'Thinking Aloud: The #1 Usability Tool', u: 'https://www.nngroup.com/articles/thinking-aloud-the-1-usability-tool/' },
  mistakes: { t: '6 Mistakes When Crafting Interview Questions', u: 'https://www.nngroup.com/articles/interview-questions-mistakes/' },
  funnel: { t: 'The Funnel Technique in Qualitative User Research', u: 'https://www.nngroup.com/articles/the-funnel-technique-in-qualitative-user-research/' },
  thinking: { t: 'Design Thinking 101', u: 'https://www.nngroup.com/articles/design-thinking/' },
  cheat: { t: 'UX Research Cheat Sheet', u: 'https://www.nngroup.com/articles/ux-research-cheat-sheet/' },
  problem: { t: 'Problem Statements in UX Discovery', u: 'https://www.nngroup.com/articles/problem-statements/' },
  // Act 2 · 0–1 startup practice (not NN/g)
  momtest: { t: 'The Mom Test (Rob Fitzpatrick)', u: 'https://www.momtestbook.com/' },
  lean: { t: 'The Lean Startup (Eric Ries)', u: 'https://theleanstartup.com/principles' },
  zero: { t: 'Zero to One (Peter Thiel)', u: 'https://www.penguinrandomhouse.com/books/234226/zero-to-one-by-peter-thiel-with-blake-masters/' },
  running: { t: 'Running Lean (Ash Maurya)', u: 'https://leanstack.com/running-lean-book' },
  traction: { t: 'Traction (Weinberg & Mares)', u: 'https://tractionbook.com/' },
  // Act 3 · company-building
  pg: { t: 'Do Things That Don’t Scale (Paul Graham)', u: 'https://www.paulgraham.com/ds.html' },
  hard: { t: 'The Hard Thing About Hard Things (Ben Horowitz)', u: 'https://a16z.com/books/the-hard-thing-about-hard-things/' },
  blank: { t: 'The Four Steps to the Epiphany (Steve Blank)', u: 'https://steveblank.com/books-for-startup-founders/' },
  deals: { t: 'Venture Deals (Feld & Mendelson)', u: 'https://www.venturedeals.com/' },
} as const;

export type SrcKey = keyof typeof SRC;
