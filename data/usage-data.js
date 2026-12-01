// Usage and ranking data for the language pages. Plain snapshot values,
// copied by hand from each source. Update the "asOf" dates and values when
// refreshing.
//
// usage: percentages, drawn as bars on a shared 0 to 100 scale.
// ranking: positions (1 = first), drawn on a shared 1 to 50 scale.
// null = not listed in that source. A string is shown as text instead.
window.USAGE_DATA = {
  usageSources: {
    tiobe: {
      label: 'TIOBE',
      measure: 'rating',
      url: 'https://www.tiobe.com/tiobe-index/',
      asOf: 'Nov 2026'
    },
    so: {
      label: 'Stack Overflow',
      measure: 'survey',
      url: 'https://survey.stackoverflow.co/2025/technology/',
      asOf: '2025 survey'
    },
    pypl: {
      label: 'PYPL',
      measure: 'share',
      url: 'https://pypl.github.io/PYPL.html',
      asOf: 'Nov 2026'
    },
    innovation: {
      label: 'Innovation Graph',
      measure: 'share of pushes',
      url: 'https://innovationgraph.github.com/global-metrics/programming-languages',
      asOf: '2026 Q2'
    }
  },

  rankingSources: {
    tiobe: {
      label: 'TIOBE',
      measure: 'rank',
      url: 'https://www.tiobe.com/tiobe-index/',
      asOf: 'Nov 2026'
    },
    langpop: {
      label: 'LangPop',
      measure: 'rank',
      url: 'https://langpop.com/rankings',
      asOf: '2026-11-27',
      note: 'top 20 only'
    },
    pypl: {
      label: 'PYPL',
      measure: 'rank',
      url: 'https://pypl.github.io/PYPL.html',
      asOf: 'Nov 2026',
      note: 'ties share a rank'
    },
    innovation: {
      label: 'Innovation Graph',
      measure: 'rank',
      url: 'https://innovationgraph.github.com/global-metrics/programming-languages',
      asOf: '2026 Q2',
      note: 'programming languages only'
    }
  },

  langs: {
    'Rust': {
      usage: { tiobe: 1.63, so: 14.8, pypl: 1.74, innovation: 0.74 },
      ranks: { tiobe: 11, langpop: 7, pypl: 8, innovation: 20 },
      langpopScore: 14.29
    },
    'Go': {
      usage: { tiobe: 1.69, so: 16.4, pypl: 0.6, innovation: 0.81 },
      ranks: { tiobe: 10, langpop: 8, pypl: 15, innovation: 19 },
      langpopScore: 13.13
    },
    'Python': {
      usage: { tiobe: 20.86, so: 57.9, pypl: 52.04, innovation: 9.5 },
      ranks: { tiobe: 1, langpop: 1, pypl: 1, innovation: 2 },
      langpopScore: 46.25
    },
    'C#': {
      usage: { tiobe: 3.39, so: 27.8, pypl: 1.54, innovation: 1.16 },
      ranks: { tiobe: 5, langpop: 6, pypl: 11, innovation: 13 },
      langpopScore: 18.18
    },
    'PowerShell': {
      usage: { tiobe: null, so: null, pypl: 0.54, innovation: 1.41 },
      ranks: { tiobe: null, langpop: null, pypl: 16, innovation: 11 },
      langpopScore: null
    },
    'TypeScript': {
      usage: { tiobe: 0.26, so: 43.6, pypl: 1.44, innovation: 6.34 },
      ranks: { tiobe: 41, langpop: 10, pypl: 12, innovation: 3 },
      langpopScore: 12.27
    },
    'JavaScript': {
      usage: { tiobe: 2.42, so: 66, pypl: 2.87, innovation: 12.83 },
      ranks: { tiobe: 6, langpop: 2, pypl: 6, innovation: 1 },
      langpopScore: 30.34
    },
    // PYPL publishes C and C++ together as "C/C++", so both share its figures.
    'C': {
      usage: { tiobe: 11.48, so: 22, pypl: 8.49, innovation: 1.89 },
      ranks: { tiobe: 2, langpop: null, pypl: 3, innovation: 8 },
      langpopScore: null
    },
    'C++': {
      usage: { tiobe: 8.35, so: 23.5, pypl: 8.49, innovation: 2.0 },
      ranks: { tiobe: 4, langpop: 5, pypl: 3, innovation: 7 },
      langpopScore: 19.95
    },
    // Bash is "Shell" in the Innovation Graph. TIOBE neither rates nor ranks it.
    'Bash': {
      usage: { tiobe: 'no rating', so: 48.7, pypl: null, innovation: 5.15 },
      ranks: { tiobe: 'not ranked', langpop: null, pypl: null, innovation: 4 },
      langpopScore: null
    },
    'Java': {
      usage: { tiobe: 8.89, so: 29.4, pypl: 12.56, innovation: 2.23 },
      ranks: { tiobe: 3, langpop: 3, pypl: 2, innovation: 6 },
      langpopScore: 24.62
    },
    'PHP': {
      usage: { tiobe: 1.58, so: 18.9, pypl: 1.74, innovation: 1.18 },
      ranks: { tiobe: 12, langpop: 4, pypl: 8, innovation: 12 },
      langpopScore: 24.24
    }
  }
};
