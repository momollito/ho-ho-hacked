<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowLeft, Snowflake, X } from '@lucide/vue'
import { profiles } from './data/atelier'
import AfterReveal from './components/AfterReveal.vue'
import PasswordPanel from './components/PasswordPanel.vue'
import PortalForm from './components/PortalForm.vue'
import ReelPlayer from './components/ReelPlayer.vue'
import RevealPanel from './components/RevealPanel.vue'

type Phase = 'portal' | 'reel' | 'reveal' | 'password' | 'journey'

const phase = ref<Phase>('portal')
const email = ref('')
const secret = ref('')
const profile = computed(() => profiles.find(candidate => candidate.email === email.value))
const animateReveal = ref(true)
// Change à chaque remise à zéro pour recréer un formulaire vierge.
const session = ref(0)

const portal = ref<InstanceType<typeof PortalForm>>()
const reel = ref<InstanceType<typeof ReelPlayer>>()
const journey = ref<InstanceType<typeof AfterReveal>>()

const posterClass = computed(() => ({
  portal: 'start-poster',
  reel: 'reel-poster',
  reveal: 'result-poster',
  password: 'result-poster',
  journey: 'journey-poster',
})[phase.value])

function startReel() {
  if (!profile.value || !secret.value.trim()) return
  phase.value = 'reel'
  // Appel synchrone : iOS n’autorise le son que pendant le clic.
  reel.value?.start()
}

function showReveal(animate: boolean) {
  animateReveal.value = animate
  phase.value = 'reveal'
}

function showJourney() {
  secret.value = ''
  phase.value = 'journey'
}

async function focusPortal() {
  await nextTick()
  portal.value?.focus()
}

function goBack() {
  switch (phase.value) {
    case 'reel':
      reel.value?.stop()
      phase.value = 'portal'
      void focusPortal()
      break
    case 'reveal':
      phase.value = 'reel'
      reel.value?.start()
      break
    case 'password':
      showReveal(false)
      break
    case 'journey':
      if (!journey.value?.backToTour()) phase.value = 'password'
      break
  }
}

function clear() {
  reel.value?.stop()
  email.value = ''
  secret.value = ''
  session.value++
  phase.value = 'portal'
}

function quit() {
  clear()
  void focusPortal()
}

// Efface la saisie quand on ferme ou quitte la page.
onMounted(() => window.addEventListener('pagehide', clear))
onBeforeUnmount(() => window.removeEventListener('pagehide', clear))
</script>

<template>
  <div class="site" :class="{ night: phase !== 'portal' }">
    <header class="topbar">
      <div class="brand"><Snowflake :size="19" aria-hidden="true" /> HO HO HACKED!</div>
      <div v-if="phase !== 'portal'" class="topbar-actions">
        <button type="button" class="exit step-back" @click="goBack"><ArrowLeft :size="16" aria-hidden="true" /> Retour</button>
        <button type="button" class="exit" @click="quit"><X :size="16" aria-hidden="true" /> Quitter</button>
      </div>
      <div v-else class="edition"><span></span> NOËL 2026</div>
    </header>

    <main class="poster" :class="posterClass">
      <PortalForm v-if="phase === 'portal'" :key="session" ref="portal" v-model:email="email" v-model:secret="secret" @start="startReel" />
      <RevealPanel v-else-if="phase === 'reveal' && profile" :profile="profile" :animate="animateReveal" @next="phase = 'password'" />
      <PasswordPanel v-else-if="phase === 'password'" :secret="secret" @next="showJourney" />
      <AfterReveal v-else-if="phase === 'journey'" ref="journey" @finish="quit" />

      <!-- Toujours monté : la vidéo doit exister au moment du clic. -->
      <ReelPlayer v-show="phase === 'reel'" ref="reel" :profile="profile" @done="showReveal(true)" />
    </main>

    <footer><span aria-hidden="true">✦</span>Simulation · Le mot de passe du jeu reste sur cet appareil.<span aria-hidden="true">✦</span></footer>
  </div>
</template>
