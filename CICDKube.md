# CI/CD Pipeline mit Kubernetes – MarkOne

Dokumentation der aufgebauten DevOps Pipeline für das MarkOne Projekt.

---

## Übersicht

```
git push → GitHub Actions → Docker Build → GHCR → ThunderJet K3s
```

---

## Setup

### Maschinen

| Maschine | Beschreibung |
|---|---|
| MarkOne (WSL Ubuntu) | Entwicklungsrechner, Code, Docker |
| ThunderJet-K3s (WSL) | Kubernetes Cluster (K3s) |
| ThunderJet (Windows) | Tailscale läuft hier |

### Verbindung

- **Tailscale** verbindet GitHub Actions mit ThunderJet
- **SSH** für automatisches Deployment

---

## Schritt 1 – K3s installieren

K3s ist ein leichtgewichtiges Kubernetes, perfekt für Home Server.

```bash
# In ThunderJet-K3s WSL
curl -sfL https://get.k3s.io | sh -

# kubectl einrichten
mkdir -p ~/.kube
sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config
sudo chown $USER:$USER ~/.kube/config
echo 'export KUBECONFIG=~/.kube/config' >> ~/.bashrc
source ~/.bashrc

# Testen
kubectl get nodes
```

---

## Schritt 2 – Dockerfile

Multi-Stage Dockerfile für Next.js App.

```dockerfile
# Stage 1: Dependencies
FROM node:20.19-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: Build
FROM node:20.19-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Production
FROM node:20.19-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

### .dockerignore

```
node_modules
.next
.git
.env
.env.local
*.log
```

### next.config.mjs

```javascript
const nextConfig = {
  output: 'standalone', // Nötig für Docker!
};
export default nextConfig;
```

---

## Schritt 3 – GitHub Container Registry (GHCR)

```bash
# Einloggen
echo "DEIN_TOKEN" | docker login ghcr.io -u USERNAME --password-stdin

# Image bauen
docker build -t markone:latest .

# Image taggen
docker tag markone:latest ghcr.io/USERNAME/markone:latest

# Image pushen
docker push ghcr.io/USERNAME/markone:latest
```

---

## Schritt 4 – Kubernetes Manifeste

### k8s/deployment.yaml

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: markone
  namespace: default
spec:
  replicas: 1
  selector:
    matchLabels:
      app: markone
  template:
    metadata:
      labels:
        app: markone
    spec:
      imagePullSecrets:
        - name: ghcr-secret
      containers:
        - name: markone
          image: ghcr.io/USERNAME/markone:latest
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: "production"
            - name: PORT
              value: "3000"
          resources:
            requests:
              memory: "128Mi"
              cpu: "100m"
            limits:
              memory: "512Mi"
              cpu: "500m"
```

### k8s/service.yaml

```yaml
apiVersion: v1
kind: Service
metadata:
  name: markone-service
  namespace: default
spec:
  selector:
    app: markone
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: NodePort
```

### k8s/ingress.yaml

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: markone-ingress
  namespace: default
  annotations:
    traefik.ingress.kubernetes.io/router.entrypoints: web
spec:
  rules:
    - http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: markone-service
                port:
                  number: 80
```

### GHCR Secret für K3s

```bash
kubectl create secret docker-registry ghcr-secret \
  --docker-server=ghcr.io \
  --docker-username=USERNAME \
  --docker-password=DEIN_TOKEN \
  --docker-email=DEINE_EMAIL
```

### Manifeste anwenden

```bash
kubectl apply -f k8s/
kubectl get pods
kubectl get services
```

---

## Schritt 5 – GitHub Actions Workflow

### SSH Key generieren (in ThunderJet-K3s)

```bash
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_actions -N "" -m PEM
cat ~/.ssh/github_actions.pub >> ~/.ssh/authorized_keys
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

### GitHub Secrets

| Name | Beschreibung |
|---|---|
| `GHCR_TOKEN` | GitHub Personal Access Token |
| `THUNDERJET_SSH_ACTION_KEY` | SSH Private Key |
| `THUNDERJET_ACTION_USER` | SSH-User auf dem K3s-Host |
| `THUNDERJET_TS_IP` | Tailscale IP von ThunderJet |
| `TS_AUTH_KEY` | Tailscale Auth Key |

### .github/workflows/deploy.yml

```yaml
name: CI/CD Pipeline

on:
  push:
    branches:
      - main

permissions:
  contents: read
  packages: write

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Login to GHCR
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: roundhere
          password: ${{ secrets.GHCR_TOKEN }}

      - name: Build and Push Image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ghcr.io/roundhere/markone:latest

      - name: Setup Tailscale
        uses: tailscale/github-action@v2
        with:
          authkey: ${{ secrets.TS_AUTH_KEY }}

      - name: Setup SSH Agent
        uses: webfactory/ssh-agent@v0.9.0
        with:
          ssh-private-key: ${{ secrets.THUNDERJET_SSH_ACTION_KEY }}

      - name: Deploy to ThunderJet
        run: |
          ssh -o StrictHostKeyChecking=no \
          ${{ secrets.THUNDERJET_ACTION_USER }}@${{ secrets.THUNDERJET_TS_IP }} \
          "kubectl rollout restart deployment/markone"
```

---

## Nützliche kubectl Befehle

```bash
# Pods anzeigen
kubectl get pods

# Services anzeigen
kubectl get services

# Pod Logs anzeigen
kubectl logs -f POD_NAME

# Deployment neu starten
kubectl rollout restart deployment/markone

# Pod Details anzeigen
kubectl describe pod POD_NAME

# Alle Ressourcen anzeigen
kubectl get all
```

---

## Offene Punkte

- SSH Deploy Schritt noch nicht vollständig funktionsfähig
- Ollama Netzwerk innerhalb Kubernetes konfigurieren
- Terraform für Cloud Deployment (nächste Phase)