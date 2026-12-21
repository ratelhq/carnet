import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '../data/book'

const CAN_SPEAK =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

export interface Speech {
  canSpeak: boolean
  /** key of the button currently speaking, or null */
  speaking: string | null
  speak: (key: string, text: string, lang: Lang, rate: number) => void
  stop: () => void
}

/** The prototype's speak button: one utterance at a time, click again to stop. */
export function useSpeech(): Speech {
  const [speaking, setSpeaking] = useState<string | null>(null)
  const token = useRef(0)

  useEffect(() => {
    if (!CAN_SPEAK) return
    try { window.speechSynthesis.getVoices() } catch { /* voices arrive on their own */ }
  }, [])

  const stop = useCallback(() => {
    token.current++
    if (CAN_SPEAK) { try { window.speechSynthesis.cancel() } catch { /* nothing playing */ } }
    setSpeaking(null)
  }, [])

  const speak = useCallback(
    (key: string, text: string, lang: Lang, rate: number) => {
      if (!CAN_SPEAK) return
      const synth = window.speechSynthesis
      if (speaking === key) {
        token.current++
        synth.cancel()
        setSpeaking(null)
        return
      }
      token.current++
      synth.cancel()

      const tag = lang === 'fr' ? 'fr-FR' : 'en-GB'
      const u = new SpeechSynthesisUtterance(text)
      u.lang = tag
      u.rate = rate
      const voices = synth.getVoices()
      const v =
        voices.filter((x) => x.lang.replace('_', '-') === tag)[0] ||
        voices.filter((x) => x.lang.slice(0, 2) === lang)[0]
      if (v) u.voice = v

      const mine = token.current
      setSpeaking(key)
      const done = () => {
        if (token.current === mine) setSpeaking(null)
      }
      u.onend = done
      u.onerror = done
      synth.speak(u)
    },
    [speaking],
  )

  return { canSpeak: CAN_SPEAK, speaking, speak, stop }
}
