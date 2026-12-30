# photo-editing Specification

## Purpose

Lets the user decide which photos are printed, how often, in what order and which part of each is visible.

## Requirements

### Requirement: Arrange photos
The system SHALL let the user reorder and remove photos and set 1 to 99 copies of each.

#### Scenario: Copies
- **WHEN** the user sets a photo to three copies
- **THEN** it fills three consecutive frames

### Requirement: Rotate photos
The system SHALL rotate a photo in quarter turns, and SHALL by default turn photos to match the orientation of their frame.

#### Scenario: Landscape photo in portrait frame
- **WHEN** automatic turning is on
- **THEN** the photo is turned 90 degrees so that less of it is cropped

### Requirement: Fill or fit
The system SHALL offer fill (crop to the frame, the default) and fit (show the whole photo).

#### Scenario: Fit
- **WHEN** the user picks fit
- **THEN** every photo is fully visible at its original proportions

### Requirement: Position the crop
The system SHALL let the user drag a photo inside its frame and zoom it, without ever exposing an empty edge in fill mode.

#### Scenario: Drag past the edge
- **WHEN** the user drags a photo further than its edge
- **THEN** it stops at the edge
