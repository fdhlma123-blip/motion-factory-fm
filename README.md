# Motion Factory FM

مصنع فيديوهات Motion Graphics عربية: تكتب فكرة لـ **Codex** (من ChatGPT المربوط بالمستودع)، فيكتب المشروع، وتقوم **GitHub Actions** بالتوليد والفحص، ويظهر الفيديو في **Releases**.

```
فكرة → Codex (brief + script + scenes.js) → PR → Actions: TTS → رندر → QA → Release (mp4 + contact.jpg + report)
```

## تجربة سريعة
Actions → **render** → Run workflow → `project = demo-internet-outage`.

## محليًا (اختياري)
```
npm install && npx playwright install chromium && pip install edge-tts
node scripts/make-icons.mjs
node scripts/build.mjs demo-internet-outage --silent --preview   # بدون صوت، للمعاينة
node scripts/verify.mjs demo-internet-outage --preview
```
المراجع: `AGENTS.md` · `docs/ENGINE_API.md` · `docs/DESIGN_GUIDE.md`
