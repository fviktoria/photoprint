# page-layout Specification

## Purpose

Defines how photos are arranged on printable pages, and how that arrangement is previewed.

## Requirements

### Requirement: Page setup
The system SHALL offer A4 and A5 in portrait and landscape, with adjustable margin and gap.

#### Scenario: Change page size
- **WHEN** the user switches from A4 to A5
- **THEN** the preview immediately shows 148 × 210 mm pages

### Requirement: Grid mode
The system SHALL offer 1, 2, 4, 6 and 9 photos per page and custom rows × columns, defaulting to 4 (2 × 2), with equal frames filling the area inside the margins.

#### Scenario: Partly filled last page
- **WHEN** five photos are placed at four per page
- **THEN** there are two pages and the fifth photo uses the first frame of page two at the same size

### Requirement: Exact-size mode
The system SHALL offer 9 × 13, 10 × 15, 13 × 18, passport (3.5 × 4.5) and mini (5.4 × 8.6, credit card size) cm presets and a custom size, and SHALL turn the frames sideways when more fit that way.

#### Scenario: 10 × 15 on A4
- **WHEN** the user picks 10 × 15 cm on portrait A4 with default spacing
- **THEN** two frames of exactly 150 × 100 mm are placed per page

#### Scenario: Sheet of eight mini photos
- **WHEN** the user picks the mini preset and sets one photo to eight copies
- **THEN** eight frames of exactly 5.4 × 8.6 cm are placed on one page

#### Scenario: Size does not fit
- **WHEN** the chosen size is larger than the area inside the margins
- **THEN** the app says so and disables saving and printing

### Requirement: Cut lines
The system SHALL optionally draw thin guides around used frames.

#### Scenario: Cut lines on
- **WHEN** cut lines are enabled
- **THEN** they appear in the preview, the PDF and the print

### Requirement: Remember settings
The system SHALL restore the last used layout settings on launch.

#### Scenario: Relaunch
- **WHEN** the user picks A5 and reopens the app
- **THEN** A5 is selected
