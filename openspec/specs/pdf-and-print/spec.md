# pdf-and-print Specification

## Purpose

Turns the arranged pages into a PDF or a paper print whose measurements can be trusted.

## Requirements

### Requirement: Save as PDF
The system SHALL save a PDF with the same pages as the preview, at the chosen page size and with no extra blank pages.

#### Scenario: True size
- **WHEN** a PDF is saved with 10 × 15 cm photos
- **THEN** each frame measures 100 × 150 mm within 0.1 mm

### Requirement: Print
The system SHALL open the macOS print dialog with the chosen paper size and orientation at 100% scale.

#### Scenario: Cancel
- **WHEN** the user cancels the print dialog
- **THEN** the app returns to the preview without an error

### Requirement: Print quality
The system SHALL keep at least 3500 pixels on the long side of photos that have them.

#### Scenario: Full A4 photo
- **WHEN** a 4032 × 3024 photo is placed one per page on A4
- **THEN** the PDF contains it with a long side of 3500 pixels

### Requirement: No hidden photo data
The system MUST NOT include location, camera details or other hidden data from the photos in the PDF. Areas hidden by cropping remain in the PDF.

#### Scenario: Photo with GPS location
- **WHEN** a photo with a GPS location is saved to a PDF
- **THEN** the PDF does not contain the location
