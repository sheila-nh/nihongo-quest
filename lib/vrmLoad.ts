import type { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Load a VRM/glTF, also from a pre-gzipped file (*.gz). Hosts like Hugging Face serve files as stored, without
 * Content-Encoding, so the models are uploaded gzipped (≈4–5 MB instead of 10–12 MB) and unpacked here with the
 * browser's DecompressionStream. Plain files go through the loader as usual.
 */
/**
 * Models on the model host (NEXT_PUBLIC_MODEL_BASE_URL, Cloudflare R2) are served with Content-Encoding: gzip.
 * The browser then reports `total` as the compressed size (≈4–5 MB) but `loaded` as unpacked bytes (≈10–12 MB),
 * so a plain loaded/total ran up to ~250%. For those, the total is estimated with the models' gzip ratio.
 */
const GZIP_RATIO = 2.35; // measured 2.26–2.38 on the lite models
const MODEL_HOST = (process.env.NEXT_PUBLIC_MODEL_BASE_URL || "").replace(/\/+$/, "");

export async function loadGltf(loader: GLTFLoader, url: string, onProgress?: (percent: number) => void): Promise<GLTF> {
  if (!url.endsWith(".gz")) {
    const gzipEncoded = !!MODEL_HOST && url.startsWith(MODEL_HOST);
    return loader.loadAsync(url, (e) => {
      if (!e.total) return;
      // Whatever the estimate says, stay below 100% until the model is actually ready
      const total = gzipEncoded || e.loaded > e.total ? e.total * GZIP_RATIO : e.total;
      onProgress?.(Math.min(99, Math.round((e.loaded / total) * 100)));
    });
  }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`Model download failed (${res.status}): ${url}`);
  const total = Number(res.headers.get("content-length")) || 0;
  let loaded = 0;
  const counted = res.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        loaded += chunk.byteLength;
        if (total) onProgress?.(Math.round((loaded / total) * 100));
        controller.enqueue(chunk);
      },
    }),
  );
  // (cast: TypeScript's DOM types describe DecompressionStream's input as BufferSource, not Uint8Array)
  const gunzip = new DecompressionStream("gzip") as unknown as TransformStream<Uint8Array, Uint8Array>;
  const buffer = await new Response(counted.pipeThrough(gunzip)).arrayBuffer();
  const base = url.slice(0, url.lastIndexOf("/") + 1);
  return loader.parseAsync(buffer, base);
}
