import data from './profiles.json'

export interface Breach {
  id: string
  name: string
  date: string
  categories: string[]
}

export interface Profile {
  name: string
  email: string
  breaches: Breach[]
}

const catalogue: Record<string, Omit<Breach, 'id'>> = data.breaches

function findBreach(id: string): Breach {
  const breach = catalogue[id]
  if (!breach) throw new Error(`Fuite inconnue dans profiles.json : ${id}`)
  return { id, ...breach }
}

export const profiles: Profile[] = data.profiles.map(profile => ({
  ...profile,
  breaches: profile.breaches.map(findBreach),
}))
