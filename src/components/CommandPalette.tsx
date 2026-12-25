import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Tool, ToolArgs } from "../tools";

type Row = { id: string; label: string; sub?: string; tool: Tool; args: ToolArgs };
type Result = { title: string; text: string };
type Props = { tools: Tool[]; open: boolean; onClose: () => void };

// Tools whose schema has one enum parameter expand into a row per value, so
// "open_social" becomes "LinkedIn", "GitHub" and so on. Picking a tool and
// then picking an argument is two steps; this is one.
function expand(tool: Tool): Row[] {
  const [param, ...others] = Object.entries(tool.inputSchema.properties);
  if (!param || others.length) {
    return [{ id: tool.name, label: tool.title, tool, args: {} }];
  }
  const [key, { enum: values }] = param;
  return values.map((value) => ({
    id: `${tool.name}:${value}`,
    label: value,
    sub: tool.title,
    tool,
    args: { [key]: value },
  }));
}

const GROUPS = [
  { kind: "read", label: "Read" },
  { kind: "act", label: "Do" },
] as const;

export default function CommandPalette({ tools, open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const rows = useMemo(() => tools.flatMap(expand), [tools]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.label, r.sub, r.tool.name, r.tool.description]
        .some((v) => v?.toLowerCase().includes(q)),
    );
  }, [rows, query]);

  // Flat list for keyboard nav, grouped for display.
  const grouped = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        rows: matches.filter((r) => r.tool.kind === g.kind),
      })).filter((g) => g.rows.length),
    [matches],
  );
  const ordered = useMemo(() => grouped.flatMap((g) => g.rows), [grouped]);

  const close = useCallback(() => {
    onClose();
    setQuery("");
    setActive(0);
    setResult(null);
  }, [onClose]);

  const run = useCallback(
    async (row: Row | undefined) => {
      if (!row || busy) return;
      setBusy(true);
      try {
        const text = await row.tool.run(row.args);
        // Reads return something worth showing. Actions navigate or open a tab.
        if (row.tool.kind === "read") {
          setResult({ title: row.tool.title, text });
        } else {
          close();
        }
      } catch (e) {
        setResult({ title: "Error", text: String(e) });
      } finally {
        setBusy(false);
      }
    },
    [busy, close],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (result) setResult(null);
        else close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => (i + 1) % Math.max(ordered.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => (i - 1 + ordered.length) % Math.max(ordered.length, 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        void run(ordered[active]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, ordered, active, run, close, result]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => setActive(0), [query]);

  // Keep the highlighted row in view when navigating with the keyboard.
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  return (
    <div className="cmdk-backdrop" onPointerDown={close} role="presentation">
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {result ? (
          <>
            <div className="cmdk-result-head">
              <button type="button" className="cmdk-back" onClick={() => setResult(null)}>
                ← Back
              </button>
              <span className="cmdk-result-title">{result.title}</span>
            </div>
            <pre className="cmdk-result">{result.text}</pre>
          </>
        ) : (
          <>
            <div className="cmdk-input-wrap">
              <input
                ref={inputRef}
                className="cmdk-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search commands…"
                aria-label="Search commands"
                autoComplete="off"
                spellCheck="false"
              />
            </div>

            <div className="cmdk-list" ref={listRef} role="listbox">
              {ordered.length === 0 && (
                <p className="cmdk-empty">Nothing matches “{query}”</p>
              )}
              {grouped.map((group) => (
                <div key={group.kind} className="cmdk-group">
                  <div className="cmdk-group-label">{group.label}</div>
                  {group.rows.map((row) => {
                    const index = ordered.indexOf(row);
                    const isActive = index === active;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        data-active={isActive}
                        className={`cmdk-row${isActive ? " is-active" : ""}`}
                        onPointerEnter={() => setActive(index)}
                        onClick={() => void run(row)}
                        role="option"
                        aria-selected={isActive}
                      >
                        <span className="cmdk-label">{row.label}</span>
                        {row.sub && <span className="cmdk-sub">{row.sub}</span>}
                        <span className="cmdk-enter" aria-hidden="true">↵</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        )}

        <div className="cmdk-foot">
          <kbd>↑↓</kbd>
          <kbd>↵</kbd>
          <kbd>esc</kbd>
          <span className="cmdk-foot-note">
            {tools.length} tools — the same list an AI agent gets
          </span>
        </div>
      </div>
    </div>
  );
}
