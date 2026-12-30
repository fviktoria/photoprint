## Why

Windows can place selected photos on an A4 sheet and print them; macOS has no equally simple equivalent. Photoprint fills that gap and adds control over page size, photos per page and exact print sizes.

## What Changes

- New macOS app: add photos, choose a layout, check a live preview, save a PDF or print.
- A4 and A5 pages, portrait or landscape.
- Grid mode (photos per page) and exact-size mode (photo size in cm).
- Per-photo rotation, copies, order, crop position and zoom.
- Optional cut lines.

Not included: captions, mixed photo sizes on one page, saved projects, Apple signing for distribution, checks against official passport photo rules.

## Capabilities

### New Capabilities
- `photo-import`: getting photos into the app, including HEIC, without touching the originals
- `page-layout`: page sizes, grid and exact-size layouts, spacing, cut lines and the live preview
- `photo-editing`: order, copies, rotation, removal, fill/fit and crop
- `pdf-and-print`: PDF export and printing at true size

### Modified Capabilities

None.

## Impact

New standalone project. Depends on Electron and on the `sips` image converter that ships with macOS, so the app is macOS-only.
