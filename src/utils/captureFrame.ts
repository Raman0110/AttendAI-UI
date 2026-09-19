export function captureFrame(video: HTMLVideoElement): string {
  const c = document.createElement("canvas");
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  // Handle mirrored preview (scaleX(-1) in CSS) - capture unmirrored for model
  ctx.drawImage(video, 0, 0);
  return c.toDataURL("image/jpeg", 0.8).replace(/^data:image\/jpeg;base64,/, "");
}

export function captureFrameDataUrl(video: HTMLVideoElement): string {
  const c = document.createElement("canvas");
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(video, 0, 0);
  return c.toDataURL("image/jpeg", 0.8);
}

export function captureFrameLowRes(video: HTMLVideoElement, maxWidth = 320): string {
  const scale = Math.min(1, maxWidth / video.videoWidth);
  const c = document.createElement("canvas");
  c.width = Math.round(video.videoWidth * scale);
  c.height = Math.round(video.videoHeight * scale);
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(video, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.6).replace(/^data:image\/jpeg;base64,/, "");
}
