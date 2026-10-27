export type ApiHealth = {
  status: string
  database: string
  /** UTC ISO instant of the API's check. */
  checkedAt: string
}
