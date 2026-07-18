/**
 * Ready-made markets for the watch party.
 * Edit freely — anything here is loaded on a fresh start, or when the host
 * taps "Load ready-made bets" in the admin panel.
 *
 * type: 'match_winner' | 'exact_score' | 'prop' | 'player_prop'
 */

const FINAL = 'FINAL · 🇪🇸 Spain vs Argentina 🇦🇷';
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

  // ---------------- PARTY-WIDE FUN BETS ----------------
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🥅 Total goals in the final',
    options: ['0-1', '2-3', '4-5', '6+'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🟥 Total red cards in the final',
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

  // ---------------- MORE FOOTBALL FUN BETS ----------------
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '⚽ How is the first goal scored?',
    options: ['Open play', 'Header', 'Penalty', 'Free kick', 'Own goal', 'No first-half goal'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '⏱️ When is the first goal scored?',
    options: ['Before 15\'', '15\'–45\'', '45\'–75\'', 'After 75\'', 'No goal in 90'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🧤 Will there be a saved penalty (in-game or shootout)?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🎯 Will anyone hit the woodwork (post or bar)?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🟨 Total yellow cards in the final',
    options: ['0–2', '3–4', '5–6', '7+'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🚀 Goal of the night will be a…',
    options: ['Tap-in', 'Screamer from distance', 'Header', 'Penalty', 'Solo dribble'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🏃 First booking goes to…',
    options: ['A defender', 'A midfielder', 'A forward', 'A manager / bench'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🥅 Will both teams score (BTTS)?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🏆 Who wins Player of the Match?',
    options: ['A Spain player', 'An Argentina player'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '💦 Will the winning captain be soaked / lifted by teammates?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '🤯 Will there be a goal in added time (either half)?',
    options: ['Yes', 'No'],
  },
  {
    matchLabel: PARTY,
    type: 'prop',
    title: '📸 First celebration we\'ll see…',
    options: ['Knee slide', 'Shirt off', 'Run to the crowd', 'Team pile-on', 'Point to the sky'],
  },
  {
    matchLabel: PARTY,
    type: 'player_prop',
    title: '👟 Golden Boot — tournament top scorer',
    options: ['Lamine Yamal', 'Julián Álvarez', 'Messi', 'Mbappé', 'Harry Kane', 'Other'],
  },
];
