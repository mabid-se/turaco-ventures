# Hotel draft (1 hotel)

Draft copy for the hotel admin pages, as a worked example of every field. Add the destination first (see
[destinations.md](destinations.md)): each hotel belongs to one. Use it as the pattern for the other hotels the trips
in [trips.md](trips.md) stay in.

## Where each part goes

1. **/admin/hotels/new** takes the first table and the amenities. "Published" and "Show price publicly" are
   switches in the same form; leave the hotel unpublished until it has photos and a rate. Saving opens the
   hotel's own page.
2. On the hotel's page, **Room types and rates**: "Add room type" once for each room type below (name and
   guests per room), then "Add rate" under each one. A room type is used on the website and in quotations only
   once it has a rate.
3. **Photos** last: the building, a room of each type, the view and the restaurant. The first photo is the cover.

## How rates work

- **Price per night** is the selling price for the whole room, in whole rupees.
- **From and To** are optional. A rate with no dates is the room's usual price; dated rates (a season) apply on
  those days instead. Only one rate per room type can have no dates, and dated rates cannot share a day.
- **Cost price** is what the hotel charges you. Only the super admin sees and enters it; it never shows on the
  website.
- With "Show price publicly" on, the hotel card shows "From" the lowest rate.

## Check before publishing

- **The name and address are placeholders.** Use your partner hotel's real name and street address, and list a
  hotel only with its agreement.
- **Rates are placeholders.** They are rough 2027 rates for a good 3-star hotel in Karimabad. Use the rates in
  your contract with the hotel.
- **Vendor**: add the hotel in /admin/vendors first (type Hotel), then pick it in "Vendor (optional)", so its
  bookings and payments link to it.

---

## 1. Hotel in Karimabad, Hunza

| Field                | Value                                                              |
| -------------------- | ------------------------------------------------------------------ |
| Name                 | Your partner hotel's name, for example "{Name} Hotel Karimabad"    |
| Destination          | Hunza Valley                                                       |
| Address              | Main Bazaar Road, Karimabad, Hunza, Gilgit-Baltistan (placeholder) |
| Star rating          | 3                                                                  |
| Vendor (optional)    | The hotel's vendor, once added                                     |
| Published            | Off until the photos and rates are in                              |
| Show price publicly  | On                                                                 |

Amenities (in this order, as they show on the hotel card):

1. Rakaposhi and valley views
2. Free Wi-Fi
3. Hot water all day
4. Heating in winter
5. Restaurant with local food
6. Power backup
7. Free parking
8. Walk to Baltit Fort and the bazaar

**Room types**

| Name                       | Guests per room |
| -------------------------- | --------------- |
| Standard double            | 2               |
| Deluxe double, valley view | 2               |
| Family room                | 4               |

**Rates** (price per night, placeholders)

| Room type                  | Price per night | From             | To                  | Season label (optional) |
| -------------------------- | --------------- | ---------------- | ------------------- | ----------------------- |
| Standard double            | 11,000          | -                | -                   | -                       |
| Standard double            | 13,000          | April 1st, 2027  | April 30th, 2027    | Cherry blossom          |
| Standard double            | 14,000          | June 1st, 2027   | August 31st, 2027   | Summer peak             |
| Deluxe double, valley view | 14,500          | -                | -                   | -                       |
| Deluxe double, valley view | 16,500          | April 1st, 2027  | April 30th, 2027    | Cherry blossom          |
| Deluxe double, valley view | 18,000          | June 1st, 2027   | August 31st, 2027   | Summer peak             |
| Family room                | 18,000          | -                | -                   | -                       |
| Family room                | 21,000          | April 1st, 2027  | April 30th, 2027    | Cherry blossom          |
| Family room                | 23,000          | June 1st, 2027   | August 31st, 2027   | Summer peak             |

A dash (-) means leave the box empty. Cost price: the super admin enters the contract rate for each row.
