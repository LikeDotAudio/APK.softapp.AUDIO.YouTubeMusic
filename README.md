# AUDIO.YouTubeMusic — YouTube Music & Video Controller

A single-page softapp for `APK.audio` that embeds a YouTube player through the official IFrame
Player API, behind one adapter (`youtube-adapter.js`): five example videos (ordinary videos, not
calibration material), play, pause, next, previous, seek, volume, and loading any video by URL or
ID. It draws no spectrum (the video's audio is in YouTube's cross-origin frame), and it publishes
nothing on the bus. Tests: `node --test`.

- [Principles](Documentation/🏛Philosophy/PRINCIPLES.md) — what it keeps, and where it falls short of what it claims.
- [Architecture](Documentation/🧩Manual and Artifacts/ARCHITECTURE.md) — how it is launched, its parts, and its data flow.
- [Delivery](Documentation/🌍Publishing/DELIVERY.md) — which image carries it and where it lands.

Remote: https://github.com/LikeDotAudio/APK.softapp.AUDIO.YouTubeMusic

## Manual and references
* [User manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md)
* [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md)
* [Character of the code](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md)
* [Development ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-10-30 13:06 EDT — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
