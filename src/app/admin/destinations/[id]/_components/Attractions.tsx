import RemotePhoto from '@/app/_components/shared/RemotePhoto'
import type { Attraction } from '@/lib/destinations'

/** The Attractions read view: each place with its photo and description, in page order (spec M3-03 AC-10). */
const Attractions = ({ attractions }: { attractions: Attraction[] }) => {
  if (attractions.length === 0) {
    return <p className="text-sm text-muted-foreground">No attractions yet. Add the places people go to see here.</p>
  }
  return (
    <ul aria-label="Attractions" className="-m-6 divide-y">
      {attractions.map((attraction) => (
        <li key={attraction.id} className="flex items-start gap-3 px-6 py-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
            <RemotePhoto src={attraction.imageUrl} alt="" sizes="3.5rem" className="object-cover" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{attraction.name}</span>
            <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{attraction.description}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export default Attractions
