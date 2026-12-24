import { ref } from 'vue'

export type PwnedStatus = 'idle' | 'loading' | 'done' | 'error'

async function sha1Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase()
}

/** Cherche le suffixe dans la réponse « SUFFIXE:COMPTE » de l’API ; 0 si absent. */
function matchCount(body: string, suffix: string): number {
  for (const line of body.split('\n')) {
    const [lineSuffix, lineCount] = line.trim().split(':')
    if (lineSuffix === suffix) return Number(lineCount) || 0
  }
  return 0
}

/**
 * Compte, via Have I Been Pwned Pwned Passwords, combien de fois un mot de passe
 * est apparu dans des fuites — par k-anonymat : on n’envoie que les 5 premiers
 * caractères de son empreinte SHA-1, jamais le mot de passe lui-même.
 */
export function usePwnedCount() {
  const status = ref<PwnedStatus>('idle')
  const count = ref(0)

  async function check(password: string) {
    status.value = 'loading'
    try {
      const hash = await sha1Hex(password)
      const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      count.value = matchCount(await response.text(), hash.slice(5))
      status.value = 'done'
    } catch {
      status.value = 'error'
    }
  }

  return { status, count, check }
}
