<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Eye, EyeOff, Film, KeyRound, UserRound } from '@lucide/vue'
import { profiles } from '../data/atelier'

const email = defineModel<string>('email', { required: true })
const secret = defineModel<string>('secret', { required: true })
const emit = defineEmits<{ start: [] }>()
const visible = ref(false)
const heading = ref<HTMLElement>()

defineExpose({ focus: () => heading.value?.focus() })
</script>

<template>
  <section class="panel portal-panel">
    <div class="eyebrow"><Film :size="17" aria-hidden="true" /> UN REEL DE NOËL</div>
    <h1 ref="heading" tabindex="-1">Les dossiers<br />du Grinch<span>.</span></h1>
    <p class="intro">Le Père Noël a un message pour toi. Le Grinch aussi.</p>
    <form autocomplete="off" @submit.prevent="emit('start')">
      <label for="profile">Choisis ton profil</label>
      <div class="field">
        <UserRound :size="17" aria-hidden="true" />
        <select id="profile" v-model="email" required>
          <option disabled value="">Choisis ton adresse</option>
          <option v-for="profile in profiles" :key="profile.email" :value="profile.email">{{ profile.name }} · {{ profile.email }}</option>
        </select>
      </div>
      <label for="game-password">Ton mot de passe de jeu</label>
      <div class="field">
        <KeyRound :size="17" aria-hidden="true" />
        <input id="game-password" v-model="secret" :type="visible ? 'text' : 'password'" placeholder="Ex. RennesEnPyjama"
          aria-describedby="password-hint" required maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" />
        <button type="button" class="eye" :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" @click="visible = !visible">
          <EyeOff v-if="visible" :size="18" /><Eye v-else :size="18" />
        </button>
      </div>
      <p id="password-hint" class="instruction">Mets un mot de passe dont tu te souviendras !</p>
      <button type="submit" class="primary" :disabled="!email || !secret.trim()">Lancer le Reel <ArrowRight :size="19" aria-hidden="true" /></button>
    </form>
  </section>
</template>
