"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { intakeToQuery } from "@/lib/intake";
import {
  AREAS,
  HOUSEHOLD_LABELS,
  NEED_LABELS,
  SITUATION_LABELS,
  areaOf,
  nextQuestion,
  openAreas,
  questionsFor,
  toIntake,
  type Answer,
  type AnswerRecord,
} from "@/lib/questions";
import type { Category, IntakeAnswers, Situation } from "@/lib/types";

// The "20 Questions" intake (spec 009): one broad question per area, follow-ups only after a yes.

export function IntakeForm({ offered }: { offered: Category[] }) {
  const router = useRouter();
  const [record, setRecord] = useState<AnswerRecord>({});
  // Question ids in the order answered, so Back can undo them one at a time.
  const [history, setHistory] = useState<string[]>([]);

  const question = nextQuestion(record, offered);
  const areas = AREAS.filter((a) => questionsFor(offered).some((q) => q.area === a.id));

  function answer(a: Answer) {
    if (!question) return;
    setRecord({ ...record, [question.id]: a });
    setHistory([...history, question.id]);
  }

  function back() {
    const last = history.at(-1);
    if (!last) return;
    const rest = { ...record };
    delete rest[last];
    setRecord(rest);
    setHistory(history.slice(0, -1));
  }

  const areaIndex = question ? areas.findIndex((a) => a.id === question.area) : areas.length;

  return (
    <div className="flex min-h-[70vh] flex-col">
      <div className="mb-2 flex gap-1.5" aria-hidden>
        {areas.map((a, i) => (
          <div key={a.id} className={`h-1.5 flex-1 rounded-full ${i <= areaIndex ? "bg-primary" : "bg-border"}`} />
        ))}
      </div>
      <p className="mb-6 text-sm text-muted">
        {question ? `Part ${areaIndex + 1} of ${areas.length}: ${areaOf(question).label}` : "Almost done"}
      </p>

      <div className="flex-1">
        {question ? (
          <fieldset key={question.id} className="space-y-4">
            <legend className="space-y-2">
              {history.length === 0 && (
                <span className="block text-sm text-muted">
                  Read each question to them. They can skip any question.
                </span>
              )}
              <span className="block text-2xl font-semibold leading-snug">{question.text}</span>
            </legend>
            <div className="space-y-2.5 pt-2">
              {(question.options ?? [
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ]).map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => answer(o.value)}
                  className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-border bg-surface px-4 text-lg font-semibold hover:border-primary"
                >
                  {o.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => answer("skip")}
                className="flex min-h-12 w-full items-center justify-center rounded-2xl px-4 text-base font-medium text-muted underline underline-offset-2"
              >
                Skip
              </button>
            </div>
          </fieldset>
        ) : (
          <Summary record={record} offered={offered} onDone={(a) => router.push(`/matches?${intakeToQuery(a)}`)} />
        )}
      </div>

      {history.length > 0 && (
        <div className="sticky bottom-0 -mx-4 mt-6 bg-background px-4 py-3">
          <button
            type="button"
            onClick={back}
            className="min-h-14 rounded-2xl border border-border bg-surface px-5 font-medium"
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}

/** "Here's what we heard": everything found, each can be unchecked, plus needs to pick from. */
function Summary({
  record,
  offered,
  onDone,
}: {
  record: AnswerRecord;
  offered: Category[];
  onDone: (a: IntakeAnswers) => void;
}) {
  const found = toIntake(record);
  const [needs, setNeeds] = useState<Category[]>(found.needs);
  const [situations, setSituations] = useState<Situation[]>(found.situations);

  const nothingFound = found.needs.length === 0 && found.situations.length === 0;
  // Needs to pick from: an area they said yes to with nothing specific yet, or all if nothing came up.
  const suggested = (
    nothingFound ? offered : openAreas(record, offered).flatMap((a) => a.needs.filter((n) => offered.includes(n)))
  ).filter((n) => !found.needs.includes(n));

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const household =
    found.household === "kids" && record["with-partner"] === "yes"
      ? "With children and a partner or spouse"
      : found.household && HOUSEHOLD_LABELS[found.household];
  const about = [household,found.gender === "man" ? "Man" : found.gender === "woman" ? "Woman" : null].filter(Boolean);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold leading-snug">Here&apos;s what we heard</h1>
        <p className="text-sm text-muted">Read it back to them. Uncheck anything that isn&apos;t right.</p>
      </div>

      {(found.needs.length > 0 || found.situations.length > 0) && (
        <div className="space-y-2.5">
          {found.needs.map((n) => (
            <Check key={n} label={NEED_LABELS[n]} checked={needs.includes(n)} onClick={() => setNeeds(toggle(needs, n))} />
          ))}
          {found.situations.map((s) => (
            <Check
              key={s}
              label={SITUATION_LABELS[s]}
              checked={situations.includes(s)}
              onClick={() => setSituations(toggle(situations, s))}
            />
          ))}
        </div>
      )}

      {about.length > 0 && <p className="text-sm text-muted">{about.join(" · ")}</p>}

      {suggested.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-base font-medium">
            {nothingFound ? "Nothing came up. What do they need?" : "Anything else here they need?"}
          </p>
          {suggested.map((n) => (
            <Check key={n} label={NEED_LABELS[n]} checked={needs.includes(n)} onClick={() => setNeeds(toggle(needs, n))} />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => onDone({ ...found, needs, situations })}
        className="min-h-14 w-full rounded-2xl bg-primary px-6 text-lg font-semibold text-white hover:bg-primary-hover"
      >
        Show who can help
      </button>
    </div>
  );
}

function Check({ label, checked, onClick }: { label: string; checked: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 text-left text-base font-medium transition-colors ${
        checked ? "border-primary bg-primary-soft" : "border-border bg-surface hover:border-muted"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 text-sm text-white ${
          checked ? "border-primary bg-primary" : "border-muted"
        }`}
      >
        {checked && "✓"}
      </span>
      {label}
    </button>
  );
}
