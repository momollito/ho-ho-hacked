<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, KeyRound } from '@lucide/vue'
import gsap from 'gsap'
import { usePanelEntrance } from '../usePanelEntrance'

const props = defineProps<{ secret: string }>()
const emit = defineEmits<{ next: [] }>()

const root = ref<HTMLElement>()
const heading = ref<HTMLElement>()

function playEntrance() {
  gsap.timeline()
    .from(root.value!, { rotationY: -42, transformPerspective: 750, opacity: 0.6, duration: 0.32, ease: 'power2.out' })
    .from('.password-impact', { scale: 1.65, y: -70, rotation: -9, opacity: 0, duration: 0.43, ease: 'power4.in' })
    .to('.password-impact', { x: -8, rotation: -2, duration: 0.055 })
    .to('.password-impact', { x: 6, rotation: 1.4, duration: 0.07 })
    .to('.password-impact', { x: 0, rotation: 0, duration: 0.23, ease: 'power3.out' })
    .from('.impact-ring', { scale: 0.58, opacity: 0.8, duration: 0.48, ease: 'power2.out' }, 0.75)
    .from('.password-lesson', { opacity: 0, y: 12, duration: 0.38, stagger: 0.12 }, 1.12)
}

// Le mot de passe est déjà effacé quand on revient de la tournée.
usePanelEntrance(root, heading, props.secret ? playEntrance : undefined)
</script>

<template>
  <section ref="root" class="panel reveal-panel password-panel">
    <div class="eyebrow"><KeyRound :size="17" aria-hidden="true" /> SCÉNARIO FICTIF</div>
    <h1 ref="heading" tabindex="-1">Ton mot de passe de jeu<span>.</span></h1>
    <div v-if="secret" class="password-impact-wrap">
      <div class="impact-ring" aria-hidden="true"></div>
      <div class="password-impact"><strong>{{ secret }}</strong></div>
    </div>
    <p v-else class="intro">Le mot de passe de jeu a été effacé.</p>
    <p class="lesson password-lesson">Imagine que ce mot de passe ait fuité et que tu l’utilises sur plusieurs comptes. Combien de portes le Grinch pourrait-il ouvrir ?</p>
    <button type="button" class="primary password-lesson" @click="emit('next')">Voir où ça mène <ArrowRight :size="19" aria-hidden="true" /></button>
  </section>
</template>
