import google.generativeai as genai

genai.configure(api_key="AIzaSyADTejUM_8FTtn8S-zcFXNWzXR3DBpnPtA")

model = genai.GenerativeModel("gemini-1.5-flash")

print("Pharma Chatbot 🤖 (type 'exit' to quit)\n")

chat = model.start_chat(history=[])

while True:
    user_input = input("You: ")
    if user_input.lower() in ["exit", "quit"]:
        print("Chatbot: Goodbye! Take care 💊")
        break
    
    response = chat.send_message(user_input)
    print("Chatbot:", response.text)