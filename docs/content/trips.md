# Trip drafts (19 trips)

Draft copy for the trip admin pages. Add the destinations in [destinations.md](destinations.md) first: each trip
below names the destinations to select. Hotels and vehicles are in [hotels.md](hotels.md) and
[transport.md](transport.md).

## Where each part goes

1. **/admin/trips/new** takes the first table, the "On the trip card" table, the highlights and the description.
   "Show price publicly", "Published", "Featured" and "Sort order" are switches in the same form; leave the trip
   unpublished until the rest is filled. Saving opens the trip's own page.
2. On the trip's page, **Edit itinerary**: set "Starts the night before (Day 0)" as shown, then "Add day" once
   for each day below, in order. Each day has a title, details, stops (a time and what happens), the meals
   included, the night in and the travel time. A dash (-) means leave the box empty.
3. **Included and not included**: one line per item, in the order shown. The two lists share 40 lines.
4. **Departures**: "Add departure" once for each row. Leave "Seats taken" empty and "Own price per person" empty
   unless the row gives one; an empty own price uses the base price.
5. **Photos** last. A trip is ready for the website when At a glance shows every check ticked.

## How the site uses these fields for SEO

- **Page title** has no box in the form: the site builds it from the title, the duration and the first departure
  city, as `{Title} Tour, {N} Days from {first departure city} | Turaco Ventures`. " Tour" is left out when the
  title already says "tour" or "trip". So the titles below hold the place names people search for and leave out
  the number of days. Example: "Hunza Valley, Attabad Lake and Khunjerab Pass Tour, 5 Days from Islamabad |
  Turaco Ventures".
- **Meta description** is built from the duration, the title, the first departure city, the schedule label and
  the price: "5-day Hunza Valley ... tour from Islamabad, every Thursday. From Rs 48,000 per person. ...".
  So the schedule label and price matter for search results. Turn on "Show price publicly" for the price to appear.
- **Web address** becomes `/trips/{web-address}`. Each one holds the place and the number of days, the way people
  search ("hunza 5 days tour"). Do not change it after it goes live.
- **The first departure city** goes into the page title. Islamabad is listed first for every trip.
- **Description** sits below the page's own headings, so `##` in the text becomes a sub-heading (h3). Each
  description opens with the main search phrase ("5-day Hunza Valley tour from Islamabad"), then covers who the
  trip suits, what to know and common questions people search for. The day-by-day plan lives in the Itinerary,
  so the description does not repeat it.
- **Destinations** link each trip to its destination pages and back. That internal linking helps both rank.

## Check before publishing

- **Prices are placeholders.** They are rough 2026 market rates per person from Islamabad, for a group trip
  with shared rooms. Replace them with your own costed prices, and the "Own price" on the peak departures.
- **Schedule labels and departure dates are suggestions.** Use the days you really run. Leave the label empty
  for trips that run only on request. Eid dates move each year; add an Eid departure with its own price once
  the moon is announced.
- **Lahore guests and Day 0.** Trips with Lahore as a departure city start the night before: Day 0 is the
  night coach from Lahore. With Day 0 on, a departure's start date is the night the Lahore coach leaves, one day
  before Day 1, so "Every Saturday" trips have Friday start dates. A departure has one price for everyone, so
  the Lahore coach fare is listed under "Not included" (Rs 4,000, placeholder) rather than in the price.
- **Times and meals.** Stop times are for a normal day; tell guests the real pick-up times on WhatsApp. The
  meals follow one rule: breakfast and dinner on overnight trips, lunch on day trips.
- Card notes only state facts about the trip, not what is included. The full lists go in Included and not
  included.

Category names follow the admin form: Students, Families, Honeymoon, Friends and solo, Corporate teams,
Visitors from abroad. (There is no "Custom" category: private trips are asked for through the quote form.)

---

# 1-day trips

## 1. Mushkpuri Top Hike (1 day)

| Field            | Value                                                                 |
| ---------------- | --------------------------------------------------------------------- |
| Title            | Mushkpuri Top Hike and Nathia Gali                                    |
| Web address      | `mushkpuri-hike-day-trip`                                             |
| Categories       | Students, Friends and solo, Families, Corporate teams                 |
| Trip type        | Both                                                                  |
| Destinations     | Nathia Gali and Ayubia                                                |
| Duration in days | 1                                                                     |
| Base price       | Rs 4,500 per person (placeholder)                                     |
| Departure cities | Islamabad, Rawalpindi                                                 |

**On the trip card**

| Field          | Value                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| Schedule label | Every Sunday                                                             |
| Best season    | April to June, September to October                                      |
| Card note      | Moderate 4 km hike, about 2.5 hours up. Private groups of 10+ any day    |

Highlights:

1. Mushkpuri Top at 2,800 m
2. 4 km forest trail from Dunga Gali
3. Open meadows and wide mountain views
4. Lunch in Nathia Gali
5. Back in Islamabad the same evening

**Description**

```markdown
Our **1-day Mushkpuri hike from Islamabad** takes you to the top of Mushkpuri (2,800 m), the second-highest peak in Galiyat, and back the same evening. We drive through Murree to Dunga Gali, walk a 4 km trail through pine and oak forest, and reach a wide, grassy summit with views over the Galiyat ridges and the Kashmir mountains.

## Who this trip is for

University groups, friends, office teams and first-time hikers who want a real mountain day without taking leave. Fit children aged 10 and over can join with their parents.

## Good to know

- **Difficulty**: moderate. About 8 km there and back, with around 400 m of climbing.
- **Bring**: walking shoes with grip, 1.5 litres of water, a snack and a light jacket.
- **Bad weather**: if heavy rain makes the trail unsafe, we walk the flat Ayubia Pipeline Track instead.

## Frequently asked questions

**How long is the Mushkpuri hike?** About 4 km each way: 2 to 3 hours up and 1.5 hours down, at an easy group pace.

**Is Mushkpuri good for beginners?** Yes, if you can walk for 2 to 3 hours. The path is clear, but the last part is steep.
```

**Itinerary**

Starts the night before (Day 0): Off

**Day 1 · Islamabad to Mushkpuri Top and back**

Details: We drive through Murree to Dunga Gali and walk the 4 km forest trail to Mushkpuri Top (2,800 m). After photos and rest on the open summit, we walk down for a late lunch in Nathia Gali and some time in the bazaar, then drive home.

Stops:

- 06:00 Pick-up in Rawalpindi
- 06:30 Pick-up in Islamabad
- 09:00 Reach Dunga Gali and start the hike
- 11:30 Mushkpuri Top: rest and photos
- 14:00 Lunch in Nathia Gali
- 15:00 Free time in Nathia Gali bazaar
- 16:30 Drive back
- 19:30 Back in Islamabad and Rawalpindi

Meals: Lunch · Night in: - · Travel time: About 5 hours by road, 4 to 5 hours walking

**Included**

1. Air-conditioned transport from Islamabad and Rawalpindi and back
2. Lunch in Nathia Gali
3. A hike leader from Turaco Ventures
4. Fuel, tolls, parking and the driver's costs
5. A first-aid kit on the hike

**Not included**

1. Breakfast, snacks and drinks
2. Personal expenses and shopping
3. Travel insurance

**Departures**

| Start date                   | Seats in total | Own price per person |
| ---------------------------- | -------------- | -------------------- |
| Sunday, April 11th, 2027     | 20             |                      |
| Sunday, May 9th, 2027        | 20             |                      |
| Sunday, June 6th, 2027       | 20             |                      |
| Sunday, September 12th, 2027 | 20             |                      |

---

## 2. Ayubia Pipeline Track (1 day)

| Field            | Value                                                          |
| ---------------- | -------------------------------------------------------------- |
| Title            | Ayubia Pipeline Track and Chairlift                            |
| Web address      | `ayubia-pipeline-track-day-trip`                               |
| Categories       | Families, Students, Friends and solo, Corporate teams          |
| Trip type        | Both                                                           |
| Destinations     | Nathia Gali and Ayubia                                         |
| Duration in days | 1                                                              |
| Base price       | Rs 4,000 per person (placeholder)                              |
| Departure cities | Islamabad, Rawalpindi                                          |

**On the trip card**

| Field          | Value                                                         |
| -------------- | ------------------------------------------------------------- |
| Schedule label | Every Saturday                                                |
| Best season    | March to June, September to November                          |
| Card note      | Easy, flat 4 km forest walk. Good for families with children  |

Highlights:

1. Flat 4 km walk in Ayubia National Park
2. Shaded pine forest all the way
3. Ayubia chairlift ride
4. Tea stop in Murree
5. Easy pace for all ages

**Description**

```markdown
Our **1-day Ayubia Pipeline Track trip from Islamabad** is the easiest way to spend a day in the mountains. The Pipeline Track (often called the Pipeline Trek) is a flat, shaded 4 km walk along an old water pipeline from Dunga Gali to Ayubia, inside Ayubia National Park. After the walk, ride the Ayubia chairlift and stop in Murree on the way home.

## Who this trip is for

Families with children, grandparents, school groups and anyone who wants fresh air and forest views without a steep climb.

## Good to know

- **Difficulty**: easy. A wide, mostly flat path, with a railing on the steep side.
- **Monkeys**: keep food and drinks out of sight on the track.
- **Bring**: comfortable shoes, water and a light jacket.

## Frequently asked questions

**How long is the Ayubia Pipeline Track?** About 4 km one way, from Dunga Gali to Ayubia. Most groups take 1.5 to 2 hours.

**Can small children walk the Pipeline Track?** Yes. It is the most child-friendly forest walk near Islamabad.
```

**Itinerary**

Starts the night before (Day 0): Off

**Day 1 · Islamabad to the Ayubia Pipeline Track and back**

Details: We drive through Murree to Dunga Gali and walk the flat, shaded Pipeline Track through Ayubia National Park to Ayubia. After lunch, ride the Ayubia chairlift, then stop for tea in Murree on the way home.

Stops:

- 07:00 Pick-up in Rawalpindi
- 07:30 Pick-up in Islamabad
- 10:00 Reach Dunga Gali and start the Pipeline Track
- 12:00 Reach Ayubia
- 12:30 Lunch in Ayubia
- 13:30 Ayubia chairlift
- 15:30 Tea stop in Murree
- 18:30 Back in Islamabad and Rawalpindi

Meals: Lunch · Night in: - · Travel time: About 5 hours by road, 2 hours walking

**Included**

1. Air-conditioned transport from Islamabad and Rawalpindi and back
2. Lunch in Ayubia
3. A trip leader from Turaco Ventures
4. Fuel, tolls, parking and the driver's costs

**Not included**

1. Ayubia chairlift ticket
2. Breakfast, tea in Murree, snacks and drinks
3. Personal expenses and shopping
4. Travel insurance

**Departures**

| Start date                 | Seats in total | Own price per person |
| -------------------------- | -------------- | -------------------- |
| Saturday, March 20th, 2027 | 20             |                      |
| Saturday, April 10th, 2027 | 20             |                      |
| Saturday, May 1st, 2027    | 20             |                      |
| Saturday, June 12th, 2027  | 20             |                      |

---

## 3. Pir Chinasi (1 day)

| Field            | Value                                                          |
| ---------------- | -------------------------------------------------------------- |
| Title            | Pir Chinasi and Muzaffarabad                                   |
| Web address      | `pir-chinasi-day-trip`                                         |
| Categories       | Families, Students, Friends and solo, Corporate teams          |
| Trip type        | Both                                                           |
| Destinations     | Pir Chinasi and Muzaffarabad                                   |
| Duration in days | 1                                                              |
| Base price       | Rs 5,500 per person (placeholder)                              |
| Departure cities | Islamabad, Rawalpindi                                          |

**On the trip card**

| Field          | Value                                                                       |
| -------------- | --------------------------------------------------------------------------- |
| Schedule label | Every Sunday                                                                |
| Best season    | April to June, September to October                                         |
| Card note      | A long day of about 14 hours. Bring your original CNIC for the AJK checkpoint |

Highlights:

1. Pir Chinasi top at 2,900 m
2. Views over Muzaffarabad and two rivers
3. Domel, where the Neelum meets the Jhelum
4. Kohala Bridge and the Jhelum River
5. Snow at the top in winter

**Description**

```markdown
Our **1-day Pir Chinasi trip from Islamabad** takes you into Azad Kashmir and up to Pir Chinasi, a grassy summit at about 2,900 metres above Muzaffarabad. From the top you see the city, the Neelum and Jhelum rivers and rows of peaks across Kashmir. The shrine of the Sufi saint Syed Hussain Shah Bukhari stands on the summit.

## Who this trip is for

Families, students and friends who want to see Kashmir in a single day, and anyone who loves big views from a mountain top.

## Good to know

- **Documents**: carry your original CNIC. It is checked when entering Azad Kashmir.
- **Weather**: Pir Chinasi is windy and cold. Bring a jacket in every season.
- **Winter**: snow can close the last part of the road. In that case we stop at the highest safe point.

## Frequently asked questions

**How far is Pir Chinasi from Islamabad?** About 170 km: 3.5 to 4 hours to Muzaffarabad, and another hour or so up to the top.

**Is Pir Chinasi worth a day trip?** Yes. It is the easiest way to get a high mountain view in Kashmir from Islamabad in one day.
```

**Itinerary**

Starts the night before (Day 0): Off

**Day 1 · Islamabad to Pir Chinasi and back**

Details: An early start through Murree to Kohala Bridge, where we enter Azad Kashmir. We stop at Domel in Muzaffarabad, where the Neelum meets the Jhelum, then drive up to the summit of Pir Chinasi for lunch and wide views over Kashmir. Tea at Kohala on the way home.

Stops:

- 05:30 Pick-up in Rawalpindi
- 06:00 Pick-up in Islamabad
- 08:30 Kohala Bridge: CNIC check
- 09:30 Domel, Muzaffarabad
- 10:00 Drive up to Pir Chinasi
- 11:30 Pir Chinasi summit: lunch and free time
- 14:30 Drive down
- 16:30 Tea stop at Kohala
- 20:00 Back in Islamabad and Rawalpindi

Meals: Lunch · Night in: - · Travel time: About 9 hours by road

**Included**

1. Air-conditioned transport from Islamabad and Rawalpindi and back
2. Lunch at Pir Chinasi
3. A trip leader from Turaco Ventures
4. Fuel, tolls, parking and the driver's costs

**Not included**

1. Breakfast, tea, snacks and drinks
2. Personal expenses and shopping
3. Travel insurance

**Departures**

| Start date                   | Seats in total | Own price per person |
| ---------------------------- | -------------- | -------------------- |
| Sunday, April 18th, 2027     | 20             |                      |
| Sunday, May 23rd, 2027       | 20             |                      |
| Sunday, June 13th, 2027      | 20             |                      |
| Sunday, September 19th, 2027 | 20             |                      |

---

## 4. Mabali Island (1 day)

| Field            | Value                                                          |
| ---------------- | -------------------------------------------------------------- |
| Title            | Mabali Island and Khanpur Lake                                 |
| Web address      | `mabali-island-khanpur-day-trip`                               |
| Categories       | Students, Friends and solo, Families, Corporate teams          |
| Trip type        | Both                                                           |
| Destinations     | Khanpur Dam and Mabali Island                                  |
| Duration in days | 1                                                              |
| Base price       | Rs 6,000 per person (placeholder)                              |
| Departure cities | Islamabad, Rawalpindi                                          |

**On the trip card**

| Field          | Value                                                        |
| -------------- | ------------------------------------------------------------ |
| Schedule label | Every Saturday                                               |
| Best season    | March to June, September to October                          |
| Card note      | Water sports are priced per ride at the resort               |

Highlights:

1. Jet skiing and kayaking on Khanpur Lake
2. Cliff jumping for confident swimmers
3. Zip lining and archery at Mabali Island
4. Lunch by the water
5. Only 1.5 hours from Islamabad

**Description**

```markdown
Our **1-day Mabali Island trip from Islamabad** is a full day of water sports and fun at Khanpur Lake, just 1.5 hours from the city. Spend the day at the Mabali Island resort with jet skiing, kayaking, zip lining and cliff jumping, then relax by the water with lunch before heading home.

## Who this trip is for

University groups, friends, office teams and families who want an active day out close to Islamabad, without a long drive.

## Good to know

- **Safety**: life jackets are worn for every water activity. Swim only in the areas the staff allow.
- **Activities**: water sports are priced per ride by the resort. You choose what you want to do.
- **Bring**: a change of clothes, a towel, sunscreen and a cap.
- **In June**: buy fresh Khanpur lychees at the roadside stalls on the way back.

## Frequently asked questions

**Where is Mabali Island?** It is a resort on Khanpur Lake, behind Khanpur Dam in Haripur district, about 50 km from Islamabad.

**Do I need to know how to swim?** No. Boat rides, kayaking and zip lining are open to non-swimmers with a life jacket. Cliff jumping is for swimmers only.
```

**Itinerary**

Starts the night before (Day 0): Off

**Day 1 · Islamabad to Mabali Island and back**

Details: A short drive to Khanpur Lake and a full day at the Mabali Island resort: a safety briefing, then jet skiing, kayaking, zip lining or cliff jumping, whichever you like. Lunch by the water and free time before the drive home.

Stops:

- 08:00 Pick-up in Islamabad
- 08:30 Pick-up in Rawalpindi
- 10:00 Reach Mabali Island: safety briefing
- 10:30 Water sports and activities
- 13:30 Lunch by the lake
- 14:30 Free time for rides, swimming or rest
- 17:00 Drive back
- 18:30 Back in Islamabad and Rawalpindi

Meals: Lunch · Night in: - · Travel time: About 3 hours by road

**Included**

1. Air-conditioned transport from Islamabad and Rawalpindi and back
2. Mabali Island entry
3. Lunch by the lake
4. Life jackets for every water activity
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Water sports and rides, priced per ride at the resort
2. Breakfast, snacks and drinks
3. Personal expenses
4. Travel insurance

**Departures**

| Start date                     | Seats in total | Own price per person |
| ------------------------------ | -------------- | -------------------- |
| Saturday, March 27th, 2027     | 20             |                      |
| Saturday, April 17th, 2027     | 20             |                      |
| Saturday, May 8th, 2027        | 20             |                      |
| Saturday, September 25th, 2027 | 20             |                      |

---

# 2-day trips

## 5. Mushkpuri and Ayubia (2 days)

| Field            | Value                                                          |
| ---------------- | -------------------------------------------------------------- |
| Title            | Nathia Gali, Mushkpuri and Ayubia Weekend                      |
| Web address      | `mushkpuri-ayubia-2-days-tour`                                 |
| Categories       | Families, Students, Friends and solo, Corporate teams          |
| Trip type        | Both                                                           |
| Destinations     | Nathia Gali and Ayubia                                         |
| Duration in days | 2                                                              |
| Base price       | Rs 13,500 per person (placeholder)                             |
| Departure cities | Islamabad, Lahore                                              |

**On the trip card**

| Field          | Value                                                        |
| -------------- | ------------------------------------------------------------ |
| Schedule label | Every Saturday                                               |
| Best season    | April to June, September to October                          |
| Card note      | One night in Nathia Gali, with both famous hikes in one weekend |

Highlights:

1. Mushkpuri Top hike at 2,800 m
2. Ayubia Pipeline Track forest walk
3. Night in Nathia Gali
4. Ayubia chairlift
5. Bonfire evening in the hills
6. Murree Mall Road on the way back

**Description**

```markdown
Our **2-day Nathia Gali, Mushkpuri and Ayubia tour from Islamabad** packs the two best walks of Galiyat into one relaxed weekend. Climb Mushkpuri Top on day one, spend the night in the cool pine forest of Nathia Gali, then walk the Ayubia Pipeline Track and ride the chairlift on day two.

## Who this trip is for

Families, students, friends and office teams who want a weekend in the hills with a good mix of exercise and rest.

## Good to know

- **Difficulty**: Mushkpuri is a moderate hike; the Pipeline Track is easy. Guests who prefer not to climb can rest in Nathia Gali on day one.
- **Bring**: walking shoes, a warm layer for the evening and a small daypack.
- **Winter**: from December to February, this trip becomes a snow weekend, with walks depending on conditions.

## Frequently asked questions

**Is 2 days enough for Nathia Gali and Ayubia?** Yes. Two days is enough for both walks, the chairlift and an evening in the hills without rushing.

**Can we book this as a private family trip?** Yes. We run private trips with your own vehicle on any date.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore late in the evening and takes the M2 Motorway to Islamabad, where you join the group for Day 1. Guests from Islamabad start on Day 1.

Stops:

- 23:00 Coach leaves Lahore
- 04:00 Arrive in Islamabad; rest and freshen up before Day 1

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Nathia Gali and Mushkpuri Top**

Details: We leave Islamabad in the morning for Dunga Gali and hike to Mushkpuri Top (2,800 m). Guests who prefer not to climb can rest in Nathia Gali. In the afternoon we check in to our hotel in Nathia Gali, and the evening ends with a bonfire and dinner.

Stops:

- 07:00 Leave Islamabad
- 09:30 Reach Dunga Gali and start the hike
- 12:00 Mushkpuri Top: rest and photos
- 14:00 Late lunch in Nathia Gali
- 15:30 Check in at the hotel in Nathia Gali
- 19:30 Bonfire and dinner

Meals: Dinner · Night in: Nathia Gali · Travel time: About 3 hours by road, 4 to 5 hours walking

**Day 2 · Ayubia Pipeline Track and back to Islamabad**

Details: After breakfast we walk the flat Pipeline Track from Dunga Gali to Ayubia and ride the chairlift. On the way home we stop at Murree Mall Road for an hour.

Stops:

- 08:00 Breakfast and check out
- 09:30 Pipeline Track from Dunga Gali
- 11:30 Ayubia chairlift
- 13:00 Lunch in Ayubia
- 15:00 Murree Mall Road
- 19:00 Arrive in Islamabad
- 19:30 Coach to Lahore leaves (arrives about 12:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 3 hours by road, 2 hours walking

**Included**

1. Air-conditioned transport from Islamabad and back
2. 1 night in a hotel in Nathia Gali, 2 to 4 guests a room
3. Dinner on day 1 and breakfast on day 2
4. Bonfire evening
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Ayubia chairlift ticket
4. A room to yourself (ask us for the price)
5. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Friday, April 2nd, 2027          | Saturday, April 3rd, 2027     | 20             |                      |
| Friday, April 30th, 2027         | Saturday, May 1st, 2027       | 20             |                      |
| Friday, June 18th, 2027          | Saturday, June 19th, 2027     | 20             |                      |
| Friday, September 3rd, 2027      | Saturday, September 4th, 2027 | 20             |                      |

---

## 6. Shogran (2 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Shogran and Siri Paye                                                      |
| Web address      | `shogran-siri-paye-2-days-tour`                                            |
| Categories       | Families, Honeymoon, Students, Friends and solo, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Shogran                                                                    |
| Duration in days | 2                                                                          |
| Base price       | Rs 15,500 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                       |
| -------------- | ----------------------------------------------------------- |
| Schedule label | Every Saturday                                              |
| Best season    | May to October                                              |
| Card note      | Private trips for families and couples on any date          |

Highlights:

1. Siri Paye meadows at 3,000 m
2. Views of Makra Peak and Malika Parbat
3. Night in the Shogran forest
4. Kiwai waterfall
5. Balakot and the Kunhar River

**Description**

```markdown
Our **2-day Shogran tour from Islamabad** takes you to one of the greenest and quietest corners of the Kaghan Valley. Spend a night on the Shogran plateau at 2,360 metres, then ride a jeep up to the high meadows of Siri Paye, with Makra Peak and Malika Parbat above you.

## Who this trip is for

Families, couples on honeymoon, students and friends who want fresh meadows and forest without the crowds of Naran.

## Good to know

- **Siri Paye jeeps**: the road from Shogran to Siri Paye is for 4x4 jeeps only, about 1 hour each way.
- **Weather**: nights are cold even in summer, and July brings rain showers. Pack a warm layer and a rain jacket.
- **Signal**: mobile signal is patchy above Kiwai.

## Frequently asked questions

**How far is Shogran from Islamabad?** About 210 km, 5 to 5.5 hours including the climb from Kiwai.

**Shogran or Naran for a weekend?** Shogran is closer and quieter, which suits a 2-day trip. Naran needs at least 3 days to enjoy Saif ul Malook and Babusar Top.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore late in the evening and takes the M2 Motorway to Islamabad, where you join the group for Day 1. Guests from Islamabad start on Day 1.

Stops:

- 23:00 Coach leaves Lahore
- 04:00 Arrive in Islamabad; rest and freshen up before Day 1

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Shogran**

Details: We take the Hazara Motorway to Mansehra and follow the Kunhar River through Balakot to Kiwai. After a stop at the Kiwai waterfall we climb to the Shogran plateau (2,360 m), check in and spend the afternoon walking in the forest and meadow.

Stops:

- 06:30 Leave Islamabad
- 08:30 Tea stop on the Hazara Motorway
- 10:30 Balakot and the Kunhar River
- 11:30 Kiwai waterfall
- 13:00 Reach Shogran, check in and have lunch
- 16:00 Walk in the Shogran forest and meadow
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Shogran · Travel time: About 6 hours

**Day 2 · Siri Paye and back to Islamabad**

Details: An early jeep ride up to the high meadows of Siri Paye (3,000 m), with Makra Peak and Malika Parbat above. Time for horse rides and photos, then back to Shogran and the drive home.

Stops:

- 06:30 Breakfast
- 07:30 Jeeps to Siri Paye
- 08:30 Siri Paye meadows: horse rides and mountain views
- 11:00 Jeeps back to Shogran
- 12:30 Lunch and check out
- 13:30 Drive back
- 19:30 Arrive in Islamabad
- 20:00 Coach to Lahore leaves (arrives about 1:00 AM)

Meals: Breakfast · Night in: - · Travel time: About 2 hours by jeep, 6 hours by road

**Included**

1. Air-conditioned transport from Islamabad and back
2. 1 night in a hotel in Shogran, 2 to 4 guests a room
3. Dinner on day 1 and breakfast on day 2
4. Jeeps from Shogran to Siri Paye and back
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Horse rides at Siri Paye
4. A room to yourself (ask us for the price)
5. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                          | Seats in total | Own price per person |
| -------------------------------- | ------------------------------ | -------------- | -------------------- |
| Friday, May 21st, 2027           | Saturday, May 22nd, 2027       | 20             |                      |
| Friday, June 11th, 2027          | Saturday, June 12th, 2027      | 20             |                      |
| Friday, July 16th, 2027          | Saturday, July 17th, 2027      | 20             |                      |
| Friday, September 10th, 2027     | Saturday, September 11th, 2027 | 20             |                      |

---

## 7. Malam Jabba (2 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Malam Jabba and Swat                                                       |
| Web address      | `malam-jabba-2-days-tour`                                                  |
| Categories       | Families, Students, Friends and solo, Honeymoon, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Malam Jabba, Swat and Kalam                                                |
| Duration in days | 2                                                                          |
| Base price       | Rs 16,500 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                            |
| -------------- | ---------------------------------------------------------------- |
| Schedule label | Every Saturday                                                   |
| Best season    | December to March, May to September                              |
| Card note      | Ski, chairlift and zipline tickets are bought at the resort      |

Highlights:

1. Malam Jabba ski resort
2. Chairlift ride over the slopes
3. One of Pakistan's longest ziplines
4. Snow and skiing from December to March
5. Fizagat Park on the Swat River
6. White Palace, Marghazar

**Description**

```markdown
Our **2-day Malam Jabba tour from Islamabad** takes you to Pakistan's best-known ski resort in the hills of Swat. Ski, ride the chairlift and fly down the zipline at Malam Jabba, then see the best of lower Swat: Fizagat Park on the Swat River, Mingora bazaar and the White Palace at Marghazar.

## Who this trip is for

Families, students, couples and office teams who want snow in winter or green hills and adventure rides in summer, on a short weekend.

## Good to know

- **Winter**: snow from December to March. Ski gear and lessons are available at the resort.
- **Summer**: from May to September the slopes are green, and the chairlift and zipline run.
- **Bring**: warm, waterproof clothes and gloves in winter; a light jacket in summer.

## Frequently asked questions

**When is snow in Malam Jabba?** Usually from December to March, with the most snow in January and February.

**Can beginners ski at Malam Jabba?** Yes. The resort hires out gear and runs short lessons for beginners.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore late in the evening and takes the M2 Motorway to Islamabad, where you join the group for Day 1. Guests from Islamabad start on Day 1.

Stops:

- 23:00 Coach leaves Lahore
- 04:00 Arrive in Islamabad; rest and freshen up before Day 1

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Swat**

Details: We take the Swat Motorway to Mingora and check in. In the afternoon we walk in Fizagat Park on the Swat River and visit the White Palace at Marghazar, the old summer home of the Wali of Swat, with an evening in Mingora bazaar.

Stops:

- 07:00 Leave Islamabad
- 09:30 Tea stop on the Swat Motorway
- 11:30 Reach Mingora and check in
- 13:00 Lunch
- 14:00 Fizagat Park
- 15:30 White Palace, Marghazar
- 18:00 Mingora bazaar
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Mingora · Travel time: About 4.5 hours

**Day 2 · Malam Jabba and back to Islamabad**

Details: We drive up to Malam Jabba for snow and skiing in winter, or the chairlift and zipline in summer. On the way down we stop at the old Buddhist stupa, then drive back to Islamabad.

Stops:

- 07:30 Breakfast and check out
- 08:30 Drive to Malam Jabba
- 10:00 Malam Jabba: skiing, snow, chairlift or zipline
- 13:30 Lunch at the resort
- 15:00 Malam Jabba Buddhist stupa
- 16:00 Drive back
- 21:00 Arrive in Islamabad
- 21:30 Coach to Lahore leaves (arrives about 2:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 6.5 hours

**Included**

1. Air-conditioned transport from Islamabad and back
2. 1 night in a hotel in Mingora, 2 to 4 guests a room
3. Dinner on day 1 and breakfast on day 2
4. A trip leader from Turaco Ventures
5. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Ski, chairlift and zipline tickets, ski gear and lessons
4. White Palace entry ticket
5. A room to yourself (ask us for the price)
6. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Friday, January 8th, 2027        | Saturday, January 9th, 2027   | 20             | Rs 18,500            |
| Friday, February 12th, 2027      | Saturday, February 13th, 2027 | 20             | Rs 18,500            |
| Friday, March 5th, 2027          | Saturday, March 6th, 2027     | 20             |                      |
| Friday, June 4th, 2027           | Saturday, June 5th, 2027      | 20             |                      |

---

# 3-day trips

## 8. Swat and Kalam (3 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Swat, Kalam and Mahodand Lake                                              |
| Web address      | `swat-kalam-3-days-tour`                                                   |
| Categories       | Families, Honeymoon, Students, Friends and solo, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Swat and Kalam                                                             |
| Duration in days | 3                                                                          |
| Base price       | Rs 22,000 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                       |
| -------------- | ----------------------------------------------------------- |
| Schedule label | Every Friday                                                |
| Best season    | May to September                                            |
| Card note      | Mahodand Lake by 4x4 jeep, usually open June to September   |

Highlights:

1. Mahodand Lake at 2,865 m
2. Ushu Forest walks
3. Kalam bazaar and the Swat River
4. Trout lunch in Bahrain
5. Fizagat Park, Mingora
6. Swat Motorway drive

**Description**

```markdown
Our **3-day Swat and Kalam tour from Islamabad** follows the Swat River from Mingora up to Kalam, the green mountain heart of the valley. Walk in the deodar woods of Ushu Forest, ride a jeep to the clear waters of Mahodand Lake, and enjoy fresh trout by the river in Bahrain.

## Who this trip is for

Families, honeymoon couples, students and friends looking for rivers, forests and a lake in a long weekend.

## Good to know

- **Mahodand Lake**: the jeep track usually opens in June. Earlier in the season we visit Ushu Forest and the Kalam valleys instead.
- **Safety**: the Swat River is fast and cold. Enjoy it from the bank.
- **Culture**: Swat is a conservative area. Modest dress is best in the towns.

## Frequently asked questions

**How far is Kalam from Islamabad?** About 7 hours by road with the Swat Motorway: 4 hours to Mingora and 3 hours more to Kalam.

**Is 3 days enough for Swat and Kalam?** Yes, for Kalam, Ushu Forest and Mahodand Lake. Add a day to include Malam Jabba.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore late in the evening and takes the M2 Motorway to Islamabad, where you join the group for Day 1. Guests from Islamabad start on Day 1.

Stops:

- 23:00 Coach leaves Lahore
- 04:00 Arrive in Islamabad; rest and freshen up before Day 1

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Kalam**

Details: We take the Swat Motorway to Mingora, then follow the Swat River up through Madyan and Bahrain, where we stop for a trout lunch by the river. We reach Kalam in the afternoon and end the day with a walk along the river.

Stops:

- 06:00 Leave Islamabad
- 08:00 Tea stop on the Swat Motorway
- 10:00 Mingora
- 11:30 Madyan
- 12:30 Trout lunch in Bahrain
- 15:00 Reach Kalam and check in
- 17:00 Walk along the Swat River
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Kalam · Travel time: About 8 hours

**Day 2 · Ushu Forest and Mahodand Lake**

Details: Jeeps take us through the deodar woods of Ushu Forest to Mahodand Lake (2,865 m), with time for boating and a lunch by the water. In the evening, explore Kalam bazaar. Before June, when the lake track is closed, we spend the day in Ushu Forest and the Kalam valleys instead.

Stops:

- 07:30 Breakfast
- 08:30 Jeeps through Ushu Forest
- 10:30 Mahodand Lake: boating and free time
- 13:00 Lunch by the lake
- 15:00 Jeeps back to Kalam
- 17:30 Kalam bazaar
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Kalam · Travel time: About 4 hours by jeep

**Day 3 · Kalam to Islamabad**

Details: We drive back down the valley with a stop at Fizagat Park in Mingora, and reach Islamabad in the evening.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Kalam
- 11:00 Fizagat Park, Mingora
- 12:30 Lunch in Mingora
- 13:30 Drive back
- 17:30 Arrive in Islamabad
- 18:00 Coach to Lahore leaves (arrives about 11:00 PM)

Meals: Breakfast · Night in: - · Travel time: About 8 hours

**Included**

1. Air-conditioned transport from Islamabad and back
2. 2 nights in a hotel in Kalam, 2 to 4 guests a room
3. Breakfast and dinner as shown in the itinerary
4. Jeeps from Kalam to Mahodand Lake and back
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Boating at Mahodand Lake
4. A room to yourself (ask us for the price)
5. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                       | Seats in total | Own price per person |
| -------------------------------- | --------------------------- | -------------- | -------------------- |
| Thursday, June 10th, 2027        | Friday, June 11th, 2027     | 20             |                      |
| Thursday, July 1st, 2027         | Friday, July 2nd, 2027      | 20             |                      |
| Thursday, August 5th, 2027       | Friday, August 6th, 2027    | 20             |                      |
| Thursday, September 2nd, 2027    | Friday, September 3rd, 2027 | 20             |                      |

---

## 9. Neelum Valley (3 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Neelum Valley: Keran and Sharda                                            |
| Web address      | `neelum-valley-3-days-tour`                                                |
| Categories       | Families, Honeymoon, Students, Friends and solo, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Neelum Valley, Pir Chinasi and Muzaffarabad                                |
| Duration in days | 3                                                                          |
| Base price       | Rs 22,500 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| Schedule label | Every Friday                                                   |
| Best season    | April to October                                               |
| Card note      | Want Arang Kel too? Take our 4-day Neelum Valley trip          |

Highlights:

1. Keran on the Neelum River
2. Sharda and the Sharda Peeth ruins
3. Kutton waterfall
4. Domel in Muzaffarabad
5. Kohala Bridge and the Jhelum River

**Description**

```markdown
Our **3-day Neelum Valley tour from Islamabad** takes you deep into Azad Kashmir along the blue Neelum River. Stay by the river in Keran, see the Kutton waterfall, and reach the wide green bowl of Sharda with its ancient Sharda Peeth ruins, all in a long weekend.

## Who this trip is for

Families, couples, students and friends who want to see Kashmir's most beautiful valley but have only three days.

## Good to know

- **Long drives**: the valley road is slow, with 7 to 10 hours of driving on days 1 and 3.
- **Documents**: carry your original CNIC for the checkpoints. Foreign guests need a permit (NOC); ask us to arrange it.
- **Signal**: mobile signal is weak beyond Athmuqam.

## Frequently asked questions

**Is 3 days enough for Neelum Valley?** It is enough for Keran and Sharda. For Kel and Arang Kel, choose our 4-day trip.

**When is the best time to visit Neelum Valley?** May to October, when the whole valley is open and green. April has blossom but cold nights.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Keran**

Details: An early start through Murree and Kohala into Azad Kashmir. After breakfast at Domel in Muzaffarabad we follow the Neelum River up the valley, with a side trip from Kundal Shahi to the Kutton waterfall, and reach Keran on the riverbank in the afternoon.

Stops:

- 05:30 Leave Islamabad
- 07:30 Kohala Bridge: CNIC check
- 08:30 Breakfast at Domel, Muzaffarabad
- 11:30 Kutton waterfall, from Kundal Shahi
- 13:30 Lunch in Athmuqam
- 15:30 Reach Keran and check in
- 16:30 Evening walk by the Neelum River
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Keran · Travel time: About 9 hours with stops

**Day 2 · Keran to Sharda**

Details: A short drive up the valley through Dowarian, with stops at viewpoints over the river. In Sharda we visit the ruins of Sharda Peeth, an ancient seat of learning, and spend the evening in the wide green bowl of the valley.

Stops:

- 08:00 Breakfast and check out
- 09:00 Leave Keran
- 10:30 Viewpoints at Dowarian
- 12:00 Reach Sharda and check in
- 13:00 Lunch
- 15:00 Sharda Peeth ruins
- 16:30 Walk by the river in Sharda
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Sharda · Travel time: About 3 hours

**Day 3 · Sharda to Islamabad**

Details: An early start for the long drive down the valley, with lunch in Muzaffarabad and tea at Kohala, back in Islamabad by evening.

Stops:

- 06:30 Breakfast and check out
- 07:00 Leave Sharda
- 12:30 Lunch in Muzaffarabad
- 15:00 Tea stop at Kohala
- 18:30 Arrive in Islamabad
- 19:00 Coach to Lahore leaves (arrives about 12:00 AM)

Meals: Breakfast · Night in: - · Travel time: About 11 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. 1 night in Keran and 1 night in Sharda, 2 to 4 guests a room
3. Breakfast and dinner as shown in the itinerary
4. A trip leader from Turaco Ventures
5. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Jeep to the Kutton waterfall if the road is too narrow for our vehicle
4. Permit (NOC) for foreign guests; we arrange it on request
5. A room to yourself (ask us for the price)
6. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                        | Seats in total | Own price per person |
| -------------------------------- | ---------------------------- | -------------- | -------------------- |
| Thursday, April 22nd, 2027       | Friday, April 23rd, 2027     | 20             |                      |
| Thursday, May 27th, 2027         | Friday, May 28th, 2027       | 20             |                      |
| Thursday, June 24th, 2027        | Friday, June 25th, 2027      | 20             |                      |
| Thursday, September 23rd, 2027   | Friday, September 24th, 2027 | 20             |                      |

---

## 10. Naran Kaghan (3 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Naran Kaghan, Saif ul Malook and Babusar Top                               |
| Web address      | `naran-kaghan-3-days-tour`                                                 |
| Categories       | Families, Honeymoon, Students, Friends and solo, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Naran Kaghan                                                               |
| Duration in days | 3                                                                          |
| Base price       | Rs 21,000 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                                   |
| -------------- | ----------------------------------------------------------------------- |
| Schedule label | Every Friday                                                            |
| Best season    | June to September                                                       |
| Card note      | Babusar Top opens around June. Earlier trips turn back at Lulusar Lake  |

Highlights:

1. Lake Saif ul Malook at 3,224 m
2. Babusar Top at 4,173 m
3. Lulusar Lake
4. Batakundi meadows
5. Two nights in Naran
6. Kunhar River all the way

**Description**

```markdown
Our **3-day Naran Kaghan tour from Islamabad** covers the best of the Kaghan Valley: the legendary Lake Saif ul Malook, the long blue Lulusar Lake and the snowy pass of Babusar Top at 4,173 metres. Two nights in Naran give you time for both big days without rushing.

## Who this trip is for

Families, couples, students and friends on their first trip to the northern mountains. It is the most popular summer trip in Pakistan.

## Good to know

- **Season**: the road to Naran opens around May and Babusar Top around June. From May to early June we visit Saif ul Malook and turn back at Lulusar.
- **Altitude**: walk slowly at Babusar Top and drink plenty of water.
- **Bring**: a warm jacket. Saif ul Malook and Babusar are cold even in July.

## Frequently asked questions

**How far is Naran from Islamabad?** About 270 km, 6 to 7 hours by road with the Hazara Motorway.

**What is the best time to visit Naran Kaghan?** June to September, when every road and lake is open. July and August are busiest.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore late in the evening and takes the M2 Motorway to Islamabad, where you join the group for Day 1. Guests from Islamabad start on Day 1.

Stops:

- 23:00 Coach leaves Lahore
- 04:00 Arrive in Islamabad; rest and freshen up before Day 1

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Naran**

Details: We take the Hazara Motorway to Mansehra, then follow the Kunhar River through Balakot and Kaghan town to Naran. Afternoon free to walk in Naran bazaar and along the river.

Stops:

- 06:00 Leave Islamabad
- 07:30 Tea stop on the Hazara Motorway
- 10:30 Balakot and the Kunhar River
- 12:30 Lunch in Kaghan town
- 14:00 Reach Naran and check in
- 16:00 Naran bazaar and the Kunhar River
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Naran · Travel time: About 7 hours

**Day 2 · Saif ul Malook, Lulusar Lake and Babusar Top**

Details: An early jeep ride to Lake Saif ul Malook (3,224 m) before the crowds. In the afternoon we drive up the valley past Batakundi and Lulusar Lake to Babusar Top (4,173 m), then back to Naran. Before mid-June, when Babusar is still closed, we turn back at Lulusar Lake.

Stops:

- 06:30 Breakfast
- 07:00 Jeeps to Lake Saif ul Malook
- 08:00 Saif ul Malook: boating, pony rides and free time
- 10:30 Jeeps back to Naran
- 12:30 Lunch in Batakundi
- 13:30 Lulusar Lake
- 15:00 Babusar Top
- 18:30 Back in Naran
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Naran · Travel time: About 2 hours by jeep, 4 hours by road

**Day 3 · Naran to Islamabad**

Details: The drive back down the Kunhar River, with lunch in Balakot, back in Islamabad by late afternoon.

Stops:

- 07:30 Breakfast and check out
- 08:30 Leave Naran
- 12:00 Lunch in Balakot
- 16:00 Arrive in Islamabad
- 16:30 Coach to Lahore leaves (arrives about 9:30 PM)

Meals: Breakfast · Night in: - · Travel time: About 7 hours

**Included**

1. Air-conditioned transport from Islamabad and back
2. 2 nights in a hotel in Naran, 2 to 4 guests a room
3. Breakfast and dinner as shown in the itinerary
4. Jeeps from Naran to Lake Saif ul Malook and back
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Boating and pony rides at Saif ul Malook
4. A room to yourself (ask us for the price)
5. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                        | Seats in total | Own price per person |
| -------------------------------- | ---------------------------- | -------------- | -------------------- |
| Thursday, June 10th, 2027        | Friday, June 11th, 2027      | 20             |                      |
| Thursday, July 8th, 2027         | Friday, July 9th, 2027       | 20             | Rs 23,500            |
| Thursday, August 12th, 2027      | Friday, August 13th, 2027    | 20             | Rs 23,500            |
| Thursday, September 9th, 2027    | Friday, September 10th, 2027 | 20             |                      |

---

## 11. Kumrat Valley (3 days)

| Field            | Value                                                          |
| ---------------- | -------------------------------------------------------------- |
| Title            | Kumrat Valley and Kala Chashma                                 |
| Web address      | `kumrat-valley-3-days-tour`                                    |
| Categories       | Students, Friends and solo, Families, Corporate teams          |
| Trip type        | Both                                                           |
| Destinations     | Kumrat Valley                                                  |
| Duration in days | 3                                                              |
| Base price       | Rs 22,000 per person (placeholder)                             |
| Departure cities | Islamabad, Lahore                                              |

**On the trip card**

| Field          | Value                                                       |
| -------------- | ----------------------------------------------------------- |
| Schedule label | Every Friday                                                |
| Best season    | June to September                                           |
| Card note      | Simple forest camps and huts. No mobile signal in Kumrat    |

Highlights:

1. Deodar forest by the Panjkora River
2. Kumrat waterfall
3. Kala Chashma, the black spring
4. Night in a forest camp
5. Old wooden mosque of Thal
6. Bonfire and stargazing

**Description**

```markdown
Our **3-day Kumrat Valley tour from Islamabad** is a camping escape to the deodar forests of Upper Dir. Sleep beside the Panjkora River, walk to the Kumrat waterfall, ride a jeep to Kala Chashma and spend the evening by a bonfire under a sky full of stars, far from roads and phone signal.

## Who this trip is for

Students, friends and active families who enjoy camping and simple stays, and want a wilder valley than the usual tourist towns.

## Good to know

- **Stays**: tent camps or wooden huts with simple food and shared toilets.
- **Signal and cash**: no mobile signal in Kumrat, and no ATMs after Dir.
- **Bring**: a warm jacket, a torch and a power bank. Nights are cold even in July.

## Frequently asked questions

**How far is Kumrat Valley from Islamabad?** About 9 to 10 hours to Thal, then 1 hour by jeep into the forest.

**Can families visit Kumrat Valley?** Yes, if you are happy with camping or simple huts. The jeep roads are rough, so it suits children aged 8 and over.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to the Kumrat forest**

Details: A very early start on the Swat Motorway, then through Timergara, Dir and Sheringal to Thal, where we see the old wooden mosque. Jeeps take us into the deodar forest to our camp beside the Panjkora River, with a bonfire and dinner under the stars.

Stops:

- 05:00 Leave Islamabad
- 07:00 Breakfast stop on the Swat Motorway
- 11:00 Dir
- 13:00 Lunch in Sheringal
- 15:00 Thal: the old wooden mosque
- 15:30 Jeeps into the Kumrat forest
- 16:30 Reach camp by the Panjkora River
- 20:00 Bonfire and dinner

Meals: Dinner · Night in: Kumrat forest camp · Travel time: About 10 hours by road, 1 hour by jeep

**Day 2 · Kumrat waterfall and Kala Chashma**

Details: A morning walk to the Kumrat waterfall, then jeeps to Kala Chashma, the black spring at the end of the valley. Back to camp for another bonfire evening.

Stops:

- 08:00 Breakfast
- 09:00 Walk to the Kumrat waterfall
- 11:00 Jeeps to Kala Chashma
- 12:30 Kala Chashma: lunch and free time
- 15:00 Jeeps back to camp
- 19:30 Bonfire and dinner

Meals: Breakfast, Dinner · Night in: Kumrat forest camp · Travel time: About 3 hours by jeep

**Day 3 · Kumrat to Islamabad**

Details: Jeeps back to Thal, then the long drive home through Dir and the Swat Motorway.

Stops:

- 06:30 Breakfast
- 07:00 Jeeps to Thal
- 08:00 Leave Thal
- 13:00 Lunch in Timergara
- 18:00 Arrive in Islamabad
- 18:30 Coach to Lahore leaves (arrives about 11:30 PM)

Meals: Breakfast · Night in: - · Travel time: About 1 hour by jeep, 10 hours by road

**Included**

1. Air-conditioned transport from Islamabad to Thal and back
2. Jeeps from Thal into Kumrat, to Kala Chashma and back
3. 2 nights in a forest camp, 2 to 4 guests a tent, with mattresses and sleeping bags
4. Breakfast and dinner as shown in the itinerary
5. Bonfire evenings
6. A trip leader from Turaco Ventures
7. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. A tent or hut to yourself (ask us for the price)
4. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                        | Seats in total | Own price per person |
| -------------------------------- | ---------------------------- | -------------- | -------------------- |
| Thursday, June 17th, 2027        | Friday, June 18th, 2027      | 16             |                      |
| Thursday, July 15th, 2027        | Friday, July 16th, 2027      | 16             |                      |
| Thursday, August 19th, 2027      | Friday, August 20th, 2027    | 16             |                      |
| Thursday, September 16th, 2027   | Friday, September 17th, 2027 | 16             |                      |

---

# 4-day trips

## 12. Neelum Valley (4 days)

| Field            | Value                                                                      |
| ---------------- | -------------------------------------------------------------------------- |
| Title            | Neelum Valley and Arang Kel                                                |
| Web address      | `neelum-valley-arang-kel-4-days-tour`                                      |
| Categories       | Families, Honeymoon, Students, Friends and solo, Corporate teams           |
| Trip type        | Both                                                                       |
| Destinations     | Neelum Valley, Pir Chinasi and Muzaffarabad                                |
| Duration in days | 4                                                                          |
| Base price       | Rs 29,000 per person (placeholder)                                         |
| Departure cities | Islamabad, Lahore                                                          |

**On the trip card**

| Field          | Value                                                         |
| -------------- | ------------------------------------------------------------- |
| Schedule label | Every Thursday                                                |
| Best season    | May to October                                                |
| Card note      | Arang Kel: cable car over the river, then a steep 1-hour walk |

Highlights:

1. Arang Kel meadow village
2. Cable car across the Neelum River at Kel
3. Sharda and the Sharda Peeth ruins
4. Keran on the riverbank
5. Kutton waterfall
6. Night in Sharda or Kel

**Description**

```markdown
Our **4-day Neelum Valley tour from Islamabad** goes all the way up the valley to **Arang Kel**, the meadow village that most travellers call the most beautiful place in Azad Kashmir. Cross the river by cable car at Kel, walk up through the forest to wooden houses and flower meadows, and stop at Keran, Kutton and Sharda along the way.

## Who this trip is for

Families, honeymoon couples, students and friends who want to see the whole Neelum Valley without rushing.

## Good to know

- **Arang Kel walk**: about 1 hour, steep in places. Ponies may be available for guests who prefer not to walk.
- **Documents**: carry your original CNIC. Foreign guests need a permit (NOC) for the upper valley; ask us to arrange it.
- **Cash and signal**: few ATMs after Muzaffarabad, and weak signal beyond Athmuqam.

## Frequently asked questions

**How do you get to Arang Kel?** From Kel, cross the Neelum River by cable car, then walk about 1 hour up a forest path to the village.

**Is 4 days enough for Neelum Valley?** Yes. Four days covers Keran, Sharda, Kel and Arang Kel at a comfortable pace.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Keran**

Details: An early start through Murree and Kohala into Azad Kashmir. After breakfast at Domel in Muzaffarabad we follow the Neelum River up the valley, with a side trip from Kundal Shahi to the Kutton waterfall, and reach Keran on the riverbank in the afternoon.

Stops:

- 05:30 Leave Islamabad
- 07:30 Kohala Bridge: CNIC check
- 08:30 Breakfast at Domel, Muzaffarabad
- 11:30 Kutton waterfall, from Kundal Shahi
- 13:30 Lunch in Athmuqam
- 15:30 Reach Keran and check in
- 16:30 Evening walk by the Neelum River
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Keran · Travel time: About 9 hours with stops

**Day 2 · Keran to Sharda**

Details: A short drive up the valley through Dowarian, with stops at viewpoints over the river. In Sharda we visit the ruins of Sharda Peeth, an ancient seat of learning, and spend the evening in the wide green bowl of the valley.

Stops:

- 08:00 Breakfast and check out
- 09:00 Leave Keran
- 10:30 Viewpoints at Dowarian
- 12:00 Reach Sharda and check in
- 13:00 Lunch
- 15:00 Sharda Peeth ruins
- 16:30 Walk by the river in Sharda
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Sharda · Travel time: About 3 hours

**Day 3 · Kel and Arang Kel**

Details: We drive to Kel and cross the Neelum River by cable car, then walk about 1 hour up a forest path to Arang Kel, a village of wooden houses and flower meadows. Ponies may be available for guests who prefer not to walk. Back to Sharda in the evening.

Stops:

- 07:00 Breakfast
- 08:00 Drive to Kel
- 09:30 Cable car across the Neelum River
- 09:45 Walk up to Arang Kel
- 11:00 Arang Kel meadows and village
- 13:00 Lunch in Arang Kel
- 15:00 Walk down and cable car back to Kel
- 16:00 Drive back to Sharda
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Sharda · Travel time: About 3 hours by road, 2 hours walking

**Day 4 · Sharda to Islamabad**

Details: An early start for the long drive down the valley, with lunch in Muzaffarabad and tea at Kohala, back in Islamabad by evening.

Stops:

- 06:30 Breakfast and check out
- 07:00 Leave Sharda
- 12:30 Lunch in Muzaffarabad
- 15:00 Tea stop at Kohala
- 18:30 Arrive in Islamabad
- 19:00 Coach to Lahore leaves (arrives about 12:00 AM)

Meals: Breakfast · Night in: - · Travel time: About 11 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. 1 night in Keran and 2 nights in Sharda, 2 to 4 guests a room
3. Breakfast and dinner as shown in the itinerary
4. A trip leader from Turaco Ventures
5. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Kel cable car ticket and ponies at Arang Kel
4. Permit (NOC) for foreign guests; we arrange it on request
5. A room to yourself (ask us for the price)
6. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                          | Seats in total | Own price per person |
| -------------------------------- | ------------------------------ | -------------- | -------------------- |
| Wednesday, May 26th, 2027        | Thursday, May 27th, 2027       | 20             |                      |
| Wednesday, June 23rd, 2027       | Thursday, June 24th, 2027      | 20             |                      |
| Wednesday, August 25th, 2027     | Thursday, August 26th, 2027    | 20             |                      |
| Wednesday, September 22nd, 2027  | Thursday, September 23rd, 2027 | 20             |                      |

---

## 13. Kumrat Valley (4 days)

| Field            | Value                                                       |
| ---------------- | ----------------------------------------------------------- |
| Title            | Kumrat Valley and Jahaz Banda                               |
| Web address      | `kumrat-valley-jahaz-banda-4-days-tour`                     |
| Categories       | Students, Friends and solo, Corporate teams                 |
| Trip type        | Both                                                        |
| Destinations     | Kumrat Valley                                               |
| Duration in days | 4                                                           |
| Base price       | Rs 28,500 per person (placeholder)                          |
| Departure cities | Islamabad, Lahore                                           |

**On the trip card**

| Field          | Value                                                              |
| -------------- | ------------------------------------------------------------------ |
| Schedule label | Every Thursday                                                     |
| Best season    | June to September                                                  |
| Card note      | Includes a 3 to 4 hour hike and a night camping at 3,300 m         |

Highlights:

1. Jahaz Banda meadow at 3,300 m
2. Night camping under the stars
3. Kumrat forest and waterfall
4. Kala Chashma
5. Panjkora River camps
6. Old wooden mosque of Thal

**Description**

```markdown
Our **4-day Kumrat Valley and Jahaz Banda tour from Islamabad** adds a real mountain adventure to the forests of Upper Dir. After a day in Kumrat forest, we hike up to **Jahaz Banda**, a wide meadow at about 3,300 metres, and camp there for the night among shepherds' huts and wildflowers.

## Who this trip is for

Students, friends and office teams who are fit enough for a half-day hike and want a true camping trip.

## Good to know

- **Difficulty**: the Jahaz Banda hike is moderate to hard, mostly uphill. Porters can carry your main bag.
- **Bring**: hiking shoes, a warm jacket, a rain jacket and a torch. Nights at Jahaz Banda can drop near freezing.
- **Signal and cash**: no mobile signal and no ATMs beyond Dir.

## Frequently asked questions

**How hard is the Jahaz Banda hike?** About 3 to 4 hours up from Jandrai on a steady climb. Anyone who walks regularly can do it at a slow pace.

**Where do we sleep at Jahaz Banda?** In tents at the meadow camp, with simple meals cooked on site.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to the Kumrat forest**

Details: A very early start on the Swat Motorway, then through Timergara, Dir and Sheringal to Thal, where we see the old wooden mosque. Jeeps take us into the deodar forest to our camp beside the Panjkora River, with a bonfire and dinner under the stars.

Stops:

- 05:00 Leave Islamabad
- 07:00 Breakfast stop on the Swat Motorway
- 11:00 Dir
- 13:00 Lunch in Sheringal
- 15:00 Thal: the old wooden mosque
- 15:30 Jeeps into the Kumrat forest
- 16:30 Reach camp by the Panjkora River
- 20:00 Bonfire and dinner

Meals: Dinner · Night in: Kumrat forest camp · Travel time: About 10 hours by road, 1 hour by jeep

**Day 2 · Kumrat waterfall and Kala Chashma**

Details: A morning walk to the Kumrat waterfall, then jeeps to Kala Chashma, the black spring at the end of the valley. An early night in camp before tomorrow's hike.

Stops:

- 08:00 Breakfast
- 09:00 Walk to the Kumrat waterfall
- 11:00 Jeeps to Kala Chashma
- 12:30 Kala Chashma: lunch and free time
- 15:00 Jeeps back to camp
- 19:30 Bonfire and dinner

Meals: Breakfast, Dinner · Night in: Kumrat forest camp · Travel time: About 3 hours by jeep

**Day 3 · Hike to Jahaz Banda**

Details: A jeep to Jandrai, then a steady 3 to 4 hour climb through forest to Jahaz Banda, a wide meadow at about 3,300 m among shepherds' huts and wildflowers. Porters carry the main bags. Sunset over the meadow and a night in our camp.

Stops:

- 07:00 Breakfast and pack
- 08:00 Jeep to Jandrai
- 09:00 Start the hike
- 12:30 Reach Jahaz Banda: lunch at camp
- 15:00 Walk on the meadow
- 18:30 Sunset over Jahaz Banda
- 19:30 Dinner at camp

Meals: Breakfast, Lunch, Dinner · Night in: Jahaz Banda camp · Travel time: About 1 hour by jeep, 3 to 4 hours hiking

**Day 4 · Jahaz Banda to Islamabad**

Details: Sunrise on the meadow, then the walk down to Jandrai, jeeps to Thal and the long drive home.

Stops:

- 06:00 Breakfast
- 07:00 Hike down to Jandrai
- 09:30 Jeeps to Thal
- 11:00 Leave Thal
- 15:00 Lunch in Timergara
- 21:00 Arrive in Islamabad
- 21:30 Coach to Lahore leaves (arrives about 2:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 2.5 hours walking, 10 hours by road

**Included**

1. Air-conditioned transport from Islamabad to Thal and back
2. Jeeps from Thal into Kumrat, to Kala Chashma, to Jandrai and back
3. 2 nights in a forest camp and 1 night at Jahaz Banda, 2 to 4 guests a tent
4. Mattresses and sleeping bags
5. Breakfast and dinner as shown in the itinerary, and every meal at Jahaz Banda
6. Porters for your main bag on the Jahaz Banda hike (up to 10 kg)
7. A trip leader from Turaco Ventures
8. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches on days 1, 2 and 4, snacks and drinks
3. A tent to yourself (ask us for the price)
4. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Wednesday, June 16th, 2027       | Thursday, June 17th, 2027     | 14             |                      |
| Wednesday, July 14th, 2027       | Thursday, July 15th, 2027     | 14             |                      |
| Wednesday, August 18th, 2027     | Thursday, August 19th, 2027   | 14             |                      |
| Wednesday, September 8th, 2027   | Thursday, September 9th, 2027 | 14             |                      |

---

# 5-day trips

## 14. Hunza Valley (5 days)

| Field            | Value                                                                              |
| ---------------- | ---------------------------------------------------------------------------------- |
| Title            | Hunza Valley, Attabad Lake and Khunjerab Pass                                      |
| Web address      | `hunza-valley-5-days-tour`                                                         |
| Categories       | Families, Honeymoon, Students, Friends and solo, Visitors from abroad               |
| Trip type        | Both                                                                               |
| Destinations     | Hunza Valley, Naran Kaghan                                                         |
| Duration in days | 5                                                                                  |
| Base price       | Rs 48,000 per person (placeholder)                                                 |
| Departure cities | Islamabad, Lahore                                                                  |

**On the trip card**

| Field          | Value                                                                  |
| -------------- | ---------------------------------------------------------------------- |
| Schedule label | Every Thursday                                                         |
| Best season    | April to October                                                       |
| Card note      | June to September via Babusar Top; other months via the KKH            |

Highlights:

1. Khunjerab Pass at 4,693 m on the China border
2. Attabad Lake boating
3. Passu Cones and Hussaini Bridge
4. Baltit and Altit forts
5. Sunrise at Eagle's Nest
6. Rakaposhi viewpoint
7. Babusar Top and Naran on the way

**Description**

```markdown
Our **5-day Hunza Valley tour from Islamabad** takes you up the Karakoram Highway to the most loved valley in Gilgit-Baltistan. Stand on the China border at the Khunjerab Pass, take a boat on the turquoise Attabad Lake, cross the Hussaini suspension bridge under the Passu Cones, and watch the sun rise over Rakaposhi from Eagle's Nest.

## Who this trip is for

Families, honeymoon couples, students and friends, and visitors from abroad who want the classic Hunza trip in under a week.

## Good to know

- **Route**: from June to September we travel via Naran and Babusar Top. The rest of the year we take the Karakoram Highway via Besham.
- **Khunjerab**: usually open to visitors from spring to late November. Walk slowly at 4,693 metres.
- **Long drives**: days 1, 2, 4 and 5 have 7 to 11 hours on the road. Flying to Gilgit can shorten the trip.
- **Documents**: carry your original CNIC, or your passport and visa if you are visiting from abroad.

## Frequently asked questions

**Is 5 days enough for Hunza?** Yes, for the main sights of Hunza and Upper Hunza. Add a day or two for a slower pace or Nagar Valley.

**When is the best time to visit Hunza?** April for cherry blossom, May to September for green valleys and open passes, and late October for golden autumn colours.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Hunza**

Details: We follow the Karakoram Highway along the Indus, past the point where the Himalaya, Karakoram and Hindu Kush meet, and stop at the Rakaposhi viewpoint before reaching Karimabad, the heart of Hunza.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 10:00 Junction of the three mountain ranges
- 12:30 Lunch on the way
- 14:30 Rakaposhi viewpoint
- 16:00 Reach Karimabad and check in
- 17:00 Walk in Karimabad bazaar
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Karimabad, Hunza · Travel time: About 7 hours

**Day 3 · Attabad Lake, Passu Cones and Khunjerab Pass**

Details: We drive up past Attabad Lake and the Passu Cones to the Khunjerab Pass (4,693 m) on the China border. On the way back we walk on to Hussaini Bridge and take a boat on the turquoise Attabad Lake. Walk slowly at the pass and drink plenty of water.

Stops:

- 06:30 Breakfast
- 07:00 Leave Karimabad
- 08:00 Attabad Lake viewpoint
- 09:00 Passu Cones viewpoint
- 11:30 Khunjerab Pass
- 13:00 Lunch in Sost
- 14:30 Hussaini Bridge
- 15:30 Boating on Attabad Lake
- 18:00 Back in Karimabad
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Karimabad, Hunza · Travel time: About 7 hours

**Day 4 · Eagle's Nest, Baltit and Altit forts, then Chilas**

Details: Sunrise over Rakaposhi and the Hunza peaks from Eagle's Nest, then the old forts of Baltit and Altit, the homes of the Mirs of Hunza, before we drive back down the Karakoram Highway to Chilas.

Stops:

- 05:00 Eagle's Nest for sunrise
- 07:30 Breakfast and check out
- 08:30 Baltit Fort
- 09:30 Altit Fort
- 11:00 Leave Hunza
- 13:00 Lunch on the way
- 17:30 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Chilas · Travel time: About 6.5 hours

**Day 5 · Chilas to Islamabad**

Details: The road home over Babusar Top and down the Kaghan Valley (or the Karakoram Highway outside summer), with a lunch stop in Naran. Lahore guests take the night coach on to Lahore.

Stops:

- 06:00 Breakfast and check out
- 07:00 Leave Chilas
- 10:00 Babusar Top
- 12:30 Lunch in Naran
- 20:00 Arrive in Islamabad
- 20:30 Coach to Lahore leaves (arrives about 1:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 13 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. 2 nights in Chilas and 2 nights in Karimabad, 2 to 4 guests a room
3. Breakfast and dinner as shown in the itinerary
4. A trip leader from Turaco Ventures
5. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Baltit and Altit fort tickets
4. Khunjerab National Park entry fee
5. Boating on Attabad Lake
6. Flights to Gilgit
7. A room to yourself (ask us for the price)
8. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                        | Seats in total | Own price per person |
| -------------------------------- | ---------------------------- | -------------- | -------------------- |
| Wednesday, April 7th, 2027       | Thursday, April 8th, 2027    | 20             |                      |
| Wednesday, June 2nd, 2027        | Thursday, June 3rd, 2027     | 20             |                      |
| Wednesday, August 4th, 2027      | Thursday, August 5th, 2027   | 20             | Rs 52,000            |
| Wednesday, October 20th, 2027    | Thursday, October 21st, 2027 | 20             |                      |

---

## 15. Fairy Meadows (5 days)

| Field            | Value                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------- |
| Title            | Fairy Meadows and Nanga Parbat Viewpoint                                              |
| Web address      | `fairy-meadows-5-days-tour`                                                           |
| Categories       | Students, Friends and solo, Honeymoon, Visitors from abroad, Corporate teams          |
| Trip type        | Both                                                                                  |
| Destinations     | Fairy Meadows, Naran Kaghan                                                           |
| Duration in days | 5                                                                                     |
| Base price       | Rs 46,000 per person (placeholder)                                                    |
| Departure cities | Islamabad, Lahore                                                                     |

**On the trip card**

| Field          | Value                                                               |
| -------------- | ------------------------------------------------------------------- |
| Schedule label | Every other Thursday                                                |
| Best season    | June to September                                                   |
| Card note      | Jeep from Raikot Bridge, then a 2 to 3 hour hike to the meadow      |

Highlights:

1. Two nights at Fairy Meadows
2. Sunrise on Nanga Parbat (8,126 m)
3. Beyal Camp and the Nanga Parbat viewpoint
4. Reflection Lake
5. Raikot jeep ride
6. Babusar Top and Naran

**Description**

```markdown
Our **5-day Fairy Meadows tour from Islamabad** takes you to the green meadow at the foot of **Nanga Parbat**, the ninth-highest mountain in the world. Ride the famous jeep road from Raikot Bridge, hike up to Fairy Meadows, spend two nights in wooden cabins facing the mountain, and walk on to Beyal Camp and the Nanga Parbat viewpoint.

## Who this trip is for

Students, friends, couples and visitors from abroad who are happy with a 2 to 3 hour hike and simple cabin stays in return for one of the best mountain views on earth.

## Good to know

- **Difficulty**: the hike to Fairy Meadows is moderate, about 5 km and 2 to 3 hours. Ponies and porters are available at Tato.
- **Stays**: wooden cabins with simple meals, solar power and no mobile signal.
- **Bring**: a warm jacket, a headlamp and a power bank. Nights drop near freezing even in summer.

## Frequently asked questions

**How do you get to Fairy Meadows?** Drive to Raikot Bridge on the Karakoram Highway, take a local jeep to Tato village, then hike about 2 to 3 hours to the meadow.

**Can you see Nanga Parbat from Fairy Meadows?** Yes. The meadow faces the Raikot face of Nanga Parbat, best seen at sunrise and sunset on clear days.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Fairy Meadows**

Details: A short drive to Raikot Bridge, then the famous jeep road up to Tato village. From Tato we hike about 5 km (2 to 3 hours) to Fairy Meadows and check in to our wooden cabins, in time for sunset on Nanga Parbat (8,126 m).

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 09:00 Raikot Bridge
- 09:30 Jeeps to Tato
- 11:00 Start the hike to Fairy Meadows
- 14:00 Reach Fairy Meadows, lunch and check in
- 18:30 Sunset on Nanga Parbat
- 20:00 Dinner

Meals: Breakfast, Dinner · Night in: Fairy Meadows cabins · Travel time: About 1 hour by road, 1.5 hours by jeep, 2 to 3 hours hiking

**Day 3 · Beyal Camp and the Nanga Parbat viewpoint**

Details: A walk through the pine forest to Beyal Camp and on to the Nanga Parbat viewpoint, close to the glacier. We walk back to Fairy Meadows for sunset at Reflection Lake.

Stops:

- 07:00 Breakfast
- 08:00 Walk to Beyal Camp
- 10:00 Walk on to the Nanga Parbat viewpoint
- 12:30 Lunch at the viewpoint
- 14:00 Walk back to Fairy Meadows
- 17:30 Reflection Lake at sunset
- 20:00 Dinner

Meals: Breakfast, Dinner · Night in: Fairy Meadows cabins · Travel time: About 6 hours walking

**Day 4 · Fairy Meadows to Naran**

Details: Sunrise on Nanga Parbat, then the walk down to Tato and the jeep to Raikot Bridge. We drive back over Babusar Top to Naran for the night.

Stops:

- 05:30 Sunrise on Nanga Parbat
- 07:30 Breakfast and check out
- 08:30 Hike down to Tato
- 10:30 Jeeps to Raikot Bridge
- 12:30 Lunch in Chilas
- 16:00 Babusar Top
- 17:30 Reach Naran and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Naran · Travel time: About 2 hours walking, 1.5 hours by jeep, 5 hours by road

**Day 5 · Naran to Islamabad**

Details: The drive back down the Kunhar River, with lunch in Balakot, back in Islamabad by late afternoon.

Stops:

- 08:00 Breakfast and check out
- 09:00 Leave Naran
- 13:00 Lunch in Balakot
- 16:30 Arrive in Islamabad
- 17:00 Coach to Lahore leaves (arrives about 10:00 PM)

Meals: Breakfast · Night in: - · Travel time: About 7 hours

**Included**

1. Air-conditioned transport from Islamabad and back
2. Jeeps from Raikot Bridge to Tato and back
3. 1 night in Chilas, 2 nights in Fairy Meadows cabins and 1 night in Naran, 2 to 4 guests a room
4. Breakfast and dinner as shown in the itinerary
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Ponies and porters at Tato
4. A room to yourself (ask us for the price)
5. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Wednesday, June 16th, 2027       | Thursday, June 17th, 2027     | 14             |                      |
| Wednesday, June 30th, 2027       | Thursday, July 1st, 2027      | 14             |                      |
| Wednesday, August 11th, 2027     | Thursday, August 12th, 2027   | 14             |                      |
| Wednesday, September 8th, 2027   | Thursday, September 9th, 2027 | 14             |                      |

---

# 6-day trip

## 16. Astore Valley (6 days)

| Field            | Value                                                                              |
| ---------------- | ---------------------------------------------------------------------------------- |
| Title            | Astore Valley, Rama Lake and Deosai                                                |
| Web address      | `astore-valley-6-days-tour`                                                        |
| Categories       | Students, Friends and solo, Families, Visitors from abroad, Corporate teams         |
| Trip type        | Both                                                                               |
| Destinations     | Astore Valley, Deosai National Park, Naran Kaghan                                  |
| Duration in days | 6                                                                                  |
| Base price       | Rs 58,000 per person (placeholder)                                                 |
| Departure cities | Islamabad, Lahore                                                                  |

**On the trip card**

| Field          | Value                                                              |
| -------------- | ------------------------------------------------------------------ |
| Schedule label | First Thursday of every month                                      |
| Best season    | June to September                                                  |
| Card note      | Deosai crossing by 4x4 jeep from Chilim, open from about mid-June  |

Highlights:

1. Rama Meadows and Rama Lake
2. Rupal Face of Nanga Parbat at Tarashing
3. Sheosar Lake in Deosai
4. Deosai plains and wildflowers
5. Quiet villages of Astore
6. Babusar Top and Naran

**Description**

```markdown
Our **6-day Astore Valley tour from Islamabad** explores the quiet side of Gilgit-Baltistan, right under Nanga Parbat. Walk through the pine forest of Rama Meadows to the glacier-fed Rama Lake, see the giant Rupal Face from Tarashing, and drive onto the Deosai plains to Sheosar Lake, one of the highest lakes in the world.

## Who this trip is for

Students, friends, active families and visitors from abroad who want big mountain views without the crowds of Hunza and Skardu.

## Good to know

- **Deosai**: open from about mid-June to September. Earlier departures skip Deosai and spend more time in Rama and Rupal.
- **Restricted areas**: Minimarg and areas near the Line of Control need an army permit. This trip does not go there.
- **Stays**: simple hotels and rest houses with home-style food. Cash is best: ATMs are few in Astore.

## Frequently asked questions

**How do you get to Rama Lake?** From Rama Meadows, a 2 to 3 hour hike, or part of the way by jeep, brings you to the lake at about 3,500 metres.

**What is the best time to visit Astore?** June to September, when Rama Lake and Deosai are open and the meadows are green.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Rama Meadows**

Details: We drive along the Karakoram Highway and turn up the Astore road beside the Astore River. After lunch in Astore town we climb to Rama Meadows, a pine forest under Nanga Parbat, and spend the afternoon walking there.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 10:00 Turn onto the Astore road
- 12:30 Lunch in Astore
- 14:30 Reach Rama Meadows and check in
- 16:00 Walk in the pine forest
- 20:00 Dinner

Meals: Breakfast, Dinner · Night in: Rama · Travel time: About 5 hours

**Day 3 · Rama Lake**

Details: A 2 to 3 hour hike, or part of the way by jeep, to the glacier-fed Rama Lake at about 3,500 m. Lunch by the lake, then back to Rama Meadows.

Stops:

- 07:30 Breakfast
- 08:30 Hike to Rama Lake
- 11:30 Rama Lake
- 13:00 Lunch by the lake
- 14:00 Walk back
- 17:00 Back in Rama Meadows
- 20:00 Dinner

Meals: Breakfast, Dinner · Night in: Rama · Travel time: About 4 to 5 hours walking

**Day 4 · Rupal Face at Tarashing, then Chilim**

Details: We drive to Tarashing and walk to a viewpoint of the Rupal Face of Nanga Parbat, the highest mountain wall in the world. In the afternoon we drive up the valley to Chilim, the gateway to the Deosai plains.

Stops:

- 07:00 Breakfast and check out
- 08:00 Drive to Tarashing
- 10:00 Rupal Face viewpoint
- 13:00 Lunch in Astore
- 14:00 Drive to Chilim
- 17:00 Reach Chilim and check in
- 20:00 Dinner

Meals: Breakfast, Dinner · Night in: Chilim · Travel time: About 6 hours

**Day 5 · Deosai plains and Sheosar Lake, then Chilas**

Details: 4x4 jeeps take us onto the Deosai plains, the Land of Giants, to Sheosar Lake, one of the highest lakes in the world. Then we drive back down through Astore to Chilas. Before mid-June, when Deosai is closed, we spend this morning in the Astore villages instead.

Stops:

- 06:00 Breakfast and check out
- 06:30 Jeeps onto the Deosai plains
- 08:00 Sheosar Lake
- 10:30 Back to Chilim
- 13:00 Lunch in Astore
- 14:00 Leave Astore
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Chilas · Travel time: About 3 hours by jeep, 7 hours by road

**Day 6 · Chilas to Islamabad**

Details: The road home over Babusar Top and down the Kaghan Valley (or the Karakoram Highway outside summer), with a lunch stop in Naran. Lahore guests take the night coach on to Lahore.

Stops:

- 06:00 Breakfast and check out
- 07:00 Leave Chilas
- 10:00 Babusar Top
- 12:30 Lunch in Naran
- 20:00 Arrive in Islamabad
- 20:30 Coach to Lahore leaves (arrives about 1:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 13 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. 4x4 jeeps onto the Deosai plains
3. 2 nights in Chilas, 2 nights in Rama and 1 night in Chilim, 2 to 4 guests a room
4. Breakfast and dinner as shown in the itinerary
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Deosai National Park entry fee
4. Jeep towards Rama Lake, if you prefer not to walk
5. A room to yourself (ask us for the price)
6. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Wednesday, June 30th, 2027       | Thursday, July 1st, 2027      | 12             |                      |
| Wednesday, August 4th, 2027      | Thursday, August 5th, 2027    | 12             |                      |
| Wednesday, September 1st, 2027   | Thursday, September 2nd, 2027 | 12             |                      |

---

# 7 to 9-day trips

## 17. Skardu (7 days)

| Field            | Value                                                                           |
| ---------------- | ------------------------------------------------------------------------------- |
| Title            | Skardu, Shigar, Khaplu and Deosai                                               |
| Web address      | `skardu-7-days-tour`                                                            |
| Categories       | Families, Honeymoon, Students, Friends and solo, Visitors from abroad            |
| Trip type        | Both                                                                            |
| Destinations     | Skardu, Deosai National Park, Naran Kaghan                                      |
| Duration in days | 7                                                                               |
| Base price       | Rs 65,000 per person (placeholder)                                              |
| Departure cities | Islamabad, Lahore                                                               |

**On the trip card**

| Field          | Value                                                         |
| -------------- | ------------------------------------------------------------- |
| Schedule label | Every Thursday                                                |
| Best season    | April to October                                              |
| Card note      | Short on time? Ask about flying to Skardu and saving two days |

Highlights:

1. Shangrila and Upper Kachura Lake
2. Sarfaranga cold desert
3. Shigar Fort
4. Khaplu Palace and Chaqchan Mosque
5. Manthokha Waterfall
6. Deosai plains and Sheosar Lake
7. The Indus River road to Skardu

**Description**

```markdown
Our **7-day Skardu tour from Islamabad** covers the best of Baltistan by road: the lakes of Shangrila and Upper Kachura, the dunes of the Sarfaranga cold desert, the royal forts and palaces of Shigar and Khaplu, the Manthokha Waterfall, and a day on the Deosai plains, the Land of Giants.

## Who this trip is for

Families, couples, students, friends and visitors from abroad who want a complete Skardu holiday at a comfortable pace.

## Good to know

- **Route**: from June to September we travel via Babusar Top. The rest of the year we take the Karakoram Highway.
- **Deosai**: open from about mid-June to September. Outside those months, day 5 visits Satpara Lake, Manthal Buddha Rock and Basho Valley instead.
- **Flights**: flying to and from Skardu can save two days, but flights depend on the weather.
- **Sun**: wear sunscreen and sunglasses. The sun is strong at altitude.

## Frequently asked questions

**How many days are enough for Skardu?** Seven days by road covers Skardu, Shigar, Khaplu and Deosai. With flights, 5 days is enough.

**How far is Skardu from Islamabad by road?** About 18 to 20 hours of driving, so road trips break the journey with a night in Chilas.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Skardu**

Details: We follow the Karakoram Highway to the meeting point of the three great ranges, then turn onto the Skardu Road, which runs beside the Indus through deep gorges all the way to Skardu.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 10:00 Junction of the three mountain ranges
- 13:00 Lunch on the Skardu Road
- 16:30 Reach Skardu and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 8 hours

**Day 3 · Shangrila, Upper Kachura, Sarfaranga and Shigar Fort**

Details: Shangrila Resort on Lower Kachura Lake, a boat on the clear Upper Kachura Lake, the dunes of the Sarfaranga cold desert, and the 400-year-old Shigar Fort.

Stops:

- 08:00 Breakfast
- 09:00 Shangrila and Lower Kachura Lake
- 10:00 Upper Kachura Lake: boating
- 12:00 Sarfaranga cold desert
- 13:30 Lunch in Shigar
- 14:30 Shigar Fort
- 17:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 3 hours

**Day 4 · Khaplu Palace, Chaqchan Mosque and Manthokha Waterfall**

Details: A drive along the Shyok River to Khaplu, with its royal palace and the old Chaqchan Mosque. On the way back we visit the Manthokha Waterfall.

Stops:

- 07:30 Breakfast
- 08:00 Drive to Khaplu
- 10:30 Khaplu Palace
- 12:00 Chaqchan Mosque
- 13:00 Lunch in Khaplu
- 15:30 Manthokha Waterfall
- 18:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 7 hours

**Day 5 · Satpara Lake and the Deosai plains**

Details: Jeeps climb past Satpara Lake onto the Deosai plains, through Bara Pani to Sheosar Lake. From October to mid-June, when Deosai is closed, we visit Satpara Lake, the Manthal Buddha Rock and Basho Valley instead.

Stops:

- 07:00 Breakfast
- 07:30 Jeeps to Satpara Lake
- 10:00 Bara Pani, Deosai
- 11:30 Sheosar Lake
- 13:00 Lunch on the plains
- 14:00 Jeeps back
- 17:00 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 6 hours by jeep

**Day 6 · Skardu to Chilas**

Details: Back along the Indus on the Skardu Road and down the Karakoram Highway to Chilas.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Skardu
- 13:00 Lunch on the way
- 16:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Chilas · Travel time: About 8 hours

**Day 7 · Chilas to Islamabad**

Details: The road home over Babusar Top and down the Kaghan Valley (or the Karakoram Highway outside summer), with a lunch stop in Naran. Lahore guests take the night coach on to Lahore.

Stops:

- 06:00 Breakfast and check out
- 07:00 Leave Chilas
- 10:00 Babusar Top
- 12:30 Lunch in Naran
- 20:00 Arrive in Islamabad
- 20:30 Coach to Lahore leaves (arrives about 1:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 13 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. Jeeps for Deosai
3. 2 nights in Chilas and 4 nights in Skardu, 2 to 4 guests a room
4. Breakfast and dinner as shown in the itinerary
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Shigar Fort and Khaplu Palace tickets
4. Boating at Upper Kachura and quad bikes at Sarfaranga
5. Deosai National Park entry fee
6. Flights to or from Skardu
7. A room to yourself (ask us for the price)
8. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                          | Seats in total | Own price per person |
| -------------------------------- | ------------------------------ | -------------- | -------------------- |
| Wednesday, May 12th, 2027        | Thursday, May 13th, 2027       | 20             |                      |
| Wednesday, July 7th, 2027        | Thursday, July 8th, 2027       | 20             |                      |
| Wednesday, August 25th, 2027     | Thursday, August 26th, 2027    | 20             |                      |
| Wednesday, September 15th, 2027  | Thursday, September 16th, 2027 | 20             |                      |

---

## 18. Skardu (8 days)

| Field            | Value                                                                           |
| ---------------- | ------------------------------------------------------------------------------- |
| Title            | Skardu, Basho Valley, Khaplu and Deosai                                         |
| Web address      | `skardu-basho-valley-8-days-tour`                                               |
| Categories       | Families, Honeymoon, Friends and solo, Visitors from abroad, Corporate teams         |
| Trip type        | Both                                                                            |
| Destinations     | Skardu, Deosai National Park, Naran Kaghan                                      |
| Duration in days | 8                                                                               |
| Base price       | Rs 72,000 per person (placeholder)                                              |
| Departure cities | Islamabad, Lahore                                                               |

**On the trip card**

| Field          | Value                                                       |
| -------------- | ----------------------------------------------------------- |
| Schedule label | Every other Thursday                                        |
| Best season    | May to September                                            |
| Card note      | A slower Skardu trip with a full day in Basho Valley        |

Highlights:

1. Basho Valley forest and meadows
2. Shangrila and Upper Kachura Lake
3. Shigar Fort and the cold desert
4. Khaplu Palace and Manthokha Waterfall
5. Deosai plains and Sheosar Lake
6. Satpara Lake and Manthal Buddha Rock
7. Babusar Top on the way

**Description**

```markdown
Our **8-day Skardu tour from Islamabad** is the relaxed way to see Baltistan. It has everything in our 7-day trip, Shangrila, Upper Kachura, Shigar Fort, Khaplu Palace and the Deosai plains, plus a full day in **Basho Valley**, a quiet forest valley of streams and meadows, and time at Satpara Lake and the Manthal Buddha Rock.

## Who this trip is for

Families, couples, friends and visitors from abroad who prefer fewer hours in the car each day and more time in each place.

## Good to know

- **Basho Valley**: reached by 4x4 jeep on a rough track, about 1.5 hours from Skardu.
- **Deosai**: open from about mid-June to September. In May, day 6 stays around Satpara and Skardu town.
- **Pace**: one or two sights a day, with free evenings in Skardu.

## Frequently asked questions

**Where is Basho Valley?** In the Skardu district, west of the town along the Indus. A jeep track climbs from the main road into the valley.

**Is the 8-day Skardu trip good for families?** Yes. The slower pace and shorter daily drives make it the best Skardu trip for families with children.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Skardu**

Details: We follow the Karakoram Highway to the meeting point of the three great ranges, then turn onto the Skardu Road, which runs beside the Indus through deep gorges all the way to Skardu.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 10:00 Junction of the three mountain ranges
- 13:00 Lunch on the Skardu Road
- 16:30 Reach Skardu and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 8 hours

**Day 3 · Shangrila, Upper Kachura, Sarfaranga and Shigar Fort**

Details: Shangrila Resort on Lower Kachura Lake, a boat on the clear Upper Kachura Lake, the dunes of the Sarfaranga cold desert, and the 400-year-old Shigar Fort.

Stops:

- 08:00 Breakfast
- 09:00 Shangrila and Lower Kachura Lake
- 10:00 Upper Kachura Lake: boating
- 12:00 Sarfaranga cold desert
- 13:30 Lunch in Shigar
- 14:30 Shigar Fort
- 17:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 3 hours

**Day 4 · Basho Valley**

Details: Jeeps climb a rough track into Basho Valley, a quiet valley of pine forest, streams and meadows. A relaxed day of short walks and a picnic lunch.

Stops:

- 08:00 Breakfast
- 09:00 Jeeps to Basho Valley
- 10:30 Walks in the forest and meadows
- 13:00 Lunch in Basho Valley
- 15:00 Jeeps back
- 17:00 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 3 hours by jeep

**Day 5 · Khaplu Palace, Chaqchan Mosque and Manthokha Waterfall**

Details: A drive along the Shyok River to Khaplu, with its royal palace and the old Chaqchan Mosque. On the way back we visit the Manthokha Waterfall.

Stops:

- 07:30 Breakfast
- 08:00 Drive to Khaplu
- 10:30 Khaplu Palace
- 12:00 Chaqchan Mosque
- 13:00 Lunch in Khaplu
- 15:30 Manthokha Waterfall
- 18:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 7 hours

**Day 6 · Manthal Buddha Rock, Satpara Lake and Deosai**

Details: The carved Manthal Buddha Rock and Satpara Lake in the morning, then jeeps onto the Deosai plains to Sheosar Lake. In May, when Deosai is closed, we stay around Satpara and Skardu town.

Stops:

- 07:00 Breakfast
- 07:30 Manthal Buddha Rock
- 08:30 Satpara Lake
- 10:30 Bara Pani, Deosai
- 12:00 Sheosar Lake
- 13:00 Lunch on the plains
- 14:00 Jeeps back
- 17:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 6 hours by jeep

**Day 7 · Skardu to Chilas**

Details: Back along the Indus on the Skardu Road and down the Karakoram Highway to Chilas.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Skardu
- 13:00 Lunch on the way
- 16:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Chilas · Travel time: About 8 hours

**Day 8 · Chilas to Islamabad**

Details: The road home over Babusar Top and down the Kaghan Valley (or the Karakoram Highway outside summer), with a lunch stop in Naran. Lahore guests take the night coach on to Lahore.

Stops:

- 06:00 Breakfast and check out
- 07:00 Leave Chilas
- 10:00 Babusar Top
- 12:30 Lunch in Naran
- 20:00 Arrive in Islamabad
- 20:30 Coach to Lahore leaves (arrives about 1:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 13 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. Jeeps for Basho Valley and Deosai
3. 2 nights in Chilas and 5 nights in Skardu, 2 to 4 guests a room
4. Breakfast and dinner as shown in the itinerary
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Shigar Fort and Khaplu Palace tickets
4. Boating at Upper Kachura and quad bikes at Sarfaranga
5. Deosai National Park entry fee
6. Flights to or from Skardu
7. A room to yourself (ask us for the price)
8. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                          | Seats in total | Own price per person |
| -------------------------------- | ------------------------------ | -------------- | -------------------- |
| Wednesday, June 23rd, 2027       | Thursday, June 24th, 2027      | 20             |                      |
| Wednesday, July 21st, 2027       | Thursday, July 22nd, 2027      | 20             |                      |
| Wednesday, August 18th, 2027     | Thursday, August 19th, 2027    | 20             |                      |
| Wednesday, September 15th, 2027  | Thursday, September 16th, 2027 | 20             |                      |

---

## 19. Skardu and Hunza (9 days)

| Field            | Value                                                                              |
| ---------------- | ---------------------------------------------------------------------------------- |
| Title            | Skardu and Hunza Valley                                                            |
| Web address      | `skardu-hunza-9-days-tour`                                                         |
| Categories       | Families, Honeymoon, Students, Friends and solo, Visitors from abroad               |
| Trip type        | Both                                                                               |
| Destinations     | Skardu, Hunza Valley, Deosai National Park, Naran Kaghan                           |
| Duration in days | 9                                                                                  |
| Base price       | Rs 85,000 per person (placeholder)                                                 |
| Departure cities | Islamabad, Lahore                                                                  |

**On the trip card**

| Field          | Value                                                              |
| -------------- | ------------------------------------------------------------------ |
| Schedule label | First Thursday of every month                                      |
| Best season    | May to October                                                     |
| Card note      | Baltistan and Hunza in one road trip, with Deosai and Khunjerab    |

Highlights:

1. Shangrila and Upper Kachura Lake
2. Shigar Fort and the Sarfaranga cold desert
3. Deosai plains and Sheosar Lake
4. Attabad Lake and the Passu Cones
5. Khunjerab Pass on the China border
6. Baltit and Altit forts
7. Sunrise at Eagle's Nest

**Description**

```markdown
Our **9-day Skardu and Hunza tour from Islamabad** brings together the two great valleys of Gilgit-Baltistan in one road trip. Start in Baltistan with Shangrila, Shigar Fort, the cold desert and the Deosai plains, then cross to Hunza for Attabad Lake, the Passu Cones, the Khunjerab Pass and the old forts of Karimabad.

## Who this trip is for

Families, couples, students, friends and visitors from abroad who want to see the best of northern Pakistan in a single trip.

## Good to know

- **Season**: Deosai is open from about mid-June to September. In May and October, day 4 visits Khaplu Palace and Manthokha Waterfall instead.
- **Route**: from June to September we travel via Babusar Top. Other months use the Karakoram Highway.
- **Documents**: carry your original CNIC, or your passport and visa if you are visiting from abroad.

## Frequently asked questions

**Can you visit Skardu and Hunza in one trip?** Yes. The two valleys are about 7 to 8 hours apart by road via Gilgit, so 9 days covers both well.

**Which is better, Skardu or Hunza?** Hunza is known for forts, orchards and the Khunjerab Pass; Skardu for lakes, deserts and Deosai. This trip lets you see both.
```

**Itinerary**

Starts the night before (Day 0): On

**Day 0 · Lahore to Islamabad by night coach**

Details: For guests from Lahore only. Our coach leaves Lahore in the evening and takes the M2 Motorway to Islamabad, where you join the group for the early start on Day 1. Guests from Islamabad start on Day 1.

Stops:

- 22:00 Coach leaves Lahore
- 03:00 Arrive in Islamabad and join the group

Meals: - · Night in: - · Travel time: About 5 hours

**Day 1 · Islamabad to Chilas over Babusar Top**

Details: A long and beautiful day up the Kaghan Valley: the Hazara Motorway to Mansehra, the Kunhar River to Naran, past Lulusar Lake and over Babusar Top (4,173 m), then down to Chilas on the Indus. From October to May, when Babusar is closed, we take the Karakoram Highway via Besham instead.

Stops:

- 04:00 Leave Islamabad
- 06:30 Breakfast stop near Mansehra
- 10:30 Tea stop in Naran
- 11:30 Lulusar Lake
- 13:00 Babusar Top: photos, then lunch on the way down
- 18:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Dinner · Night in: Chilas · Travel time: About 13 hours with stops

**Day 2 · Chilas to Skardu**

Details: We follow the Karakoram Highway to the meeting point of the three great ranges, then turn onto the Skardu Road, which runs beside the Indus through deep gorges all the way to Skardu.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Chilas
- 10:00 Junction of the three mountain ranges
- 13:00 Lunch on the Skardu Road
- 16:30 Reach Skardu and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 8 hours

**Day 3 · Shangrila, Upper Kachura, Sarfaranga and Shigar Fort**

Details: Shangrila Resort on Lower Kachura Lake, a boat on the clear Upper Kachura Lake, the dunes of the Sarfaranga cold desert, and the 400-year-old Shigar Fort.

Stops:

- 08:00 Breakfast
- 09:00 Shangrila and Lower Kachura Lake
- 10:00 Upper Kachura Lake: boating
- 12:00 Sarfaranga cold desert
- 13:30 Lunch in Shigar
- 14:30 Shigar Fort
- 17:30 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 3 hours

**Day 4 · Satpara Lake and the Deosai plains**

Details: Jeeps climb past Satpara Lake onto the Deosai plains, through Bara Pani to Sheosar Lake, and back to Skardu. In October, when Deosai is closed, we visit Khaplu Palace and the Manthokha Waterfall instead.

Stops:

- 07:00 Breakfast
- 07:30 Jeeps to Satpara Lake
- 10:00 Bara Pani, Deosai
- 11:30 Sheosar Lake
- 13:00 Lunch on the plains
- 14:00 Jeeps back
- 17:00 Back in Skardu
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Skardu · Travel time: About 6 hours by jeep

**Day 5 · Skardu to Hunza**

Details: A long drive along the Indus to Gilgit, then up the Karakoram Highway to the Rakaposhi viewpoint and Karimabad.

Stops:

- 07:00 Breakfast and check out
- 08:00 Leave Skardu
- 13:00 Lunch in Gilgit
- 15:30 Rakaposhi viewpoint
- 17:00 Reach Karimabad and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Karimabad, Hunza · Travel time: About 8 hours

**Day 6 · Attabad Lake, Passu Cones and Khunjerab Pass**

Details: We drive up past Attabad Lake and the Passu Cones to the Khunjerab Pass (4,693 m) on the China border. On the way back we walk on to Hussaini Bridge and take a boat on the turquoise Attabad Lake.

Stops:

- 06:30 Breakfast
- 07:00 Leave Karimabad
- 08:00 Attabad Lake viewpoint
- 09:00 Passu Cones viewpoint
- 11:30 Khunjerab Pass
- 13:00 Lunch in Sost
- 14:30 Hussaini Bridge
- 15:30 Boating on Attabad Lake
- 18:00 Back in Karimabad
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Karimabad, Hunza · Travel time: About 7 hours

**Day 7 · Eagle's Nest and the forts of Karimabad**

Details: Sunrise over Rakaposhi from Eagle's Nest, then Baltit and Altit forts. The afternoon is free for Karimabad bazaar, its cafés and apricot shops.

Stops:

- 05:00 Eagle's Nest for sunrise
- 07:30 Breakfast
- 09:00 Baltit Fort
- 10:30 Altit Fort
- 12:30 Lunch in Karimabad
- 14:00 Free afternoon in Karimabad
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Karimabad, Hunza · Travel time: About 1 hour

**Day 8 · Hunza to Chilas**

Details: Down the Karakoram Highway past Rakaposhi and the meeting point of the three ranges to Chilas.

Stops:

- 08:00 Breakfast and check out
- 09:00 Leave Karimabad
- 13:00 Lunch on the way
- 16:00 Reach Chilas and check in
- 20:00 Dinner at the hotel

Meals: Breakfast, Dinner · Night in: Chilas · Travel time: About 6.5 hours

**Day 9 · Chilas to Islamabad**

Details: The road home over Babusar Top and down the Kaghan Valley (or the Karakoram Highway outside summer), with a lunch stop in Naran. Lahore guests take the night coach on to Lahore.

Stops:

- 06:00 Breakfast and check out
- 07:00 Leave Chilas
- 10:00 Babusar Top
- 12:30 Lunch in Naran
- 20:00 Arrive in Islamabad
- 20:30 Coach to Lahore leaves (arrives about 1:30 AM)

Meals: Breakfast · Night in: - · Travel time: About 13 hours with stops

**Included**

1. Air-conditioned transport from Islamabad and back
2. Jeeps for Deosai
3. 2 nights in Chilas, 3 nights in Skardu and 3 nights in Karimabad, 2 to 4 guests a room
4. Breakfast and dinner as shown in the itinerary
5. A trip leader from Turaco Ventures
6. Fuel, tolls, parking and the driver's costs

**Not included**

1. Coach between Lahore and Islamabad for Lahore guests (Rs 4,000 per person, placeholder)
2. Lunches, snacks and drinks
3. Shigar Fort, Baltit Fort and Altit Fort tickets
4. Boating at Upper Kachura and Attabad Lake
5. Deosai and Khunjerab National Park entry fees
6. A room to yourself (ask us for the price)
7. Personal expenses and travel insurance

**Departures**

| Start date (Day 0, Lahore coach) | Day 1                         | Seats in total | Own price per person |
| -------------------------------- | ----------------------------- | -------------- | -------------------- |
| Wednesday, June 30th, 2027       | Thursday, July 1st, 2027      | 20             |                      |
| Wednesday, August 4th, 2027      | Thursday, August 5th, 2027    | 20             |                      |
| Wednesday, September 1st, 2027   | Thursday, September 2nd, 2027 | 20             |                      |
| Wednesday, October 6th, 2027     | Thursday, October 7th, 2027   | 20             |                      |
