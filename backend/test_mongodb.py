import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from motor.motor_asyncio import AsyncIOMotorClient
from config import settings

async def test_mongodb():
    try:
        client = AsyncIOMotorClient(settings.MONGO_URI)
        db = client.career_predictor
        
        # Test connection
        await db.users.find_one()
        print("SUCCESS: MongoDB connection successful!")
        
        # Test insert
        test_user = {
            "email": "test@example.com",
            "password": "test123",
            "name": "Test User",
            "is_active": True
        }
        
        result = await db.users.insert_one(test_user)
        print(f"SUCCESS: Test user inserted with ID: {result.inserted_id}")
        
        # Clean up test user
        await db.users.delete_one({"_id": result.inserted_id})
        print("SUCCESS: Test user cleaned up")
        
        client.close()
        return True
        
    except Exception as e:
        print(f"ERROR: MongoDB connection failed: {e}")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_mongodb())
    if success:
        print("\nSUCCESS: MongoDB is ready for the application!")
    else:
        print("\nWARNING: Please check your MongoDB connection settings.")
