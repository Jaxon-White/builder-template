"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { buildPrompt, chatGptUrl, claudeUrl } from "@/lib/ai-places";
import { STATE_NAMES } from "@/lib/types";

const noSubscribe = () => () => {};

/** ZIP and state in, a ready-made prompt out, opened in the leader's own AI (spec 010). */
export function AiFinder() {
  const [zip, setZip] = useState("");
  const [state, setState] = useState("");
  const [copied, setCopied] = useState(false);
  // The return link points back at whichever site this is (live, preview or local).
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");

  const ready = /^\d{5}$/.test(zip) && Boolean(state) && Boolean(origin);
  const prompt = ready ? buildPrompt(zip, state, origin) : "";

  async function copy() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const field =
    "min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base outline-none focus:border-primary";
  const aiButton =
    "flex min-h-12 items-center justify-center rounded-xl px-3 text-center text-sm font-semibold";

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Find places with your own AI</h2>
        <p className="text-sm text-muted">
          We&apos;ll write the search for you. Your AI looks up places near the ZIP code, then gives you
          a link that adds them here. Only the ZIP code and state go into the search, nothing about the
          person you&apos;re helping.
        </p>
      </div>

      <div className="grid grid-cols-[7rem_1fr] gap-2">
        <label className="space-y-1 text-sm font-medium text-muted">
          ZIP code
          <input
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
            className={field}
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-muted">
          State
          <select value={state} onChange={(e) => setState(e.target.value)} className={field}>
            <option value="">Pick a state</option>
            {Object.entries(STATE_NAMES)
              .sort((a, b) => a[1].localeCompare(b[1]))
              .map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
          </select>
        </label>
      </div>

      {ready ? (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <a
              href={chatGptUrl(prompt)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${aiButton} bg-primary text-white hover:bg-primary-hover`}
            >
              Search with ChatGPT
            </a>
            <a
              href={claudeUrl(prompt)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${aiButton} bg-primary text-white hover:bg-primary-hover`}
            >
              Search with Claude
            </a>
          </div>
          <button
            type="button"
            onClick={copy}
            className={`${aiButton} w-full border border-border hover:border-primary`}
          >
            {copied ? "Copied. Paste it into any AI." : "Copy the search for another AI"}
          </button>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
            <li>The AI opens with the search typed in. Press Enter (sign in if asked).</li>
            <li>Wait for it to finish. It can take a few minutes.</li>
            <li>
              Tap the link at the end of its answer. If the link doesn&apos;t work,{" "}
              <Link href="/my-places/import" className="font-medium text-primary underline">
                paste its answer here
              </Link>
              .
            </li>
          </ol>
        </div>
      ) : (
        <p className="text-sm text-muted">Enter a 5-digit ZIP code and pick a state to start.</p>
      )}
    </section>
  );
}
