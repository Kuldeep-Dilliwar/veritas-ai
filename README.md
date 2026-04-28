<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Veritas AI - Information Integrity Scanner

Veritas AI is a global initiative dedicated to preserving information integrity through advanced neural analysis and decentralized fact-checking. It evaluates articles to generate a "Truth Score" and a "Credibility Level" based on linguistic signatures.

## 🚀 Getting Started with Docker

The easiest way to run Veritas AI is using Docker. You do not need to install Node.js, Python, or create virtual environments. 

**Prerequisites:** 
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed on your machine.
- A free [Supabase](https://supabase.com/) account for the database.

### 1. Database Setup (Supabase)
Veritas AI uses Supabase to store analysis history and verified sources. 
1. Create a free project at [Supabase](https://supabase.com/).
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Open the `supabase_schema.sql` file in this repository, copy all the text, and paste it into the SQL Editor. 
4. Click **Run**. 
*(This single script automatically creates all required tables, sets up secure access policies, and populates the database with default trusted sources!)*

### 2. Environment Variables
1. Copy `.env.example` and rename it to `.env`.
2. Go to **Project Settings > API** in Supabase and paste your Project URL and Anon Key into the `.env` file.

```env
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key"
VITE_API_URL="http://localhost:5000"
```

### 3. Run the Application
Open your terminal in the root directory of this project and run:

```bash
docker-compose up --build
```

Docker will download all required dependencies and start the services:
- **Frontend Dashboard:** [http://localhost:3000](http://localhost:3000)
- **AI Neural Backend:** [http://localhost:5000](http://localhost:5000)

---

## 🛠️ Running Locally (Without Docker)

If you prefer to run the application directly on your machine:

**Prerequisites:** 
- Node.js (v20+)
- pnpm (`npm install -g pnpm`)
- Python 3.11

1. **Setup the Backend:**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
   pip install -r requirements.txt
   ```
2. **Setup the Frontend:**
   ```bash
   pnpm install
   ```
3. **Run both services (Linux/Mac):**
   ```bash
   ./run
   ```
4. **Run both services (Windows):**
   Double-click `run.bat` or execute `.\run.bat` in your terminal.
