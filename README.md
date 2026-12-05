# Hostel Maintenance Requests: Group 9 Prototype

**Course:** Software Engineering group assignment, Milestone 4
**Project:** P3 Hostel maintenance requests | **Track A:** Scrum, layered web application, Factory pattern
**Group:** 9

**Live prototype:** https://hotel-maintainance.netlify.app
**Repository:** https://github.com/mirazmirac1-lab/hotel-maintainance

## What this is

A small working demo of the hostel maintenance system designed in M1 to M3. It prototypes two use cases and one supporting use case:

| Use case | What you can do |
| --- | --- |
| UC2 Report fault | A resident sends a fault report with category, description, block, room and a photo (up to 5 MB). The system returns a reference number. |
| UC7 Assign technician | A warden filters reports, picks a technician who matches the fault category, and sets the priority. |
| UC11 Update job status | A technician starts and completes a job, with an optional note, so the report can be followed from start to finish. |

UC4 Cancel report and UC12 Send status notification (simulated log) are also included.

## How to try it (2 minutes)

1. Open the live link. Choose **Resident**, pick *Electrical*, describe the fault, attach a photo and press **Send report**.
2. Choose **Warden**. The report shows priority *Urgent* (set by the Factory). Choose the technician and press **Assign technician**.
3. Choose **Technician**, select *Asha (Electrical)*, press **Start work**, then **Mark completed**.
4. Return to **Resident** to see status *Completed*. The notification log shows each simulated message.

## How it follows the design (M3)

| Layer | Files |
| --- | --- |
| Presentation | `public/index.html` (responsive web UI), `server.js` (API routes) |
| Business logic | `src/services/ReportService.js` (all rules), `src/services/NotificationService.js`, `src/factories/FaultReportFactory.js` (Factory pattern) |
| Data access | `src/repositories/ReportRepository.js` (JSON file) |

The Factory creates `PlumbingFault`, `ElectricalFault`, `CarpentryFault` or `GeneralFault`, each with its own default priority and required technician category. A layer only calls the layer below it.

## Run locally

Requires Node.js 18 or newer.

```
npm install
npm start
```

Open http://localhost:3000.

## Deploy on Railway

1. Push this folder to a GitHub repository (see below).
2. In Railway choose **New Project**, then **Deploy from GitHub repo**, and select the repository. Railway detects Node.js and runs `npm start`.
3. Open the service **Settings**, then **Networking**, and choose **Generate Domain** to get the public link.
4. To keep reports and photos after a redeploy, add a **Volume** to the service with mount path `/data`, then add the variable `DATA_DIR` with value `/data`. Without a volume, data resets on every deploy, which is acceptable for a demo.
5. Check `https://YOUR-URL/health`. It should return `{"ok":true}`.

Railway supplies the `PORT` variable automatically. No other configuration is needed.

## Push to GitHub

```
git init
git add .
git commit -m "Group 9 hostel maintenance prototype"
git branch -M main
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPO.git
git push -u origin main
```

Commit often during Sprint 6 and let every member commit, because the repository history counts as teamwork evidence.

## API (for testing)

| Method and path | Purpose |
| --- | --- |
| `GET /api/reports` | List all reports |
| `POST /api/reports` | Create a report (multipart: category, description, block, room, photo) |
| `POST /api/reports/:id/cancel` | Cancel a report that is still Submitted |
| `POST /api/reports/:id/assign` | Body: `techId`, `priority` |
| `POST /api/reports/:id/status` | Body: `status` (In progress or Completed), `note` |
| `GET /api/notifications` | Simulated notification log |
| `GET /health` | Health check |

## Known limitations

- Login is simulated with a role switcher, so FR1, NFR4 and NFR7 are not enforced.
- Data is kept in a JSON file, not a database, and is shared by all visitors.
- Rating (FR10), rejection (FR14) and the manager summary (FR15) are modelled in M2 but not built.
- Notifications are a log on the page, not real SMS or email.

## Tests

The test cases TC1 to TC17 are in the M4 document. Run them against the live link and record the results there.

## AI use declaration

Claude was used to help draft the starter code, the project
structure and the README. The group had reviewed the code, ran it locally and on
Railway, and changed these:- the UI text and the default priorities. The tests in the M4 document were run by [NAME/ROLE].