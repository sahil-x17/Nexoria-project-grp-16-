from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import uvicorn
from contextlib import asynccontextmanager
import random
import string
import uuid
from datetime import datetime, timedelta

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import settings
from models import User, AcademicRecord, Prediction
from auth import create_access_token, verify_token, get_password_hash, verify_password
from prediction_service import PredictionService
from college_service import college_recommender
from counsellor_service import counsellor_service
from email_service import EmailService
from career_test_service import generate_questions, _list_available_models

# Initialize services
prediction_service = PredictionService()
email_service = EmailService()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    app.mongodb_client = AsyncIOMotorClient(settings.MONGO_URI)
    app.mongodb = app.mongodb_client.career_predictor
    yield
    # Shutdown
    app.mongodb_client.close()

app = FastAPI(
    title="Career Prediction API",
    description="AI-powered career prediction system for students",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )
    
    # Convert string ID back to ObjectId for MongoDB query
    from bson import ObjectId
    try:
        user = await app.mongodb.users.find_one({"_id": ObjectId(user_id)})
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID format"
        )
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    # Convert ObjectId to string for JSON serialization
    user["_id"] = str(user["_id"])
    return user

@app.get("/")
async def root():
    return {"message": "Career Prediction API"}

@app.get("/health")
async def health_check():
    try:
        # Test MongoDB connection
        await app.mongodb.users.find_one()
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        return {"status": "unhealthy", "database": "disconnected", "error": str(e)}

def generate_otp(length=6):
    """Generate a random OTP"""
    return ''.join(random.choices(string.digits, k=length))

@app.post("/auth/send-otp")
async def send_otp(request: dict):
    """Send OTP to email for registration or login"""
    try:
        email = request.get("email")
        purpose = request.get("purpose", "verification")  # "registration" or "login"
        
        if not email:
            raise HTTPException(status_code=400, detail="Email is required")
        
        # Generate OTP
        otp = generate_otp()
        
        # Store OTP in database with expiration (10 minutes)
        otp_data = {
            "email": email,
            "otp": otp,
            "purpose": purpose,
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(minutes=10),
            "verified": False
        }
        
        # Remove old OTPs for this email
        await app.mongodb.otps.delete_many({"email": email, "purpose": purpose})
        
        # Insert new OTP
        await app.mongodb.otps.insert_one(otp_data)
        
        # Send OTP via email
        purpose_text = "registration" if purpose == "registration" else "login"
        email_sent = await email_service.send_otp_email(email, otp, purpose_text)
        
        if not email_sent:
            raise HTTPException(status_code=500, detail="Failed to send OTP email")
        
        return {"message": "OTP sent successfully", "email": email}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error sending OTP: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to send OTP: {str(e)}")

@app.post("/auth/verify-otp")
async def verify_otp(request: dict):
    """Verify OTP for registration or login"""
    try:
        email = request.get("email")
        otp = request.get("otp")
        purpose = request.get("purpose", "verification")
        
        if not email or not otp:
            raise HTTPException(status_code=400, detail="Email and OTP are required")
        
        # Find OTP in database
        otp_record = await app.mongodb.otps.find_one({
            "email": email,
            "otp": otp,
            "purpose": purpose,
            "verified": False
        })
        
        if not otp_record:
            raise HTTPException(status_code=400, detail="Invalid or expired OTP")
        
        # Check if OTP has expired
        if datetime.utcnow() > otp_record["expires_at"]:
            await app.mongodb.otps.delete_one({"_id": otp_record["_id"]})
            raise HTTPException(status_code=400, detail="OTP has expired")
        
        # Mark OTP as verified
        await app.mongodb.otps.update_one(
            {"_id": otp_record["_id"]},
            {"$set": {"verified": True}}
        )
        
        return {"message": "OTP verified successfully", "email": email}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error verifying OTP: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to verify OTP: {str(e)}")

@app.post("/auth/register")
async def register(user_data: dict):
    try:
        email = user_data.get("email")
        otp = user_data.get("otp")
        
        # Verify OTP first
        if not otp:
            raise HTTPException(status_code=400, detail="OTP is required for registration")
        
        # Find OTP record by email and purpose only (avoids type mismatch on otp field)
        otp_record = await app.mongodb.otps.find_one({
            "email": email,
            "purpose": "registration"
        })

        if not otp_record:
            raise HTTPException(status_code=400, detail="OTP not found. Please request a new one.")

        # Check OTP value manually to avoid type issues
        if str(otp_record.get("otp", "")).strip() != str(otp).strip():
            raise HTTPException(status_code=400, detail="Incorrect OTP. Please check and try again.")

        # Check expiry with timezone awareness
        expires_at = otp_record["expires_at"]
        if hasattr(expires_at, "tzinfo") and expires_at.tzinfo is not None:
            from datetime import timezone
            now = datetime.now(timezone.utc)
        else:
            now = datetime.utcnow()
        if now > expires_at:
            await app.mongodb.otps.delete_one({"_id": otp_record["_id"]})
            raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")
        
        # Check if user already exists
        existing_user = await app.mongodb.users.find_one({"email": email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create new user
        hashed_password = get_password_hash(user_data["password"])
        user = {
            "email": email,
            "password": hashed_password,
            "name": user_data["name"],
            "is_active": True
        }
        
        result = await app.mongodb.users.insert_one(user)
        user["_id"] = str(result.inserted_id)
        del user["password"]
        
        # Delete used OTP
        await app.mongodb.otps.delete_one({"_id": otp_record["_id"]})
        
        # Create access token
        access_token = create_access_token(data={"sub": str(result.inserted_id)})
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": user
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration error: {e}")
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

@app.post("/auth/login")
async def login(credentials: dict):
    email = credentials.get("email")
    password = credentials.get("password")
    otp = credentials.get("otp")
    
    # Verify password first
    user = await app.mongodb.users.find_one({"email": email})
    if not user or not verify_password(password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verify OTP if provided
    if otp:
        otp_record = await app.mongodb.otps.find_one({
            "email": email,
            "purpose": "login"
        })

        if not otp_record:
            raise HTTPException(status_code=400, detail="OTP not found. Please request a new one.")

        # Check OTP value manually
        if str(otp_record.get("otp", "")).strip() != str(otp).strip():
            raise HTTPException(status_code=400, detail="Incorrect OTP. Please check and try again.")

        # Check expiry with timezone awareness
        expires_at = otp_record["expires_at"]
        if hasattr(expires_at, "tzinfo") and expires_at.tzinfo is not None:
            from datetime import timezone
            now = datetime.now(timezone.utc)
        else:
            now = datetime.utcnow()
        if now > expires_at:
            await app.mongodb.otps.delete_one({"_id": otp_record["_id"]})
            raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")

        # Delete used OTP
        await app.mongodb.otps.delete_one({"_id": otp_record["_id"]})
    else:
        # OTP is required for login
        raise HTTPException(status_code=400, detail="OTP is required for login")
    
    access_token = create_access_token(data={"sub": str(user["_id"])})
    user["_id"] = str(user["_id"])
    del user["password"]
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

@app.get("/auth/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return current_user

@app.post("/academic/record")
async def save_academic_record(record_data: dict, current_user: dict = Depends(get_current_user)):
    try:
        import math

        def sanitize(obj):
            """Recursively replace NaN/Infinity with 0 so MongoDB never rejects the doc."""
            if isinstance(obj, dict):
                return {k: sanitize(v) for k, v in obj.items()}
            if isinstance(obj, list):
                return [sanitize(i) for i in obj]
            if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
                return 0.0
            return obj

        record_data = sanitize(record_data)
        record_data["user_id"] = str(current_user["_id"])
        record_data["updated_at"] = datetime.utcnow().isoformat()

        # Use upsert to update existing record or create new one
        result = await app.mongodb.academic_records.update_one(
            {"user_id": str(current_user["_id"])},
            {"$set": record_data},
            upsert=True
        )

        if result.upserted_id:
            return {"id": str(result.upserted_id), "message": "Academic record created successfully"}
        else:
            return {"id": str(current_user["_id"]), "message": "Academic record updated successfully"}
    except Exception as e:
        print(f"Error saving academic record: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save academic record: {str(e)}")

@app.get("/academic/record")
async def get_academic_record(current_user: dict = Depends(get_current_user)):
    record = await app.mongodb.academic_records.find_one({"user_id": str(current_user["_id"])})
    if not record:
        raise HTTPException(status_code=404, detail="Academic record not found")
    record["_id"] = str(record["_id"])
    return record

@app.post("/prediction/generate")
async def generate_prediction(prediction_data: dict, current_user: dict = Depends(get_current_user)):
    try:
        uid = str(current_user["_id"])

        # Get academic record
        academic_record = await app.mongodb.academic_records.find_one({"user_id": uid})
        if not academic_record:
            raise HTTPException(status_code=404, detail="Academic record not found")

        # Fetch all assessment test results to enrich AI insights
        personality_test  = await app.mongodb.personality_tests.find_one({"user_id": uid})
        physical_test     = await app.mongodb.physical_tests.find_one({"user_id": uid})
        behavioural_test  = await app.mongodb.behavioural_tests.find_one({"user_id": uid})
        communication_test= await app.mongodb.communication_tests.find_one({"user_id": uid})

        def clean(doc):
            if not doc: return None
            doc.pop("_id", None); doc.pop("user_id", None)
            return doc

        prediction_data["personality"]    = clean(personality_test)
        prediction_data["physical"]       = clean(physical_test)
        prediction_data["behavioural"]    = clean(behavioural_test)
        prediction_data["communication"]  = clean(communication_test)

        # Generate prediction
        prediction_result = await prediction_service.generate_prediction(academic_record, prediction_data)

        # Save prediction (upsert so regenerate works)
        import math
        def sanitize(obj):
            if isinstance(obj, dict): return {k: sanitize(v) for k, v in obj.items()}
            if isinstance(obj, list): return [sanitize(i) for i in obj]
            if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)): return 0.0
            return obj

        to_save = sanitize({**prediction_result, "user_id": uid, "created_at": datetime.utcnow().isoformat()})
        await app.mongodb.predictions.update_one({"user_id": uid}, {"$set": to_save}, upsert=True)
        saved = await app.mongodb.predictions.find_one({"user_id": uid})
        if saved: saved["_id"] = str(saved["_id"])
        return saved or to_save

    except HTTPException:
        raise
    except Exception as e:
        print(f"Error generating prediction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/prediction/history")
async def get_prediction_history(current_user: dict = Depends(get_current_user)):
    predictions = await app.mongodb.predictions.find({"user_id": str(current_user["_id"])}).to_list(None)
    for pred in predictions:
        pred["_id"] = str(pred["_id"])
    return predictions

@app.get("/aptitude/test")
async def get_aptitude_test(current_user: dict = Depends(get_current_user)):
    """Return the user's career test result if they have completed one. Returns null when no test yet (so Dashboard doesn't get 404)."""
    test = await app.mongodb.aptitude_tests.find_one({"user_id": str(current_user["_id"])})
    if not test:
        return None
    test["_id"] = str(test["_id"])
    return test


@app.get("/career-test/available-models")
async def list_gemini_models():
    """List Gemini models that support generateContent. Use one of these as GEMINI_MODEL in config if generate fails."""
    return {"models": _list_available_models()}


@app.post("/career-test/generate")
async def generate_career_test(current_user: dict = Depends(get_current_user)):
    """Generate 15 random questions for the user's chosen career field via Gemini. Stores correct answers server-side; returns only questions and options."""
    try:
        # Get user's career preference from academic record
        academic = await app.mongodb.academic_records.find_one({"user_id": str(current_user["_id"])})

        # Block if career preference not set
        career_pref = (academic or {}).get("career_preference", "").strip()
        if not career_pref:
            raise HTTPException(
                status_code=400,
                detail="Please set your Career Preference before taking the Aptitude Test."
            )

        # Normalize career preference to a key that career_test_service understands.
        # IMPORTANT: More specific checks MUST come before general ones.
        # e.g. "architect" must be checked BEFORE "engineer" since architecture != engineering.
        cf = career_pref.lower().strip()

        # Define mapping: list of (keywords, career_field_key)
        # Ordered from most specific to most general
        CAREER_MAP = [
            # Architecture — MUST be before engineering
            (["architect"],                                    "architecture"),
            # Engineering
            (["engineer", "comput", "software", "hardware"],  "engineering"),
            # Medical
            (["doctor", "medical", "mbbs", "medicine", "healthcare", "surgeon"],  "medical"),
            # Pharmacy
            (["pharma", "drug", "dispensing"],                "pharmacy"),
            # Law
            (["law", "legal", "lawyer", "advocate", "clat"],  "law"),
            # Business / Management
            (["business", "management", "mba", "entrepreneur", "startup"], "business"),
            # Commerce / Finance
            (["commerce", "finance", "account", "bank", "ca ", "chartered"], "commerce"),
            # Design / Creative
            (["design", "creat", "animation", "graphic", "ux", "ui ", "fashion", "media"], "design"),
            # Arts / Humanities
            (["art", "humanities", "history", "sociology", "psychology", "literature"], "arts"),
            # Teaching / Education
            (["teach", "educat", "professor", "school", "trainer"], "teaching"),
            # Science / Research
            (["science", "research", "biolog", "chemist", "physic", "mathemat"], "science"),
            # Technology / IT
            (["tech", " it ", "information technology", "data", "cyber", "ai ", "machine learn"], "technology"),
            # Government / Civil Services
            (["govern", "civil service", "ias", "ips", "ifs", "upsc", "mpsc", "psc"], "government"),
        ]

        career_field = None
        for keywords, field_key in CAREER_MAP:
            if any(kw in cf for kw in keywords):
                career_field = field_key
                break

        if not career_field:
            # Fallback: use raw preference so Gemini and offline bank get context
            career_field = cf.replace("/", " ").replace("-", " ").strip() or "engineering"

        print(f"[CareerTest] Career preference '{career_pref}' → field '{career_field}'")

        questions_with_correct = generate_questions(career_field)
        session_id = str(uuid.uuid4())

        # Store session with correct answers (never sent to client)
        session_doc = {
            "session_id": session_id,
            "user_id": str(current_user["_id"]),
            "career_field": career_field,
            "questions": questions_with_correct,
            "created_at": datetime.utcnow(),
        }
        await app.mongodb.career_test_sessions.insert_one(session_doc)

        # Return only question text and options (no correct index)
        questions_for_client = [
            {"question": q["question"], "options": q["options"], "runtimeId": i + 1}
            for i, q in enumerate(questions_with_correct)
        ]
        return {
            "session_id": session_id,
            "career_field": career_field,
            "questions": questions_for_client,
        }
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        print(f"Career test generate error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e) or "Failed to generate test. Please try again.")


@app.post("/career-test/submit")
async def submit_career_test(body: dict, current_user: dict = Depends(get_current_user)):
    """Submit answers for a career test session. Backend computes score using stored correct answers and saves result."""
    session_id = body.get("session_id")
    answers = body.get("answers")  # list of 15 integers (option index per question)

    if not session_id or not isinstance(answers, list):
        raise HTTPException(status_code=400, detail="session_id and answers (array) are required")

    session = await app.mongodb.career_test_sessions.find_one({"session_id": session_id})
    if not session:
        raise HTTPException(status_code=404, detail="Test session not found or expired")
    if session["user_id"] != str(current_user["_id"]):
        raise HTTPException(status_code=403, detail="Not your test session")

    questions = session.get("questions") or []
    if len(questions) != 15 or len(answers) != 15:
        raise HTTPException(status_code=400, detail="Invalid answers length")

    correct_count = sum(1 for i, q in enumerate(questions) if answers[i] == q.get("correct"))
    total = len(questions)
    percentage = round((correct_count / total) * 100, 1)

    # Save result to aptitude_tests (same as before for dashboard)
    test_data = {
        "user_id": str(current_user["_id"]),
        "career_field": session["career_field"],
        "total_score": percentage,
        "correct": correct_count,
        "total_questions": total,
        "answers": {str(i): answers[i] for i in range(total)},
    }
    await app.mongodb.aptitude_tests.insert_one(test_data)

    # Invalidate session so it cannot be submitted again
    await app.mongodb.career_test_sessions.delete_one({"session_id": session_id})

    return {
        "message": "Test submitted successfully",
        "correct": correct_count,
        "total": total,
        "total_score": percentage,
    }

@app.get("/language/test")
async def get_language_test(current_user: dict = Depends(get_current_user)):
    test = await app.mongodb.language_tests.find_one({"user_id": str(current_user["_id"])})
    if not test:
        raise HTTPException(status_code=404, detail="Language test not found")
    test["_id"] = str(test["_id"])
    return test

@app.post("/aptitude/test")
async def submit_aptitude_test(test_data: dict, current_user: dict = Depends(get_current_user)):
    # Save aptitude test results
    test_data["user_id"] = str(current_user["_id"])
    result = await app.mongodb.aptitude_tests.insert_one(test_data)
    return {"id": str(result.inserted_id), "message": "Aptitude test submitted successfully"}

@app.post("/language/test")
async def submit_language_test(test_data: dict, current_user: dict = Depends(get_current_user)):
    # Save language test results
    test_data["user_id"] = str(current_user["_id"])
    result = await app.mongodb.language_tests.insert_one(test_data)
    return {"id": str(result.inserted_id), "message": "Language test submitted successfully"}

@app.get("/personal/info")
async def get_personal_info(current_user: dict = Depends(get_current_user)):
    """Get personal information for the current user"""
    info = await app.mongodb.personal_info.find_one({"user_id": str(current_user["_id"])})
    if not info:
        raise HTTPException(status_code=404, detail="Personal information not found")
    info["_id"] = str(info["_id"])
    return info

@app.post("/personal/info")
async def save_personal_info(info_data: dict, current_user: dict = Depends(get_current_user)):
    """Save or update personal information for the current user"""
    info_data["user_id"] = str(current_user["_id"])
    info_data["updated_at"] = datetime.utcnow().isoformat()

    existing = await app.mongodb.personal_info.find_one({"user_id": str(current_user["_id"])})
    if existing:
        await app.mongodb.personal_info.update_one(
            {"user_id": str(current_user["_id"])},
            {"$set": info_data}
        )
        return {"message": "Personal information updated successfully"}
    else:
        info_data["created_at"] = datetime.utcnow().isoformat()
        result = await app.mongodb.personal_info.insert_one(info_data)
        return {"id": str(result.inserted_id), "message": "Personal information saved successfully"}


# ─── New Test Endpoints ────────────────────────────────────────────────────────

def _make_test_endpoints(collection_name: str):
    async def save_test(test_data: dict, current_user: dict = Depends(get_current_user)):
        import math
        def sanitize(obj):
            if isinstance(obj, dict): return {k: sanitize(v) for k, v in obj.items()}
            if isinstance(obj, list): return [sanitize(i) for i in obj]
            if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)): return 0.0
            return obj
        test_data = sanitize(test_data)
        test_data["user_id"] = str(current_user["_id"])
        test_data["created_at"] = datetime.utcnow().isoformat()
        await app.mongodb[collection_name].update_one(
            {"user_id": str(current_user["_id"])},
            {"$set": test_data},
            upsert=True
        )
        return {"message": f"{collection_name} saved"}

    async def get_test(current_user: dict = Depends(get_current_user)):
        doc = await app.mongodb[collection_name].find_one({"user_id": str(current_user["_id"])})
        if not doc:
            raise HTTPException(status_code=404, detail="Test not found")
        doc["_id"] = str(doc["_id"])
        return doc

    return save_test, get_test

_personality_save, _personality_get = _make_test_endpoints("personality_tests")
_physical_save, _physical_get = _make_test_endpoints("physical_tests")
_behavioural_save, _behavioural_get = _make_test_endpoints("behavioural_tests")
_communication_save, _communication_get = _make_test_endpoints("communication_tests")

@app.post("/tests/personality")
async def save_personality(test_data: dict, current_user: dict = Depends(get_current_user)):
    return await _personality_save(test_data, current_user)

@app.get("/tests/personality")
async def get_personality(current_user: dict = Depends(get_current_user)):
    return await _personality_get(current_user)

@app.post("/tests/physical")
async def save_physical(test_data: dict, current_user: dict = Depends(get_current_user)):
    return await _physical_save(test_data, current_user)

@app.get("/tests/physical")
async def get_physical(current_user: dict = Depends(get_current_user)):
    return await _physical_get(current_user)

@app.post("/tests/behavioural")
async def save_behavioural(test_data: dict, current_user: dict = Depends(get_current_user)):
    return await _behavioural_save(test_data, current_user)

@app.get("/tests/behavioural")
async def get_behavioural(current_user: dict = Depends(get_current_user)):
    return await _behavioural_get(current_user)

@app.post("/tests/communication")
async def save_communication(test_data: dict, current_user: dict = Depends(get_current_user)):
    return await _communication_save(test_data, current_user)

@app.get("/tests/communication")
async def get_communication(current_user: dict = Depends(get_current_user)):
    return await _communication_get(current_user)


# ─── College Recommender ──────────────────────────────────────────────────────

@app.get("/colleges/recommend")
async def recommend_colleges(current_user: dict = Depends(get_current_user)):
    """Return personalised college recommendations based on student's full profile."""
    try:
        uid = str(current_user["_id"])

        # Fetch academic record
        academic = await app.mongodb.academic_records.find_one({"user_id": uid})
        if not academic:
            raise HTTPException(status_code=404, detail="Academic record not found. Please complete the Academic Form first.")

        # Fetch latest prediction
        prediction = await app.mongodb.predictions.find_one({"user_id": uid})

        profile = {
            "career_preference": academic.get("career_preference", ""),
            "stream12":          academic.get("stream12", ""),
            "board10":           academic.get("board10", ""),
            "tenth_marks":       academic.get("tenth_marks", {}),
            "twelfth_marks":     academic.get("twelfth_marks", {}),
            "current_degree":    academic.get("current_degree", ""),
            "cgpa":              academic.get("cgpa"),
            "arts_success":      prediction.get("arts_success", 33) if prediction else 33,
            "commerce_success":  prediction.get("commerce_success", 33) if prediction else 33,
            "science_success":   prediction.get("science_success", 34) if prediction else 34,
            "chosen_field_success": prediction.get("chosen_field_success", 60) if prediction else 60,
        }

        result = college_recommender.get_recommendations(profile)
        return result

    except HTTPException:
        raise
    except Exception as e:
        print(f"College recommender error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ─── AI Counsellor Chat ───────────────────────────────────────────────────────

@app.post("/counsellor/chat")
async def counsellor_chat(payload: dict, current_user: dict = Depends(get_current_user)):
    """Send a message to the AI counsellor — gets full student context automatically."""
    try:
        uid = str(current_user["_id"])
        message = (payload.get("message") or "").strip()
        history = payload.get("history", [])  # list of {role, content}

        if not message:
            raise HTTPException(status_code=400, detail="Message cannot be empty")

        # Gather full student profile for context
        academic   = await app.mongodb.academic_records.find_one({"user_id": uid}) or {}
        personal   = await app.mongodb.personal_info.find_one({"user_id": uid}) or {}
        prediction = await app.mongodb.predictions.find_one({"user_id": uid}) or {}
        pers_test  = await app.mongodb.personality_tests.find_one({"user_id": uid}) or {}
        beh_test   = await app.mongodb.behavioural_tests.find_one({"user_id": uid}) or {}
        comm_test  = await app.mongodb.communication_tests.find_one({"user_id": uid}) or {}
        phys_test  = await app.mongodb.physical_tests.find_one({"user_id": uid}) or {}

        profile = {
            "name":               personal.get("name", ""),
            "career_preference":  academic.get("career_preference", ""),
            "stream12":           academic.get("stream12", ""),
            "board10":            academic.get("board10", ""),
            "tenth_marks":        academic.get("tenth_marks", {}),
            "twelfth_marks":      academic.get("twelfth_marks", {}),
            "current_degree":     academic.get("current_degree", ""),
            "cgpa":               academic.get("cgpa"),
            "arts_success":       prediction.get("arts_success"),
            "commerce_success":   prediction.get("commerce_success"),
            "science_success":    prediction.get("science_success"),
            "chosen_field_success": prediction.get("chosen_field_success"),
            "strengths":          prediction.get("strengths", []),
            "weaknesses":         prediction.get("weaknesses", []),
            "personality_scores": pers_test.get("scores"),
            "behavioural_scores": beh_test.get("scores"),
            "communication_scores": comm_test.get("scores"),
            "health_score":       phys_test.get("health_score"),
            "bmi":                phys_test.get("bmi"),
            "bmi_category":       phys_test.get("bmi_category"),
        }

        response_text = await counsellor_service.chat(message, history, profile)

        # Save conversation to DB
        await app.mongodb.counsellor_chats.update_one(
            {"user_id": uid},
            {"$push": {
                "messages": {
                    "$each": [
                        {"role": "user",      "content": message,       "ts": datetime.utcnow().isoformat()},
                        {"role": "assistant", "content": response_text, "ts": datetime.utcnow().isoformat()},
                    ]
                }
            }},
            upsert=True
        )

        return {"reply": response_text}

    except HTTPException:
        raise
    except Exception as e:
        print(f"Counsellor chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/counsellor/history")
async def get_chat_history(current_user: dict = Depends(get_current_user)):
    """Get previous chat messages for this user."""
    try:
        doc = await app.mongodb.counsellor_chats.find_one({"user_id": str(current_user["_id"])})
        if not doc:
            return {"messages": []}
        return {"messages": doc.get("messages", [])[-50:]}  # last 50 messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/counsellor/history")
async def clear_chat_history(current_user: dict = Depends(get_current_user)):
    """Clear chat history for this user."""
    await app.mongodb.counsellor_chats.delete_one({"user_id": str(current_user["_id"])})
    return {"message": "Chat history cleared"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)