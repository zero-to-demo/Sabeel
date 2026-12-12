# Host the Ask server on Hugging Face Spaces

Free, no card. The APK needs this because phones can't reach a laptop's localhost.

## One time

1. Make an account at huggingface.co and verify the email.
2. New Space: name `sabeel-assistant`, SDK **Docker** (Blank), hardware **CPU basic (free)**, visibility **Public**.
3. Space → Settings → **Variables and secrets** → New secret:
   - `GEMINI_API_KEY`
   - `QAF_API_KEY`
   Secrets are never shown in the repo or the build log. Don't put them in a Variable.
4. Settings → Access tokens → new token with **Write** permission. This is your git password for the push.

## Each deploy

```powershell
node scripts/prepareHuggingFace.mjs
cd .hf-space
git init -b main
git add .
git commit -m "Deploy Ask server"
git remote add space https://huggingface.co/spaces/<your-username>/sabeel-assistant
git push space main --force
```

Username: your Hugging Face username. Password: the token from step 4.

The build takes a few minutes. When the Space says **Running**, open:

`https://<your-username>-sabeel-assistant.hf.space/health`

It should show `{"ok":true}`.

## Point the app at it

Set `EXPO_PUBLIC_ASSISTANT_URL=https://<your-username>-sabeel-assistant.hf.space` before building the APK. The address is public. Only the keys are secret.

## Notes

- Free Spaces go to sleep after a while without visitors. The first request then takes up to a minute, so keep the app's Ask timeout at 60 seconds.
- `.hf-space/` is git-ignored in this repo. It holds no keys: `server/.env` is never copied.
- Rate limits live in server memory and reset when the Space restarts.
