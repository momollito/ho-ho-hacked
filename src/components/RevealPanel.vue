<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Radio } from '@lucide/vue'
import gsap from 'gsap'
import type { Profile } from '../data/atelier'
import { usePanelEntrance } from '../usePanelEntrance'
import BreachEntry from './BreachEntry.vue'

const props = defineProps<{ profile: Profile, animate: boolean }>()
const emit = defineEmits<{ next: [] }>()

const root = ref<HTMLElement>()
const heading = ref<HTMLElement>()
const featuredBreach = computed(() => props.profile.breaches[0])
const otherBreaches = computed(() => props.profile.breaches.slice(1))

function playEntrance() {
  const sequence = gsap.timeline()
    .from('.comic-word', { x: -18, y: 16, rotation: -4, opacity: 0, duration: 0.4, stagger: 0.09, ease: 'back.out(1.5)' })
    .from('.dossier-folder', { y: 35, rotation: -5, opacity: 0, duration: 0.42, ease: 'back.out(1.2)' }, 0.22)
    .from('.dossier-flap', { rotationX: 85, scaleY: 0.55, duration: 0.4, ease: 'power2.out' }, 0.42)
  if (featuredBreach.value) {
    sequence
      .from('.featured-breach .breach-brand', { scale: 1.16, rotation: -3, opacity: 0, duration: 0.32, ease: 'back.out(2)' }, 0.67)
      .from('.featured-breach .data-tag', { scale: 1.24, y: -7, opacity: 0, stagger: 0.045, duration: 0.23 }, 0.84)
  } else {
    sequence
      .to('.dossier-folder', { rotation: -2, duration: 0.09, repeat: 3, yoyo: true }, 0.62)
      .from('.empty-stamp', { scale: 1.45, rotation: -9, opacity: 0, duration: 0.27, ease: 'back.out(1.7)' }, 0.9)
      .from('.tomorrow-letter', { x: 45, rotation: 6, opacity: 0, duration: 0.38, ease: 'back.out(1.4)' }, 1.12)
  }
  sequence.from('.reveal-next', { opacity: 0, y: 9, duration: 0.26 }, '>')
}

usePanelEntrance(root, heading, props.animate ? playEntrance : undefined)
</script>

<template>
  <section ref="root" class="panel reveal-panel">
    <div class="eyebrow"><Radio :size="17" aria-hidden="true" /> LE DOSSIER DU GRINCH</div>
    <h1 ref="heading" tabindex="-1" class="reveal-title"><span class="comic-word">HO HO</span> <span class="comic-word">HACKED<i>!</i></span></h1>
    <div class="dossier-folder">
      <div class="dossier-flap" aria-hidden="true">DOSSIER · {{ profile.name }}</div>
      <section class="breach-dossier" aria-labelledby="dossier-title">
        <h2 id="dossier-title">Le dossier de {{ profile.name }}</h2>
        <template v-if="featuredBreach">
          <p>Ton adresse apparaît dans {{ otherBreaches.length ? 'ces fuites' : 'cette fuite' }}.</p>
          <BreachEntry class="featured-breach" :breach="featuredBreach" />
          <details v-if="otherBreaches.length" class="other-breaches">
            <summary>Voir les autres fuites ({{ otherBreaches.length }})</summary>
            <BreachEntry v-for="breach in otherBreaches" :key="breach.id" :breach="breach" />
          </details>
        </template>
        <template v-else>
          <p class="empty-stamp">Aucune fuite trouvée</p>
          <p class="dossier-scope">Dans la base consultée.</p>
        </template>
      </section>
    </div>
    <div v-if="!featuredBreach" class="tomorrow-letter">
      <span>SCÉNARIO FICTIF</span>
      <h2>DEMAIN</h2>
      <p>Et si ta boutique annonçait une fuite ?</p>
    </div>
    <button type="button" class="primary reveal-next" @click="emit('next')">Retourner la dernière pièce <ArrowRight :size="19" aria-hidden="true" /></button>
  </section>
</template>
