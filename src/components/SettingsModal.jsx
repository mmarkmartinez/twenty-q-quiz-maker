import { useState } from "react";
import Modal from "./Modal.jsx";
import { COUNT_OPTIONS, DEFAULT_COUNT, DEFAULT_DIFFICULTY, DIFFICULTIES } from "../lib/geminiCore.js";
import { GEMINI } from "../lib/generateQuiz.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function SettingsModal({ settings, onSave, onClose }) {
  const [draft, setDraft] = useState(settings);
  const usingCustom = Boolean(settings.customKey);
  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    onSave({ ...draft, customKey: draft.customKey.trim() });
  };

  return (
    <Modal title="Settings" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="status-row">
          <span>
            <strong>{GEMINI.label}</strong>
            <small>Quizzes are generated on the server</small>
          </span>
          <span className={`pill ${usingCustom ? "warn-soft" : "ok"}`}>
            {usingCustom ? "Custom key active" : "Server default key"}
          </span>
        </div>

        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="item-count">
              Items per quiz
            </label>
            <select
              id="item-count"
              className="text-input"
              value={draft.count}
              onChange={(e) => update({ count: Number(e.target.value) })}
            >
              {COUNT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}
                  {n === DEFAULT_COUNT ? " (default)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="field-label">Difficulty</span>
            <div className="segmented" role="radiogroup" aria-label="Difficulty">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={draft.difficulty === d}
                  className={draft.difficulty === d ? "active" : ""}
                  onClick={() => update({ difficulty: d })}
                  title={d === DEFAULT_DIFFICULTY ? "Default" : undefined}
                >
                  {cap(d)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="note">
          Both can be overridden in chat, for example <b>20hard Make a quiz on [topic]</b>.
        </p>

        <details className="advanced" open={usingCustom}>
          <summary>Advanced</summary>
          <label className="field-label" htmlFor="custom-key">
            Custom Gemini API key
          </label>
          <input
            id="custom-key"
            className="text-input"
            type="password"
            autoComplete="off"
            placeholder="AIza..."
            value={draft.customKey}
            onChange={(e) => update({ customKey: e.target.value })}
          />
          <p className="note">
            Overrides the server default key. Stored only in this browser and sent with each quiz request.{" "}
            <a href={GEMINI.keyUrl} target="_blank" rel="noreferrer">
              Get a Gemini key
            </a>
          </p>
          {draft.customKey && (
            <button type="button" className="ghost small" onClick={() => update({ customKey: "" })}>
              Clear custom key
            </button>
          )}
        </details>

        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary">
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}