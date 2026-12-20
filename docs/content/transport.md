# Transport drafts (5 vehicles)

Draft copy for the transport admin pages: one vehicle of each type the form offers (Car, Van (Hiace), 4x4 jeep,
Coaster, Bus). The trips in [trips.md](trips.md) use the coaster for group departures and jeeps for the rough
roads; the car and van suit private trips and airport pick-ups.

## Where each part goes

1. **/admin/transport/new** takes the table, the description and the features. "Published" and "Show price
   publicly" are switches in the same form. Saving opens the vehicle's own page.
2. On the vehicle's page, **Day rates**: "Add rate" once for each row below. The rate with no dates is the usual
   price; a dated rate (a season) applies on those days instead. Only one rate can have no dates, and dated rates
   cannot share a day. Cost price is for the super admin only and never shows on the website.
3. **Photos** last: the outside, the seats and the luggage space. The first photo is the cover.

## Check before publishing

- **Rates are placeholders**: rough 2027 day rates with a driver. Use your own, or your transport vendor's
  contract rates plus your margin.
- **What a day rate covers.** The descriptions say the day rate includes the driver, and fuel and tolls are
  added to the quote by route. Change that line if you price fuel into the day rate.
- **Vendor**: add the transport company in /admin/vendors first (type Transport), then pick it in "Vendor
  (optional)".
- Seat counts are passenger seats, not counting the driver. Check them against the real vehicles.

---

## 1. Toyota Corolla

| Field               | Value          |
| ------------------- | -------------- |
| Name                | Toyota Corolla |
| Type                | Car            |
| Passenger seats     | 4              |
| Published           | On             |
| Show price publicly | On             |

**Description**

```markdown
A comfortable, air-conditioned sedan with a driver, for couples, small families and airport pick-ups. Good on the motorways and the paved roads to Murree, Nathia Gali, Swat and Naran. The day rate includes the driver; fuel and tolls are added to your quote by route.
```

Features:

1. Air conditioning
2. Driver who knows the northern roads
3. Space for 3 medium bags
4. Phone charging
5. Airport pick-up and drop-off

**Day rates**

| Price per day | From            | To                | Season label (optional) |
| ------------- | --------------- | ----------------- | ----------------------- |
| 9,000         | -               | -                 | -                       |
| 10,500        | June 1st, 2027  | August 31st, 2027 | Summer peak             |

---

## 2. Toyota Hiace Grand Cabin

| Field               | Value                    |
| ------------------- | ------------------------ |
| Name                | Toyota Hiace Grand Cabin |
| Type                | Van (Hiace)              |
| Passenger seats     | 12                       |
| Published           | On                       |
| Show price publicly | On                       |

**Description**

```markdown
A high-roof Hiace with a driver, the most popular choice for family trips and small groups. Air conditioning, reclining seats and a roof rack for luggage make long drives to Hunza, Skardu or Neelum easier. The day rate includes the driver; fuel and tolls are added to your quote by route.
```

Features:

1. Air conditioning
2. Reclining seats
3. Roof rack for luggage
4. High roof, easy to stand
5. Phone charging
6. Experienced mountain driver

**Day rates**

| Price per day | From            | To                | Season label (optional) |
| ------------- | --------------- | ----------------- | ----------------------- |
| 16,000        | -               | -                 | -                       |
| 18,500        | June 1st, 2027  | August 31st, 2027 | Summer peak             |

---

## 3. Toyota Prado

| Field               | Value        |
| ------------------- | ------------ |
| Name                | Toyota Prado |
| Type                | 4x4 jeep     |
| Passenger seats     | 6            |
| Published           | On           |
| Show price publicly | On           |

**Description**

```markdown
A four-wheel-drive Prado with an experienced mountain driver, for the roads a van cannot take: Deosai, Basho Valley, Kumrat and the upper Neelum Valley. Comfortable for families who want a private 4x4 for the whole trip. The day rate includes the driver; fuel and tolls are added to your quote by route.
```

Features:

1. Four-wheel drive
2. Air conditioning
3. Roof rack for luggage
4. Experienced mountain driver
5. Phone charging
6. First-aid kit

**Day rates**

| Price per day | From            | To                | Season label (optional) |
| ------------- | --------------- | ----------------- | ----------------------- |
| 22,000        | -               | -                 | -                       |
| 26,000        | June 1st, 2027  | August 31st, 2027 | Summer peak             |

---

## 4. Toyota Coaster

| Field               | Value          |
| ------------------- | -------------- |
| Name                | Toyota Coaster |
| Type                | Coaster        |
| Passenger seats     | 22             |
| Published           | On             |
| Show price publicly | On             |

**Description**

```markdown
A 22-seat Coaster with a driver, the bus we use for our group departures. Right for school and university trips, office teams and large families, from day trips to Nathia Gali to a week in Hunza and Skardu. The day rate includes the driver; fuel and tolls are added to your quote by route.
```

Features:

1. Air conditioning
2. Reclining seats
3. Music and microphone
4. Luggage space under the seats and on the roof
5. Phone charging
6. First-aid kit

**Day rates**

| Price per day | From            | To                | Season label (optional) |
| ------------- | --------------- | ----------------- | ----------------------- |
| 28,000        | -               | -                 | -                       |
| 32,000        | June 1st, 2027  | August 31st, 2027 | Summer peak             |

---

## 5. Luxury coach

| Field               | Value                  |
| ------------------- | ---------------------- |
| Name                | Luxury coach, 45 seats |
| Type                | Bus                    |
| Passenger seats     | 45                     |
| Published           | On                     |
| Show price publicly | Off (price on request) |

**Description**

```markdown
A full-size, air-conditioned coach with a driver and helper, for large school and university groups, weddings and corporate events. Best on the motorways and main roads: Murree, Nathia Gali, Swat and Naran. For the mountain roads to Hunza and Skardu we split large groups into Coasters. The day rate includes the driver; fuel and tolls are added to your quote by route.
```

Features:

1. Air conditioning
2. Reclining seats
3. Large luggage hold
4. Music and microphone
5. Driver and helper
6. Phone charging

**Day rates**

| Price per day | From            | To                | Season label (optional) |
| ------------- | --------------- | ----------------- | ----------------------- |
| 55,000        | -               | -                 | -                       |
| 62,000        | June 1st, 2027  | August 31st, 2027 | Summer peak             |

A dash (-) means leave the box empty.
