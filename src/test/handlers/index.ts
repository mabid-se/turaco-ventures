import { healthHandlers } from './health'
import { publicHandlers } from './public'

export const handlers = [...healthHandlers, ...publicHandlers]
