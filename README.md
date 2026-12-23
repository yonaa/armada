# Armada

A fleet readiness and schedule dashboard for a public transport company, in plain Indonesian. It shows how many buses, trucks, ships and planes are ready, what is not, why, and whether planned departures can be met.

Introduction: https://yonaa.github.io/armada/

Demo: https://yonaa.github.io/armada/demo/

> **Data demo — perusahaan, lokasi dan angka fiktif.**
> Lintas Nusa, its depots, divisions, vehicles and every number here are invented. City names only place the pins; positions are city centres moved by a seeded offset.

## What it does

- **Headline sentences.** Every section opens with one sentence, such as "16 dari 28 kapal siap berlayar (57%)."
- **Armada and kendaraan.** *Armada* is everything the company owns; *kendaraan* is the part that needs a crew: bus, truk, kapal and pesawat.
- **Rencana keberangkatan.** Planned trips for this week and the next three, checked against ready vehicles and crews.
- **Realisasi keberangkatan.** What really departed in the last four weeks, and why trips were cancelled.
- **Perlu tindakan.** A ranked list built from the data: broken facilities, missing reports, divisions below 50% ready.
- **Role views.** *Pimpinan* sees every region; *Operator Depo* sees their own depot and sends its daily report.
- **Everything is linked.** Tap a region to filter; tap a depot, division or vehicle to open its detail.
- **Kamus.** Every code on screen can be tapped for its meaning.
- **Dark and light.** Dark is the default; the browser remembers the choice. Tables become cards on phones.

## Pages

| Menu | What it shows |
| --- | --- |
| Semua armada | Overall readiness, map, action list, departures planned and completed |
| Bus, Truk, Kapal, Pesawat, Alat pendukung | Readiness per type and depot, and a register of every item |
| Awak | Ready crew per division and role against ready vehicles |
| Fasilitas operasi | Workshop, fuel, loading area and waiting room per depot |
| Rencana kerja | Repair queue and maintenance due in the next 30, 60 or 90 days |
| Situasi | One board per region and what changed in the last 7 days |
| Operator | Daily report for one depot, with undo |
| Admin | Report compliance and role-based demo accounts |

## Data library

`src/entities/readiness/model/` holds a typed, seeded library: regions, depots, divisions, vehicles and support equipment, crew, facilities, trip plans and cancelled trips. Every total, sentence and pin is computed from it. The demo clock is fixed at Kamis, 17 Desember 2026, 09.00 WIB. There is no server; changes last until the page is closed.

## Run

Requires [Bun](https://bun.sh).

```sh
bun install
bun run dev      # http://localhost:5181
bun run test     # unit, component and integration tests
bun run check    # asserts every total adds up in every scope
bun run build    # type-check and production build
```

Vue 3, TypeScript, Pinia, Tailwind CSS and Leaflet, organised with Feature-Sliced Design. The map uses Natural Earth outlines (public domain). Pushes to `main` are tested and deployed to GitHub Pages.
