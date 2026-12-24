type Breach = [name: string, date: string, categories: string]
type Profile = [name: string, email: string, breachIds: string[]]

declare const __ATELIER_DATA__: {
  profiles: Profile[]
  breaches: Record<string, Breach>
}

export const atelier = __ATELIER_DATA__
