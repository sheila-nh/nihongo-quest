import type { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Load a VRM/glTF, also from a pre-gzipped file (*.gz). Hosts like Hugging Face serve files as stored, without
 * Content-Encoding, so the models are uploaded gzipped (≈4–5 MB instead of 10–12 MB) and unpacked here with the
 * browser's DecompressionStream. Plain files go through the loader as usual.
 */
export async function loadGltf(loader: GLTFLoader, url: string, onProgress?: (percent: number) => void): Promise<GLTF> {
  if (!url.endsWith(".gz")) {
    return loader.loadAsync(url, (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded / e.total) * 100));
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
