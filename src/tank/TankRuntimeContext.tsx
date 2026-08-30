import { createContext, useContext, type ReactNode } from 'react'
import type { TankAssetAdapter } from './TankAssetAdapter'
import type { MaterialDirector } from './MaterialDirector'

export interface TankRuntime {
  adapter: TankAssetAdapter
  materials: MaterialDirector
}

export const TankRuntimeContext = createContext<TankRuntime | null>(null)

export function TankRuntimeProvider({ value, children }: { value: TankRuntime; children: ReactNode }) {
  return <TankRuntimeContext.Provider value={value}>{children}</TankRuntimeContext.Provider>
}

export function useTankRuntime(): TankRuntime {
  const ctx = useContext(TankRuntimeContext)
  if (!ctx) throw new Error('useTankRuntime must be used inside TankRuntimeProvider')
  return ctx
}
