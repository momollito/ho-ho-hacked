<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { Pause, Play } from '@lucide/vue'
import gsap from 'gsap'
import type { Profile } from '../data/atelier'
import dossierArtwork from '../assets/grinch-dossier.webp'
import santaCut from '../assets/reel-santa-cut.jpg'
import reelVideo from '../assets/reel-portraits.mp4'

const props = defineProps<{ profile?: Profile }>()
const emit = defineEmits<{ done: [] }>()

// Durées en secondes. GRINCH_CUT : moment où le Grinch remplace le Père Noël.
const GRINCH_CUT = 19.92
const CROSSFADE = 0.65
const VIDEO_LENGTH = 35.04
const DOSSIER_LENGTH = 4
const TOTAL_LENGTH = VIDEO_LENGTH + DOSSIER_LENGTH

const scene = ref<'santa' | 'grinch' | 'dossier'>('santa')
const active = ref(false)
const paused = ref(false)
const videoUnavailable = ref(false)
const elapsed = ref(0)
const video = ref<HTMLVideoElement>()
const progress = ref<HTMLElement>()
const heading = ref<HTMLElement>()
let dossierTimeline: gsap.core.Timeline | undefined

const hasBreach = computed(() => !!props.profile?.breaches.length)

async function start() {
  dossierTimeline?.kill()
  active.value = true
  paused.value = false
  scene.value = 'santa'
  elapsed.value = 0
  if (video.value && !videoUnavailable.value) {
    video.value.currentTime = 0
    video.value.muted = false
    void playVideo()
  } else {
    showDossier()
  }
  await nextTick()
  if (!active.value) return
  window.scrollTo(0, 0)
  heading.value?.focus({ preventScroll: true })
}

function stop() {
  active.value = false
  paused.value = false
  dossierTimeline?.kill()
  video.value?.pause()
}

function finish() {
  if (!active.value) return
  stop()
  emit('done')
}

const isError = (error: unknown, name: string) => error instanceof DOMException && error.name === name

async function playVideo() {
  const player = video.value
  if (!player) return
  try {
    await player.play()
  } catch (error) {
    if (!active.value || paused.value || isError(error, 'AbortError')) return
    // Lecture avec le son refusée : on réessaie en muet.
    if (!player.muted && isError(error, 'NotAllowedError')) {
      player.muted = true
      return playVideo()
    }
    skipVideo()
  }
}

function skipVideo() {
  videoUnavailable.value = true
  showDossier()
}

function syncVideo() {
  if (!active.value || scene.value === 'dossier' || !video.value) return
  elapsed.value = video.value.currentTime
  scene.value = elapsed.value >= GRINCH_CUT ? 'grinch' : 'santa'
}

function showDossier() {
  if (!active.value || scene.value === 'dossier') return
  scene.value = 'dossier'
  elapsed.value = VIDEO_LENGTH
  dossierTimeline = gsap.timeline({ paused: paused.value, onComplete: finish })
    .fromTo(progress.value!, { scaleX: VIDEO_LENGTH / TOTAL_LENGTH }, { scaleX: 1, duration: DOSSIER_LENGTH, ease: 'none' })
}

function togglePlayback() {
  paused.value = !paused.value
  if (scene.value === 'dossier') dossierTimeline?.paused(paused.value)
  else if (paused.value) video.value?.pause()
  else void playVideo()
}

// Précharge les images qui apparaissent en cours de Reel.
onMounted(() => {
  for (const src of [dossierArtwork, santaCut]) new Image().src = src
})
onBeforeUnmount(stop)

defineExpose({ start, stop })
</script>

<template>
  <section class="reel" :class="{ 'reel-paused': paused }" aria-labelledby="reel-title">
    <h1 id="reel-title" ref="heading" class="visually-hidden" tabindex="-1">Le Reel des dossiers du Grinch</h1>
    <video v-show="scene !== 'dossier'" ref="video" class="reel-video" :src="reelVideo" playsinline preload="metadata"
      aria-label="Le Père Noël parle, puis le Grinch prend l’antenne"
      @timeupdate="syncVideo" @ended="showDossier" @error="skipVideo" />
    <div v-if="scene !== 'dossier'" class="reel-video-label">{{ scene === 'santa' ? 'LE PÈRE NOËL · EN DIRECT' : 'LE GRINCH · SIGNAL INTERCEPTÉ' }}</div>
    <img v-if="scene === 'grinch' && elapsed < GRINCH_CUT + CROSSFADE" :src="santaCut" class="reel-crossfade" alt="" aria-hidden="true" />

    <div v-if="scene === 'dossier'" class="shot-dossier">
      <div class="grinch-puppet" aria-hidden="true">
        <img class="puppet-body" :src="dossierArtwork" alt="" />
        <div class="puppet-file">
          <div class="file-pages"></div>
          <div class="file-cover"><span>DOSSIER</span><strong>{{ profile?.name }}</strong></div>
        </div>
        <img class="puppet-fingers" :src="dossierArtwork" alt="" />
      </div>
      <div class="reel-caption" aria-live="polite">
        <span class="reel-speaker">HO HO HACKED!</span>
        <p class="reel-line">{{ profile?.breaches[0]?.name ?? 'La fuite de demain' }}</p>
        <p class="reel-subtitle">{{ hasBreach ? 'Le Grinch a ouvert ton dossier.' : 'Aucune fuite trouvée dans la base consultée. Le Grinch sort une enveloppe fictive.' }}</p>
      </div>
    </div>

    <div class="reel-controls">
      <div class="progress" aria-hidden="true"><div ref="progress" :style="{ transform: `scaleX(${elapsed / TOTAL_LENGTH})` }"></div></div>
      <button type="button" class="reel-play" :aria-label="paused ? 'Reprendre le Reel' : 'Mettre le Reel en pause'" @click="togglePlayback">
        <Play v-if="paused" :size="17" aria-hidden="true" /><Pause v-else :size="17" aria-hidden="true" />
      </button>
      <button type="button" class="reel-play reel-skip" aria-label="Passer le Reel" @click="finish">Passer</button>
    </div>
  </section>
</template>
