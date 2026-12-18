# Three-axis repeatability

[Open the interactive dashboard](https://arinepeltekian.github.io/three-axis-repeatability/)

This project shows how a three-dial dashboard turns X, Y, and Z probe readings into traces and a per-axis drift summary. The public demo runs entirely in the browser and currently uses 30 simulated sets of probe contacts. Press **Play**, scrub to a contact set, or toggle individual axes to see how the traces and summary change.

## How the live system records data

Three Mitutoyo dial indicators connect to a Jetson Orin Nano through USB. The Python collector starts the read requests in parallel on a shared polling cycle, typically once per second. Each record includes its axis, cycle ID, UTC timestamp, monotonic request and response times when available, and a read status. The shared cycle aligns the readings for plotting. Each dial still responds on its own timing.

SQLite stores the readings as decimal text and records missing or failed reads with their status. The aligned CSV groups X, Y, and Z into one row per cycle. The raw CSV keeps each axis's reading and timing in a separate row. The Jetson handles collection and storage independently of the browser.

## How the dashboard calculates drift

1. **Unloaded baseline.** Take the median of recent readings from before the probe made contact.
2. **Settled reading.** After the probe releases, take the median of qualifying samples near that contact's peak. The live detector requires an unloaded baseline and at least two qualifying samples before it counts a contact.
3. **Corrected contact.** Subtract the unloaded baseline from the settled reading. This accounts for shifts in the dial's resting reading.
4. **Average drift.** For each axis, subtract its first corrected contact from every corrected contact in the summary, then average those differences. The first contact contributes zero. Positive and negative shifts retain their sign.

The summary compares the magnitude of average drift with the 0.05 mm Rosie 1400 pose-repeatability reference. For example, an average drift of −0.010 mm appears as **0.040 mm below** that reference. This bench comparison describes probe drift. ISO pose repeatability uses a separate test procedure. [ISO 9283](https://www.iso.org/standard/22244.html)

## How the public replay works

GitHub Pages serves the demo as static HTML and JavaScript. The browser generates the current sample readings, draws the three traces, and recalculates the summary when you move through them. You can also open [index.html](index.html) locally with [replay.js](replay.js) in the same folder. There are no hardware or server dependencies.

The recorded-run version is being prepared using the RosieOS dashboard itself. Its archive view will read a single approved aligned CSV from GitHub Pages, using the same charts, controls, and analysis as the private dashboard. The public page currently shows the simulated demo while the three-probe run is pending.
