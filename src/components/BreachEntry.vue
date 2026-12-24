<script setup lang="ts">
import type { Breach } from '../data/atelier'

defineProps<{ breach: Breach }>()

const logoBase = import.meta.env.BASE_URL + 'logos/'
// Logos clairs, illisibles sur fond blanc.
const lightLogos = new Set(['canva', 'cit', 'houzz', 'rugby', 'shein'])
</script>

<template>
  <article class="breach-entry">
    <div class="breach-brand">
      <img :src="logoBase + breach.id + '.png'" :class="{ 'light-logo': lightLogos.has(breach.id) }"
        alt="" width="56" height="44" />
      <div><h3>{{ breach.name }}</h3><span>{{ breach.date }}</span></div>
    </div>
    <h4>Catégories de données exposées</h4>
    <ul class="data-tags">
      <li v-for="category in breach.categories" :key="category" class="data-tag">{{ category }}</li>
    </ul>
  </article>
</template>
