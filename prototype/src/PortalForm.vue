<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Eye, EyeOff, Film, KeyRound, UserRound } from 'lucide-vue-next'
import { atelier } from './atelier'

const alias = defineModel<string>('alias', { required: true })
const secret = defineModel<string>('secret', { required: true })
const emit = defineEmits<{ start: [] }>()
const visible = ref(false)
const heading = ref<HTMLElement>()

function resetPresentation() {
  visible.value = false
}

defineExpose({ focus: () => heading.value?.focus(), resetPresentation })
</script>

<template>
  <section class="panel portal-panel">
    <div class="eyebrow"><Film :size="17" aria-hidden="true" /> UN REEL DE NOËL</div>
    <h1 ref="heading" tabindex="-1">Les dossiers<br />du Grinch<span>.</span></h1>
    <p class="intro">Le Père Noël a un message pour toi. Le Grinch aussi.</p>
    <form autocomplete="off" @submit.prevent="emit('start')">
      <label for="elf-alias">{{ atelier.profiles.length ? "Choisis ton profil" : "Ton adresse mail de lutin" }}</label>
      <div v-if="atelier.profiles.length" class="field">
        <UserRound :size="17" aria-hidden="true" />
        <select id="elf-alias" v-model="alias" required>
          <option disabled value="">Choisis ton adresse</option>
          <option v-for="[name, email] in atelier.profiles" :key="email" :value="email">{{ name }} · {{ email }}</option>
        </select>
      </div>
      <div v-else class="field"><UserRound :size="17" aria-hidden="true" /><input id="elf-alias" v-model="alias" type="email" placeholder="Ex. biscotte@lutins.test" required maxlength="96" autocomplete="off" autocapitalize="off" spellcheck="false" /></div>
      <label for="elf-code">Ton mot de passe de jeu</label>
      <div class="field">
        <KeyRound :size="17" aria-hidden="true" />
        <input id="elf-code" v-model="secret" :type="visible ? 'text' : 'password'" placeholder="Ex. RennesEnPyjama" aria-describedby="code-hint" required maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" />
        <button type="button" class="eye" :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'" @click="visible = !visible">
          <EyeOff v-if="visible" :size="18" /><Eye v-else :size="18" />
        </button>
      </div>
      <p id="code-hint" class="instruction">Mets un mot de passe dont tu te souviendras !</p>
      <button type="submit" class="primary" :disabled="!alias.trim() || !secret.trim()">Lancer le Reel <ArrowRight :size="19" /></button>
    </form>
  </section>
</template>
