"use client";

import { useRef, useState } from "react";
import { sileo } from "sileo";
import { Check, Copy, FileUp, LoaderCircle, Upload, X } from "lucide-react";

const MAX = 200 * 1024 * 1024;

type Stage = "idle" | "uploading" | "done" | "error";

interface UploadResult {
  directUrl: string;
  shortUrl: string;
}

/** Toast titles must stay short or the gooey toast overflows the screen. */
function shortName(name: string): string {
  return name.length > 42 ? `${name.slice(0, 39)}…` : name;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function UploadPanel() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);
  const [dragging, setDragging] = useState(false);

  const busy = stage === "uploading";

  function reset() {
    setResult(null);
    setMessage("");
  }

  function clearInput() {
    // Without this, picking the same file again after removing it does
    // not fire onChange and the picker appears to do nothing.
    if (inputRef.current) inputRef.current.value = "";
  }

  function choose(files: FileList | File[] | null | undefined) {
    if (busy || !files || files.length === 0) return;
    const next = files[0];
    reset();
    clearInput();
    if (files.length > 1) {
      sileo.error({ title: "One file at a time", description: "Only the first file was selected" });
    }
    if (next.size === 0) {
      setFile(null);
      setStage("error");
      setMessage("That file is empty");
      sileo.error({ title: "Empty file", description: "Choose a file with content" });
      return;
    }
    if (next.size > MAX) {
      setFile(null);
      setStage("error");
      setMessage("File is larger than the 200 MB limit");
      sileo.error({ title: "File too large", description: "The limit is 200 MB" });
      return;
    }
    setFile(next);
    setStage("idle");
  }

  function removeFile() {
    if (busy) return;
    setFile(null);
    setStage("idle");
    reset();
    clearInput();
  }

  async function startUpload() {
    if (busy) return;
    if (stage === "done") {
      // After success the primary action starts over instead of
      // re-uploading the same file by accident.
      removeFile();
      inputRef.current?.click();
      return;
    }
    if (!file) return;
    setStage("uploading");
    reset();
    const task = (async () => {
      const form = new FormData();
      form.set("file", file, file.name);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      // Platform errors (proxy 413, HTML 502 page) are not JSON — never
      // surface a raw JSON.parse SyntaxError to the user.
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error(data?.error || `Upload failed (HTTP ${res.status})`);
      return data;
    })();
    sileo.promise(task, {
      loading: { title: `Uploading ${shortName(file.name)}` },
      success: { title: "Upload complete", description: "Your link is ready" },
      error: (e) => ({ title: shortName(e instanceof Error ? e.message : "Upload failed"), description: "Check the file and try again" }),
    });
    try {
      const data = await task;
      setResult({
        directUrl: data.directUrl || data.shareUrl || "",
        shortUrl: data.shortUrl || "",
      });
      setStage("done");
      setMessage(data.note || "File is ready to share");
    } catch (e) {
      setStage("error");
      setMessage(e instanceof Error ? e.message : "Upload failed");
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      sileo.success({ title: "Copied to clipboard" });
    } catch {
      // Clipboard API needs a secure context; fall back to execCommand.
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("copy failed");
        sileo.success({ title: "Copied to clipboard" });
      } catch {
        sileo.error({ title: "Copy failed", description: "Select the link and copy it manually" });
      }
    }
  }

  return (
    <div className="upload-card">
      <div
        className={`dropzone${dragging ? " dragging" : ""}${file ? " has-file" : ""}`}
        onDragOver={(e) => { e.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files); }}
      >
        <input ref={inputRef} hidden type="file" aria-label="Choose a file to upload" onChange={(e) => choose(e.target.files)} />
        {file ? (
          <div className="selected-file">
            <span className="icon-tile"><FileUp size={17} strokeWidth={1.8}/></span>
            <div className="selected-text"><strong title={file.name}>{file.name}</strong><span>{formatSize(file.size)}</span></div>
            <button type="button" className="remove-btn" onClick={removeFile} disabled={busy} aria-label="Remove file"><X size={16} strokeWidth={1.5}/></button>
          </div>
        ) : (
          <button type="button" className="drop-content" onClick={() => inputRef.current?.click()}>
            <span className="drop-icon"><Upload size={24} strokeWidth={1.8}/></span>
            <strong>Choose a file or drag it here</strong>
            <span>Up to 200 MB · any file type</span>
          </button>
        )}
      </div>
      <button type="button" className="button primary" onClick={() => void startUpload()} disabled={busy || (!file && stage !== "done")}>
        {busy ? <><LoaderCircle size={16} strokeWidth={1.5} className="spin"/> Uploading</> : stage === "done" ? "Upload another" : "Upload file"}
      </button>
      {message && (
        <div className={`upload-message ${stage === "error" ? "error" : stage === "done" ? "success" : ""}`} role={stage === "error" ? "alert" : "status"}>
          {stage === "done" ? <Check size={16} strokeWidth={1.5}/> : stage === "error" ? <X size={16} strokeWidth={1.5}/> : null}
          <span>{message}</span>
        </div>
      )}
      {(result?.shortUrl || result?.directUrl) && (
        <div className="receipt">
          {result?.shortUrl && (
            <div className="receipt-row">
              <div className="share-text"><span>Short link</span><a href={result.shortUrl} target="_blank" rel="noreferrer">{result.shortUrl}</a></div>
              <button type="button" className="copy-pill" onClick={() => void copy(result.shortUrl)} aria-label="Copy short link"><Copy size={14} strokeWidth={2}/> Copy</button>
            </div>
          )}
          {result?.directUrl && (
            <div className="receipt-row">
              <div className="share-text"><span>Direct link</span><a href={result.directUrl} target="_blank" rel="noreferrer">{result.directUrl}</a></div>
              <button type="button" className="copy-pill" onClick={() => void copy(result.directUrl)} aria-label="Copy direct link"><Copy size={14} strokeWidth={2}/> Copy</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
