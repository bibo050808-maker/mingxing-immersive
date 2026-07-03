import { useCallback, useRef, useState } from "react";

type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

export function useRitualAudio() {
  const [enabled, setEnabled] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (contextRef.current) return contextRef.current;
    const Context =
      window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
    if (!Context) return null;
    contextRef.current = new Context();
    return contextRef.current;
  }, []);

  const play = useCallback(
    (kind: "choice" | "gate" | "reveal") => {
      if (!enabled) return;
      try {
        const context = getContext();
        if (!context) return;
        if (context.state === "suspended") void context.resume();
        const now = context.currentTime;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(
          kind === "reveal" ? 0.18 : 0.08,
          now + 0.02,
        );
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          now + (kind === "reveal" ? 1.8 : 0.6),
        );
        gain.connect(context.destination);

        const frequencies =
          kind === "reveal" ? [110, 220, 329.63] : kind === "gate" ? [146.83, 220] : [392];
        frequencies.forEach((frequency, index) => {
          const oscillator = context.createOscillator();
          oscillator.type = index === 0 ? "sine" : "triangle";
          oscillator.frequency.setValueAtTime(frequency, now);
          oscillator.detune.setValueAtTime(index * 7, now);
          oscillator.connect(gain);
          oscillator.start(now + index * 0.04);
          oscillator.stop(now + (kind === "reveal" ? 1.9 : 0.7));
        });
      } catch {
        // Sound is an optional layer; visual flow must never be interrupted.
      }
    },
    [enabled, getContext],
  );

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      if (next) {
        try {
          void getContext()?.resume();
        } catch {
          // Unsupported audio silently remains optional.
        }
      }
      return next;
    });
  }, [getContext]);

  return { enabled, toggle, play };
}
