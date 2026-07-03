import {
  ArrowLeft,
  ArrowRight,
  ArrowsCounterClockwise,
  Diamond,
  DownloadSimple,
  PersonArmsSpread,
  ShareNetwork,
  SpeakerHigh,
  SpeakerSlash,
} from "@phosphor-icons/react";
import gsap from "gsap";
import {
  lazy,
  Suspense,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ARCHETYPES, QUESTIONS } from "./content/destiny";
import { publicAsset } from "./content/assets";
import type {
  Archetype,
  ArchetypeId,
  ExperienceStage,
} from "./content/types";
import { useRitualAudio } from "./experience/audio";
import { normalizeNickname, validateNickname } from "./experience/nickname";
import { posterFilename, renderPoster } from "./experience/poster";
import { scoreAnswers } from "./experience/scoring";
import { useEffectsTier } from "./visuals/effects";
import { OpeningSequence } from "./visuals/OpeningSequence";

const CelestialScene = lazy(() =>
  import("./visuals/CelestialScene").then((module) => ({
    default: module.CelestialScene,
  })),
);

interface AppProps {
  divinationDuration?: number;
}

const INITIAL_ANSWERS = ["", "", ""];
const WORLD_BACKGROUND = `url("${publicAsset("assets/mohai-star-gate-bg.png")}")`;

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App({ divinationDuration = 3000 }: AppProps) {
  const [opening, setOpening] = useState(true);
  const [stage, setStage] = useState<ExperienceStage>("hero");
  const [nicknameDraft, setNicknameDraft] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameError, setNicknameError] = useState("");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>(INITIAL_ANSWERS);
  const [resultId, setResultId] = useState<ArchetypeId | null>(null);
  const [posterBusy, setPosterBusy] = useState<"save" | "share" | null>(null);
  const [posterMessage, setPosterMessage] = useState("");
  const [effectsTier, setEffectsTier] = useEffectsTier();
  const { enabled: soundEnabled, toggle: toggleSound, play } = useRitualAudio();
  const stageRef = useRef<HTMLDivElement>(null);

  const result = resultId ? ARCHETYPES[resultId] : null;
  const selectedAnswer = answers[questionIndex];
  const accent = result?.accent ?? "#d8b96d";
  const finishOpening = useCallback(() => setOpening(false), []);

  useLayoutEffect(() => {
    if (!stageRef.current || effectsTier === "static") return;
    const context = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { autoAlpha: 0, y: effectsTier === "cinematic" ? 28 : 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: effectsTier === "cinematic" ? 0.82 : 0.36,
          ease: "power3.out",
        },
      );
    }, stageRef);
    return () => context.revert();
  }, [stage, questionIndex, resultId, effectsTier]);

  const progress = useMemo(
    () => ((questionIndex + 1) / QUESTIONS.length) * 100,
    [questionIndex],
  );

  function enterIdentity() {
    play("gate");
    setStage("identity");
  }

  function submitIdentity(event: React.FormEvent) {
    event.preventDefault();
    const validation = validateNickname(nicknameDraft);
    if (!validation.valid) {
      setNicknameError(validation.message);
      return;
    }
    setNickname(normalizeNickname(nicknameDraft));
    setNicknameError("");
    setStage("question");
  }

  function chooseAnswer(answerId: string) {
    play("choice");
    setAnswers((current) =>
      current.map((answer, index) =>
        index === questionIndex ? answerId : answer,
      ),
    );
  }

  function goNext() {
    if (!selectedAnswer) return;
    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex((current) => current + 1);
      return;
    }
    const finalResult = scoreAnswers(answers, nickname);
    setResultId(finalResult);
    setStage("divination");
    play("gate");
    window.setTimeout(() => {
      setStage("result");
      play("reveal");
    }, divinationDuration);
  }

  function goBack() {
    if (questionIndex === 0) {
      setStage("identity");
      return;
    }
    setQuestionIndex((current) => current - 1);
  }

  async function createPoster(mode: "save" | "share") {
    if (!result || posterBusy) return;
    setPosterBusy(mode);
    setPosterMessage("");
    try {
      const blob = await renderPoster({ nickname, archetype: result });
      const filename = posterFilename(nickname, result);
      if (
        mode === "share" &&
        typeof navigator.share === "function" &&
        typeof File === "function"
      ) {
        const file = new File([blob], filename, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `${nickname}的命星 · ${result.name}`,
            text: result.oracle,
            files: [file],
          });
          setPosterMessage("星图已交给你选择的去处。");
          return;
        }
      }
      downloadBlob(blob, filename);
      setPosterMessage(
        mode === "share"
          ? "当前浏览器不支持直接分享，已为你保存海报。"
          : "命星海报已保存。",
      );
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") {
        setPosterMessage(
          error instanceof Error ? error.message : "海报生成失败，请稍后再试。",
        );
      }
    } finally {
      setPosterBusy(null);
    }
  }

  function restart() {
    setStage("hero");
    setNicknameDraft("");
    setNickname("");
    setNicknameError("");
    setQuestionIndex(0);
    setAnswers([...INITIAL_ANSWERS]);
    setResultId(null);
    setPosterMessage("");
  }

  return (
    <main
      className={`app app--${stage}${opening ? " is-opening" : ""}`}
      data-stage={stage}
      style={
        {
          "--world-background-image": WORLD_BACKGROUND,
        } as React.CSSProperties
      }
    >
      <div className="world-background" aria-hidden="true" />
      <Suspense fallback={null}>
        <CelestialScene stage={stage} tier={effectsTier} accent={accent} />
      </Suspense>
      <div className="film-grain" aria-hidden="true" />
      {opening && (
        <OpeningSequence tier={effectsTier} onComplete={finishOpening} />
      )}

      <header className="site-header" inert={opening ? true : undefined}>
        <button className="brand" type="button" onClick={restart} aria-label="返回命星首页">
          <span className="brand__name">命星</span>
          <span className="brand__sub">沉浸式人格探索</span>
        </button>
        <div className="header-actions">
          <button
            className="icon-button"
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "关闭仪式音效" : "开启仪式音效"}
            title={soundEnabled ? "关闭仪式音效" : "开启仪式音效"}
          >
            {soundEnabled ? <SpeakerHigh /> : <SpeakerSlash />}
          </button>
          <span className="header-divider" aria-hidden="true" />
          <button
            className="icon-button"
            type="button"
            onClick={() =>
              setEffectsTier(effectsTier === "cinematic" ? "reduced" : "cinematic")
            }
            aria-label="切换简约动效"
            disabled={effectsTier === "static"}
            title={
              effectsTier === "static"
                ? "当前设备使用静态动效"
                : `当前动效：${effectsTier}`
            }
          >
            <PersonArmsSpread />
          </button>
        </div>
      </header>

      <div
        className="stage-shell"
        ref={stageRef}
        key={`${stage}-${questionIndex}`}
        inert={opening ? true : undefined}
      >
        {stage === "hero" && (
          <section className="hero-stage" aria-labelledby="hero-title">
            <div className="hero-constellation" aria-hidden="true">
              {Object.values(ARCHETYPES).map((archetype) => (
                <img key={archetype.id} src={archetype.emblem} alt="" />
              ))}
            </div>
            <p className="eyebrow">东方幻想 · 人格探索</p>
            <h1 id="hero-title" className="hero-title" aria-label="命星">
              <span>命</span>
              <span>星</span>
            </h1>
            <p className="hero-copy">星河不问来处，只照见此刻的你。</p>
            <button className="primary-cta" type="button" onClick={enterIdentity}>
              <span>踏入星门</span>
              <ArrowRight weight="thin" />
            </button>
            <p className="hero-note">三道星问 · 一封只属于你的命星档案</p>
          </section>
        )}

        {stage === "identity" && (
          <section className="ritual-stage identity-stage" aria-labelledby="identity-title">
            <p className="eyebrow">启卷 · 留名</p>
            <h1 id="identity-title">留下你的称呼</h1>
            <p className="stage-copy">
              它不会被上传或保存，只用于让同一条星路再次回应你。
            </p>
            <form className="identity-form" onSubmit={submitIdentity} noValidate>
              <label htmlFor="nickname">你的称呼</label>
              <input
                id="nickname"
                value={nicknameDraft}
                onChange={(event) => {
                  setNicknameDraft(event.target.value);
                  if (nicknameError) setNicknameError("");
                }}
                autoComplete="off"
                maxLength={32}
                placeholder="例如：长安"
                aria-describedby={nicknameError ? "nickname-error" : "nickname-hint"}
                autoFocus
              />
              <p
                id={nicknameError ? "nickname-error" : "nickname-hint"}
                className={nicknameError ? "form-message form-message--error" : "form-message"}
                aria-live="polite"
              >
                {nicknameError || "一至十二个字，中文、字母与表情均可。"}
              </p>
              <button className="primary-cta primary-cta--compact" type="submit">
                <span>校准星轨</span>
                <ArrowRight weight="thin" />
              </button>
            </form>
          </section>
        )}

        {stage === "question" && (
          <section className="ritual-stage question-stage" aria-labelledby="question-title">
            <div className="question-meta">
              <span>{QUESTIONS[questionIndex].eyebrow}</span>
              <span>{String(questionIndex + 1).padStart(2, "0")} / 03</span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
            <h1 id="question-title">{QUESTIONS[questionIndex].prompt}</h1>
            <p className="stage-copy">不要寻找正确答案。选择第一幅向你亮起的景象。</p>
            <div className="answer-list" role="group" aria-label="星问选项">
              {QUESTIONS[questionIndex].options.map((option, index) => {
                const selected = selectedAnswer === option.id;
                return (
                  <button
                    className={`answer-option${selected ? " is-selected" : ""}`}
                    type="button"
                    key={option.id}
                    onClick={() => chooseAnswer(option.id)}
                    aria-pressed={selected}
                  >
                    <span className="answer-index">0{index + 1}</span>
                    <span className="answer-content">
                      <strong>{option.label}</strong>
                      <small>{option.detail}</small>
                    </span>
                    <Diamond
                      className="answer-mark"
                      weight={selected ? "fill" : "thin"}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <div className="question-actions">
              <button className="text-button" type="button" onClick={goBack}>
                <ArrowLeft />
                <span className="sr-only">
                  {questionIndex === 0 ? "返回称呼" : "返回上一问"}
                </span>
                <span aria-hidden="true">返回上一问</span>
              </button>
              <button
                className="primary-cta primary-cta--compact"
                type="button"
                onClick={goNext}
                disabled={!selectedAnswer}
              >
                <span>{questionIndex === 2 ? "开启演算" : "下一问"}</span>
                <ArrowRight weight="thin" />
              </button>
            </div>
          </section>
        )}

        {stage === "divination" && (
          <section className="divination-stage" aria-live="polite" aria-busy="true">
            <p className="eyebrow">星图演算中</p>
            <h1>墨海正在回应</h1>
            <p>观其所见 · 量其所留 · 照其所行</p>
            <div className="divination-line" aria-hidden="true">
              <span />
            </div>
          </section>
        )}

        {stage === "result" && result && (
          <ResultStage
            nickname={nickname}
            result={result}
            posterBusy={posterBusy}
            posterMessage={posterMessage}
            onPoster={createPoster}
            onRestart={restart}
          />
        )}
      </div>

      <footer className="site-footer" inert={opening ? true : undefined}>
        <span>仅供娱乐与自我探索，不构成现实决策建议</span>
        <span aria-hidden="true">MING XING · 2026</span>
      </footer>
    </main>
  );
}

interface ResultStageProps {
  nickname: string;
  result: Archetype;
  posterBusy: "save" | "share" | null;
  posterMessage: string;
  onPoster: (mode: "save" | "share") => Promise<void>;
  onRestart: () => void;
}

function ResultStage({
  nickname,
  result,
  posterBusy,
  posterMessage,
  onPoster,
  onRestart,
}: ResultStageProps) {
  return (
    <section className="result-stage" style={{ "--result-accent": result.accent } as React.CSSProperties}>
      <div className="result-reveal">
        <div className="emblem-wrap">
          <img src={result.emblem} alt={`${result.name}命星徽记`} />
        </div>
        <div className="result-heading">
          <p className="eyebrow">{result.theme} · 命星已显</p>
          <h1>{result.name}</h1>
          <p className="result-epithet">{result.epithet}</p>
          <p className="result-intro">{nickname}，你的命星已显形。</p>
          <div className="keyword-row" aria-label="命星关键词">
            {result.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="result-reading">
        <article>
          <span>光面 · 天赋</span>
          <h2>你带来的光</h2>
          <p>{result.gift}</p>
        </article>
        <article>
          <span>影面 · 失衡</span>
          <h2>你要留意的潮汐</h2>
          <p>{result.shadow}</p>
        </article>
      </div>

      <blockquote className="oracle">
        <span>当下星谕</span>
        <p>“{result.oracle}”</p>
      </blockquote>

      <div className="action-panel">
        <span>今日一事</span>
        <p>{result.action}</p>
      </div>

      <div className="poster-actions">
        <button
          className="primary-cta primary-cta--compact"
          type="button"
          disabled={posterBusy !== null}
          onClick={() => void onPoster("save")}
        >
          <DownloadSimple />
          <span>{posterBusy === "save" ? "星图绘制中…" : "保存命星海报"}</span>
        </button>
        <button
          className="secondary-cta"
          type="button"
          disabled={posterBusy !== null}
          onClick={() => void onPoster("share")}
        >
          <ShareNetwork />
          <span>{posterBusy === "share" ? "准备分享…" : "分享命星"}</span>
        </button>
        <button className="text-button" type="button" onClick={onRestart}>
          <ArrowsCounterClockwise />
          <span>重新问星</span>
        </button>
      </div>
      <p className="poster-message" aria-live="polite">{posterMessage}</p>
    </section>
  );
}
