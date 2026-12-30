# photo-import Specification

## Purpose

Lets the user bring photos from their Mac into the app safely, whatever common format they are in.

## Requirements

### Requirement: Add photos
The system SHALL accept JPG, PNG, WebP, HEIC/HEIF and TIFF photos through a file picker and by drag and drop, keeping the order in which they were supplied.

#### Scenario: HEIC photo
- **WHEN** the user adds an iPhone HEIC photo
- **THEN** it appears in the preview the right way up

#### Scenario: Unreadable file
- **WHEN** some of the added files are unsupported or damaged
- **THEN** the readable photos are added and the skipped files are named

### Requirement: Originals stay untouched
The system MUST NOT modify original photos and MUST NOT send them over a network.

#### Scenario: Editing
- **WHEN** the user rotates, crops or removes a photo in the app
- **THEN** the original file is unchanged

### Requirement: Clean up working copies
The system SHALL delete its temporary photo copies on quit, and SHALL delete copies left by a crash on the next launch.

#### Scenario: Launch after a crash
- **WHEN** the app starts after it crashed with photos open
- **THEN** the copies from the crashed run are deleted
