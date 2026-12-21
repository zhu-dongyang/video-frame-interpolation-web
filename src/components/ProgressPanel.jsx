import React from 'react';

const STATUS_TEXT = {
  waiting: '等待处理',
  processing: '正在补帧',
  completed: '处理完成',
  failed: '处理失败',
};

export default function ProgressPanel({ status, progress, processedFrames, totalFrames, backend, error }) {
  const isFailed = status === 'failed';
  const backendText = backend === 'cuda' ? 'GPU 加速' : backend === 'cpu' ? 'CPU 模式' : '';
  return (
    <section className="card">
      <div className="card-heading">
        <span className="step-badge">04</span>
        <h2>处理进度</h2>
        {backendText && (
          <span className={`backend-chip ${backend === 'cuda' ? 'gpu' : 'cpu'}`} title="当前光流计算的运算后端">
            {backendText}
          </span>
        )}
        <span className={`status-chip ${status}`}>{STATUS_TEXT[status] || status}</span>
      </div>
      <div className="progress-track large">
        <div
          className={`progress-fill ${isFailed ? 'failed' : ''}`}
          style={{ width: `${Math.max(0, Math.min(100, progress || 0))}%` }}
        />
      </div>
      <div className="progress-meta">
        <span className="progress-percent">{progress || 0}%</span>
        <span className="progress-frames">
          {processedFrames || 0} / {totalFrames || 0} 帧
        </span>
      </div>
      {isFailed && <p className="error-text">{error || '处理失败，请重新尝试'}</p>}
      {!isFailed && (
        <p className="hint-text">服务器正在进行光流计算，请保持页面打开。</p>
      )}
    </section>
  );
}
