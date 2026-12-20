# StrandsOfSpices 🌶️🔥

> **Every *"thoda sa"* has a visual measurement.**  
> A multimodal culinary memory platform that watches home-cooking videos, listens to Hinglish/English commentary, and turns vague spoken *"andaaz"* cues into structured, beginner-ready recipes with exact timestamps and visual checkpoints.

---

## 🎯 The Problem

When you ask your mom or grandmother for a recipe, she doesn't say *"15 grams of oil"* or *"simmer for 4 minutes."* She says:
- *"Thoda sa ghee daal do"* (add a little ghee)
- *"Ek chutki namak"* (a pinch of salt)
- *"Jab tak masala tel na chhod de"* (until the masala releases oil)

That kitchen intuition—**andaaz**—gets completely lost when written down as plain text.

## 💡 Our Solution

**StrandsOfSpices** uses an event-driven AWS architecture and **Strands Agents** to align spoken commentary with video keyframes:
1. **Transcribes** Hinglish/Hindi/English audio with word-level timestamps using **Amazon Transcribe**.
2. **Flags** ambiguous quantity and visual-state cues deterministically.
3. **Extracts** crisp keyframes around each spoken cue using **FFmpeg**.
4. **Grounds** each cue with **Amazon Bedrock (Nova Pro Vision)** to estimate practical measurements and visual checkpoints.
5. **Synthesizes** a clean, beginner-friendly recipe with checkable ingredients and **8–10 timestamped steps** synced to the video player.

---

## ✨ Key Features

- **Protected Cook Studio (`/` → `/login` → `/dashboard` → `/recipe/:id`):** Secured with **Amazon Cognito** (`USER_PASSWORD_AUTH` + Email OTP verification) and RS256 JWKS JWT verification.
- **Shorts & Full Videos Support:** Auto-detects vertical Shorts (`9:16`) vs. horizontal Full Videos (`16:9`) on upload and organizes them in dedicated shelves on the dashboard.
- **Live Search & Multi-Facet Filters:** Filter by Diet (`Veg` / `Non-Veg`), Meal Type (`Breakfast` / `Lunch` / `Dinner` / `Dessert`), Format (`Full Videos` / `Shorts`), and live text search.
- **Live Processing Pipeline UI:** After uploading directly to **Amazon S3**, the recipe page automatically polls `GET /recipes/{id}` every 5 seconds and displays an animated pipeline tracker—no manual refresh required.
- **Interactive Recipe Viewer:** Checkable ingredients, clickable `MM:SS` step buttons that seek the HTML5 video player straight to that exact second, and grounded *"andaaz"* cue cards with expandable keyframe lightbox previews.

---

## 🏗️ Architecture

![StrandsOfSpices Architecture](./strandsofspices_architecture.drawio)

### Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons |
| **Auth** | Amazon Cognito User Pool (Email OTP, RS256 ID Tokens) |
| **API Backend** | FastAPI (`sos-api` on EC2), PyJWT + JWKS, Boto3 (`s3v4` regional signing) |
| **Queue & Worker** | Amazon SQS + Python Worker (`sos-worker` on EC2) |
| **AI Pipeline** | Strands Agents SDK, Amazon Transcribe (`hi-IN`, `en-IN`), FFmpeg, Amazon Bedrock (`apac.amazon.nova-pro-v1:0`) |
| **Storage** | Amazon S3 (videos, keyframes, transcripts, `recipe.json`), Amazon DynamoDB |

### 5-Step Async Worker Pipeline (`orchestrator.py`)
1. `transcribe_tool.py` → Runs **Amazon Transcribe** for Hinglish/English word-level timestamps.
2. `cue_parser_tool.py` → Detects spoken quantity/visual triggers (`thoda sa`, `chutki`, `rang`, `ghee chhod`).
3. `frame_tool.py` → Downloads raw video, extracts 3 keyframes per cue (`-1s`, `0s`, `+1.5s`), and uploads JPEGs to S3.
4. `vision_tool.py` → Calls **Amazon Bedrock Nova Pro Vision** (`converse` API) to estimate practical spoon/cup values and visual checkpoints.
5. **Strands Agent Synthesis** → Feeds compact timestamped transcript chunks (`[MM:SS | Xs]`) + grounded cues into Nova Pro to produce structured `recipe.json` with **8–10 chronological steps**.

---

## 📂 Repository Structure

```text
StrandsOfSpices/
├── frontend/                   # React + Vite + Tailwind web app
│   ├── src/
│   │   ├── api/client.js       # Cognito + FastAPI + S3 presigned upload client
│   │   ├── components/         # Navbar, RecipeCard, UploadModal
│   │   ├── pages/              # LandingPage, LoginPage, DashboardPage, RecipeDetailPage
│   │   └── router/             # RouterContext & ProtectedRoute
│   └── .env.example
├── backend/                    # FastAPI API & Strands Agents Worker
│   ├── main.py                 # REST API, JWKS JWT auth, S3 presigned URLs, SQS producer
│   ├── worker.py               # SQS consumer invoking run_recipe_pipeline()
│   ├── schemas/recipe.py       # Pydantic models for RecipeDocument & cues
│   └── agent/
│       ├── orchestrator.py     # End-to-end 5-step multimodal pipeline
│       └── tools/              # transcribe, cue_parser, frame, vision tools
├── strandsofspices_architecture.drawio
└── README.md
```

---

## 🚀 Getting Started

### 1. Frontend Setup
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://<ec2-public-ip>:8000
VITE_AWS_REGION=ap-south-1
VITE_COGNITO_APP_CLIENT_ID=<your-cognito-app-client-id>
```
Run the dev server:
```bash
npm run dev
```

### 2. Backend & Worker (EC2 / Docker)
Set the following environment variables for both `sos-api` and `sos-worker`:
```env
AWS_REGION=ap-south-1
S3_BUCKET=<your-s3-bucket>
RECIPES_TABLE=<your-dynamodb-table>
SQS_QUEUE_URL=<your-sqs-queue-url>
COGNITO_USER_POOL_ID=<your-user-pool-id>
COGNITO_APP_CLIENT_ID=<your-app-client-id>
BEDROCK_VISION_MODEL_ID=apac.amazon.nova-pro-v1:0
BEDROCK_AGENT_MODEL_ID=apac.amazon.nova-pro-v1:0
```

### 3. S3 Bucket CORS Rule
Enable direct browser `PUT` uploads on your S3 bucket:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "HEAD"],
    "AllowedOrigins": ["http://localhost:5173", "http://127.0.0.1:5173"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

---

## 🛠️ Key Engineering Challenges Solved

- **Regional S3 `307 Temporary Redirect` on Browser `PUT`:** Fixed CORS preflight failures during direct uploads by configuring `boto3` with the explicit regional `endpoint_url` (`https://s3.ap-south-1.amazonaws.com`) and `s3v4` virtual addressing.
- **Preventing LLM JSON Truncation:** Increased `max_tokens` and restricted the Strands Agent to attach only real `cue_id` and `frame_s3_keys` returned by the vision tool, eliminating mid-string JSON cutoffs for 8–10 step recipes.
- **Accurate Step Timestamps:** Chunked Amazon Transcribe word-level timestamps into compact `[MM:SS | Xs]` lines inside the synthesis prompt so every step maps accurately to the video timeline.
- **Amazon Cognito JWT & JWKS Verification:** Fixed `401 Unauthorized` (`Not enough segments`) errors between the Vite frontend and FastAPI by ensuring `import.meta.env` loaded real `USER_PASSWORD_AUTH` ID tokens and verifying RS256 signatures against Cognito's `.well-known/jwks.json` endpoint.
- **Decoupled SQS Worker & Live Status Polling:** Kept API uploads fast and non-blocking by offloading heavy FFmpeg, Transcribe, and Bedrock Vision jobs to an EC2 SQS worker (`sos-worker`), paired with a 5-second frontend poller that transitions the UI from `PROCESSING` → `READY` (or `FAILED`) without manual refreshes.

---

## 📄 License

This project was built for the AWS Hackathon (Bharat Builds / Winter Hacks). Released under the MIT License.