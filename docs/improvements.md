# Improvements Backlog

Tracked technical and operational improvements to revisit once the core demo and backend are established.

---

## Infrastructure & CI/CD

### Dedicated Artifact Registry + GitHub Actions Docker Builds
- **Current setup:** Cloud Run deploys use `--source .` (`source: .` in [deploy.yml](../.github/workflows/deploy.yml)), letting Google Cloud Build build the [Dockerfile](../Dockerfile) and manage the underlying `cloud-run-source-deploy` Artifact Registry repository automatically.
- **Improvement:** Build and push container images directly inside GitHub Actions to a dedicated Artifact Registry repository (`europe-west1-docker.pkg.dev/pacemate-prod/pacemate/pacemate`) with an explicit cleanup policy (keep only the last 2–3 images to stay comfortably inside the 500 MB free tier).
- **Benefits:** Faster deploys (leverages Docker layer caching in GitHub Actions), eliminates the Cloud Build dependency, and gives explicit control over image retention and tagging by commit SHA.
