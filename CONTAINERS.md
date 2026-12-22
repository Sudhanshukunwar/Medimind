# MediMind containers

Use Docker Desktop in Linux mode or Docker Engine with Compose v2. Run from the repository root with Node installed. Generate separate temporary signing keys in PowerShell.

```powershell
$env:ACCESS_TOKEN_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
$env:REFRESH_TOKEN_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
docker compose up --build --wait
```

Open http://localhost:8080. The web container proxies /api to Express. MongoDB is private to this stack and uses a named volume. Use docker compose down to stop it and retain accounts. New signing keys invalidate prior sessions. Use a secret manager for persistent keys. Optional GEMINI_API_KEY enables chat.

PDF extraction runs inside the API container. Predictions contact the existing Hugging Face Space. Test with sample files. The web container expects an API service called api on the Docker network.

## Delivery

Pull requests, preview/* pushes and manual runs execute tests, build the stack and exercise routes, guest cookies and both PDF importers. These checks include a temporary local registry round trip. Pushes to main instead publish those same tested images to ghcr.io/<owner>/<repository>-web and -api tagged with the full commit SHA. GitHub Actions needs permission to write packages. No provider credentials are required.

The existing Vercel and Render Git integrations deploy independently. Container publication does not gate those deployments or change the Hugging Face Space. To test release readiness before merge, require the verify check in repository rules.
