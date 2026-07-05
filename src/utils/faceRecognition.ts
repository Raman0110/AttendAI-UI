import * as faceapi from "@vladmandic/face-api";

let modelsLoaded = false;
let tfBackend = "";

async function getTfBackend(): Promise<string> {
  if (tfBackend) return tfBackend;
  try {
    await (faceapi.tf as any).ready();
    tfBackend = (faceapi.tf as any).getBackend();
    return tfBackend;
  } catch {
    return "unknown";
  }
}

export async function loadFaceModels(): Promise<void> {
  if (modelsLoaded) return;

  tfBackend = await getTfBackend();
  console.log(`[faceRec] TF.js backend: ${tfBackend}`);

  const modelStart = performance.now();
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
    faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
    faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
  ]);
  console.log(`[faceRec] Models loaded in ${(performance.now() - modelStart).toFixed(0)}ms`);
  modelsLoaded = true;
}

export async function getFaceDescriptor(
  imageSrc: string
): Promise<{ descriptor: number[] } | { error: string }> {
  if (!modelsLoaded) {
    const loadStart = performance.now();
    await loadFaceModels();
    console.log(`[faceRec] First-time load took ${(performance.now() - loadStart).toFixed(0)}ms`);
  }

  // Draw data URL onto a canvas, then pass canvas to face-api (avoids "image.png" input error)
  const c = document.createElement("canvas");
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Failed to decode captured image"));
    img.src = imageSrc;
  });
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d");
  if (!ctx) return { error: "Failed to create canvas context" };
  ctx.drawImage(img, 0, 0);

  const label = `[faceRec] full_pipeline_${Date.now()}`;
  console.time(label);
  try {
    const detections = await faceapi
      .detectAllFaces(c, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptors();
    if (detections.length > 0) {
      return { descriptor: Array.from(detections[0].descriptor) };
    }
  } catch {
    try {
      const single = await faceapi
        .detectSingleFace(c, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
      if (single) {
        return { descriptor: Array.from(single.descriptor) };
      }
    } catch {
      // both failed
    }
  } finally {
    console.timeEnd(label);
  }

  return { error: "No face detected. Ensure your face is clearly visible and well-lit." };
}

export async function getAllFaceDescriptors(
  video: HTMLVideoElement
): Promise<{ descriptor: number[]; box: { x: number; y: number; width: number; height: number } }[]> {
  if (!modelsLoaded) {
    await loadFaceModels();
  }

  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;

  // Draw video frame to canvas, then pass canvas directly to face-api
  const c = document.createElement("canvas");
  c.width = vw;
  c.height = vh;
  const ctx = c.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(video, 0, 0);

  const results: { descriptor: number[]; box: { x: number; y: number; width: number; height: number } }[] = [];
  try {
    const detections = await faceapi
      .detectAllFaces(c, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptors();
    for (const r of detections) {
      results.push({
        descriptor: Array.from(r.descriptor),
        box: {
          x: r.detection.box.x,
          y: r.detection.box.y,
          width: r.detection.box.width,
          height: r.detection.box.height,
        },
      });
    }
  } catch {
    // Fallback: try single detection if all-faces fails
    try {
      const single = await faceapi
        .detectSingleFace(c, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
      if (single) {
        results.push({
          descriptor: Array.from(single.descriptor),
          box: {
            x: single.detection.box.x,
            y: single.detection.box.y,
            width: single.detection.box.width,
            height: single.detection.box.height,
          },
        });
      }
    } catch {
      // unable to compute any descriptors
    }
  }
  return results;
}
