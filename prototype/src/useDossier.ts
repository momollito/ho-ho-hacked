import { computed, type Ref } from 'vue'
import { atelier } from './atelier'

export function useDossier(alias: Ref<string>) {
  const profile = computed(() => atelier.profiles.find(([, email]) => email === alias.value))
  const breaches = computed(() => profile.value?.[2].map(id => {
    const [name, date, categories] = atelier.breaches[id]!
    return { id, name, date, categories: categories.split(', ') }
  }) ?? [])
  const featuredBreach = computed(() => breaches.value[0])
  const otherBreaches = computed(() => breaches.value.slice(1))
  const dossierHeadline = computed(() => breaches.value[0]?.name
    ?? (profile.value ? 'La fuite de demain' : 'Combien de comptes ouvrirait ta clé ?'))

  return { profile, breaches, featuredBreach, otherBreaches, dossierHeadline }
}
