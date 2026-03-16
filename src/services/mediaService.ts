/**
 * Unified media generation service.
 * Routes image/video requests to the right provider (Flux, Kling, Veo)
 * using the user's own API keys. Everything stays local — keys are only
 * sent directly to the model provider.
 */

export type MediaProvider = "flux" | "nano_banana" | "kling" | "veo";
export type MediaType = "image" | "video";
export type GenerationStatus = "queued" | "generating" | "done" | "error";

export interface GenerationRequest {
  type: MediaType;
  provider: MediaProvider;
  prompt: string;
  negativePrompt?: string;
  /** For image-to-video: base64 or URL of the source image */
  sourceImage?: string;
  /** Video duration in seconds (5, 10, 15) */
  duration?: number;
  /** Aspect ratio: "16:9", "9:16", "1:1" */
  aspectRatio?: string;
  /** Resolution: "720p", "1080p", "4k" */
  resolution?: string;
}

export interface GenerationResult {
  id: string;
  status: GenerationStatus;
  progress?: number;
  url?: string;
  error?: string;
  provider: MediaProvider;
  type: MediaType;
  prompt: string;
  createdAt: number;
}

// ─── Provider Configs ───

const PROVIDERS = {
  flux: {
    name: "Flux 2 Pro",
    type: "image" as MediaType,
    endpoint: "https://fal.run/fal-ai/flux-pro/v1.1",
    authHeader: "Key",
    description: "Photorealistic images, ~5s generation",
  },
  nano_banana: {
    name: "Nano Banana",
    type: "image" as MediaType,
    endpoint: "https://api.nanobanana.com/v1/images/generations",
    authHeader: "Bearer",
    description: "Fast, high-quality images with great prompt adherence",
  },
  kling: {
    name: "Kling 3.0",
    type: "video" as MediaType,
    endpoint: "https://api.klingai.com/v1/videos/text2video",
    authHeader: "Bearer",
    description: "4K 60fps video, up to 15s, native audio",
  },
  veo: {
    name: "Veo 3.1",
    type: "video" as MediaType,
    endpoint: "https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-generate-preview:predictLongRunning",
    authHeader: "Bearer",
    description: "Google's best video model, native audio",
  },
};

export function getProviderInfo(provider: MediaProvider) {
  return PROVIDERS[provider];
}

export function getProvidersForType(type: MediaType) {
  return Object.entries(PROVIDERS)
    .filter(([, v]) => v.type === type)
    .map(([k, v]) => ({ id: k as MediaProvider, ...v }));
}

// ─── Generation Functions ───

let genCounter = 0;
const genId = () => `gen-${Date.now()}-${++genCounter}`;

/**
 * Generate an image via Flux.
 * Returns immediately with a result object that updates via callback.
 */
export async function generateImage(
  request: GenerationRequest,
  apiKey: string,
  onUpdate: (result: GenerationResult) => void
): Promise<GenerationResult> {
  const id = genId();
  const result: GenerationResult = {
    id, status: "queued", provider: request.provider,
    type: "image", prompt: request.prompt, createdAt: Date.now(),
  };

  onUpdate({ ...result, status: "generating", progress: 0 });

  try {
    const response = await fetch(PROVIDERS.flux.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `${PROVIDERS.flux.authHeader} ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: request.prompt,
        negative_prompt: request.negativePrompt || "",
        image_size: request.aspectRatio === "9:16"
          ? { width: 768, height: 1344 }
          : request.aspectRatio === "1:1"
          ? { width: 1024, height: 1024 }
          : { width: 1344, height: 768 },
        num_images: 1,
        enable_safety_checker: true,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      onUpdate({ ...result, status: "error", error: `Flux API error: ${response.status} - ${err}` });
      return { ...result, status: "error", error: err };
    }

    const data = await response.json();
    const imageUrl = data.images?.[0]?.url || data.output?.url || data.url;

    const final: GenerationResult = {
      ...result, status: "done", progress: 100, url: imageUrl,
    };
    onUpdate(final);
    return final;

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    onUpdate({ ...result, status: "error", error: errMsg });
    return { ...result, status: "error", error: errMsg };
  }
}

/**
 * Generate an image via Nano Banana.
 */
export async function generateImageNanoBanana(
  request: GenerationRequest,
  apiKey: string,
  onUpdate: (result: GenerationResult) => void
): Promise<GenerationResult> {
  const id = genId();
  const result: GenerationResult = {
    id, status: "queued", provider: "nano_banana",
    type: "image", prompt: request.prompt, createdAt: Date.now(),
  };

  onUpdate({ ...result, status: "generating", progress: 0 });

  try {
    const response = await fetch(PROVIDERS.nano_banana.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        prompt: request.prompt,
        negative_prompt: request.negativePrompt || "",
        aspect_ratio: request.aspectRatio || "16:9",
        n: 1,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      onUpdate({ ...result, status: "error", error: `Nano Banana error: ${response.status} - ${err}` });
      return { ...result, status: "error", error: err };
    }

    const data = await response.json();
    const imageUrl = data.data?.[0]?.url || data.images?.[0]?.url || data.url;

    const final: GenerationResult = {
      ...result, status: "done", progress: 100, url: imageUrl,
    };
    onUpdate(final);
    return final;

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    onUpdate({ ...result, status: "error", error: errMsg });
    return { ...result, status: "error", error: errMsg };
  }
}

/**
 * Generate a video via Kling 3.0.
 * Async workflow: submit → poll task_id → return URL.
 */
export async function generateVideoKling(
  request: GenerationRequest,
  apiKey: string,
  onUpdate: (result: GenerationResult) => void
): Promise<GenerationResult> {
  const id = genId();
  const result: GenerationResult = {
    id, status: "queued", provider: "kling",
    type: "video", prompt: request.prompt, createdAt: Date.now(),
  };

  onUpdate({ ...result, status: "generating", progress: 5 });

  try {
    // Submit generation task
    const submitRes = await fetch(PROVIDERS.kling.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model_name: "kling-v3",
        prompt: request.prompt,
        negative_prompt: request.negativePrompt || "",
        duration: String(request.duration || 5),
        aspect_ratio: request.aspectRatio || "16:9",
        ...(request.sourceImage ? {
          image: request.sourceImage,
          mode: "image_to_video",
        } : {}),
      }),
    });

    if (!submitRes.ok) {
      const err = await submitRes.text();
      onUpdate({ ...result, status: "error", error: `Kling submit error: ${submitRes.status}` });
      return { ...result, status: "error", error: err };
    }

    const submitData = await submitRes.json();
    const taskId = submitData.data?.task_id || submitData.task_id;

    // Poll for completion
    const pollUrl = `https://api.klingai.com/v1/videos/text2video/${taskId}`;
    let attempts = 0;
    const maxAttempts = 120; // ~10 min max

    while (attempts < maxAttempts) {
      await sleep(5000);
      attempts++;

      const pollRes = await fetch(pollUrl, {
        headers: { "Authorization": `Bearer ${apiKey}` },
      });
      const pollData = await pollRes.json();
      const status = pollData.data?.task_status || pollData.status;
      const progress = Math.min(95, Math.round((attempts / maxAttempts) * 100));

      if (status === "succeed" || status === "completed") {
        const videoUrl = pollData.data?.task_result?.videos?.[0]?.url
          || pollData.data?.video_url || pollData.output?.url;
        const final: GenerationResult = {
          ...result, status: "done", progress: 100, url: videoUrl,
        };
        onUpdate(final);
        return final;
      }

      if (status === "failed" || status === "error") {
        const errMsg = pollData.data?.task_status_msg || "Generation failed";
        onUpdate({ ...result, status: "error", error: errMsg });
        return { ...result, status: "error", error: errMsg };
      }

      onUpdate({ ...result, status: "generating", progress });
    }

    onUpdate({ ...result, status: "error", error: "Generation timed out" });
    return { ...result, status: "error", error: "Timed out" };

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    onUpdate({ ...result, status: "error", error: errMsg });
    return { ...result, status: "error", error: errMsg };
  }
}

/**
 * Generate a video via Google Veo 3.1.
 * Uses the Gemini API endpoint.
 */
export async function generateVideoVeo(
  request: GenerationRequest,
  apiKey: string,
  onUpdate: (result: GenerationResult) => void
): Promise<GenerationResult> {
  const id = genId();
  const result: GenerationResult = {
    id, status: "queued", provider: "veo",
    type: "video", prompt: request.prompt, createdAt: Date.now(),
  };

  onUpdate({ ...result, status: "generating", progress: 5 });

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-generate-preview:predictLongRunning?key=${apiKey}`;

    const submitRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instances: [{
          prompt: request.prompt,
        }],
        parameters: {
          aspectRatio: request.aspectRatio || "16:9",
          personGeneration: "allow_adult",
          duration: `${request.duration || 8}s`,
        },
      }),
    });

    if (!submitRes.ok) {
      const err = await submitRes.text();
      onUpdate({ ...result, status: "error", error: `Veo error: ${submitRes.status}` });
      return { ...result, status: "error", error: err };
    }

    const submitData = await submitRes.json();
    const operationName = submitData.name;

    // Poll for completion
    const pollBase = `https://generativelanguage.googleapis.com/v1beta/${operationName}?key=${apiKey}`;
    let attempts = 0;
    const maxAttempts = 120;

    while (attempts < maxAttempts) {
      await sleep(5000);
      attempts++;

      const pollRes = await fetch(pollBase);
      const pollData = await pollRes.json();
      const progress = Math.min(95, Math.round((attempts / maxAttempts) * 100));

      if (pollData.done) {
        const videoData = pollData.response?.generatedSamples?.[0]?.video?.uri
          || pollData.response?.predictions?.[0]?.videoUri;
        const final: GenerationResult = {
          ...result, status: "done", progress: 100, url: videoData,
        };
        onUpdate(final);
        return final;
      }

      if (pollData.error) {
        const errMsg = pollData.error.message || "Generation failed";
        onUpdate({ ...result, status: "error", error: errMsg });
        return { ...result, status: "error", error: errMsg };
      }

      onUpdate({ ...result, status: "generating", progress });
    }

    onUpdate({ ...result, status: "error", error: "Generation timed out" });
    return { ...result, status: "error", error: "Timed out" };

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    onUpdate({ ...result, status: "error", error: errMsg });
    return { ...result, status: "error", error: errMsg };
  }
}

// ─── Unified Entry Point ───

export async function generateMedia(
  request: GenerationRequest,
  apiKeys: Record<string, string>,
  onUpdate: (result: GenerationResult) => void
): Promise<GenerationResult> {
  switch (request.provider) {
    case "flux":
      return generateImage(request, apiKeys["FLUX_API_KEY"] || apiKeys["FAL_API_KEY"] || "", onUpdate);
    case "nano_banana":
      return generateImageNanoBanana(request, apiKeys["NANO_BANANA_API_KEY"] || "", onUpdate);
    case "kling":
      return generateVideoKling(request, apiKeys["KLING_API_KEY"] || "", onUpdate);
    case "veo":
      return generateVideoVeo(request, apiKeys["GEMINI_API_KEY"] || "", onUpdate);
    default:
      throw new Error(`Unknown provider: ${request.provider}`);
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
