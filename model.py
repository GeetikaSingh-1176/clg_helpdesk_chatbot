from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import json
from database import get_faqs

# Load model safely
try:
    model = SentenceTransformer('all-MiniLM-L6-v2')
except Exception as e:
    print("Model load error:", e)
    model = None

# Load JSON FAQ
with open("data/faq.json", encoding="utf-8") as f:
    faq_data = json.load(f)

questions = []
answers = []

for faq in faq_data:
    questions.append(faq["question"])
    answers.append(faq["answer"])

    for var in faq.get("variations", []):
        questions.append(var)
        answers.append(faq["answer"])

# Create embeddings
question_embeddings = model.encode(questions) if model else []


# ==============================
# 🤖 AI RESPONSE
# ==============================
def get_ai_response(user_input):
    if not model:
        return None

    user_embedding = model.encode([user_input])
    similarities = cosine_similarity(user_embedding, question_embeddings)

    best_index = similarities.argmax()
    score = similarities[0][best_index]

    if score > 0.65:
        return answers[best_index]

    return None


# ==============================
# 💬 MAIN RESPONSE
# ==============================
def get_response(user_input, username="User"):
    user_input = user_input.lower()

    # ✅ 1. DATABASE FAQ
    try:
        faqs = get_faqs() or []

        for q, a in faqs:
            if q and q.lower() in user_input:
                return a
    except Exception as e:
        print("FAQ Error:", e)

    # 🤖 2. AI
    ai_reply = get_ai_response(user_input)

    if ai_reply:
        return ai_reply

    # ❌ 3. FALLBACK
    return "Sorry, I didn't understand. Please try again."