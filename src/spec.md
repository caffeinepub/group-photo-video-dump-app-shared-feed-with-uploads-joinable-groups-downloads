# Specification

## Summary
**Goal:** Build a private, group-based photo/video “memory dump” app where signed-in members can create/join groups, upload media, view a shared feed, and download original files.

**Planned changes:**
- Add Internet Identity authentication, show signed-in/signed-out state, and gate all group/media actions behind sign-in.
- Implement groups: create group with name, generate a join code/link, join by code, and enforce member-only access in backend and UI.
- Implement group media uploads (photos/videos) with type validation, backend storage of bytes + metadata (uploader, timestamp, filename, content type, size, group id), and clear errors for unsupported types.
- Build a group feed (newest-first) with inline viewing (image thumbnails/full view; playable videos) and display uploader + upload date/time.
- Add per-item download that returns original bytes with correct filename/content type; restrict downloads to group members.
- Add basic pages/navigation: landing/sign-in, my groups list, group details/feed with upload panel; ensure all UI text is English.
- Enforce practical backend upload limits with structured errors; surface clear English error messages and document limits near upload.
- Apply a coherent warm “family/friends shared memories” visual theme consistently (not primarily blue/purple).
- Add generated static images under `frontend/public/assets/generated` and use them for the app logo and feed empty state.

**User-visible outcome:** Users can sign in with Internet Identity, create or join a private group via a code, upload photos/videos to a shared group feed, view them inline, and download originals; the app has consistent theming and shows a logo plus an empty-state illustration when no media exists.
