---
name: open-barbershop
description: Turn the sample barbershop site into the owner's own booking site. Fits the name stamped on the comb, colors, copy, services, prices, side lengths, return weeks, barbers, weekly timetable, contact details, tab titles and share image to the shop, connects database and storage, copies the barbers, timetables, booking questions, shop details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their barbershop details, asks to fit the site to their barbershop, connect a database or storage ("DB 연동해줘"), receive real bookings, edit barbers, hours, services, prices or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
booking requests stay in their own browser. This skill makes that sample the owner's
shop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with shop details, or "우리 바버숍에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:shop` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-shop/items.ts`. Note what is filled in, what is blank and what still
   says 파인투스, FINE TOOTH or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name to stamp on the comb, each barber's working days and hours and
   which services they do, whether a service cuts hair, shaves, or both, which side lengths
   they offer and how many weeks later each should come back, closed days, map link, owner,
   이용사 면허 and 영업신고 numbers,
   business number, Instagram, a logo and photos if they have any, bookings already taken
   elsewhere, and the admin email and password (step 9). Do not ask again for what was
   given. If the owner says to decide or leaves something open, keep the sample there and
   list it at the end. Keep working on what is already known.
3. **Fit the site to the shop.** Change every place in the table below, then open the
   home, `/styles`, `/sides`, `/barbers`, `/price`, `/reserve` and `/location` at
   1440px and 390px. `grep -rniE "파인투스|fine-tooth" src public docs/brand` must find only the
   browser storage key and comments.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the shop.** Run `pnpm seed:shop`. It uploads the photos and registers the
   barbers, timetables, booking questions and shop details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, leave and
   training in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that a closed day and a barber's day
   off have no teeth, that a longer service lifts more teeth, and that the seat offered weeks
   later is the same weekday and time. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the shop

Use only what the owner gave. Never invent awards, years of experience, reviews, brands or
results; leave out what is unknown and list it at the end. Follow the copy rules in
`AGENTS.md` even when the owner's own text breaks them, and tell them which sentence you
changed.

| What | Where |
| --- | --- |
| Name on the comb, Korean name, contact, address, business number, license, permit | `shop` in `src/lib/sample-shop/items.ts`. Header, comb and footer follow it. The comb fits about ten capital letters; for a longer name lower the font sizes of `.comb-name` in `src/app/globals.css` for wide and phone screens. An empty license or permit is not shown |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Opening hours, closed days | `hours` in `items.ts`. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year. `lunch: true` on a day closes the lunch hours. The comb runs from the earliest opening to the latest closing of the week |
| Tooth length, notice, months ahead, return weeks | `booking` in the same object. `step` is 10, 20, 30 or 60 minutes. More than about 22 teeth get thin on a tablet: use a longer step |
| Services, length and price | `services`. Minutes include washing, drying and cleaning up, and must divide by `step`. `cut` asks for the side length, `shave` asks the shave questions. Write the final price. Replace the sample ones; do not mix them with real ones |
| Side lengths | `sides`: millimetres, one line, `weeks` until the next visit, a square photo. Keep them short to long |
| Styles | `styles`: one line, the side length that suits it, care at home, one photo. Keep only styles the shop really does |
| Barbers, their hours and services | `barbers` in the same file. `week({ 2: [at(11), at(20)] })` means Tuesdays 11:00 to 20:00; a missing day is off |
| Cancelling and being late | `cancelNote` |
| What visitors are asked | `questions` in the same file. `shave: true` is asked only before a shave, can be skipped, and needs its own consent |
| Tools, rooms | `tools` (empty hides the section) and `space`. The first photo in `space` is the door |
| Map link | `location.mapUrl` adds a button that opens the map |
| Words such as 바버, 옆머리, 면도 for another trade | `grep -rn "바버\|옆머리\|면도" src/services src/app` |
| Colors | The `:root` block under "파인투스 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. The cloth photo has the same color as the page: change both together. `--foil` is the gold of the name. The comb itself is drawn in `src/services/app/_components/comb/tooth.tsx`. Keep text contrast at 4.5:1 or more |
| Font of the name | The `@fontsource` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-serif` |
| Photos | `public/shop/`, with a 640px copy named `-s`. Keep each place's ratio: cloth 16:9 and 9:16 for phones, side lengths and tools 1:1, styles 4:5, barbers 3:4, rooms 3:2. The side photos must be one person in one light with only the length changing. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. Do not use a customer's photo without consent |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:shop` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "바버숍 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: barbers, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the shop's hours and closed days, the barber's timetable, 시간 막기, whether enough teeth in a row are left for the service, then the notice time. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts and prices the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  leave and bookings taken by phone, 바버와 시간표, 바버숍 정보 for hours, closed days,
  services, prices, side lengths, styles and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  visitor. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names, phone numbers and notes are kept until the owner deletes them. The consent
  text promises one year, so delete old bookings with 개인정보까지 완전히 지우기.
- The site says the written price is the final price. Ask them to make sure that is true.
- Answers about cuts, skin and medicine are health information. They are seen only in 관리자 → 예약.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-shop` to change a live site. Use the admin.
- Do not delete `src/lib/sample-shop` or `public/shop`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
