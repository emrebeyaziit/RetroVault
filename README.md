# RetroVault

RetroVault is an e-commerce website for gaming consoles, video games and accessories, with customer accounts, demo orders and an admin panel.

**Technologies:** React, JavaScript, HTML, CSS, Material UI, Java, Spring Boot, PostgreSQL and Firebase Authentication.

## Quick Start (Windows)

On the configured development computer:

1. Open the main RetroVault folder and double-click `Baslat.bat`.
2. Enter your PostgreSQL password on the first run. It is stored encrypted outside the project.
3. Open http://localhost:5173 if the browser does not open automatically.

Keep the backend and frontend terminals open while using the website. To stop them, press `Ctrl+C` in each terminal.

The admin role is stored in the `app_users` table (`role = 'ADMIN'`); customer accounts are created through the sign-up form.

## First-Time Setup (New Computer)

Install a compatible Java JDK (see `SourceCode/backend/pom.xml`) , Node.js/npm and PostgreSQL. Start PostgreSQL on port 5432. Extract the project ZIP and run the following from its main folder in PowerShell (ensure `psql` is on PATH):

```powershell
psql -U postgres -h localhost -p 5432 -d postgres -c "CREATE DATABASE ecommdb;"
psql -U postgres -h localhost -p 5432 -d ecommdb -v ON_ERROR_STOP=1 -f .\SourceCode\database\ecommdb.sql
cd SourceCode\frontend
npm.cmd install
```

Skip database creation/import if the populated database already exists. For a custom-format `.dump` backup, use `pg_restore` instead of the SQL import command. Configure the database username in `SourceCode/backend/src/main/resources/application.properties` if needed. For Firebase login, configure matching frontend Firebase settings and authorized backend credentials (`GOOGLE_APPLICATION_CREDENTIALS`); enable email/password authentication. Do not include passwords or service-account keys in the ZIP or GitHub.

## Manual Startup (Alternative)

`Baslat.bat` is configured for the development computer's PostgreSQL 18 paths. On other computers, use the following after first-time setup, with PostgreSQL running.

Backend (PowerShell from the main folder):

```powershell
cd SourceCode\backend
$secure = Read-Host "PostgreSQL password" -AsSecureString
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
.\mvnw.cmd spring-boot:run
```

Frontend (separate PowerShell from the main folder):

```powershell
cd SourceCode\frontend
npm.cmd run dev
```

Open http://localhost:5173. The backend runs on port 8080.
