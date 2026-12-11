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

  function choose(next: File | null) {
    if (!next) return;
    reset();
    if (next.size > MAX) {
      setStage("error");
      setMessage("File is larger than the 200 MB limit");
      sileo.error({ title: "File too large", description: "The limit is 200 MB" });
      return;
    }
    setFile(next);
    setStage("idle");
  }

  async function startUpload() {
    if (!file || busy) return;
    setStage("uploading");
    reset();
    const task = (async () => {
      const form = new FormData();
      form.set("file", file, file.name);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Upload failed");
      return data;
    })();
    sileo.promise(task, {
      loading: { title: `Uploading ${file.name}` },
      success: { title: "Upload complete", description: "Your link is ready" },
      error: (e) => ({ title: e instanceof Error ? e.message : "Upload failed", description: "Check the file and try again" }),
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
      sileo.error({ title: "Copy failed", description: "Select the link and copy it manually" });
    }
  }

  return (
    <div className="upload-card" id="upload">
      <div className="upload-head">
        <h2>Upload a file</h2>
        <span className="upload-meta">200 MB max · any file type</span>
      </div>
      <p className="upload-sub">Files go straight to Catbox and stay there. Guest uploads work where Catbox accepts them; on datacenter hosts the server needs a CATBOX_USERHASH, and the error below will say so if it is missing.</p>
      <div
        className={`dropzone${dragging ? " dragging" : ""}${file ? " has-file" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files?.[0] || null); }}
      >
        <input ref={inputRef} hidden type="file" onChange={(e) => choose(e.target.files?.[0] || null)} />
        {file ? (
          <div className="selected-file">
            <FileUp size={18} strokeWidth={1.5} className="selected-icon"/>
            <div className="selected-text"><strong>{file.name}</strong><span>{formatSize(file.size)}</span></div>
            <button className="icon-btn" onClick={() => { setFile(null); setStage("idle"); reset(); }} aria-label="Remove file"><X size={16} strokeWidth={1.5}/></button>
          </div>
        ) : (
          <button className="drop-content" onClick={() => inputRef.current?.click()}>
            <Upload size={18} strokeWidth={1.5}/>
            <strong>Choose a file or drag it here</strong>
            <span>Up to 200 MB · any file type</span>
          </button>
        )}
      </div>
      <button className="button primary" onClick={() => void startUpload()} disabled={!file || busy}>
        {busy ? <><LoaderCircle size={16} strokeWidth={1.5} className="spin"/> Uploading</> : "Upload file"}
      </button>
      {message && (
        <div className={`upload-message ${stage === "error" ? "error" : stage === "done" ? "success" : ""}`} role={stage === "error" ? "alert" : "status"}>
          {stage === "done" ? <Check size={16} strokeWidth={1.5}/> : stage === "error" ? <X size={16} strokeWidth={1.5}/> : null}
          <span>{message}</span>
        </div>
      )}
      {result?.shortUrl && (
        <div className="share-result">
          <div className="share-text"><span>Short link</span><a href={result.shortUrl} target="_blank" rel="noreferrer">{result.shortUrl}</a></div>
          <button className="button ghost" onClick={() => void copy(result.shortUrl)}><Copy size={16} strokeWidth={1.5}/> Copy</button>
        </div>
      )}
      {result?.directUrl && (
        <div className="share-result">
          <div className="share-text"><span>Direct link</span><a href={result.directUrl} target="_blank" rel="noreferrer">{result.directUrl}</a></div>
          <button className="button ghost" onClick={() => void copy(result.directUrl)}><Copy size={16} strokeWidth={1.5}/> Copy</button>
        </div>
      )}
    </div>
  );
}
