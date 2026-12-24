<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Gift, KeyRound, QrCode, RotateCcw, ShieldCheck, Vault } from '@lucide/vue'
import { gifts } from '../data/copy'
import { usePanelEntrance } from '../usePanelEntrance'
import TourDoors from './TourDoors.vue'

const emit = defineEmits<{ finish: [] }>()
const showGifts = ref(false)
const root = ref<HTMLElement>()
const heading = ref<HTMLElement>()
const giftIcons = [KeyRound, Vault, ShieldCheck, QrCode, RotateCcw]

async function toggleGifts(show: boolean) {
  showGifts.value = show
  await nextTick()
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
}

/** Revient des cadeaux à la tournée. Renvoie false si on y est déjà. */
function backToTour() {
  if (!showGifts.value) return false
  void toggleGifts(false)
  return true
}

usePanelEntrance(root, heading)
defineExpose({ backToTour })
</script>

<template>
  <section ref="root" class="panel journey-panel" aria-labelledby="chapter-title" :key="String(showGifts)">
    <template v-if="!showGifts">
      <div class="eyebrow"><KeyRound :size="17" aria-hidden="true" /> SCÉNARIO FICTIF</div>
      <h1 id="chapter-title" ref="heading" tabindex="-1">La tournée<br />du Grinch<span>.</span></h1>
      <p class="intro">Touche une porte pour voir ce que la même clé peut ouvrir.</p>
      <TourDoors />
      <button type="button" class="primary" @click="toggleGifts(true)">Découvrir les cadeaux <Gift :size="19" aria-hidden="true" /></button>
    </template>

    <template v-else>
      <div class="eyebrow"><Gift :size="17" aria-hidden="true" /> SOUS LE SAPIN</div>
      <h1 id="chapter-title" ref="heading" tabindex="-1">Les 5 réflexes<br />du Père Noël<span>.</span></h1>
      <div class="santa-signoff"><span aria-hidden="true"></span><p>« Cette fois, c’est moi qui te laisse cinq trucs utiles. »</p></div>

      <ul class="gift-grid">
        <li v-for="(gift, index) in gifts" :key="gift" class="gift-card" :style="{ '--beat': index }">
          <span class="gift-icon" aria-hidden="true">
            <component :is="giftIcons[index]" :size="30" />
            <span class="gift-lid"><Gift :size="24" /></span>
          </span>
          <p>{{ gift }}</p>
        </li>
      </ul>
      <p class="sendoff"><strong>Joyeux Noël !</strong></p>
      <button type="button" class="primary" @click="emit('finish')">Rejouer <RotateCcw :size="18" aria-hidden="true" /></button>
    </template>
  </section>
</template>
