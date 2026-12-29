# BEAT 560 — Bengaluru Traffic Police Simulator

**Serve. Observe. Enforce.**

[Play the five-minute shift](https://beat560.vercel.app/) · [Competition materials](SUBMISSION.md)

An independent fictional simulation. No affiliation with Bengaluru Traffic Police or BMS College of Engineering. All identities, identifiers, records, penalties, authorizations and payments are simulated. The game offers no legal guidance.

![Patrol on Bull Temple Road](patrol.jpg)

## Features

- Patrol a BMSCE-inspired stretch of Bull Temple Road with left-hand traffic, pedestrians, bilingual signs and shifting traffic density.
- Stop riders from either direction, check documents and handle multiple violations, unpaid notices and attempted bribes.
- Review a five-minute shift ledger, compare accuracy, integrity and trust, then replay with randomized cases.

## Controls

| Control | Action |
| --- | --- |
| Mouse movement or unlocked drag | Look around |
| L / Esc | Capture or release the cursor and pause with Esc |
| Scroll wheel | Focus or return to normal view |
| Click / Space | Select an approaching rider |
| Signal STOP / Space again | Pull the selected rider over |
| Settings | Set audio, sensitivity and Low, Medium, High or Ultra graphics |

## Play

Use a desktop browser with WebGL 2, a mouse or trackpad and a keyboard. No login, install or payment is needed. Select Low or Medium graphics in Settings on slower hardware.

1. Start shift, read the briefing and go on duty. Move the mouse to look when locked. Esc releases the pointer, L recaptures it, and dragging works unlocked. Scroll to focus. Adjust sensitivity in Settings. Centre resets the view.
2. Watch approaching two-wheelers from either direction. Aim at an approaching bike and click or use Space to target one near the centre. On opposite-side stops the camera moves to the other kerb. Press Space again or click Signal STOP. Esc pauses.
3. Count passengers. Check helmets, phone use and the front plate. Request all seven records individually, compare the registration and plate, and mark findings. History allows settlement of old notices with fictional credits. Report direct payment offers.
4. Release clean riders. Warn for a missing PUC alone. Verify a missing registration and refer it. A confirmed mismatch requires a supervisor-authorized hold. For other current offences select Fine & release. Review the itemized amounts and choose simulated payment or record the outstanding amount. Seizure requires verification and explicit confirmation. The report includes a shift ledger. Prior notices alone never permit a hold.
5. Read the decision feedback and resume patrol. The report offers an immediate restart. Sound, quality and best score persist in browser storage.

Correct decisions earn 60 points, each correct finding earns 10 and a complete correct check under 40 seconds earns 10. Wrong decisions cost 35, unsupported findings cost 12 each, missed issues cost 10 and skipped records cost 6. Reporting a bribe earns 15. Accepting costs 70 and 35 integrity. Repeat clean stops reduce trust. There is no reward for the amount collected.

![The fictional field terminal](check.jpg)

## Run locally

Install Git, Node.js 24 and npm. From a terminal run

```sh
git clone https://github.com/5huaib/beat560.git
cd beat560
npm ci
npm run dev -- --host 127.0.0.1
```

Open [localhost](http://127.0.0.1:5173/) or the URL Vite prints if that port is busy. With that server running and desktop Chrome installed, run `npm test` in another terminal. Tests expect port 5173. The smoke test saves fresh screenshots under the ignored `test-results/` directory. The scenario suite injects fixtures into the local dev server responses only. It accelerates the clock to check the report and restart.

Run `npm run build` to type-check and produce dist/. Use `npm run preview` for local production testing. To test the deployed bundle run `GAME_URL=https://beat560.vercel.app node qa.mjs`. The live release uses a direct static deployment to Vercel. No backend, secrets, government access, tracking SDKs or runtime model calls are required.

## Technology stack and assets

TypeScript and Three.js render the 3D world with WebGL 2. HTML and CSS provide the inspection terminal. Vite builds the static site, and Playwright drives Chrome for browser tests.

- `people.ts`, `traffic.ts` and `world.ts` generate characters, vehicles and scenery. The runtime imports `face.json` and `build.json` directly.
- `public/art/` contains local surface textures. The Web Audio API synthesizes sound in `sound.ts`, so no external audio files are needed.
- Optional asset regeneration uses Python 3. Run `python3 mesh.py` and `python3 geo.py` from the project root. Both source datasets and the runtime outputs are included.

## Design and limitations

- world.ts builds the mapped street, materials, campus, lighting and props. traffic.ts builds vehicles and people and controls lane following, pull-over and departure.
- cases.ts generates rider data, findings, fictional credit amounts and outcomes. main.ts controls the camera, shift, inspection and scoring. sound.ts synthesizes ambient engine and road noise, horns, whistle and feedback.
- The street is a stylized approximation of roughly 440 m. The road bend, four-lane tag, gate point and some surrounding footprints use open map data. Frontage, heights, walls, buildings, road width, shops, signs, traffic and checkpoint placement are artistic interpretations. Current Street View and satellite details were unavailable. Path following is simplified. Only approaching bikes within 48 m of their stop are eligible. Buses and full collision physics are outside this version.
- The game targets desktop. Rendering speed depends on hardware. Mobile layout, accessibility, cross-browser speed and long sessions have limited testing.

## Attribution

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). [Download the derived data](https://beat560.vercel.app/map-data.json). map.osm is an OSM API extract. Run python3 geo.py to project the building outlines into build.json and print road and gate coordinates. Geographic data remains under ODbL.

Sujaybagi’s [BMSCE Entrance Golden letters](https://commons.wikimedia.org/wiki/File:BMSCE_Entrance_Golden_letters.jpg), public domain, informed the lettering wall. No photo, proprietary map imagery, extracted meshes or government documents are bundled. Vehicles, clothing, signage and sound effects are procedural. See asset sources below. Three.js is distributed under its [MIT license](public/THREE-LICENSE.txt). Tool dependencies retain their respective licenses. No general license to redistribute the original game is granted here.


### Visual upgrade sources

- [Poly Haven Asphalt 01](https://polyhaven.com/a/asphalt_01), CC0. Diffuse, OpenGL normal and roughness maps are bundled at 1K in public/art.
- [MakeHuman basemesh](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj), CC0 per the OBJ header. mesh.py converts the head section of assets/human.obj into face.json. The processed geometry ships locally. No external data is required to build.
- The [PG Block](https://commons.wikimedia.org/wiki/File:BMSCE_Pg_Block.jpg) and [Mechanical, Architecture and IEM building](https://commons.wikimedia.org/wiki/File:BMSCE_Mech,_Arch_and_IEM_building.jpg) photographs informed the vertical fins, recessed glazing, masonry and campus landscaping. Neither photograph is redistributed. These are historical architectural cues. Exact campus sightlines, current gate dimensions and opposing storefronts remain unverified.
- Traffic, lane widths and kerb positions are approximate. The additional road at the ends extrapolates the original OSM alignment. The camera transfer and shrinking tow animation abbreviate walking and removal. The credit table and seizure rules are fictional gameplay conventions.
- Campus surfaces use [Mixed Brick Wall](https://polyhaven.com/a/mixed_brick_wall) and [Red Plaster Weathered](https://polyhaven.com/a/red_plaster_weathered) from Poly Haven, both CC0. The procedural sky, glass, contact shadows and vehicle body profiles run entirely in the client.
