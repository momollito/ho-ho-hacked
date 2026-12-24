import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import gsap from 'gsap'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Remonte en haut de page, place le focus sur le titre, puis joue l’animation d’entrée. */
export function usePanelEntrance(
  root: Ref<HTMLElement | undefined>,
  heading: Ref<HTMLElement | undefined>,
  animate?: () => void,
) {
  let context: gsap.Context | undefined

  onMounted(() => {
    window.scrollTo(0, 0)
    heading.value?.focus({ preventScroll: true })
    if (animate && !prefersReducedMotion()) context = gsap.context(animate, root.value)
  })
  onBeforeUnmount(() => context?.revert())
}
