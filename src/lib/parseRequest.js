import { MAX_COUNT, MIN_COUNT } from "./geminiCore.js";

const TRIGGER = /make a quiz\b([\s\S]*)$/i;
// Optional "20", "hard" or "20hard" typed right before "Make a quiz"
const MODIFIERS = /(?:^|\s)(\d{1,4})?\s*(easy|medium|hard)?\s*$/i;

// Checks that a message contains "Make a quiz" followed by a topic.
// When a PDF is attached, the topic is optional.
// Returns { status, topic?, count?, difficulty?, text? } where status is
// "ok" | "unknown" | "no-topic" | "bad-count" and text is the request without the modifiers.
export function parseRequest(text, { hasDocument = false } = {}) {
  const match = text.match(TRIGGER);
  if (!match) return { status: "unknown" };

  const prefix = text.slice(0, match.index);
  const mods = prefix.match(MODIFIERS);
  const hasMods = Boolean(mods && (mods[1] || mods[2]));

  let count;
  let difficulty;
  let cleaned = text.trim();

  if (hasMods) {
    if (mods[1]) {
      count = parseInt(mods[1], 10);
      if (count < MIN_COUNT || count > MAX_COUNT) return { status: "bad-count" };
    }
    if (mods[2]) difficulty = mods[2].toLowerCase();

    const before = prefix.slice(0, mods.index).trimEnd();
    cleaned = ((before ? before + " " : "") + text.slice(match.index)).trim();
  }

  const topic = match[1]
    .replace(/^[\s:,.-]+/, "")
    .replace(/^(on|about|for|regarding|of)\b[\s:,.-]*/i, "")
    .trim();

  if (!topic && !hasDocument) return { status: "no-topic" };
  return { status: "ok", topic: topic || "the attached PDF", count, difficulty, text: cleaned };
}

export const LOCAL_REPLIES = {
  unknown:
    'Unknown command. Say "Make a quiz" followed by a topic to create a quiz, for example: "Make a quiz on photosynthesis". A PDF can also be attached first.',
  "no-topic":
    'A topic is missing. Add one after "Make a quiz", or attach a PDF first. Example: "Make a quiz on photosynthesis".',
  "bad-count": `The number of items must be between ${MIN_COUNT} and ${MAX_COUNT}, for example: "20hard Make a quiz on photosynthesis".`,
};