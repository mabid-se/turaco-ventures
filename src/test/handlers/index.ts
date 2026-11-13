import { contactCreatedHandler } from './contact'
import { destinationDetailHandler } from './destinations'
import { healthHandlers } from './health'
import { publicHandlers } from './public'
import { tripDetailHandler } from './trips'

export const handlers = [
  ...healthHandlers,
  ...publicHandlers,
  contactCreatedHandler(),
  destinationDetailHandler,
  tripDetailHandler,
]
