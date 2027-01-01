'use client'

import { type QueryKey, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { isSameAddress, isUuid, replaceInAddress } from '@/lib/readable-address'

/** Shows the readable id in the address: an old long-id link, small letters or a changed slug (spec M9-02 AC-3, AC-6). */
export function useReadableAddress(address: string, readable: string | undefined) {
  const shown = useRef(address)
  useEffect(() => {
    if (!readable) return
    replaceInAddress([address, shown.current], readable)
    shown.current = readable
  }, [address, readable])
}

type ItemByAddress<Item> = {
  /** From the address: the long id or the readable one, in any letter case. */
  address: string
  /** The item's query key by its long id; the id is its last part. */
  keyOf: (id: string) => QueryKey
  fetchItem: (id: string) => Promise<Item>
  idOf: (item: Item) => string
  readableOf: (item: Item) => string
  retry?: (count: number, error: Error) => boolean
}

/**
 * The item an address names (spec M9-02 AC-3 to AC-6). Its data is kept under the long id only, so every save finds it.
 * A readable id is looked up once and then never asked for again, so a changed slug cannot turn the open page into "not
 * found".
 */
export function useItemByAddress<Item>({ address, keyOf, fetchItem, idOf, readableOf, ...retry }: ItemByAddress<Item>) {
  const client = useQueryClient()
  const isLongId = isUuid(address)

  /** The long id of an item the app already has, as after a create: its page then opens at once. */
  const knownId = () => {
    const key = keyOf(address)
    const cached = client.getQueriesData<Item>({ queryKey: key.slice(0, -1) })
    for (const [itemKey, item] of cached) {
      const id = item && itemKey.length === key.length ? idOf(item) : undefined
      if (item && id && id === itemKey.at(-1) && isSameAddress(readableOf(item), address)) return id
    }
  }

  const found = useQuery({
    queryKey: [...keyOf('address'), address.toLowerCase()],
    queryFn: async () => {
      const item = await fetchItem(address)
      client.setQueryData(keyOf(idOf(item)), item)
      return idOf(item)
    },
    initialData: knownId,
    enabled: address !== '' && !isLongId,
    staleTime: 'static',
    gcTime: 0,
    ...retry,
  })
  const id = isLongId ? address.toLowerCase() : found.data
  const item = useQuery({
    queryKey: keyOf(id ?? 'address'),
    queryFn: () => fetchItem(id ?? address),
    enabled: id !== undefined,
    ...retry,
  })
  useReadableAddress(address, item.data && readableOf(item.data))

  const { error, isError, isLoadingError, refetch } = id === undefined ? found : item
  return { data: item.data, error, isError, isLoadingError, refetch }
}
