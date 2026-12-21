import React, { useCallback, useEffect, useRef, useState } from 'react';
import UploadPanel from './components/UploadPanel.jsx';
import VideoInfo from './components/VideoInfo.jsx';
import FrameRateSelector from './components/FrameRateSelector.jsx';
import ProgressPanel from './components/ProgressPanel.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import {
  uploadVideo, startInterpolation, getProgress, getResult, getDownloadUrl, deleteVideo,
} from './services/api.js';
import './App.css';

const POLL_INTERVAL = 1000;

export default function App() {
  const [videoId, setVideoId] = useState(null);
  const [fileName, setFileName] = useState('');
  const [videoInfo, setVideoInfo] = useState(null);
  const [targetFps, setTargetFps] = useState(null);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingUpload, setProcessingUpload] = useState(false); // 数据已发完，等待服务端解析校验
  const [submitting, setSubmitting] = useState(false);

  const [task, setTask] = useState(null); // { taskId, status, progress, processedFrames, totalFrames, error }
  const [downloadUrl, setDownloadUrl] = useState('');
  const [globalError, setGlobalError] = useState('');

  const pollRef = useRef(null);
  const taskRef = useRef(null);

  useEffect(() => { taskRef.current = task; }, [task]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => () => stopPolling(), [stopPolling]);

  const handleUpload = async (file) => {
    setGlobalError('');
    setUploading(true);
    setUploadProgress(0);
    setProcessingUpload(false);
    try {
      const data = await uploadVideo(file, setUploadProgress, () => setProcessingUpload(true));
      setVideoId(data.videoId);
      setVideoInfo(data.videoInfo);
      setFileName(file.name);
      setTargetFps(null);
      setTask(null);
      setDownloadUrl('');
      stopPolling();
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setUploading(false);
      setProcessingUpload(false);
    }
  };

  const handleReset = async () => {
    stopPolling();
    if (videoId) {
      try { await deleteVideo(videoId); } catch (_) { /* 忽略清理失败 */ }
    }
    setVideoId(null);
    setVideoInfo(null);
    setFileName('');
    setTargetFps(null);
    setTask(null);
    setDownloadUrl('');
    setGlobalError('');
  };

  const handleStart = async () => {
    if (!videoId || !targetFps || submitting) return;
    setGlobalError('');
    setSubmitting(true);
    try {
      const data = await startInterpolation(videoId, targetFps);
      setTask({
        taskId: data.taskId,
        status: data.status,
        progress: 0,
        processedFrames: 0,
        totalFrames: 0,
        backend: '',
        error: '',
      });
      setDownloadUrl('');
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // 轮询任务进度
  useEffect(() => {
    if (!task || task.status === 'completed' || task.status === 'failed') return undefined;
    const taskId = task.taskId;
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const data = await getProgress(taskId);
        setTask((prev) => {
          if (!prev || prev.taskId !== taskId) return prev;
          const next = {
            ...prev,
            status: data.status,
            progress: data.progress,
            processedFrames: data.processedFrames,
            totalFrames: data.totalFrames,
            backend: data.backend || prev.backend || '',
            error: data.error || '',
          };
          if (data.status === 'completed') {
            stopPolling();
            getResult(taskId)
              .then((result) => {
                if (result.status === 'completed' && result.downloadUrl) {
                  setDownloadUrl(getDownloadUrl(taskId));
                }
              })
              .catch((err) => setGlobalError(err.message));
          } else if (data.status === 'failed') {
            stopPolling();
          }
          return next;
        });
      } catch (err) {
        setGlobalError(err.message);
        stopPolling();
      }
    }, POLL_INTERVAL);
    return stopPolling;
  }, [task?.taskId, task?.status, stopPolling]); // eslint-disable-line react-hooks/exhaustive-deps

  const canStart = Boolean(videoId && targetFps && !task);

  return (
    <div className="app-shell">
      <div className="aurora aurora-one" aria-hidden="true" />
      <div className="aurora aurora-two" aria-hidden="true" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">◈</span>
          <span>FrameFlow</span>
        </div>
        <span className="topbar-tag">光流智能补帧</span>
      </header>

      <main className="main">
        <section className="hero">
          <h1>让每一帧<span className="gradient-text">流畅如丝</span></h1>
          <p>上传视频，使用光流算法智能生成中间帧，提升视频帧率。无需下载软件，浏览器即可完成。</p>
        </section>

        {globalError && (
          <div className="global-error" role="alert">
            <span>{globalError}</span>
            <button type="button" onClick={() => setGlobalError('')}>×</button>
          </div>
        )}

        <UploadPanel
          onUpload={handleUpload}
          uploading={uploading}
          uploadProgress={uploadProgress}
          processingUpload={processingUpload}
          disabled={Boolean(videoId)}
        />

        {videoInfo && (
          <>
            <VideoInfo info={videoInfo} fileName={fileName} onReset={handleReset} />
            <FrameRateSelector
              sourceFps={videoInfo.fps}
              value={targetFps}
              onChange={setTargetFps}
              disabled={Boolean(task)}
            />
            {canStart && (
              <button className="primary-button start-button" type="button" onClick={handleStart}>
                开始补帧
              </button>
            )}
          </>
        )}

        {task && (
          <ProgressPanel
            status={task.status}
            progress={task.progress}
            processedFrames={task.processedFrames}
            totalFrames={task.totalFrames}
            backend={task.backend}
            error={task.error}
          />
        )}

        {downloadUrl && <ResultPanel downloadUrl={downloadUrl} onReset={handleReset} />}

        <footer className="footer">
          基于 OpenCV Farneback 光流算法 · 临时文件将在到期后自动清理
        </footer>
      </main>
    </div>
  );
}
