import { useEffect } from 'react'

/**
 * Reveal-on-scroll motion. The classes are added by this hook only, so a page
 * without JS (or with reduced motion) renders fully visible and unanimated.
 */
const REVEAL_SELECTOR = [
  '.hero-copy > *',
  '.profile-panel',
  '.section-header',
  '.about-copy',
  '.info-panel',
  '.skill-card',
  '.soft-skills-block',
  '.timeline-item',
  '.education-card',
  '.project-card',
  '.service-card',
  '.cert-card',
  '.vol-card',
  '.achievement-item',
  '.contact-info',
  '.contact-box',
  '.detail-hero',
  '.detail-section',
  '.detail-nav',
].join(',')

const STAGGER_MS = 55
const MAX_STAGGER_STEPS = 5
const SETTLE_MS = 1100

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function useRevealMotion() {
  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      return
    }

    const root = document.documentElement
    root.classList.add('motion-ready')

    const settleTimers: number[] = []

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return
          }

          const element = entry.target as HTMLElement
          element.classList.add('is-revealed')
          observer.unobserve(element)

          settleTimers.push(
            window.setTimeout(() => {
              element.classList.remove('reveal')
              element.style.removeProperty('--reveal-delay')
            }, SETTLE_MS),
          )
        })
      },
      { threshold: 0.06, rootMargin: '0px 0px -6% 0px' },
    )

    const register = (element: HTMLElement) => {
      if (element.dataset.motion) {
        return
      }

      element.dataset.motion = 'pending'

      const siblings = element.parentElement
        ? Array.from(element.parentElement.children).filter((child) =>
            child.matches(REVEAL_SELECTOR),
          )
        : []
      const position = Math.max(0, siblings.indexOf(element))
      const delay = Math.min(position, MAX_STAGGER_STEPS) * STAGGER_MS

      element.style.setProperty('--reveal-delay', `${delay}ms`)
      element.classList.add('reveal')
      observer.observe(element)
    }

    const scan = () => {
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(register)
    }

    scan()

    // filtering the project grid and route changes both mount new nodes
    const mutationObserver = new MutationObserver(() => {
      window.requestAnimationFrame(scan)
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    return () => {
      settleTimers.forEach((timer) => window.clearTimeout(timer))
      mutationObserver.disconnect()
      observer.disconnect()
      root.classList.remove('motion-ready')
      document.querySelectorAll<HTMLElement>('[data-motion]').forEach((element) => {
        delete element.dataset.motion
        element.classList.remove('reveal', 'is-revealed')
        element.style.removeProperty('--reveal-delay')
      })
    }
  }, [])
}
