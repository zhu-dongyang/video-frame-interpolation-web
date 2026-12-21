import React, { useRef, useState } from 'react';

const ACCEPT = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';

export default function UploadPanel({ onUpload, uploading, uploadProgress, processingUpload, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    onUpload(file);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (disabled || uploading) return;
    handleFile(event.dataTransfer.files?.[0]);
  };

  return (
    <section className="card upload-card">
      <div className="card-heading">
        <span className="step-badge">01</span>
        <h2>上传视频</h2>
      </div>
      <div
        className={`drop-zone ${dragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' && !disabled) inputRef.current?.click(); }}
      >
        <div className="upload-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 16V4m0 0L7 9m5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" strokeLinecap="round" />
          </svg>
        </div>
        <p className="drop-title">
          {uploading
            ? (processingUpload ? '上传完成，正在解析视频…' : '正在上传…')
            : '点击选择视频，或拖拽到此处'}
        </p>
        <p className="drop-sub">
          支持 MP4 / MOV / WebM · 最长 60 秒 · 最高 1080P · 最大 100MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          hidden
          onChange={(e) => { handleFile(e.target.files?.[0]); e.target.value = ''; }}
        />
      </div>
      {uploading && (
        <div className="upload-progress">
          <div className="progress-track">
            <div
              className={`progress-fill upload-fill ${processingUpload ? 'processing' : ''}`}
              style={{ width: processingUpload ? '100%' : `${uploadProgress}%` }}
            />
          </div>
          <span className="progress-caption">{processingUpload ? '解析中' : `${uploadProgress}%`}</span>
        </div>
      )}
    </section>
  );
}
