# Open Mahjong

A free, ad-free solitaire mahjong game that runs in the browser. Pure static files, no accounts, no analytics.

Play it at [cedarparkgames.com/mahjong/](https://cedarparkgames.com/mahjong/). Choose modern or traditional tiles in Settings.

| Modern tiles | Traditional tiles |
| --- | --- |
| ![Level 1 with modern tiles](docs/screenshots/modern-tiles.png) | ![Level 1 with traditional tiles](docs/screenshots/traditional-tiles.png) |

## Develop

```
npm install
npm run dev      # local dev server
npm test         # unit tests
npm run build    # type-check and build to dist/
npm run glyphs   # regenerate CJK glyph paths (downloads Noto Serif TC, OFL)
```

## Deploy

The game is hosted at cedarparkgames.com/mahjong/.

```
scripts/deploy.sh <path-to-cedarparkgames.com-checkout>
```

This builds the game, replaces `<checkout>/mahjong/` with `dist/`, and prints that repo's `git status`. It does not commit or push. Review the diff, then commit and push in the cedarparkgames.com repo, and add a link to the game on its homepage.

## Licences

Chinese tile glyph outlines come from Noto Serif TC and the UI font is Atkinson Hyperlegible Next; both are licensed under the SIL Open Font License.
