## Context

See proposal.md for motivation. Single user, macOS only, no backend. Chromium cannot decode HEIC, and iPhone photos carry their rotation as metadata.

## Goals / Non-Goals

**Goals:** preview and output that cannot disagree; exact measurements; sensible memory use with 50+ photos.

**Non-Goals:** Windows/Linux support, colour management beyond what Chromium does.

## Decisions

- **Electron over Swift.** Swift would be far smaller, but the owner maintains TypeScript and React.
- **One SVG page component, in millimetres.** The `viewBox` is the page in mm, so preview and output use identical geometry. HTML boxes were rejected because Chromium may snap them to whole CSS pixels (0.26 mm).
- **Pure layout functions** in `src/shared/layout.ts` compute frames and photo placement; components only draw them.
- **Hidden output window.** Saving and printing render the pages with full-size copies in a separate window, so the main window only holds small previews.
- **`sips` for import.** It ships with macOS and reads HEIC, so no native npm module is needed. Each photo gets a full copy (max 3500 px) and a preview copy (max 1400 px) in a temporary folder that is deleted on quit.
- **`photo://` protocol** serves only that temporary folder; the renderer is sandboxed and has no file access.
- **`app://` protocol for the interface.** Pages loaded from `file://` can read other files on the Mac; `app://` serves only the built interface.
- **Unused access is off.** All web permissions are denied, internal messages are accepted only from the app's own page, and Electron switches (fuses) for running as Node or debugging are disabled in the packaged app.
- **Hidden data removed from the working copies**, because Chromium copies JPEGs into the PDF unchanged.
- **Crop stored relative to the photo**, not the frame, so it survives layout changes.
- **Reordering happens in the photo list**, because dragging on the page positions the crop.

## Risks / Trade-offs

- [Printers cannot print to the paper edge] → 8 mm default margin.
- [Print dialogs can rescale] → request 100% and tell the user to check a real print with a ruler.
- [App is only signed locally] → fine on this Mac; sharing it needs Apple signing.
- [Cropped-off areas stay in the PDF] → accepted by the owner; removing them would recompress cropped photos.
