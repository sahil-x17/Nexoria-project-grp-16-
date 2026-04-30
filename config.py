import os
from dotenv import load_dotenv

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(_BASE_DIR, ".env"))

class Settings:
    # Database Configuration
    MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://gedamsahil001:UxzCs413k1dUHIaR@cluster0.nbfsab1.mongodb.net/career-predictor")
    
    # JWT Configuration
    JWT_SECRET = os.getenv("JWT_SECRET", "sahil-secret")
    JWT_EXPIRE = os.getenv("JWT_EXPIRE", "7d")
    
    # Email Configuration
    # TODO: Replace these with your email credentials
    # For Gmail: Use an App Password (not your regular password)
    # Steps: Google Account > Security > 2-Step Verification > App Passwords
    EMAIL_USER = os.getenv("EMAIL_USER", "gedamsahil001@gmail.com")  # ⬅️ PASTE YOUR EMAIL HERE
    EMAIL_PASS = os.getenv("EMAIL_PASS", "efzx lcjl itnx anvl")  # ⬅️ PASTE YOUR EMAIL APP PASSWORD HERE
    
    # AI Configuration
    # Gemini Developer API key.
    # IMPORTANT: The key that was previously committed to this repo has been disabled by Google (reported as leaked).
    # Put your own key in a `.env` file as GEMINI_API_KEY=... (recommended) or set it in your environment.
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyDcMN63bE7yrjPvg7BOAZVW2qgcKfWULGc")
    # Optional: override model name (comma-separated is supported, e.g. "gemini-1.5-flash,gemini-1.5-pro").
    # If unset, the backend will try a safe fallback list.
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

settings = Settings()

