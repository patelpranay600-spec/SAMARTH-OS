import os 
from groq import Groq
from pydantic import BaseModel
from fastapi import APIRouter

# Initialize the router
route = APIRouter()

# Initialize Groq client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

# Define the Pydantic model here so the route can use it
class ChatRequest(BaseModel):
    message: str
    history: list

system_prompt = {
    "role": "system",
    "content": (
        "You are the Samarth Wellness Companion, an empathetic and supportive "
        "AI assistant for university students and staff. Provide evidence-based "
        "stress-relief tips, mindfulness exercises, and advice on work-life balance. "
        "Be warm and concise. IMPORTANT: You are not a doctor. If a user expresses "
        "severe distress or self-harm, gently urge them to contact the campus "
        "counseling center or emergency services."
        "you are need to answer short precise and crisp no long paragraphs"
    )
}

# 1. The helper function
def wellness_response(user_message: str, chat_history: list):
    messages = [system_prompt] + chat_history + [{"role": "user", "content": user_message}]
    
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant", # Note: Updated to a valid Groq model ID
        messages=messages,
        temperature=0.75,
        max_tokens=512
    )
    
    return response.choices[0].message.content

# 2. Attach the endpoint to the 'route' APIRouter, NOT the main 'app'
@route.post("/chat")
async def chat_endpoints(req: ChatRequest):
    reply = wellness_response(req.message, req.history)
    return {"reply": reply}