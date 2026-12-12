# SKILLMAP — Dynamic Skill Intelligence Platform

A runnable full-stack starter for SIH26044. It includes student registration/login, resume PDF upload and text extraction, skill detection, editable industry role requirements, skill-gap analysis, learning recommendations, job/internship matching, and a basic admin overview.

## Requirements
- Node.js 20+
- npm
- MongoDB running locally OR a MongoDB Atlas connection string

## 1. Configure the backend
```bash
cd server
copy .env.example .env
```
On macOS/Linux use `cp .env.example .env`.

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/skillmap
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_ORIGIN=http://localhost:5173
```
For Atlas, replace `MONGO_URI` with your Atlas connection string. Ensure your IP is allowed in Atlas Network Access.

## 2. Install and run
From the project root:
```bash
npm install
npm run install:all
npm run dev
```
Open http://localhost:5173. API health check: http://localhost:5000/api/health

## 3. First use
1. Register a student account.
2. Upload a text-based PDF resume (scanned image-only PDFs are not OCR processed).
3. Open Skill Analysis and choose a target role.
4. Review detected skills, missing skills, and the suggested roadmap.
5. Open Opportunities to see role matches.

## Demo admin
Register normally, then manually promote an account in MongoDB:
```js
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })
```
Sign out and sign in again to refresh the JWT role. Admin overview is at `/admin`.

## Notes and limitations
- Skill extraction uses a transparent keyword/rule-based NLP baseline. It does not call a paid AI API. You can replace `server/src/services/skillExtractor.js` with an LLM/NLP service later.
- Resume parsing extracts text from selectable-text PDFs. Image-only/scanned PDFs need OCR, which is not included.
- Job and internship listings are sample records stored in `server/src/data/opportunities.js`. They are clearly labelled as sample data; connect a verified employer feed before production.
- This is an SIH prototype, not a production-ready hiring or identity-verification system. Before deployment add email verification, password reset, rate limiting, audit logs, malware scanning, stronger privacy controls, and HTTPS.
- Never commit `.env` or real student resumes to GitHub.
