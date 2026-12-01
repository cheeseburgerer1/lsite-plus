# lsite plus

> **Hey Leo,** sorry I couldn't do this earlier, but I made up my mind on the proxy. I gave you about:blank and a **whole proxy** that filters through my site, so it works without your Render getting messed up. Some of the games aren't served through a proxy at all, so they work just like your PolyTrack does, but with other games too. Everything is below. Have a look, and merge it if you like it.

The whole site is static: plain HTML, CSS and JavaScript, with no server code. Render only has to send files, so it stays fast and cheap.

## What's new

### New look
- Red and black style with smooth animations on the featured games, game cards and buttons.
- A featured carousel, a game library with genre filters and search, and cover art for every game.
- Works on phones, tablets and Chromebooks.

### 27 games
Each game was checked to make sure it's really the game its name says. The list lives in **`games.js`**.
- Classics: Burrito Bison, Retro Bowl, Cookie Clicker, PolyTrack, Wordle, Slope, Run 3, OvO, Vex, Moto X3M, Fireboy and Watergirl, Age of War, Paper.io, Basketball Stars, Getaway Shootout, Escape Road 2, Snow Road and Wrestle Bros.
- Ragdoll Archers, Ragdoll Hit, Drift Boss and Drive Mad.
- Stickman games: Stickman Duel, Stick War 2, both Henry Stickmin games (Escaping the Prison and Stealing the Diamond) and Stick Archers Battle.

Most games load from a free CDN (jsDelivr), so they don't use your Render at all. Flash games run through Ruffle.

**Cookie Clicker is much lighter.** The page went from 18 MB to 1.7 MB, and its pictures and sounds are now separate files that load when they're needed.

### Browse (the proxy)
- Type a website or a search into the bar on the home page. A loader runs through three steps, "Routing ScrollHub's proxy", "ScrollHub proxy grabbed" and "Launching", and then the site opens right inside lsite plus.
- **It's a full proxy.** It uses [Scramjet](https://github.com/MercuryWorkshop/scramjet), the open-source proxy behind Holy Unblocker, with [libcurl-transport](https://github.com/MercuryWorkshop/libcurl-transport). It runs in the visitor's own browser (`sw.js`) and sends the pages through ScrollHub's server, so it **never uses your Render**. Big sites like YouTube and Google work.
- **It has a backup.** If the main server is blocked at school or doesn't answer, it switches to the backup server by itself. The server button in the top bar switches by hand.
- If ScrollHub's server ever moves, change the address on the `var WISP =` line in `proxy.html`.

### Hide tab and Settings
- **Hide tab** opens lsite plus inside an `about:blank` tab, so it doesn't show in the address bar or history. The old tab turns into Google Classroom.
- **Settings** (the gear button in the top bar):
  - Tab disguise: Google Docs, Classroom, Drive or Khan Academy.
  - Panic key: Esc twice or the `` ` `` key, plus which page it jumps to.
  - Always open in about:blank.
  - Turn animations or pop-up messages off.
  - Install lsite plus as an app.
  - Pick the browse server.
  - **Battery saver:** on by itself for iPads and phones. Games run at up to 60 frames a second and slightly lower sharpness, and the site skips its heavier effects.
- The panic key also works inside games, including PolyTrack and Cookie Clicker. Cookie Clicker saves first. On an iPad, tap the screen with three fingers at once.

### Link checker
A new **Link checker** tab checks every lsite link from the visitor's own network, with a cloud animation. Each link shows **Working**, **Waking up** or **Can't reach**, plus buttons to copy or open it.

### Install as an app
lsite plus can be installed like an app, with its own icon and window. The button is in Settings.

## How to change things yourself

| To change… | Edit this file | How |
|---|---|---|
| Games | `games.js` | Copy a game's block and change the name, picture and link. |
| Your backup links | `links.js` | Copy a line and change the name and address. It updates the Link checker and the "Other links" list on the home page. |
| Pop-up messages | `popups.js` | Copy the example at the bottom and change the words. You pick which page it shows on, and whether it shows once, once a day or every visit. |

## Files

| File | What it is |
|---|---|
| `index.html`, `menu.css`, `menu.js` | Home page |
| `play.html` | The game player |
| `proxy.html`, `sw.js`, `scram/`, `baremux/`, `libcurl/` | Browse (the proxy): Scramjet and its helpers, unchanged from MercuryWorkshop |
| `links.html`, `links.js` | Link checker |
| `cloak.js` | Hide tab, Settings and the panic key, on every page |
| `popups.js`, `popup.js` | Pop-up messages |
| `manifest.webmanifest`, `sw.js`, `images/app/` | Install as an app |
| `js/` | Cookie Clicker |
| `racing/` | PolyTrack |
| `wordle/` | Wordle+ |
