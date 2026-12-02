// Every game on lsite plus. Shared by the home page (menu.js) and the player (play.html).
//   url:  a page on this site (Cookie Clicker, PolyTrack, Wordle+ live in their own folders)
//   frame: a game page on another site, shown as-is.
//   src:  a game file on jsDelivr. play.html loads it straight from there, so playing
//         costs this site's server nothing.
const CDN = 'https://cdn.jsdelivr.net/gh/nexorainteractives/Nexora-Assets@main/games/';

window.LSITE_GAMES = [
  { id: 'burrito-bison', title: 'Burrito Bison', genre: 'Action', art: 'burritobison', src: CDN + 'clburritobison.html', description: 'Launch the luchador and smash through gummy bears as far as you can.' },
  { id: 'retro-bowl', title: 'Retro Bowl', genre: 'Sports', art: 'retrobowl', src: CDN + 'clretrobowl.html', description: 'Run your own football team, call the plays and win the Retro Bowl.' },
  { id: 'cookie-clicker', title: 'Cookie Clicker', genre: 'Idle', art: 'cookie-clicker', url: 'js/', description: 'Click to bake cookies, then spend them on upgrades that bake even more.' },
  { id: 'polytrack', title: 'PolyTrack Ranked', genre: 'Racing', art: 'polytrack', url: 'racing/', description: 'Race against the clock on winding tracks.' },
  { id: 'basketball-stars', title: 'Basketball Stars', genre: 'Sports', art: 'basketballstars', frame: 'https://gospel.newcovenant-teaching.org/resources/semag/basketball-stars/index.html', description: 'One-on-one street basketball. Dunk on a friend or the computer.' },
  { id: 'slope', title: 'Slope', genre: 'Action', art: 'slope', frame: 'https://gospel.newcovenant-teaching.org/resources/semag/slope/index.html', description: 'Roll down an endless neon slope without falling off.' },
  { id: 'getaway-shootout', title: 'Getaway Shootout', genre: 'Action', art: 'getawayshootout', src: CDN + 'clgetawayshootout.html', description: 'Wobble, jump and shoot your way to the getaway car first.' },
  { id: 'wordle', title: 'Wordle+', genre: 'Puzzle', art: 'wordle', url: 'wordle/', description: 'Guess the word in six tries. Play daily, hourly, or unlimited puzzles.' },
  { id: 'ovo', title: 'OvO', genre: 'Arcade', art: 'ovo', src: CDN + 'clovo.html', description: 'Run, slide and wall-jump through tricky platform levels.' },
  { id: 'vex', title: 'Vex', genre: 'Arcade', art: 'vex', src: CDN + 'clvex.html', description: 'A stick figure, a lot of spikes. Make it to the end.' },
  { id: 'moto-x3m', title: 'Moto X3M', genre: 'Racing', art: 'motox3m', src: CDN + 'clmotox3m.html', description: 'Flip your dirt bike through crazy stunt tracks.' },
  { id: 'escape-road-2', title: 'Escape Road 2', genre: 'Racing', art: 'escaperoad2', src: CDN + 'clescaperoad2.html', description: 'Outrun the police for as long as you can.' },
  { id: 'snow-road', title: 'Snow Road', genre: 'Racing', art: 'snowroad', src: CDN + 'clsnowroad.html', description: 'Drift down icy mountain roads and stay on the track.' },
  { id: 'wrestle-bros', title: 'Wrestle Bros', genre: 'Sports', art: 'wrestlebros', src: CDN + 'clwrestlebros.html', description: 'Floppy two-player wrestling. Throw your friend out of the ring.' },
  { id: 'fireboy-and-watergirl', title: 'Fireboy and Watergirl', genre: 'Puzzle', art: 'fireboyandwatergirl', src: CDN + 'clfireboyandwatergirl.html', description: 'Two players, one temple. Work together to reach the exits.' },
  { id: 'run-3', title: 'Run 3', genre: 'Arcade', art: 'run3', frame: 'https://gospel.newcovenant-teaching.org/resources/semag/run3/index.html', description: 'Run and jump through a tunnel in space. Gravity follows the walls.' },
  { id: 'age-of-war', title: 'Age of War', genre: 'Strategy', art: 'ageofwar', src: CDN + 'clageofwar.html', description: 'Defend your base and evolve from the Stone Age to the future.' },
  { id: 'ragdoll-archers', title: 'Ragdoll Archers', genre: 'Action', art: 'ragdollarchers', frame: 'https://petezahgames.com/storage/ag/originals/ragdoll-archers/index.html', description: 'Floppy archery duels. Aim, pull back and knock your rival over.' },
  { id: 'ragdoll-hit', title: 'Ragdoll Hit', genre: 'Action', art: 'ragdollhit', frame: 'https://petezahgames.com/storage/ag/originals/ragdoll-hit/index.html', description: 'Wobbly ragdoll fights. Land the hits before you fall over.' },
  { id: 'paper-io', title: 'Paper.io', genre: 'Arcade', art: 'paperio', frame: 'https://petezahgames.com/storage/ag/originals/paperio/index.html', description: 'Claim land by drawing loops. Don’t let anyone cut your tail.' },
  { id: 'drift-boss', title: 'Drift Boss', genre: 'Racing', art: 'driftboss', frame: 'https://petezahgames.com/storage/ag/arsenic/drift-boss/index.html', description: 'Tap to drift around the corners. One wrong turn and you fall off.' },
  { id: 'drive-mad', title: 'Drive Mad', genre: 'Racing', art: 'drivemad', url: 'https://drivemad.fancade.com/', description: 'Get your truck to the finish line in one piece, over ramps and bridges.' },
  { id: 'stickman-duel', title: 'Stickman Duel', genre: 'Stickman', art: 'stickmanduel', unavailable: 'Stickman Duel is temporarily unavailable. Pick another game and try again another time.', description: 'Floppy stickman fights with guns and swords, for one or two players.' },
  { id: 'stick-war-2', title: 'Stick War 2', genre: 'Stickman', art: 'stickwar2', src: CDN + 'clstickwar2.html', description: 'Build a stick army, mine gold and conquer every nation.' },
  { id: 'henry-stickmin-escaping-the-prison', title: 'Henry Stickmin: Escaping the Prison', genre: 'Stickman', art: 'stickminescapingprison', src: CDN + 'clstickminescapingprison.html', description: 'Pick how Henry breaks out. Every choice ends in a different (usually funny) way.' },
  { id: 'henry-stickmin-stealing-the-diamond', title: 'Henry Stickmin: Stealing the Diamond', genre: 'Stickman', art: 'stickmanstealingdiamond', src: CDN + 'clstickmanstealingdiamond.html', description: 'Plan the heist of a giant diamond, one ridiculous choice at a time.' },
  { id: 'stick-archers-battle', title: 'Stick Archers Battle', genre: 'Stickman', art: 'stickarchersbattle', src: CDN + 'clstickarchersbattle.html', description: 'Stickman archery duels. Aim, shoot and survive.' },
  { id: 'skyemu', title: 'SkyEmu', genre: 'Emulator', cover: 'skyemu/icon.png', url: 'skyemu/', description: 'Play Game Boy, Game Boy Color, Game Boy Advance, and Nintendo DS ROMs from your device.' },
];

// The big slides at the top of the home page.
window.LSITE_FEATURED = ['burrito-bison', 'retro-bowl', 'cookie-clicker', 'polytrack', 'basketball-stars', 'getaway-shootout', 'slope'];

window.lsiteHref = function (game) { return game.url || 'play.html?g=' + encodeURIComponent(game.id); };
