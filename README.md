# Photoprint: print multiple photos on one page on a Mac

![Vibe coded with Claude Code](https://img.shields.io/badge/vibe_coded-with_Claude_Code-D97757?logo=claude&logoColor=white)
![macOS 13+, Apple silicon](https://img.shields.io/badge/macOS_13%2B-Apple_silicon-lightgrey?logo=apple)
![Electron 45](https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white)

[![4/6 LGTM Copilot | Vibescale](https://vibescale.github.io/badge/4.svg)](https://vibescale.github.io/#4)

Photoprint is a small macOS app that arranges several photos on an A4 or A5 sheet, so you can print them or save them as a PDF. Pick your photos, choose 2 × 2 or another layout, and print.

On Windows, you can select a few photos and print them on a single page. I missed that on my Mac, so I made my own alternative to the Windows photo print wizard and added a few extras.

![Photoprint on a Mac: eight wallet-size photos arranged on one A4 page](docs/screenshots/wallet-photos-on-a4.webp)

## Features

- **Several photos per page:** 1, 2, 4, 6 or 9, or your own number of rows and columns
- **Exact print sizes:** 9 × 13, 10 × 15 and 13 × 18 cm, passport photo size (3.5 × 4.5 cm), wallet size (5.4 × 8.6 cm, like a credit card or Instax Mini), or any custom size
- **A4 and A5 paper,** portrait or landscape, with adjustable margins and gaps
- **HEIC support:** add iPhone photos directly, along with JPG, PNG, WebP and TIFF
- **Crop, zoom and rotate** each photo, or fit the whole photo in its frame
- **Multiple copies** of the same photo on one sheet
- **Cut lines** for trimming
- **Live preview** that matches the PDF

![Printing four photos per page, 2 × 2 on A4, in Photoprint](docs/screenshots/four-photos-per-page.webp)

## Privacy

Photoprint works offline. Your photos stay on your Mac and the originals are never changed. GPS location and camera details are removed from the PDFs it creates.

Cropping only hides parts of a photo. The hidden parts are still inside the PDF, so keep that in mind before you share one.

## Install

There is no ready-made download yet, so you need to build the app yourself. You need a Mac with Apple silicon, [Node.js](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/fviktoria/photoprint.git
cd photoprint
pnpm install
pnpm run package
```

Then drag `dist/mac-arm64/Photoprint.app` into your Applications folder.

To work on the code, run `pnpm dev`.

## How this was made

This app is vibe coded, and I would rather say so than let you guess. I decided what it should do and checked the code. [Claude Code](https://claude.com/claude-code) wrote the code, the specs and most of this README.

What Claude tested:

- Page and photo sizes, measured in the exported PDFs
- Rotated photos, HEIC files, damaged files and a batch of 56 photos
- Security, by reviewing the code and comparing it with Electron's recommendations

What to keep in mind:

- The sizes have not been measured on a real print yet. If they matter to you, print one page and check it with a ruler.
- There are no automated tests in this repository.
- I built it for myself and only use it on my own Mac.

The plan and requirements are in [`openspec`](openspec), if you want to see how it came together.

## FAQ

### How do I print 4 photos on one page on a Mac?

Add your photos, keep the default layout (4 per page, 2 × 2) and click **Print**.

### Can I print passport photos?

Yes. Choose **Print size**, then **Passport**, and set the number of copies. Photoprint only sets the size. It does not check official rules such as head size or background.

### Why is my print slightly too small?

Check that the print dialog is set to 100% and not to "scale to fit".

### Does it work on Windows or Linux?

No. It relies on an image converter that comes with macOS.

## Built with

Electron, TypeScript, React and Tailwind CSS.

## License

[MIT with the Commons Clause](LICENSE.md). You can use, change and share Photoprint for free, also at work. You may not sell it or a product that is mostly based on it, and you have to keep the copyright and license notice when you share it.

The code is public, but this is not an open source license in the strict sense, because it does not allow selling.
