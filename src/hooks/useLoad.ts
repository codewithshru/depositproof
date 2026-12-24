import { useCallback, useEffect, useState } from 'react'

// Loads data for a page and reloads it on demand
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key })

  const reload = useCallback(async () => {
    try {
      const data = await load()
      setState({ key, data })
    } catch (error) {
      setState({ key, error: (error as Error).message })
    }
    // `key` describes everything `load` depends on
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    reload()
  }, [reload])

  const current = state.key === key ? state : { data: undefined, error: undefined }
  return { data: current.data, error: current.error, reload }
}
