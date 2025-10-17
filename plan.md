```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>SupaShot - Phase 1 MVP Plan</title>
</head>
<body>
  <h1>🧠 Project: SupaShot</h1>
  <p><strong>Tagline:</strong> Beautify and enhance your screenshots or screen recordings with stunning styles, animations, and branding overlays — all in the browser.</p>
  <p><strong>Goal:</strong> Build a fast, standalone SaaS that helps founders and marketers transform raw captures into polished visuals (no extensions, no integrations).</p>

  <hr>

  <h2>🚀 Phase 1 Overview</h2>
  <ul>
    <li><strong>Stack:</strong> Node.js (Express) + MongoDB + FFmpeg + React (Vite/Next optional)</li>
    <li><strong>Focus:</strong> Upload, beautify, and export screenshots/videos with limited concurrency and CPU load management.</li>
    <li><strong>Deployment:</strong> Dockerized app with resource caps (CPU ~70% utilization limit on processing-heavy FFmpeg tasks).</li>
  </ul>

  <hr>

  <h2>🧩 Core Features</h2>

  <h3>1. Upload & Asset Handling</h3>
  <ul>
    <li>Support for <strong>screenshots (PNG/JPG)</strong> and <strong>screen recordings (MP4/WebM)</strong>.</li>
    <li>Temporary storage in local `/uploads` directory before processing.</li>
    <li>MongoDB stores metadata: filename, type, processing status, userId, timestamps.</li>
    <li>Queue system manages concurrent jobs (max concurrency = 2–3 per CPU core).</li>
  </ul>

  <h3>2. Beautification Engine</h3>
  <ul>
    <li>FFmpeg or Canvas-based pipeline for compositing layers.</li>
    <li>Feature set from PO:</li>
    <ul>
      <li>✅ <strong>Zoom in/out</strong> effect (animated scaling of frame or video layer).</li>
      <li>✅ <strong>Backgrounds:</strong> gradient, blur, image, or color background behind the media.</li>
      <li>✅ <strong>Text overlays:</strong> add captions, titles, or CTA text with custom fonts/colors.</li>
      <li>✅ <strong>Frames:</strong> rounded borders, device frames (MacBook, phone, etc.).</li>
      <li>✅ <strong>Animations:</strong> fade-in/out, zoom transitions, pan effect for videos.</li>
      <li>✅ <strong>Style & Effects:</strong> shadows, borders, glow, saturation adjustments.</li>
    </ul>
    <li>Preset templates for quick beautification (e.g. “MacBook frame + blur background + shadow”).</li>
  </ul>

  <h3>3. Preview & Export</h3>
  <ul>
    <li>Real-time preview using HTML5 canvas or WebGL (client-side).</li>
    <li>Export final result:
      <ul>
        <li><strong>Image:</strong> PNG/JPG.</li>
        <li><strong>Video:</strong> MP4 (via FFmpeg on backend).</li>
      </ul>
    </li>
    <li>Downloads automatically served via secure URL with short TTL (signed link).</li>
  </ul>

  <hr>

  <h2>⚙️ Backend Architecture</h2>
  <pre>
/server
  ├── index.js
  ├── routes/
  │     ├── upload.js
  │     ├── process.js
  │     └── export.js
  ├── controllers/
  │     ├── uploadController.js
  │     ├── processController.js
  │     └── exportController.js
  ├── services/
  │     ├── ffmpegService.js   // Applies effects, frames, zoom, etc.
  │     └── queueService.js    // Manages concurrency & CPU load
  ├── models/
  │     └── assetModel.js
  ├── utils/
  │     └── resourceMonitor.js // CPU/memory control
  └── config/
        ├── db.js
        └── limits.js
  </pre>

  <h3>Concurrency & CPU Management</h3>
  <ul>
    <li>Implement a lightweight in-memory queue (BullMQ or custom) with concurrency limit (e.g. 2 active tasks per CPU core).</li>
    <li>Monitor CPU usage using <code>os.loadavg()</code> or <code>pidusage</code> package.</li>
    <li>If CPU usage >70%, queue holds new tasks until usage falls.</li>
    <li>Each FFmpeg process runs in a controlled child process to prevent resource leaks.</li>
  </ul>

  <h3>API Endpoints</h3>
  <ul>
    <li><code>POST /api/upload</code> → Accepts file, stores metadata.</li>
    <li><code>POST /api/process</code> → Triggers beautification with selected options.</li>
    <li><code>GET /api/status/:id</code> → Polls for processing status.</li>
    <li><code>GET /api/download/:id</code> → Returns final beautified media.</li>
  </ul>

  <hr>

  <h2>🖥️ Frontend Overview</h2>
  <pre>
/client
  ├── src/
  │     ├── App.jsx
  │     ├── components/
  │     │     ├── UploadArea.jsx
  │     │     ├── EditorPanel.jsx  // Zoom, Background, Text, etc.
  │     │     ├── PreviewCanvas.jsx
  │     │     ├── StylePicker.jsx
  │     │     └── ExportModal.jsx
  │     ├── hooks/
  │     └── api/
  │           ├── upload.js
  │           ├── process.js
  │           └── download.js
  ├── public/
  └── vite.config.js
  </pre>

  <h3>Frontend Key Features</h3>
  <ul>
    <li>Upload zone → file drag & drop with type detection.</li>
    <li>Editor panel with:
      <ul>
        <li>Zoom in/out slider.</li>
        <li>Background selector (color, gradient, blur, or image upload).</li>
        <li>Text tool with live preview (font, size, color, animation).</li>
        <li>Frame & effect pickers.</li>
      </ul>
    </li>
    <li>Live preview canvas with FPS throttling (for performance).</li>
    <li>“Beautify & Export” button triggers backend FFmpeg pipeline.</li>
  </ul>

  <hr>

  <h2>🧮 Database (MongoDB)</h2>
  <pre>
Asset {
  _id: ObjectId,
  userId: ObjectId,
  originalPath: String,
  processedPath: String,
  type: String, // image | video
  status: String, // queued | processing | done | failed
  options: {
    zoom: Number,
    background: String,
    textOverlay: String,
    frame: String,
    effects: [String]
  },
  createdAt: Date,
  updatedAt: Date
}
  </pre>

  <hr>

  <h2>🧱 Infrastructure & Limits</h2>
  <ul>
    <li><strong>Docker container limits:</strong> --cpus=0.7 (or set via Docker Compose CPU quota).</li>
    <li><strong>FFmpeg processes:</strong> capped via queue concurrency to avoid overloading system.</li>
    <li><strong>File size limits:</strong> 200MB per upload (adjustable).</li>
    <li><strong>Static assets:</strong> served from CDN (Cloudflare R2, optional).</li>
  </ul>

  <hr>

  <h2>📅 Phase 1 Timeline</h2>
  <ul>
    <li><strong>Week 1:</strong> Backend scaffolding (Express, queue, MongoDB, upload route).</li>
    <li><strong>Week 2:</strong> FFmpeg service with zoom/background/text/effects templates.</li>
    <li><strong>Week 3:</strong> Frontend (React) integration, preview canvas, export endpoint.</li>
    <li><strong>Week 4:</strong> Optimization & resource limiter (CPU load monitor, concurrency cap).</li>
  </ul>

  <hr>

  <h2>💰 MVP Success Criteria</h2>
  <ul>
    <li>✅ Able to upload + beautify + export within 30 seconds under CPU limits.</li>
    <li>✅ Real-time preview works smoothly for image & short video.</li>
    <li>✅ System maintains <70% CPU usage under concurrent load.</li>
    <li>✅ Ready for beta testers without browser extension or external integrations.</li>
  </ul>

</body>
</html>
```
