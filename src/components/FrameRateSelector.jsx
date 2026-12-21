import React from 'react';

const ALL_RATES = [30, 48, 50, 60];

export default function FrameRateSelector({ sourceFps, value, onChange, disabled }) {
  const available = ALL_RATES.filter((rate) => rate > sourceFps + 0.01);

  return (
    <section className="card">
      <div className="card-heading">
        <span className="step-badge">03</span>
        <h2>目标帧率</h2>
      </div>
      {available.length === 0 ? (
        <p className="hint-text">当前视频帧率已达上限，无需补帧。</p>
      ) : (
        <>
          <div className="fps-grid">
            {available.map((rate) => (
              <button
                type="button"
                key={rate}
                className={`fps-option ${value === rate ? 'selected' : ''}`}
                onClick={() => onChange(rate)}
                disabled={disabled}
              >
                <span className="fps-number">{rate}</span>
                <span className="fps-unit">FPS</span>
              </button>
            ))}
          </div>
          <p className="hint-text">仅显示高于原始帧率（{sourceFps} FPS）的目标。</p>
        </>
      )}
    </section>
  );
}
