# ── Stage 1: Dependencies installieren ──────────────────
# Node 20.19 alpine = klein und kompatibel mit allen packages
FROM node:20.19-alpine AS deps
WORKDIR /app

# Nur package files kopieren (für besseres Caching)
# Wenn sich nur Code ändert, muss Docker nicht neu installieren
COPY package.json package-lock.json ./

# Exakt die gleichen Versionen wie in package-lock.json installieren
RUN npm ci

# ── Stage 2: App bauen ──────────────────────────────────
# Neue Stage = saubere Umgebung, nur nötige Dateien
FROM node:20.19-alpine AS builder
WORKDIR /app

# Node modules von Stage 1 kopieren
COPY --from=deps /app/node_modules ./node_modules

# Restlichen Code kopieren
COPY . .

# Production Build erstellen
# Erstellt .next/standalone dank output: 'standalone' in next.config.mjs
RUN npm run build

# ── Stage 3: Production Image ────────────────────────────
# Finales Image - so klein wie möglich
# Enthält NUR was zum Laufen gebraucht wird, kein Source Code!
FROM node:20.19-alpine AS runner
WORKDIR /app

# Production Modus setzen
ENV NODE_ENV=production
ENV PORT=3000

# Standalone Build kopieren
# Enthält alles was der Server braucht
COPY --from=builder /app/.next/standalone ./

# Statische Dateien kopieren (CSS, JS, Fonts)
COPY --from=builder /app/.next/static ./.next/static

# Public Ordner existiert nicht in diesem Projekt
# COPY --from=builder /app/public ./public

# Port 3000 nach außen freigeben
EXPOSE 3000

# Server starten mit dem generierten server.js
CMD ["node", "server.js"]