from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

class User(BaseModel):
    email: EmailStr
    password: str
    name: str
    is_active: bool = True

class AcademicRecord(BaseModel):
    user_id: str
    
    # Optional current degree information
    current_degree: Optional[str] = None  # Engineering, Pharmacy, Medical, Business, Arts, etc.
    degree_stream: Optional[str] = None   # CS, IT, AI&DS, EnTC, etc.
    cgpa: Optional[float] = None
    
    # 10th Board marks (compulsory)
    tenth_marks: Dict[str, float] = {
        "english": 0.0,
        "maths": 0.0,
        "science": 0.0,
        "social_science": 0.0,
        "marathi": 0.0,
        "hindi": 0.0
    }
    
    # 12th Board marks
    twelfth_marks: Dict[str, float] = {
        "maths": 0.0,
        "physics": 0.0,
        "chemistry": 0.0,
        "biology": 0.0,
        "english": 0.0,
        "history": 0.0,
        "geography": 0.0,
        "political_science": 0.0
    }
    
    # Career preference
    career_preference: Optional[str] = None  # engineering, doctor, etc.
    
    created_at: datetime = datetime.now()
    updated_at: datetime = datetime.now()

class AptitudeTest(BaseModel):
    user_id: str
    scores: Dict[str, float] = {}  # Different aptitude categories
    total_score: float = 0.0
    completed_at: datetime = datetime.now()

class LanguageTest(BaseModel):
    user_id: str
    scores: Dict[str, float] = {}  # Different language skills
    total_score: float = 0.0
    completed_at: datetime = datetime.now()

class Prediction(BaseModel):
    user_id: str
    
    # Career success percentages
    chosen_field_success: Optional[float] = None
    current_degree_success: Optional[float] = None
    
    # Arts, Commerce, Science success percentages
    arts_success: float = 0.0
    commerce_success: float = 0.0
    science_success: float = 0.0
    
    # Additional insights
    strengths: List[str] = []
    weaknesses: List[str] = []
    recommendations: List[str] = []
    
    # Chart data for visualization
    chart_data: Dict[str, Any] = {}
    
    created_at: datetime = datetime.now()

class CareerRecommendation(BaseModel):
    career_field: str
    success_percentage: float
    reasoning: str
    required_skills: List[str]
    suggested_courses: List[str]

