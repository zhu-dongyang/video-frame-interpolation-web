import React from 'react';

export default function ResultPanel({ downloadUrl, onReset }) {
  return (
    <section className="card result-card">
      <div className="card-heading">
        <span className="step-badge done">✓</span>
        <h2>处理结果</h2>
      </div>
      {downloadUrl && (
        <>
          <video
            className="result-video"
            src={downloadUrl}
            controls
            playsInline
            preload="metadata"
          />
          <a className="primary-button download-button" href={downloadUrl} download>
            下载补帧视频
          </a>
          <button className="text-button center" type="button" onClick={onReset}>
            处理新视频
          </button>
        </>
      )}
    </section>
  );
}
