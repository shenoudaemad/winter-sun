# changelog

## v1.0.0 — 2026-12-15

First release.

- Solar geometry with the NOAA equations, and a wall across the street modelled as a fixed elevation angle from the window.
- A full year in ten-minute steps: hours of direct sun on the glass, month by month, against the same window with no wall.
- Five flats: downtown, a new city street, a north-facing flat, a tower opposite, and a corner window.
- Two drawings: the sun's path for 21 December and 21 June over the wall's silhouette, and the monthly sun hours.
- `model.py` runs the same model from the command line; `verify.py` checks the geometry against closed-form values.
