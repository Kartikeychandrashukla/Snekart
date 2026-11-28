import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getTiers } from '../services/api'
import { usePreload } from '../ssr/preload'

const TiersContext = createContext({ tiers: [], refetch: () => Promise.resolve() })

// Product tiers from Admin → Tiers (names, badge colours, price ranges). Pre-rendered pages start
// with the build-time list, then refresh it quietly — same pattern as ProductsContext.
export function TiersProvider({ children }) {
  const preloaded = usePreload().tiers
  const [tiers, setTiers] = useState(() => preloaded ?? [])

  const refetch = useCallback(
    () => getTiers().then(fresh => { if (fresh.length > 0) setTiers(fresh) }).catch(() => {}),
    [],
  )

  useEffect(() => {
    refetch()
  }, [refetch])

  return (
    <TiersContext.Provider value={{ tiers, refetch }}>
      {children}
    </TiersContext.Provider>
  )
}

export const useTiers = () => useContext(TiersContext)
