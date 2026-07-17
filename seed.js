/**
 * Ready-made markets for the watch party.
 * Edit freely — anything here is loaded on a fresh start, or when the host
 * taps "Load ready-made bets" in the admin panel.
 *
 * type: 'match_winner' | 'exact_score' | 'prop' | 'player_prop'
 */

const FINAL = 'FINAL · 🇪🇸 Spain vs Argentina 🇦🇷';
const THIRD = '3RD PLACE · 🇫🇷 France vs England 🏴';
const PARTY = 'PARTY · applies to the whole night';

module.exports = [
  // ---------------- THE FINAL: Spain vs Argentina ----------------
  {
    matchLabel: FINAL,
    type: 'match_winner',
    title: '🏆 Who lifts the trophy?',
    options: ['Spain', 'Argentina'],
  },
  {
    matchLabel: FINAL,
    type: 'match_winner',
    title: 'Result after 90 minutes',
    options: ['Spain win', 'Draw', 'Argentina win'],
  },
  {
    matchLabel: FINAL,
    type: 'exact_score',
    title: 'Exact score (90 min)',
    options: ['1-0', '2-1', '2-0', '0-0', '1-1', '3-1', 'Other'],
  },
  {
    matchLabel: FINAL,
    type: 'player_prop',
    title: 'First goalscorer',
    options: ['Lamine Yamal', 'Nico Williams', 'Morata', 'Messi', 'J. Álvarez', 'Lautaro', 'Other / No goal'],
  },
  {
    matchLabel: FINAL,
    type: 'player_prop',
    title: 'Lamine Yamal to score?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: FINAL,
    type: 'player_prop',
    title: 'Messi to score?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: FINAL,
    type: 'prop',
    title: 'Total goals — over or under 2.5?',
    options: ['Over 2.5', 'Under 2.5'],
  },
  {
    matchLabel: FINAL,
    type: 'prop',
    title: 'How is it decided?',
    options: ['In 90 min', 'Extra time', 'Penalty shootout'],
  },
  {
    matchLabel: FINAL,
    type: 'prop',
    title: '🟥 Will there be a red card?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: FINAL,
    type: 'prop',
    title: '🐐 Will Messi cry on camera?',
    options: ['Yes', 'No'],
  },

  // ---------------- 3RD PLACE: France vs England ----------------
  {
    matchLabel: THIRD,
    type: 'match_winner',
    title: 'Result after 90 minutes',
    options: ['France win', 'Draw', 'England win'],
  },
  {
    matchLabel: THIRD,
    type: 'exact_score',
    title: 'Exact score (90 min)',
    options: ['1-0', '2-1', '2-0', '0-0', '1-1', '3-2', 'Other'],
  },
  {
    matchLabel: THIRD,
    type: 'player_prop',
    title: 'Mbappé to score?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: THIRD,
    type: 'player_prop',
    title: 'Harry Kane to score?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: THIRD,
    type: 'prop',
    title: 'Total goals — over or under 2.5?',
    options: ['Over 2.5', 'Under 2.5'],
  },
  {
    matchLabel: THIRD,
    type: 'prop',
    title: 'Does it go to a shootout?',
    options: ['Yes', 'No'],
  },

  // ---------------- PARTY-WIDE FUN BETS ----------------
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🥅 Total goals across BOTH games',
    options: ['0-2', '3-4', '5-6', '7+'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🟥 Total red cards across both games',
    options: ['0', '1', '2 or more'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '📺 Will there be a VAR goal overturn tonight?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🎙️ Which final commentator cliché comes first?',
    options: ['"Football, bloody hell"', '"Against the run of play"', '"He\'s got to score!"', '"Story of redemption"'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🍕 Will the host burn / drop any food tonight?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '😱 Loudest reaction of the night will be for…',
    options: ['A goal', 'A missed penalty', 'A red card', 'A bad ref call'],
  },
];
