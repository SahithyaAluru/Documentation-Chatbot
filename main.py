import google.generativeai as genai
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

genai.configure(api_key="AIzaSyADTejUM_8FTtn8S-zcFXNWzXR3DBpnPtA")
model = genai.GenerativeModel("gemini-1.5-flash")

app = FastAPI()

# Enable CORS for local development and static file serving
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Secure with specific origins in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    user_input: str
    history: list = []

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    chat = model.start_chat(history=request.history)
    response = chat.send_message(request.user_input)
    return {"response": response.text}
