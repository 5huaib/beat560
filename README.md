# BEAT 560 — Bengaluru Traffic Police Simulator

**Serve. Observe. Enforce.**

[Play the five-minute shift](https://beat560.vercel.app/) · [Competition materials](SUBMISSION.md)

An independent fictional simulation. No affiliation with Bengaluru Traffic Police or BMS College of Engineering. All identities, identifiers, records, penalties, authorizations and payments are simulated. The game offers no legal guidance.

![Patrol on Bull Temple Road](patrol.jpg)

## Play

Use a desktop browser with WebGL 2, a mouse or trackpad and a keyboard. No login, install or payment is needed. Use reduced graphics in Settings on slower hardware.

1. Start shift, read the briefing and go on duty. Drag to look and scroll to focus. Centre resets the view.
2. Watch approaching two-wheelers in the near kerb lane. Click one or press Space to select the nearest eligible rider. Press Space again or click Signal STOP. Esc pauses.
3. Count passengers. Check helmets, phone use and the front plate. Request all seven records individually, compare the registration and plate, and mark findings. History allows settlement of old notices with fictional credits. Report direct payment offers.
4. Release clean riders. Warn for an expired PUC alone. Verify a missing registration and refer it. A confirmed mismatch requires a supervisor-authorized hold. Issue a challan for other current offences. Prior notices alone never permit a hold.
5. Read the decision feedback and resume patrol. The report offers an immediate restart. Sound, quality and best score persist in browser storage.

Correct decisions earn 60 points, each correct finding earns 10 and a complete correct check under 40 seconds earns 10. Wrong decisions cost 35, unsupported findings cost 12 each, missed issues cost 10 and skipped records cost 6. Reporting a bribe earns 15. Accepting costs 70 and 35 integrity. Repeat clean stops reduce trust. There is no reward for the amount collected.

![The fictional field terminal](check.jpg)

## Run locally

Use Node 24 and npm. Run `npm ci` then `npm run dev -- --host 127.0.0.1` and visit http://127.0.0.1:5173/. With that server running and desktop Chrome installed, run `npm test` in another terminal. The smoke test refreshes the screenshots in this directory. The scenario suite injects fixtures into the local dev server responses only. It accelerates the clock to check the report and restart.

Run `npm run build` to type-check and produce dist/. Use `npm run preview` for local production testing. To test the deployed bundle run `GAME_URL=https://beat560.vercel.app node qa.mjs`. Vercel builds the static client from vercel.json. No backend, secrets, government access, tracking SDKs or runtime model calls are required.

## Design and limitations

- world.ts builds the mapped street, materials, campus, lighting and props. traffic.ts builds vehicles and people and controls lane following, pull-over and departure.
- cases.ts generates rider data, findings, fictional credit amounts and outcomes. main.ts controls the camera, shift, inspection and scoring. sound.ts synthesizes ambient engine and road noise, horns, whistle and feedback.
- The street is a stylized approximation of roughly 280 m. The road bend, four-lane tag, gate point and some surrounding footprints use open map data. Frontage, heights, walls, buildings, road width, shops, signs, traffic and checkpoint placement are artistic interpretations. Current Street View and satellite details were unavailable. Path following is simplified. Only approaching kerb-lane bikes are stoppable. Buses, wrong-way encounters and full collision physics are outside this version.
- The game targets desktop. Rendering speed depends on hardware. Mobile layout, accessibility, cross-browser speed and long sessions have limited testing.

## Attribution

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Download the derived data](https://beat560.vercel.app/map-data.json). map.osm is an OSM API extract. Run python3 geo.py to project the building outlines into build.json and print road and gate coordinates. Geographic data remains under ODbL.

Sujaybagi’s [BMSCE Entrance Golden letters](https://commons.wikimedia.org/wiki/File:BMSCE_Entrance_Golden_letters.jpg), public domain, informed the lettering wall. No photo, proprietary map imagery, extracted meshes or government documents are bundled. Models, textures, signage and sound effects were generated for this project. Three.js is distributed under its [MIT license](public/THREE-LICENSE.txt). Tool dependencies retain their respective licenses. No general license to redistribute the original game is granted here.
