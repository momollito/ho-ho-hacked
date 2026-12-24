<script setup lang="ts">
defineProps<{ breach: { id: string, name: string, date: string, categories: string[] } }>()

const logoBase = import.meta.env.BASE_URL + 'logos/'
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
