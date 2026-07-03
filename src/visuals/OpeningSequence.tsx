import gsap from "gsap";
import {
  type CSSProperties,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import { ARCHETYPES } from "../content/destiny";
import type { EffectsTier } from "../content/types";

interface OpeningSequenceProps {
  tier: EffectsTier;
  onComplete: () => void;
}

const OPENING_OMENS = ["观其所观", "量其所留", "照其所行"];
const METEOR_COUNT = 9;

export function OpeningSequence({
  tier,
  onComplete,
}: OpeningSequenceProps) {
  const rootRef = useRef<HTMLElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useLayoutEffect(() => {
    if (tier === "static") {
      finish();
      return;
    }

    const root = rootRef.current;
    if (!root) return;
    skipRef.current?.focus();

    const pace = tier === "reduced" ? 0.74 : 1;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finish,
      });
      timelineRef.current = timeline;

      timeline
        .fromTo(
          ".opening-sequence__background",
          {
            autoAlpha: 0.12,
            scale: 1.32,
            filter: "brightness(0.12) saturate(0.45) blur(8px)",
          },
          {
            autoAlpha: 1,
            scale: 1.03,
            filter: "brightness(0.82) saturate(1.05) blur(0px)",
            duration: 4.6 * pace,
          },
          0,
        )
        .fromTo(
          ".opening-sequence__core",
          { autoAlpha: 0, scale: 0.06 },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 1.1 * pace,
            ease: "expo.out",
          },
          0.35 * pace,
        )
        .fromTo(
          ".opening-sequence__meteor",
          { autoAlpha: 0, x: 180, y: -120, scaleX: 0.25 },
          {
            keyframes: [
              { autoAlpha: 0.9, duration: 0.18 * pace },
              { autoAlpha: 0, duration: 0.82 * pace },
            ],
            x: -420,
            y: 260,
            scaleX: 1,
            duration: 1.15 * pace,
            stagger: 0.12 * pace,
            ease: "power2.in",
          },
          0.55 * pace,
        )
        .fromTo(
          ".opening-sequence__omen",
          { autoAlpha: 0, x: -26, filter: "blur(7px)" },
          {
            autoAlpha: 0.76,
            x: 0,
            filter: "blur(0px)",
            duration: 0.75 * pace,
            stagger: 0.5 * pace,
          },
          1.15 * pace,
        )
        .fromTo(
          ".opening-sequence__rings",
          { autoAlpha: 0, scale: 0.18, rotate: -128 },
          {
            autoAlpha: 0.85,
            scale: 1,
            rotate: 0,
            duration: 1.9 * pace,
            ease: "power4.out",
          },
          1.3 * pace,
        )
        .fromTo(
          ".opening-sequence__emblem",
          { autoAlpha: 0, scale: 0.18, filter: "blur(10px)" },
          {
            autoAlpha: 0.82,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.68 * pace,
            stagger: 0.34 * pace,
            ease: "back.out(1.9)",
          },
          2.15 * pace,
        )
        .fromTo(
          ".opening-sequence__connection",
          { autoAlpha: 0, scaleX: 0 },
          {
            autoAlpha: 0.65,
            scaleX: 1,
            duration: 0.72 * pace,
            stagger: 0.34 * pace,
            ease: "expo.out",
          },
          2.3 * pace,
        )
        .fromTo(
          ".opening-sequence__activation-ring",
          { autoAlpha: 0, scale: 0.45 },
          {
            keyframes: [
              { autoAlpha: 0.9, scale: 1, duration: 0.28 * pace },
              { autoAlpha: 0, scale: 1.9, duration: 0.62 * pace },
            ],
            stagger: 0.34 * pace,
          },
          2.15 * pace,
        )
        .to(
          ".opening-sequence__emblem-field",
          {
            rotate: 42,
            duration: 6.7 * pace,
            ease: "none",
          },
          1.9 * pace,
        )
        .to(
          ".opening-sequence__omens",
          {
            autoAlpha: 0,
            x: -18,
            duration: 0.65 * pace,
            ease: "power2.in",
          },
          4.45 * pace,
        )
        .to(
          ".opening-sequence__ink--left",
          { xPercent: -108, duration: 1.45 * pace, ease: "power4.inOut" },
          4.5 * pace,
        )
        .to(
          ".opening-sequence__ink--right",
          { xPercent: 108, duration: 1.45 * pace, ease: "power4.inOut" },
          4.5 * pace,
        )
        .fromTo(
          ".opening-sequence__gate-flare",
          { autoAlpha: 0, scaleY: 0.04 },
          {
            autoAlpha: 0.92,
            scaleY: 1,
            duration: 1.35 * pace,
            ease: "expo.out",
          },
          4.95 * pace,
        )
        .fromTo(
          ".opening-sequence__kicker",
          { autoAlpha: 0, y: 18, letterSpacing: "0.78em" },
          {
            autoAlpha: 1,
            y: 0,
            letterSpacing: "0.42em",
            duration: 0.75 * pace,
          },
          5.2 * pace,
        )
        .fromTo(
          ".opening-sequence__title span",
          { autoAlpha: 0, y: 74, rotateX: -68 },
          {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 0.95 * pace,
            stagger: 0.16 * pace,
            ease: "expo.out",
          },
          5.45 * pace,
        )
        .fromTo(
          ".opening-sequence__tagline",
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 0.78, y: 0, duration: 0.8 * pace },
          6.15 * pace,
        )
        .fromTo(
          ".opening-sequence__seal",
          { autoAlpha: 0, scale: 3.2, rotate: -22 },
          {
            autoAlpha: 0.92,
            scale: 1,
            rotate: -7,
            duration: 0.5 * pace,
            ease: "back.out(2.8)",
          },
          6.65 * pace,
        )
        .fromTo(
          ".opening-sequence__ink-wave",
          { autoAlpha: 0.7, scale: 0.12 },
          {
            autoAlpha: 0,
            scale: 4.6,
            duration: 1.35 * pace,
            ease: "expo.out",
          },
          7.05 * pace,
        )
        .to(
          ".opening-sequence__rings",
          {
            rotate: 34,
            scale: 1.08,
            duration: 4.9 * pace,
            ease: "sine.inOut",
          },
          3.35 * pace,
        )
        .to(
          ".opening-sequence__core",
          {
            scale: 2.9,
            autoAlpha: 0.95,
            duration: 0.72 * pace,
            ease: "power3.in",
          },
          8.1 * pace,
        )
        .to(
          root,
          {
            autoAlpha: 0,
            duration: 0.95 * pace,
            ease: "power2.inOut",
          },
          8.72 * pace,
        );
    }, root);

    return () => {
      timelineRef.current?.kill();
      context.revert();
    };
  }, [finish, tier]);

  function skipOpening() {
    const root = rootRef.current;
    timelineRef.current?.kill();
    if (!root) {
      finish();
      return;
    }
    gsap.to(root, {
      autoAlpha: 0,
      duration: 0.28,
      ease: "power2.out",
      onComplete: finish,
    });
  }

  return (
    <section
      className="opening-sequence"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="命星开场"
    >
      <div className="opening-sequence__background" aria-hidden="true" />
      <div className="opening-sequence__meteors" aria-hidden="true">
        {Array.from({ length: METEOR_COUNT }, (_, index) => (
          <span
            className="opening-sequence__meteor"
            key={index}
            style={
              {
                top: `${6 + ((index * 13) % 56)}%`,
                left: `${58 + ((index * 9) % 38)}%`,
                "--meteor-length": `${90 + (index % 4) * 34}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div
        className="opening-sequence__gate-flare"
        aria-hidden="true"
      />
      <div
        className="opening-sequence__ink opening-sequence__ink--left"
        aria-hidden="true"
      />
      <div
        className="opening-sequence__ink opening-sequence__ink--right"
        aria-hidden="true"
      />

      <div className="opening-sequence__omens" aria-hidden="true">
        {OPENING_OMENS.map((omen, index) => (
          <span className="opening-sequence__omen" key={omen}>
            <small>星序 · {index + 1}</small>
            {omen}
          </span>
        ))}
      </div>

      <div className="opening-sequence__celestial" aria-hidden="true">
        <div className="opening-sequence__ink-wave" />
        <div className="opening-sequence__core" />
        <div className="opening-sequence__rings">
          <span />
          <span />
          <span />
        </div>
        <div className="opening-sequence__connections">
          {Object.values(ARCHETYPES).map((archetype, index) => (
            <span
              className="opening-sequence__connection"
              key={archetype.id}
              style={
                {
                  "--connection-angle": `${index * 60}deg`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="opening-sequence__emblem-field">
          {Object.values(ARCHETYPES).map((archetype, index) => (
            <span
              className="opening-sequence__emblem-orbit"
              key={archetype.id}
              style={
                {
                  "--orbit-angle": `${index * 60}deg`,
                  "--orbit-counter-angle": `${index * -60}deg`,
                } as CSSProperties
              }
            >
              <i className="opening-sequence__activation-ring" />
              <img
                className="opening-sequence__emblem"
                src={archetype.emblem}
                alt=""
              />
            </span>
          ))}
        </div>
      </div>

      <div className="opening-sequence__lockup" aria-live="polite">
        <p className="opening-sequence__kicker">墨海启门 · 万星归位</p>
        <h1 className="opening-sequence__title" aria-label="命星">
          <span>命</span>
          <span>星</span>
        </h1>
        <p className="opening-sequence__tagline">
          一念入星河，照见此刻的你
        </p>
        <span className="opening-sequence__seal" aria-hidden="true">
          启
        </span>
      </div>

      <button
        ref={skipRef}
        className="opening-sequence__skip"
        type="button"
        onClick={skipOpening}
      >
        跳过开场
        <span aria-hidden="true">↗</span>
      </button>
      <span className="opening-sequence__chapter" aria-hidden="true">
        MING XING · CHAPTER Ⅰ
      </span>
    </section>
  );
}
