import { contactCreatedHandler } from './contact'
import { destinationDetailHandler } from './destinations'
import { healthHandlers } from './health'
import { publicHandlers } from './public'

export const handlers = [...healthHandlers, ...publicHandlers, contactCreatedHandler(), destinationDetailHandler]
