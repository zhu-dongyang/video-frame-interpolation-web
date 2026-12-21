const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (err) {
    throw new Error('无法连接服务器，请检查网络后重试');
  }
  let data;
  try {
    data = await response.json();
  } catch (_) {
    throw new Error('服务器响应格式异常');
  }
  if (!response.ok || data.success === false) {
    throw new Error(data.error || `请求失败（${response.status}）`);
  }
  return data;
}

/** 上传视频，通过 XMLHttpRequest 上报上传进度。onUploaded 在进度到 100% 时触发一次。 */
export function uploadVideo(file, onProgress, onUploaded) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/api/video/upload`);
    // 大文件在慢速移动网络可能耗时较久，给足 5 分钟总超时，避免半开连接永久挂起
    xhr.timeout = 5 * 60 * 1000;
    let notifiedUploaded = false;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
        if (pct >= 100 && !notifiedUploaded) {
          notifiedUploaded = true;
          if (onUploaded) onUploaded();
        }
      }
    };
    xhr.onload = () => {
      let data;
      try {
        data = JSON.parse(xhr.responseText);
      } catch (_) {
        reject(new Error('服务器响应格式异常'));
        return;
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.success) {
        resolve(data);
      } else {
        reject(new Error(data.error || '上传失败'));
      }
    };
    xhr.onerror = () => reject(new Error('网络连接失败，请重试'));
    xhr.onabort = () => reject(new Error('上传已中断，请重试'));
    xhr.ontimeout = () => reject(new Error('上传超时，请检查网络后重试'));
    const form = new FormData();
    form.append('file', file);
    xhr.send(form);
  });
}

export function startInterpolation(videoId, targetFps) {
  return request('/api/video/interpolate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videoId, targetFps }),
  });
}

export function getProgress(taskId) {
  return request(`/api/video/progress/${encodeURIComponent(taskId)}`);
}

export function getResult(taskId) {
  return request(`/api/video/result/${encodeURIComponent(taskId)}`);
}

export function getDownloadUrl(taskId) {
  return `${API_BASE}/api/video/download/${encodeURIComponent(taskId)}`;
}

export function deleteVideo(videoId) {
  return request(`/api/video/${encodeURIComponent(videoId)}`, { method: 'DELETE' });
}
