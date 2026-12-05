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

Der Workflow ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) hat zwei Jobs:

| Job | Auslöser | Was passiert |
|---|---|---|
| **Build & Push Image** | jeder Push auf `main` | Image bauen (mit Build-Cache), Push nach GHCR als `latest` und `<commit-sha>` |
| **Deploy to K3s** | nach erfolgreichem Build, zusätzlich manuell (*Actions → CI/CD Pipeline → Run workflow*) | Tailscale-Verbindung, SSH auf den K3s-Host, `kubectl set image` auf den Commit-Tag, warten bis der Rollout fertig ist |

### SSH-Key und Host-Key (auf dem K3s-Host)

```bash
# Deploy-Key erzeugen und erlauben
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_actions -N ""
cat ~/.ssh/github_actions.pub >> ~/.ssh/authorized_keys
chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys

# Host-Key für known_hosts ausgeben (Inhalt → Secret DEPLOY_KNOWN_HOSTS)
ssh-keyscan -p 2222 -t ed25519 <tailscale-ip-des-k3s-hosts>
```

Der Host-Key wird fest hinterlegt. So prüft der Runner, dass er wirklich mit dem eigenen Server spricht, statt die Prüfung mit `StrictHostKeyChecking=no` abzuschalten.

### SSH auf dem K3s-Host

Alle WSL-Distributionen teilen sich ein Netzwerk, Port 22 ist von der Entwicklungs-Distro belegt. Der K3s-Host nutzt deshalb Port 2222, nur mit Schlüssel (`/etc/ssh/sshd_config.d/10-markone-deploy.conf`):

```
Port 2222
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
```

Der K3s-Host ist mit eigener Tailscale-IP im Tailnet, unabhängig von Windows und der wechselnden WSL-IP.

Der Deploy-Key kann nur deployen, sonst nichts. Eintrag in `~/.ssh/authorized_keys`:

```
from="100.64.0.0/10,127.0.0.1",restrict,command="/usr/local/bin/markone-deploy" ssh-ed25519 AAAA… github-actions
```

- `restrict`: keine Shell, kein Port-Forwarding, kein Agent-Forwarding
- `command=`: jede Verbindung führt nur `/usr/local/bin/markone-deploy` aus. Das Skript akzeptiert ausschließlich einen 40-stelligen Commit-Hash und führt damit `kubectl set image` und `kubectl rollout status` aus
- `from=`: nur aus dem Tailscale-Netz

Selbst mit dem privaten Schlüssel lässt sich also nur ein bereits gebautes Image aus GHCR ausrollen.

### Tailscale-Zugriffsregeln

Der GitHub-Runner tritt dem Tailnet bei jedem Lauf als kurzlebiges Gerät bei (Auth-Key: reusable, ephemeral, Tag `tag:ci`). Die Richtlinie beschränkt ihn auf genau einen Port:

```json
"grants": [
  {"src": ["autogroup:member"], "dst": ["*"], "ip": ["*"]},
  {"src": ["tag:ci"], "dst": ["tag:k3s"], "ip": ["tcp:2222"]},
],
"tests": [
  {"src": "tag:ci", "accept": ["tag:k3s:2222"], "deny": ["tag:k3s:22", "tag:k3s:6443", "tag:k3s:5678"]},
],
```

- Eigene, nicht getaggte Geräte dürfen weiterhin alles
- Der K3s-Host trägt `tag:k3s`, der Runner `tag:ci`: Er erreicht nur den Deploy-SSH-Port, nicht die K3s-API, andere Dienste in WSL oder weitere Geräte
- Die `tests` prüft Tailscale bei jedem Speichern der Richtlinie

### GitHub Secrets

| Name | Beschreibung |
|---|---|
| `GHCR_TOKEN` | Personal Access Token mit `write:packages` |
| `TS_AUTH_KEY` | Tailscale Auth Key (reusable + ephemeral, Tag `tag:ci`, max. 90 Tage gültig, rechtzeitig erneuern) |
| `DEPLOY_SSH_KEY` | Privater Deploy-Key (`~/.ssh/github_actions`) |
| `DEPLOY_SSH_USER` | SSH-User auf dem K3s-Host |
| `DEPLOY_HOST` | Tailscale-IP des K3s-Hosts |
| `DEPLOY_KNOWN_HOSTS` | Ausgabe von `ssh-keyscan` |

### Absicherung im Workflow

- `timeout-minutes` pro Job und `ConnectTimeout=15`: Ein unerreichbarer Host bricht nach Sekunden ab statt nach 18 Minuten
- `concurrency`: nie zwei Deployments gleichzeitig
- `permissions: {}` als Standard, jeder Job bekommt nur die nötigen Rechte (Build: `contents: read`, `packages: write`; Deploy: keine)
- Actions sind auf Commit-Hashes gepinnt statt auf veränderbare Tags
- Commit-Tag statt nur `latest`: jedes Deployment ist einem Commit zuzuordnen, Rollback mit `kubectl rollout undo deployment/markone`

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

- Ollama-Endpoint im Deployment konfigurieren (Task 15)
- Actions auf Node-24-Versionen aktualisieren, Tailscale-Login auf OAuth-Client umstellen
- Terraform für Cloud Deployment (nächste Phase)