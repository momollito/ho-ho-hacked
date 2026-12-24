<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { ArrowRight, KeyRound, LockKeyhole, Mail, MessageSquare, Package, ShieldCheck, ShoppingBag } from '@lucide/vue'
import { tour } from '../data/copy'

const doorIcons = { mail: Mail, shop: ShoppingBag, social: MessageSquare, shield: LockKeyhole }
const selected = ref<(typeof tour)[number]>()
const stage = ref<HTMLElement>()
const replay = ref(0)

async function openDoor(door: (typeof tour)[number]) {
  selected.value = door
  replay.value++
  await nextTick()
  stage.value?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
}
</script>

<template>
  <div class="door-grid" role="group" aria-label="Les quatre portes du Grinch">
    <button v-for="(door, index) in tour" :key="door.id" type="button"
      class="tour-door" :class="'door-' + door.id" :style="{ '--beat': index }"
      :aria-pressed="selected?.id === door.id" aria-controls="tour-result" @click="openDoor(door)">
      <span class="door-face"><component :is="doorIcons[door.id]" :size="30" aria-hidden="true" /></span>
      <span>{{ door.title }}</span>
    </button>
  </div>

  <div id="tour-result" ref="stage" class="tour-result" aria-live="polite">
    <article v-if="selected" :key="replay" class="door-result" :class="'result-' + selected.id">
      <div class="door-scene" aria-hidden="true">
        <template v-if="selected.id === 'mail'">
          <Mail v-for="parcel in 3" :key="parcel" class="flying-mail"
            :style="{ '--slot': parcel - 2 }" :size="38" />
        </template>
        <template v-else-if="selected.id === 'shop'">
          <span class="delivery-stop">Chez toi</span>
          <div class="delivery-route"><Package :size="31" /><ArrowRight :size="18" /></div>
          <span class="delivery-stop grinch-stop">Grotte du Grinch</span>
        </template>
        <template v-else-if="selected.id === 'social'">
          <div class="cartoon-post"><MessageSquare :size="20" /> J’adore les choux de Bruxelles.</div>
        </template>
        <template v-else>
          <KeyRound class="bounced-key" :size="34" />
          <ShieldCheck class="door-shield" :size="48" />
          <span class="blocked-stamp">BLOQUÉ</span>
        </template>
      </div>
      <div class="door-copy">
        <h2>{{ selected.result }}</h2>
        <p>{{ selected.detail }}</p>
      </div>
    </article>
  </div>
</template>
