<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowLeft, ArrowRight, KeyRound, Pause, Play, Radio, Snowflake, X } from 'lucide-vue-next'
import gsap from 'gsap'
import PortalForm from './PortalForm.vue'
import AfterReveal from './AfterReveal.vue'
import BreachEntry from './BreachEntry.vue'
import { useDossier } from './useDossier'
import revealArtwork from './art/grinch-cocktail.jpg'
import dossierArtwork from './art/grinch-dossier.png'
import santaCut from './art/reel-santa-cut.jpg'
import reelVideo from './media/reel-portraits.mp4'

type Phase = 'portal' | 'loading' | 'reveal' | 'password' | 'journey'
const phase = ref<Phase>('portal')
const alias = ref('')
const secret = ref('')
const { profile, breaches, featuredBreach, otherBreaches, dossierHeadline } = useDossier(alias)
const step = ref(0)
const paused = ref(false)
const videoUnavailable = ref(false)
const elapsed = ref(0)
const video = ref<HTMLVideoElement>()
const scene = computed(() => ['santa', 'grinch', 'dossier'][step.value]!)
const cut = 19.92
const videoLength = 35.04
const dossierDuration = 4
const root = ref<HTMLElement>()
const progress = ref<HTMLElement>()
const title = ref<HTMLElement>()
const passwordTitle = ref<HTMLElement>()
const loadingTitle = ref<HTMLElement>()
const portal = ref<InstanceType<typeof PortalForm>>()
const journey = ref<InstanceType<typeof AfterReveal>>()
let timeline: gsap.core.Timeline | undefined
let revealAnimation: gsap.Context | undefined
let transition = 0

const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
async function reveal() {
  if (phase.value !== 'loading') return
  const current = ++transition
  timeline?.kill()
  video.value?.pause()
  phase.value = 'reveal'
  await nextTick()
  if (transition !== current) return
  window.scrollTo(0, 0)
  title.value?.focus({ preventScroll: true })
  if (motion()) return
  revealAnimation = gsap.context(() => {
    const sequence = gsap.timeline()
      .from('.comic-word', {
        x: -18, y: 16, rotation: -4, opacity: 0,
        duration: 0.4, stagger: 0.09, ease: 'back.out(1.5)',
      })
    if (profile.value) {
      sequence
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
    }
    sequence.from('.reveal-next', { opacity: 0, y: 9, duration: 0.26 }, '>')
  }, root.value)
}

function start() {
  if (phase.value !== 'portal' || !alias.value.trim() || !secret.value.trim()) return
  void startReel()
}

async function startReel() {
  revealAnimation?.revert()
  paused.value = false
  const current = ++transition
  step.value = 0
  phase.value = 'loading'
  elapsed.value = 0
  if (video.value && !videoUnavailable.value) {
    video.value.currentTime = 0
    video.value.muted = false
    void playVideo()
  } else {
    showDossier()
  }
  await nextTick()
  if (transition !== current) return
  window.scrollTo(0, 0)
  loadingTitle.value?.focus({ preventScroll: true })
}

async function playVideo() {
  const player = video.value
  if (!player) return
  try {
    await player.play()
  } catch (error) {
    if (phase.value !== 'loading' || paused.value || (error instanceof DOMException && error.name === 'AbortError')) return
    if (!player.muted && error instanceof DOMException && error.name === 'NotAllowedError') {
      player.muted = true
      try {
        await player.play()
        return
      } catch {
        if (phase.value !== 'loading' || paused.value) return
      }
    }
    videoUnavailable.value = true
    showDossier()
  }
}

function syncVideo() {
  if (phase.value !== 'loading' || step.value === 2 || !video.value) return
  elapsed.value = video.value.currentTime
  step.value = elapsed.value >= cut ? 1 : 0
}

function showDossier() {
  if (phase.value !== 'loading' || step.value === 2) return
  step.value = 2
  elapsed.value = videoLength
  timeline = gsap.timeline({ paused: paused.value, onComplete: reveal })
    .fromTo(progress.value!, { scaleX: videoLength / (videoLength + dossierDuration) }, { scaleX: 1, duration: dossierDuration, ease: 'none' })
}

function togglePlayback() {
  paused.value = !paused.value
  if (step.value === 2) timeline?.paused(paused.value)
  else if (paused.value) video.value?.pause()
  else void playVideo()
}

async function showPassword() {
  const current = ++transition
  revealAnimation?.revert()
  phase.value = 'password'
  await nextTick()
  if (transition !== current) return
  window.scrollTo(0, 0)
  passwordTitle.value?.focus({ preventScroll: true })
  if (motion() || !secret.value) return
  revealAnimation = gsap.context(() => {
    gsap.timeline()
      .from('.password-panel', { rotationY: -42, transformPerspective: 750, opacity: 0.6, duration: 0.32, ease: 'power2.out' })
      .from('.password-impact', { scale: 1.65, y: -70, rotation: -9, opacity: 0, duration: 0.43, ease: 'power4.in' })
      .to('.password-impact', { x: -8, rotation: -2, duration: 0.055 })
      .to('.password-impact', { x: 6, rotation: 1.4, duration: 0.07 })
      .to('.password-impact', { x: 0, rotation: 0, duration: 0.23, ease: 'power3.out' })
      .from('.impact-ring', { scale: 0.58, opacity: 0.8, duration: 0.48, ease: 'power2.out' }, 0.75)
      .from('.password-lesson', { opacity: 0, y: 12, duration: 0.38, stagger: 0.12 }, 1.12)
  }, root.value)
}

async function continueTour() {
  revealAnimation?.revert()
  secret.value = ''
  phase.value = 'journey'
  await nextTick()
  window.scrollTo(0, 0)
  journey.value?.focusHeading()
}

async function goBack() {
  switch (phase.value) {
    case 'loading':
      ++transition
      timeline?.kill()
      video.value?.pause()
      paused.value = false
      phase.value = 'portal'
      await nextTick()
      portal.value?.focus()
      break
    case 'reveal':
      await startReel()
      break
    case 'password':
      ++transition
      revealAnimation?.revert()
      phase.value = 'reveal'
      await nextTick()
      window.scrollTo(0, 0)
      title.value?.focus({ preventScroll: true })
      break
    case 'journey':
      if (!journey.value?.backToTour()) await showPassword()
      break
  }
}

async function reset(focus = true) {
  ++transition
  timeline?.kill()
  video.value?.pause()
  revealAnimation?.revert()
  alias.value = ''
  secret.value = ''
  portal.value?.resetPresentation()
  paused.value = false
  step.value = 0
  phase.value = 'portal'
  if (focus) {
    await nextTick()
    portal.value?.focus()
  }
}

const onPageHide = () => { void reset(false) }
onMounted(() => {
  window.addEventListener('pagehide', onPageHide)
  const artwork = new Image()
  artwork.src = revealArtwork
  const dossier = new Image()
  dossier.src = dossierArtwork
  const crossover = new Image()
  crossover.src = santaCut
})
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', onPageHide)
  void reset(false)
})
</script>

<template>
  <div ref="root" class="site" :class="{ 'night': phase !== 'portal' }">
    <header class="topbar">
      <div class="brand"><Snowflake :size="19" aria-hidden="true" /> HO HO HACKED!</div>
      <div v-if="phase !== 'portal'" class="topbar-actions">
        <button type="button" class="exit step-back" @click="goBack"><ArrowLeft :size="16" aria-hidden="true" /> Retour</button>
        <button type="button" class="exit" @click="reset()"><X :size="16" aria-hidden="true" /> Quitter</button>
      </div>
      <div v-else class="edition"><span></span> NOËL 2026</div>
    </header>

    <main class="poster dossier-layout" :class="{
      'journey-poster': phase === 'journey',
      'reel-poster': phase === 'loading',
      'start-poster': phase === 'portal',
      'result-poster': phase === 'reveal' || phase === 'password',
    }">
      <PortalForm v-if="phase === 'portal'" ref="portal" v-model:alias="alias" v-model:secret="secret" @start="start" />

      <template v-else-if="phase === 'reveal'">
        <section class="panel reveal-panel">
          <div class="eyebrow reveal-detail"><Radio :size="17" /> LE DOSSIER DU GRINCH</div>
          <h1 ref="title" tabindex="-1" class="reveal-title"><span class="comic-word">HO HO</span> <span class="comic-word">HACKED<i>!</i></span></h1>
          <div v-if="profile" class="dossier-folder">
            <div class="dossier-flap" aria-hidden="true">DOSSIER · {{ profile[0] }}</div>
            <section class="breach-dossier" aria-labelledby="dossier-title">
              <h2 id="dossier-title">Le dossier de {{ profile[0] }}</h2>
              <template v-if="featuredBreach">
                <p>Ton adresse apparaît dans {{ breaches.length === 1 ? 'cette fuite' : 'ces fuites' }}.</p>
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
          <div v-if="profile && !featuredBreach" class="tomorrow-letter">
            <span>SCÉNARIO FICTIF</span>
            <h2>DEMAIN</h2>
            <p>Et si ta boutique annonçait une fuite ?</p>
          </div>
          <p v-if="!profile" class="intro">Le dossier de démonstration utilise un scénario fictif.</p>
          <button type="button" class="primary reveal-next" @click="showPassword">Retourner la dernière pièce <ArrowRight :size="19" aria-hidden="true" /></button>
        </section>
      </template>
      <section v-else-if="phase === 'password'" class="panel reveal-panel password-panel">
        <div class="eyebrow"><KeyRound :size="17" aria-hidden="true" /> SCÉNARIO FICTIF</div>
        <h1 ref="passwordTitle" tabindex="-1">Ton mot de passe de jeu<span>.</span></h1>
        <div v-if="secret" class="password-impact-wrap">
          <div class="impact-ring" aria-hidden="true"></div>
          <div class="intercept password-impact"><strong>{{ secret }}</strong></div>
        </div>
        <p v-else class="intro">Le mot de passe de jeu a été effacé.</p>
        <p class="lesson password-lesson">Imagine que ce mot de passe ait fuité et que tu l’utilises sur plusieurs comptes. Combien de portes le Grinch pourrait-il ouvrir ?</p>
        <button type="button" class="primary password-lesson" @click="continueTour">Voir où ça mène <ArrowRight :size="19" aria-hidden="true" /></button>
      </section>
      <AfterReveal v-else-if="phase === 'journey'" ref="journey" @finish="reset()" />

      <section v-show="phase === 'loading'" class="reel" :class="{ 'reel-paused': paused }" aria-labelledby="reel-title">
        <h1 id="reel-title" ref="loadingTitle" class="visually-hidden" tabindex="-1">Le Reel des dossiers du Grinch</h1>
        <video v-show="step < 2" ref="video" class="reel-video" :src="reelVideo" playsinline preload="metadata"
          aria-label="Le Père Noël parle, puis le Grinch prend l’antenne"
          @timeupdate="syncVideo" @ended="showDossier" @error="videoUnavailable = true; showDossier()" />
        <div v-if="step < 2" class="reel-video-label">{{ step === 0 ? 'LE PÈRE NOËL · EN DIRECT' : 'LE GRINCH · SIGNAL INTERCEPTÉ' }}</div>
        <img v-if="step === 1 && elapsed < cut + 0.65" :src="santaCut" class="reel-crossfade" alt="" aria-hidden="true" />
        <div v-if="step === 2" class="reel-shot shot-dossier" :data-scene="scene">
          <div class="grinch-puppet" aria-hidden="true">
            <img class="puppet-body" :src="dossierArtwork" alt="" />
            <div class="puppet-file">
              <div class="file-pages"></div>
              <div class="file-cover"><span>DOSSIER</span><strong>{{ profile?.[0] ?? 'CONFIDENTIEL' }}</strong></div>
            </div>
            <img class="puppet-fingers" :src="dossierArtwork" alt="" />
          </div>
          <div class="reel-caption" aria-live="polite">
            <span class="reel-speaker">HO HO HACKED!</span>
            <p class="reel-line">{{ dossierHeadline }}</p>
            <p class="reel-subtitle">{{ profile && !breaches.length ? 'Aucune fuite trouvée dans la base consultée. Le Grinch sort une enveloppe fictive.' : 'Le Grinch a ouvert ton dossier.' }}</p>
          </div>
        </div>
        <div class="reel-controls">
          <div class="progress" aria-hidden="true"><div ref="progress" :style="{ transform: 'scaleX(' + elapsed / (videoLength + dossierDuration) + ')' }"></div></div>
          <button type="button" class="reel-play" @click="togglePlayback" :aria-label="paused ? 'Reprendre le Reel' : 'Mettre le Reel en pause'">
            <Play v-if="paused" :size="17" aria-hidden="true" /><Pause v-else :size="17" aria-hidden="true" />
          </button>
          <button type="button" class="reel-play reel-skip" aria-label="Passer le Reel" @click="reveal">Passer</button>
        </div>
      </section>
    </main>

    <footer><span aria-hidden="true">✦</span>Simulation · Le mot de passe du jeu reste sur cet appareil.<span aria-hidden="true">✦</span></footer>
  </div>
</template>
