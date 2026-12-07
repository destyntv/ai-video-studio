# AI Video Studio

An independent, storyboard-first web application for turning image sequences into AI-assisted videos.

## Current MVP

- Responsive dark cinematic studio workspace
- Create, rename, reorder, and delete scenes
- Import multiple images into a storyboard
- Per-scene motion/camera prompts and duration controls
- Aspect-ratio selection (16:9, 9:16, 1:1, 4:3)
- Sequence timeline and estimated runtime
- Automatic browser-local project saving
- Export and import portable `.aivideo.json` project backups, including embedded image data

## Current limitations

- Projects are saved in the current browser/device. There is no account sync or cloud media storage yet.
- Browser storage is limited; export a project backup for safekeeping, especially when using large images.
- AI image generation, image-to-video animation, transitions, audio, and MP4 rendering are not connected yet. The UI labels these as unavailable rather than simulating generation.

## Product direction

1. Import or generate images for each scene.
2. Arrange scenes in a visual storyboard.
3. Keep characters, style, and visual references consistent.
4. Configure motion prompts and image-to-video providers per scene.
5. Preview the sequence and adjust timing and transitions.
6. Assemble clips with narration, music, and captions.
7. Export a finished video.

## Architecture principles

- Provider-agnostic AI integrations; avoid lock-in to one generation vendor.
- Keep API keys and provider credentials server-side.
- Store project metadata separately from large media assets as the product moves to cloud storage.
- Use background jobs for long-running generation and rendering.
- Show estimated generation cost and usage before submission.
- Never commit secrets, API keys, or private user media.

## Development

- `npm install`
- `npm run dev`
- `npm run build`

The first implementation establishes the storyboard workflow before connecting paid generation services.

## Deployment

Designed for Vercel. Configure environment variables only in the deployment platform; never put secrets in source control.
