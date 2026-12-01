// Pop-up messages that slide down from the top of the screen.
// Leo: to add your own, copy one of the blocks below, give it a new id, and change the words.
//
//   id       a short unique name (change it whenever you want everyone to see it again)
//   where    which pages it shows on: 'home', 'proxy', 'play', 'about', or 'all'
//   title    the bold first line
//   text     the smaller line under it
//   link     where the button goes (leave it out for no button)
//   button   the button's words
//   image    a little picture on the left (leave it out for none)
//   show     'once' (only ever once), 'daily' (once a day), or 'always' (every visit)
//   delay    how many seconds to wait before it slides down
//   stay     how many seconds it stays before sliding away by itself (0 = until closed)
window.LSITE_POPUPS = [
  {
    id: 'scrollhub-proxy',
    where: ['proxy'],
    title: 'This proxy was made by ScrollHub',
    text: 'Check out the game site here: Scroll Royale, Bedwars, a casino and more.',
    link: 'https://sites.google.com/go.lisd.net/scrollhub/home',
    button: 'Visit ScrollHub',
    image: 'images/scrollhub.webp',
    show: 'daily',
    delay: 6,
    stay: 12,
  },

  // Example for Leo (remove the // at the start of each line to turn it on):
  // {
  //   id: 'new-games-december',
  //   where: ['home'],
  //   title: 'New games just dropped!',
  //   text: 'Try Drift Boss and the new stickman games.',
  //   link: '#games',
  //   button: 'Show me',
  //   show: 'once',
  //   delay: 2,
  //   stay: 10,
  // },
];
