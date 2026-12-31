# M9-04 Gallery: notes (web)

## The questions as asked

Answered January 1st, 2027: "keep suggestions approved", so A for each.

- Q1 Where does "Choose from gallery" appear? Example: a good Hunza photo is needed for an attraction.
  A: everywhere a photo is added: photo lists, Add pages, attractions, and photos inside a text. B: only in photo lists and on
  Add pages; attractions and texts still need an upload. Recommended: A, so it works the same everywhere.
- Q2 A gallery photo has the caption "Sunrise over Hunza". What happens to it when the photo is added to a trip?
  A: the caption is filled in on the trip and can be changed there. B: the trip's caption starts empty.
  Recommended: A, it saves typing. Visitors can see a trip's captions, so check the text before saving.
- Q3 When are captions typed for new uploads? Example: ten photos from a Skardu trip.
  A: all ten upload at once, and captions are added afterwards by opening a photo. B: the app asks for each caption before it
  uploads. Recommended: A, it is faster on a phone. A photo without a caption is found only by a page that uses it.

## Places that need care

- The API builds a page's address from its kind, so a vehicle gets `/admin/vehicles/<slug>`. The web's page is
  `/admin/transport/<slug>`.
- `hidden=true` lists only hidden files, and only for admins; without it, hidden files are left out for everyone.
- `npm run generate:type` also brings the operation that opens a private receipt (API M9-09). It is not used in this slice.
