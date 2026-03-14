# 🚀 Deployment Guide

## Option A — Railway (Easiest, Free Tier Available)

Railway gives you $5/month free credit — enough for this full stack.

### 1. Deploy Backend
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# From backend/ directory
cd backend
railway init           # creates new project
railway up             # deploys

# Set env vars
railway variables set GROQ_API_KEY=gsk_xxx
railway variables set NODE_ENV=production
railway variables set FRONTEND_URL=https://your-frontend.up.railway.app
# ... set all other keys
```

### 2. Deploy Frontend
```bash
cd ../frontend

# Set backend URL for production build
echo "VITE_API_URL=https://your-backend.up.railway.app" > .env.production
npm run build          # creates dist/

railway init           # new project for frontend
railway up
```

---

## Option B — Render (Free Tier)

### Backend (Web Service)
1. Push code to GitHub
2. Go to render.com → New → Web Service
3. Connect your repo, set Root Directory: `backend`
4. Build Command: `npm install`
5. Start Command: `node server.js`
6. Add Environment Variables in the dashboard

### Frontend (Static Site)
1. New → Static Site
2. Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
5. Add env var: `VITE_API_URL=https://your-backend.onrender.com`

---

## Option C — Docker + VPS (Full Control)

### Prerequisites
```bash
# On your VPS (Ubuntu 22.04)
apt update && apt install -y docker.io docker-compose-plugin
```

### Deploy
```bash
# Clone repo to VPS
git clone https://github.com/youruser/multilingual-voice-widget.git
cd multilingual-voice-widget

# Create production .env
cat > .env << 'ENV'
GROQ_API_KEY=gsk_your_key
FAST2SMS_API_KEY=your_key
EMAIL_USER=you@gmail.com
EMAIL_APP_PASSWORD=xxxx_xxxx_xxxx_xxxx
TWILIO_ACCOUNT_SID=ACxxxx
TWILIO_AUTH_TOKEN=xxxx
TWILIO_PHONE_NUMBER=+1234567890
FRONTEND_URL=http://YOUR_VPS_IP:5173
NODE_ENV=production
ENV

# Build and start
docker compose up -d --build

# Check logs
docker compose logs -f
```

### Nginx reverse proxy (recommended for production)
```nginx
# /etc/nginx/sites-available/voicewidget
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_set_header Host $host;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/voicewidget /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx

# Add SSL with Let's Encrypt
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

---

## Option D — Vercel (Frontend) + Railway (Backend)

### Frontend → Vercel
```bash
npm install -g vercel
cd frontend
vercel --prod
# Set VITE_API_URL=https://your-railway-backend.up.railway.app
```

### Backend → Railway (same as Option A)

---

## Environment Variables Quick Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `GROQ_API_KEY` | ✅ YES | Groq LLM + Whisper STT |
| `GROQ_MODEL` | No | Default: llama-3.1-70b-versatile |
| `GROQ_WHISPER_MODEL` | No | Default: whisper-large-v3 |
| `FAST2SMS_API_KEY` | For India SMS | Fast2SMS Dev API |
| `TEXTBELT_API_KEY` | For global SMS | Use 'textbelt' for free |
| `EMAIL_USER` | For Email Agent | Gmail address |
| `EMAIL_APP_PASSWORD` | For Email Agent | Gmail App Password |
| `EMAIL_FROM_NAME` | No | Sender display name |
| `TWILIO_ACCOUNT_SID` | For Call Agent | Twilio Console |
| `TWILIO_AUTH_TOKEN` | For Call Agent | Twilio Console |
| `TWILIO_PHONE_NUMBER` | For Call Agent | Twilio phone number |
| `FRONTEND_URL` | Production | Your frontend URL (CORS) |
| `PORT` | No | Default: 3001 |
| `NODE_ENV` | No | 'production' for prod |
| `WIDGET_API_KEY` | No | Optional auth key |

---

## HTTPS Note

The browser's Web Speech API (TTS) and MediaRecorder (STT) require HTTPS
in production (localhost is exempt). Always use SSL/TLS when deploying publicly.
