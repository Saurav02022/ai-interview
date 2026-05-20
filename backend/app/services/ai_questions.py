
import json
import re

import google.generativeai as genai
from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

CATEGORY_PROMPTS: dict[str, str] = {
    "FRONTEND": "React, JavaScript, CSS, performance, accessibility, browser APIs",
    "BACKEND": "Node.js, REST APIs, databases, authentication, caching, scalability",
    "FULLSTACK": "full-stack architecture, API design, state management, deployment",
    "DSA": "data structures, algorithms, time complexity, problem solving",
    "SYSTEM_DESIGN": "distributed systems, scalability, databases, microservices, caching",
    "BEHAVIORAL": "leadership, teamwork, conflict resolution, career growth, STAR method",
    "DEVOPS": "CI/CD, Docker, Kubernetes, cloud infrastructure, monitoring",
    "MOBILE": "React Native, iOS/Android, performance, offline support, app lifecycle",
}


async def generate_questions(category: str) -> list[dict]:
    if category not in CATEGORY_PROMPTS:
        raise ValueError(f"Invalid category: {category}")

    model = genai.GenerativeModel("gemini-2.5-flash-lite")

    prompt = (
        f"You are an expert technical interviewer. "
        f"Generate 6 interview questions for a {category} role covering: "
        f"{CATEGORY_PROMPTS[category]}.\n\n"
        "For each question, provide a concise but complete answer (2-4 sentences) "
        "that an interviewer can use to evaluate responses.\n\n"
        "Respond ONLY with a valid JSON array. No markdown, no backticks, no explanation. "
        'Example format:\n[{"question": "...", "answer": "..."}, ...]'
    )

    response = model.generate_content(prompt)
    text = response.text.strip()
    clean = re.sub(r"^```json|^```|```$", "", text, flags=re.MULTILINE).strip()
    questions = json.loads(clean)

    return questions
