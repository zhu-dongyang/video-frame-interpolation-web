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

/** 上传视频，通过 XMLHttpRequest 上报上传进度。 */
export function uploadVideo(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE}/api/video/upload`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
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
