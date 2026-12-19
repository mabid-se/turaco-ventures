import { sessionHandler } from './auth'
import { contactCreatedHandler } from './contact'
import { creatorsHandlers } from './content-creators'
import { destinationDetailHandler } from './destinations'
import { healthHandlers } from './health'
import { sessionMeHandler } from './me'
import { publicHandlers } from './public'
import { tripDetailHandler } from './trips'

export const handlers = [
  ...healthHandlers,
  ...publicHandlers,
  contactCreatedHandler(),
  ...creatorsHandlers,
  destinationDetailHandler,
  tripDetailHandler,
  // Signed out by default, so the public header in any test shows "Sign in" (spec M2-01 AC-9).
  sessionHandler().handler,
  sessionMeHandler().handler,
]
