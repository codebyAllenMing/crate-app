import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";

interface CompressResult {
  dest: string;
  file_count: number;
  skipped_count: number;
}

type Status =
  | { kind: "idle" }
  | { kind: "compressing" }
  | { kind: "done"; result: CompressResult }
  | { kind: "error"; message: string };

export function DropZone() {
  const [paths, setPaths] = useState<string[]>([]);
  const [outputName, setOutputName] = useState("");
  const [hovering, setHovering] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const suggestedName =
    paths.length === 0
      ? ""
      : paths.length === 1
        ? stripExt(basename(paths[0]))
        : "archive";

  useEffect(() => {
    const unlistenPromise = getCurrentWebview().onDragDropEvent((event) => {
      if (event.payload.type === "over") {
        setHovering(true);
      } else if (event.payload.type === "leave") {
        setHovering(false);
      } else if (event.payload.type === "drop") {
        setHovering(false);
        addPaths(event.payload.paths);
      }
    });
    return () => {
      void unlistenPromise.then((fn) => fn());
    };
  }, []);

  function addPaths(newPaths: string[]) {
    setStatus({ kind: "idle" });
    setPaths((cur) => {
      const seen = new Set(cur);
      const merged = [...cur];
      for (const p of newPaths) {
        if (!seen.has(p)) {
          merged.push(p);
          seen.add(p);
        }
      }
      return merged;
    });
  }

  function removePath(target: string) {
    setPaths((cur) => cur.filter((p) => p !== target));
  }

  function clearAll() {
    setPaths([]);
    setOutputName("");
    setStatus({ kind: "idle" });
  }

  async function compress() {
    if (paths.length === 0) return;
    const trimmed = outputName.trim();
    setStatus({ kind: "compressing" });
    try {
      const result = await invoke<CompressResult>("compress_files", {
        paths,
        name: trimmed || null,
      });
      setStatus({ kind: "done", result });
      setPaths([]);
      setOutputName("");
    } catch (err) {
      setStatus({ kind: "error", message: String(err) });
    }
  }

  const busy = status.kind === "compressing";

  return (
    <main className="min-h-screen p-8 flex flex-col items-center gap-6 bg-neutral-100 dark:bg-neutral-900 dark:text-neutral-100">
      <div
        className={`w-full max-w-2xl rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
          hovering
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
            : "border-neutral-400 dark:border-neutral-600"
        }`}
      >
        <p className="text-xl font-medium">
          {hovering ? "放開來加入清單" : "把檔案或資料夾拖進來"}
        </p>
        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
          會略過 .DS_Store 跟 __MACOSX/
        </p>
      </div>

      {paths.length > 0 && (
        <section className="w-full max-w-2xl">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
              待壓縮 ({paths.length})
            </h2>
            <button
              onClick={clearAll}
              disabled={busy}
              className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-200 disabled:opacity-40"
            >
              清空
            </button>
          </div>
          <ul className="space-y-1.5">
            {paths.map((p) => (
              <li
                key={p}
                className="flex items-center justify-between gap-3 p-2.5 rounded-md bg-white dark:bg-neutral-800 shadow-sm text-sm"
              >
                <span className="truncate font-mono text-neutral-700 dark:text-neutral-300">
                  {basename(p)}
                </span>
                <button
                  onClick={() => removePath(p)}
                  disabled={busy}
                  className="text-neutral-400 hover:text-rose-500 disabled:opacity-40 text-lg leading-none px-1"
                  aria-label="移除"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>

          <label className="mt-3 flex items-center gap-1 px-3 py-2 rounded-md bg-white dark:bg-neutral-800 shadow-sm focus-within:ring-2 focus-within:ring-blue-500">
            <input
              type="text"
              value={outputName}
              onChange={(e) => setOutputName(e.target.value)}
              placeholder={suggestedName}
              disabled={busy}
              className="flex-1 min-w-0 bg-transparent outline-none text-sm font-mono text-neutral-700 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
            />
            <span className="text-sm font-mono text-neutral-400 dark:text-neutral-500">
              .zip
            </span>
          </label>

          <button
            onClick={compress}
            disabled={busy}
            className="mt-3 w-full py-3 rounded-md bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-400 text-white font-medium transition-colors"
          >
            {busy ? "壓縮中…" : `壓縮成 ZIP`}
          </button>
        </section>
      )}

      {status.kind === "done" && (
        <div className="w-full max-w-2xl p-4 rounded-md bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-sm">
          <div className="font-medium text-emerald-700 dark:text-emerald-200">
            ✓ 完成 · {status.result.file_count} 個檔案
            {status.result.skipped_count > 0 &&
              ` · 略過 ${status.result.skipped_count}`}
          </div>
          <div className="mt-1 font-mono text-xs text-emerald-700/80 dark:text-emerald-300/80 break-all">
            {status.result.dest}
          </div>
        </div>
      )}

      {status.kind === "error" && (
        <div className="w-full max-w-2xl p-4 rounded-md bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-sm">
          <div className="font-medium text-rose-700 dark:text-rose-200">
            ✗ 失敗
          </div>
          <div className="mt-1 text-xs text-rose-700/80 dark:text-rose-300/80 break-words">
            {status.message}
          </div>
        </div>
      )}
    </main>
  );
}

function basename(path: string): string {
  const parts = path.split(/[\\/]/);
  return parts[parts.length - 1] || path;
}

function stripExt(name: string): string {
  const dot = name.lastIndexOf(".");
  // 不剝 dotfile 的前綴 (e.g. .gitignore)
  if (dot <= 0) return name;
  return name.slice(0, dot);
}
