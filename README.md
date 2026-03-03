# Excel / CSV Import MVP

A working demo of a controlled Excel/CSV import workflow built with **Next.js 15**, **TypeScript**, and **Tailwind CSS**.

## Features

- **File Upload** — Drag-and-drop or click to upload `.xlsx`, `.xls`, or `.csv`
- **Column Mapping** — Map spreadsheet columns to internal fields with auto-detection
- **Validation** — Required field checks, type validation, duplicate key detection
- **Data Preview** — Review all rows with filter by status (valid/error/duplicate)
- **Controlled Commit** — Select overwrite period, confirm before writing data
- **Period Overwrite** — Existing records in the date range are replaced on commit

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

A sample CSV is available at `/public/sample-data.csv` — download it from `http://localhost:3000/sample-data.csv` to test.

## Architecture

```
Upload → Parse (SheetJS) → Map Columns → Validate → Stage → Preview → Commit
```

| Step | What happens |
|------|-------------|
| Upload | File parsed with SheetJS, headers extracted, job created |
| Map | User maps source columns to target fields |
| Validate | Required fields, types, intra-file duplicates checked |
| Preview | Staged rows shown in paginated table with error highlighting |
| Commit | Valid rows written, existing records in period overwritten |

### API Routes

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/upload` | Upload and parse file |
| POST | `/api/map` | Submit column mapping, validate |
| GET | `/api/preview?jobId=X&page=N` | Get paginated preview |
| POST | `/api/commit` | Commit valid rows |

### Production Notes

This demo uses in-memory storage. For production (Laravel + MySQL):

- Replace in-memory store with Eloquent models + MySQL
- `import_jobs` table tracks upload state
- `staged_rows` table holds validated data before commit
- Use Laravel queues for large file processing
- Add DB transactions for atomic commit with period overwrite
- Add auth middleware and rate limiting

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- SheetJS (xlsx) for file parsing
