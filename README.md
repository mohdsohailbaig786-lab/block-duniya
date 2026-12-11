# Block Duniya

A small block-building game that runs in the browser. Build your own world in
Creative mode, or gather, craft and survive in Survival mode with a goal of
making a Forge Blade.

Play it here: https://mohdsohailbaig786-lab.github.io/block-duniya/

## Running it

There is no server to set up and no build step. Open `index.html` in a modern
browser, or use the live link above. After one online visit the game can open
without internet, because the service worker keeps a copy of the game files.

## Controls

- Desktop: WASD or arrow keys to move, mouse to look, left click to break,
  right click to place.
- Phone: drag the left circle to walk, drag the right side to look, and use the
  on-screen Break, Place and Jump buttons.

The About screen in the game shows the same controls.

## Files

- `index.html` - the whole game (layout, styles and code in one file)
- `sw.js` - the offline cache (only complete, successful downloads are saved)
- `offline.html` - the page shown when the game is opened offline before it was saved
- `manifest.json` and the `icon-*.png` files - app name and home screen icons
- `.nojekyll` - tells GitHub Pages to serve the files as they are

## Third-party code

- [three.js](https://threejs.org/) r160.1, loaded from cdnjs (MIT licence)
- [CrazyGames SDK](https://docs.crazygames.com/) v3, loaded from sdk.crazygames.com (used for cloud saves and platform hooks)

## Art, fonts and music

All blocks, icons and panels are drawn in code. The game uses no copyrighted
images, textures, fonts or music. Sounds are generated in the browser while
you play.

## Debugging

Add `?debug` to the address to show the debug hooks and the stats panel. Normal
play does not show them.
