# FlowDesk - Shared PDF Management and Sharing Web Application

**FlowDesk** is a production-quality, full-stack SaaS web application designed for uploading, managing, previewing, and sharing PDF files securely. Built strictly with **Plain HTML5, CSS3, Vanilla JavaScript**, **PHP 8+ REST API backend**, and **MySQL Database**.

---

## Key Features

- **Secure Authentication**: User Registration, Login, Logout, Session Persistence, Password Hashing via `password_hash()` and `password_verify()`.
- **Dashboard Overview**: Metrics for uploaded PDFs, shared PDFs, received PDFs, storage meter, quick actions, and recent activity timeline.
- **My PDFs Management**: Complete CRUD operations for PDF files, real-time search by title/filename, filter by visibility (Private/Shared/Public), sort options, pagination, and Grid vs List view toggle.
- **Drag & Drop Upload**: Upload PDF files with drag-and-drop dropzone or file picker, server-side MIME type validation, file size validation, unique filename generation, and upload progress bar.
- **PDF Detail & Embedded Previewer**: Built-in PDF viewer using HTML iframe streaming protected PHP endpoints (`/api/pdfs/{id}/view`), metadata display, and permission handling.
- **Protected File Storage**: Files are stored securely outside direct web access and served through authorization-checked proxy streams (`/api/pdfs/{id}/download`).
- **Direct User-to-User Sharing**: Share PDFs directly with registered users via email, configure permissions (`view` or `download`), add optional personal messages, view share history, and revoke access at any time.
- **Public Share Links**: Generate secure 64-character hex tokens for public link sharing, configure expiration dates, set view-only or download permissions, toggle link active state, and track link view/download statistics.
- **Favorites & Starred Files**: Mark PDFs as favorites for quick access.
- **Activity Log & Audit Trail**: System activity feed logging the last 20 events (Upload, Share, Revoke, View, Download, Link Generation, Profile Updates).
- **Profile & Settings**: Update user name, email, bio, password, and toggle Light/Dark UI theme preferences.
- **Standalone Public Share View**: Unauthenticated visitors opening share links receive a clean public viewer (`public-share.html?token=...`) with expired/disabled link protection.

---

## Tech Stack

- **Frontend**: Plain HTML5, CSS3 (CSS custom properties, Glassmorphic components, Responsive Flexbox/Grid), Vanilla JavaScript (ES6+ Modular Architecture, Fetch API Client, SPA Router).
- **Backend**: PHP 8+ (RESTful JSON API dispatch router, PDO with prepared statements, Session Management).
- **Database**: MySQL 5.7+ / 8.0+ (Normalized relational schema with foreign key constraints, indexes, and cascading deletes).

---

## Directory Structure

```
FlowDesk/
├── config/
│   ├── config.php            # App constants, upload limits, session setup
│   └── database.php          # MySQL PDO singleton connection
├── database/
│   └── schema.sql            # Database creation schema & seed data
├── src/
│   ├── helpers/
│   │   ├── Response.php      # REST API JSON response helper
│   │   ├── Validator.php     # Input validation & sanitization
│   │   ├── FileHelper.php    # Server-side PDF validation & storage
│   │   └── Logger.php        # Activity log creation helper
│   ├── middleware/
│   │   └── AuthMiddleware.php# Session verification middleware
│   ├── models/               # User, Pdf, Share, ShareLink, Favorite, Activity
│   └── controllers/          # Auth, Pdf, Share, Link, Favorite, Activity
├── uploads/                  # Protected upload directory (.gitkeep)
├── public/
│   ├── api/
│   │   └── index.php         # REST API Router
│   ├── assets/
│   │   ├── css/              # main.css, components.css, pdf-viewer.css, auth.css
│   │   └── js/               # utils.js, api.js, components/, views/, router.js
│   ├── index.html            # Main Single-Page Application container
│   └── public-share.html     # Standalone Public Link Viewer
├── README.md
└── .env.example
```

---

## Setup & Installation Guide

### Prerequisites
- **PHP 8.0 or higher** with `pdo_mysql` and `fileinfo` extensions enabled.
- **MySQL 5.7 or higher** (or MariaDB).

### 1. Database Configuration
1. Start your MySQL database server (e.g., via XAMPP, WAMP, Docker, or standalone MySQL).
2. Import the provided schema and seed data into MySQL:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   *(Note: This creates the database `flowdesk` with tables and 2 seed demo users)*

3. (Optional) Create a `.env` file in the project root based on `.env.example` if your database credentials differ:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=flowdesk
   DB_USER=root
   DB_PASS=
   ```

### 2. Start PHP Local Development Server
From the project root directory, run PHP's built-in web server pointing to the `public` directory:
```bash
php -S localhost:8000 -t public
```

### 3. Access Application
Open your web browser and navigate to:
`http://localhost:8000`

---

## Seed Demo Credentials

| User Name | Email Address | Password | Role |
| :--- | :--- | :--- | :--- |
| **Alex Morgan** | `demo@flowdesk.com` | `password123` | Demo User 1 |
| **Sarah Connor** | `sarah@flowdesk.com` | `password123` | Demo User 2 |

---

## REST API Overview

### Authentication
- `POST /api/auth/register` - Create new user account (`name`, `email`, `password`)
- `POST /api/auth/login` - Authenticate user credentials (`email`, `password`)
- `POST /api/auth/logout` - Destroy user session
- `GET /api/auth/me` - Fetch current authenticated user profile
- `PATCH /api/profile` - Update user profile & password
- `GET /api/users/search?q=...` - Search registered users by email

### PDF Management
- `GET /api/pdfs` - List user PDFs (`search`, `visibility`, `sort_by`, `order`, `page`, `limit`)
- `POST /api/pdfs` - Upload PDF document (`file`, `title`, `description`, `visibility`)
- `GET /api/pdfs/{id}` - Get PDF metadata & user permissions
- `PATCH /api/pdfs/{id}` - Update PDF title/description/visibility
- `DELETE /api/pdfs/{id}` - Delete PDF file & records
- `GET /api/pdfs/{id}/view` - Protected inline PDF preview stream
- `GET /api/pdfs/{id}/download` - Protected PDF attachment download stream

### Direct User Sharing
- `POST /api/pdfs/{id}/shares` - Share PDF with user (`email`, `permission`, `message`)
- `GET /api/pdfs/{id}/shares` - List shares for a PDF
- `DELETE /api/shares/{id}` - Revoke or remove share permission
- `GET /api/shared` - List PDFs shared with current user

### Public Share Links
- `POST /api/pdfs/{id}/links` - Create public token share link (`permission`, `expires_at`)
- `GET /api/pdfs/{id}/links` - List links for a PDF
- `PATCH /api/links/{id}` - Update share link status
- `DELETE /api/links/{id}` - Delete share link
- `GET /api/share/{token}` - Public endpoint returning link info
- `GET /api/share/{token}/view` - Stream public PDF view
- `GET /api/share/{token}/download` - Stream public PDF download

### Favorites & Activity
- `GET /api/favorites` - List starred PDFs
- `POST /api/pdfs/{id}/favorite` - Add PDF to favorites
- `DELETE /api/pdfs/{id}/favorite` - Remove PDF from favorites
- `GET /api/activity` - Fetch latest 20 system activity logs

---

## Security Best Practices Implemented

1. **SQL Injection Protection**: 100% of MySQL database queries use PDO prepared statements with parameter binding.
2. **Password Security**: Passwords stored using standard PHP `password_hash()` (bcrypt) and verified using `password_verify()`.
3. **Protected File Proxying**: PDF files stored in protected directory and delivered only after verifying session authorization or valid share tokens.
4. **Input Sanitization & MIME Validation**: Uploaded files validated server-side using `finfo` for MIME type `application/pdf`, extension checks, and size limits.
5. **Path Traversal Protection**: Randomized 32-character hexadecimal filenames generated on server storage.
6. **Public Token Security**: Public share links use 64-character cryptographically secure hex tokens with optional expiry timestamps.
