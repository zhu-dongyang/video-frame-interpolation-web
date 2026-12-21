import React from 'react';

function formatSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDuration(seconds) {
  if (!seconds) return '—';
  return `${Number(seconds).toFixed(1)} 秒`;
}

export default function VideoInfo({ info, fileName, onReset }) {
  if (!info) return null;
  const items = [
    ['视频名称', fileName || '—'],
    ['视频时长', formatDuration(info.duration)],
    ['原始帧率', `${info.fps} FPS`],
    ['视频分辨率', `${info.width} × ${info.height}`],
    ['文件大小', formatSize(info.size)],
    ['音频轨道', info.hasAudio ? '有' : '无'],
  ];

  return (
    <section className="card">
      <div className="card-heading">
        <span className="step-badge">02</span>
        <h2>视频信息</h2>
        <button className="text-button" onClick={onReset} type="button">重新上传</button>
      </div>
      <div className="info-grid">
        {items.map(([label, value]) => (
          <div className="info-item" key={label}>
            <span className="info-label">{label}</span>
            <span className="info-value" title={String(value)}>{value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
