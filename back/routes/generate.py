from flask import Blueprint, request, jsonify
from groq import Groq
import os
import json
import re
from dotenv import load_dotenv

load_dotenv()

generate_bp = Blueprint("generate", __name__)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@generate_bp.route('/api/generate', methods=['POST'])
def generate_content():
    data = request.get_json()
    topic = data.get("topic", "")
    tone = data.get("tone", "professional")

    prompt = f"""
You are a helpful AI writing assistant. Your task is to generate content for a LinkedIn post based on the given topic and tone.

Please return your response **strictly as JSON**, with these keys:
- "variants": list of 3 short LinkedIn post variants (1-2 lines each)
- "hashtags": list of 5 relevant hashtags (as strings)
- "suggested_image_prompt": a 1-line creative prompt for an AI image generator

📌 IMPORTANT:
- DO NOT add any explanation, greeting, or closing statement.
- ONLY return the JSON object, nothing more.

Topic: "{topic}"
Tone: "{tone}"

Output JSON format:
{{
  "variants": ["", "", ""],
  "hashtags": ["", "", "", "", ""],
  "suggested_image_prompt": ""
}}
"""

    try:
        completion = client.chat.completions.create(
            model="llama3-70b-8192",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
        )

        text = completion.choices[0].message.content
        print("Raw LLM response:", text)

        try:
            parsed = json.loads(text)
        except json.JSONDecodeError:
            json_match = re.search(r'\{(?:[^{}]|(?R))*\}', text, re.DOTALL)
            if json_match:
                try:
                    parsed = json.loads(json_match.group(0))
                except:
                    parsed = {"variants": [text], "hashtags": [], "suggested_image_prompt": "" }
            else:
                parsed = {
                    "variants": [text],
                    "hashtags": [],
                    "suggested_image_prompt": ""
                }

        parsed.setdefault("variants", [text])
        parsed.setdefault("hashtags", [])
        parsed.setdefault("suggested_image_prompt", "")

        return jsonify({"result": parsed})

    except Exception as e:
        print("Error in LLM processing:", str(e))
        fallback = {
            "variants": ["Something went wrong. Please try again."],
            "hashtags": [],
            "suggested_image_prompt": ""
        }
        return jsonify({"result": fallback}), 200
