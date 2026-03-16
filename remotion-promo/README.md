# Unimente Promo Video

Standalone Remotion project for creating Unimente's marketing videos.

## Quick Start

```bash
# Preview in Remotion Studio (browser-based editor)
npx remotion studio

# Render to MP4
npx remotion render UnimentePromo out/promo.mp4

# Render the short vertical version (for socials)
npx remotion render UnimentePromo-Short out/promo-short.mp4
```

## Requirements

- Node.js 18+
- FFmpeg installed (`choco install ffmpeg` or download from ffmpeg.org)

## Compositions

| ID | Resolution | Duration | Use Case |
|----|-----------|----------|----------|
| `UnimentePromo` | 1920×1080 | 30s | YouTube, website hero |
| `UnimentePromo-Short` | 1080×1920 | 15s | Instagram Reels, TikTok |
