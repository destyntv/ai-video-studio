# AI Video Studio

An independent web application for turning image sequences into AI-assisted videos.

## Product direction

Build a browser-based, storyboard-first studio:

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
- Store project metadata separately from large media assets.
- Use background jobs for long-running generation and rendering.
- Show estimated generation cost and usage before submission.
- Never commit secrets, API keys, or private user media.

## Initial MVP

- Responsive studio shell
- Project and storyboard model
- Image upload and scene ordering
- Per-scene prompt, duration, and transition settings
- Preview timeline
- Provider adapter interface; real provider integrations follow provider selection and credential setup

## Development

The first implementation establishes the app shell and storyboard editor before connecting paid generation services.

## Deployment

Designed for Vercel. Configure environment variables only in the deployment platform; never put secrets in source control.
