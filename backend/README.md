# Backend - AI Meeting Dashboard API

FastAPI backend for the AI-powered meeting summarizer dashboard.

## Setup

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure environment variables:**
   Create a `.env` file in the `backend/` directory with:
   ```
   DATABASE_URL=postgresql://user:password@localhost/meeting_dashboard
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
   
   Get your Gemini API key from: https://aistudio.google.com/app/apikey

3. **Set up the database:**
   ```bash
   # Create the database (PostgreSQL must be running)
   createdb meeting_dashboard

   # Create tables using SQLAlchemy
   python -c "from app.database import engine, Base; from app.models import Meeting; Base.metadata.create_all(bind=engine)"
   ```

4. **Run the development server:**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

The API will be available at `http://localhost:8000`

## API Endpoints

- `GET /` - Root endpoint
- `GET /health` - Health check
- `POST /api/meetings` - Create a new meeting
- `GET /api/meetings` - List all meetings
- `GET /api/meetings/{id}` - Get a meeting by ID

## Database Setup

Tables are created automatically using SQLAlchemy's `create_all()`. To recreate tables:

```bash
python -c "from app.database import engine, Base; from app.models import Meeting; Base.metadata.create_all(bind=engine)"
```

## Testing

**Test database connection:**
```bash
python test_db.py
```

This will:
- ✅ Test database connection
- ✅ Create tables if they don't exist
- ✅ Verify tables exist
- ✅ Test inserting and deleting data

**Test via API (after starting server):**
```bash
# Start server first
uvicorn app.main:app --reload

# In another terminal, test the health endpoint
curl http://localhost:8000/health

# Create a test meeting
curl -X POST http://localhost:8000/api/meetings \
  -H "Content-Type: application/json" \
  -d '{"raw_notes": "Test meeting notes", "title": "Test Meeting"}'
```

