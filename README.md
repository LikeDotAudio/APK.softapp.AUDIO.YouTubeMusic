# ▶️ AUDIO.YouTubeMusic — YouTube Music & Audio Video Controller

An audio streaming and media catalog controller softapp for `APK.audio` featuring the official YouTube IFrame Player API, real-time Web Audio API spectrum visualization, and studio calibration audio reference playlists.

## Features

- **YouTube IFrame Player API Integration**: Control YouTube & YouTube Music playback directly inside the APK.audio operational environment with Play, Pause, Next, Prev, Scrub bar, and Volume.
- **Audio-Only & Video Modes**: Switch between high-visibility visualizer deck and native YouTube video stream viewport.
- **Studio Calibration & Engineering Catalog**: Pre-loaded reference videos and test tracks (1kHz 0dBFS tones, Pink Noise, Phase Correlation, Dolby Atmos Demo, Sub-bass transient tests).
- **Real-Time FFT Visualizer**: Live HTML5 canvas frequency bars & oscilloscope visualizer running via Web Audio API.
- **Queue & History**: Manage playback queues, track lists, and search queries.
- **APK Bus Broadcast**: Publishes now-playing track title, video ID, and timecode to `APK.audio/Gui/Softapps/Audio/YouTubeMusic/NowPlaying`.
