export function captureFrame(video: HTMLVideoElement): string {
  const c = document.createElement("canvas");
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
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
