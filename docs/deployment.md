# Pacemate — Deployment & Google Cloud Setup

This guide documents the Google Cloud, GitHub Actions OIDC (Workload Identity Federation), and custom domain (`pacemate.qualitysanity.com`) setup for **Pacemate**.

---

## Architecture Summary

- **Project:** `pacemate-prod`
- **Compute:** Google Cloud Run (`europe-west1`, Tier 1 always-free eligible, `min-instances=0`, `max-instances=2`)
- **Build & Deploy:** Source-based deploy (`--source .`) using [Dockerfile](../Dockerfile) (`node:24-alpine`, `@sveltejs/adapter-node`)
- **CI/CD:** Keyless GitHub Actions via Workload Identity Federation ([deploy.yml](../.github/workflows/deploy.yml) — manually triggered via `workflow_dispatch` while iterating on the demo; [ci.yml](../.github/workflows/ci.yml) runs on all pushes & PRs)
- **Domain & Edge CDN:** `https://pacemate.qualitysanity.com` via **Firebase Hosting** ([firebase.json](../firebase.json)) proxying to the `pacemate` Cloud Run service (`europe-west1`) with automatic TLS

---

## 1. Required GitHub Repository Variables

Configured under **GitHub → Settings → Secrets and variables → Actions → Variables**:

| Variable | Example Value |
| :--- | :--- |
| `GCP_PROJECT_ID` | `pacemate-prod` |
| `GCP_REGION` | `europe-west1` |
| `GCP_WIF_PROVIDER` | `projects/<PROJECT_NUMBER>/locations/global/workloadIdentityPools/github-pool/providers/github-provider` |
| `GCP_DEPLOY_SA` | `github-deployer@pacemate-prod.iam.gserviceaccount.com` |

---

## 2. One-Time GCP Bootstrap Commands

```bash
export PROJECT_ID="pacemate-prod"
export REGION="europe-west1"
export GITHUB_REPO="rlindner81/pacemate"
export SERVICE_NAME="pacemate"

gcloud projects create "$PROJECT_ID" --name="Pacemate"
gcloud config set project "$PROJECT_ID"

gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  iamcredentials.googleapis.com
```

### First Deploy (from Source)

```bash
gcloud run deploy "$SERVICE_NAME" \
  --source . \
  --region "$REGION" \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=2 \
  --memory=512Mi \
  --cpu=1 \
  --port=8080 \
  --set-env-vars="ORIGIN=https://pacemate.qualitysanity.com"
```

### Configure Workload Identity Federation (Keyless GitHub OIDC)

```bash
export PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
export DEPLOY_SA="github-deployer@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud iam service-accounts create github-deployer \
  --display-name="GitHub Actions Deployer"

for ROLE in \
  roles/run.admin \
  roles/cloudbuild.builds.editor \
  roles/storage.objectAdmin \
  roles/artifactregistry.writer \
  roles/firebasehosting.admin \
  roles/iam.serviceAccountUser \
  roles/serviceusage.serviceUsageConsumer
do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:${DEPLOY_SA}" \
    --role="$ROLE"
done

gcloud iam workload-identity-pools create github-pool \
  --location="global" \
  --display-name="GitHub Actions Pool"

gcloud iam workload-identity-pools providers create-oidc github-provider \
  --location="global" \
  --workload-identity-pool="github-pool" \
  --display-name="GitHub Actions Provider" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
  --attribute-condition="assertion.repository=='${GITHUB_REPO}'"

gcloud iam service-accounts add-iam-policy-binding "$DEPLOY_SA" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-pool/attribute.repository/${GITHUB_REPO}"
```

---

## 3. Custom Domain (`pacemate.qualitysanity.com`) via Firebase Hosting

Firebase Hosting acts as the CDN front door and rewrites requests to the `pacemate` Cloud Run service ([firebase.json](../firebase.json)).

1. Add Firebase to the existing `pacemate-prod` GCP project in the [Firebase Console](https://console.firebase.google.com/).
2. Deploy the Hosting rewrite config:

```bash
npx firebase-tools deploy --only hosting
```

3. In Firebase Console → **Hosting → Add custom domain**, enter `pacemate.qualitysanity.com` and add the DNS records shown at your registrar.
4. Wait ~10–15 minutes for Firebase Hosting to provision the managed TLS certificate.
