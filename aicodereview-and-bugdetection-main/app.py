
import os

from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai
from google.genai import types

# ==========================================
# 1. LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()

app = Flask(__name__)

# ==========================================
# 2. GEMINI API CONFIGURATION
# ==========================================

api_key = os.getenv("GEMINI_API_KEY")

GEMINI_MODEL = "gemini-3.5-flash-lite"

client = None

if api_key:
    client = genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            retry_options=types.HttpRetryOptions(
                attempts=5,
                initial_delay=2.0,
                max_delay=30.0,
                exp_base=2.0,
                jitter=1.0
            )
        )
    )
    print("Gemini client initialized successfully!")
else:
    print("WARNING: Gemini API key not found!")


# ==========================================
# 3. HOME ROUTE
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


# ==========================================
# 4. CODE REVIEW ROUTE
# ==========================================

@app.route("/review", methods=["POST"])
def review_code():

    data = request.get_json(silent=True) or {}

    code = data.get("code", "")

    # Validate empty code
    if not isinstance(code, str) or not code.strip():
        return jsonify({
            "error": "Please enter some Python code."
        }), 400

    # Validate code length
    if len(code) > 15000:
        return jsonify({
            "error": "Please enter code containing fewer than 15000 characters."
        }), 400

    # Check API key
    if client is None:
        return jsonify({
            "error": "Gemini API key is missing. Please check your .env file."
        }), 500

    # ======================================
    # 5. GEMINI AI PROMPT
    # ======================================

    prompt = f"""

You are an expert Python code reviewer and algorithm optimization specialist.

Analyse the following Python code carefully.

Provide your answer using these sections:

1. BUG DETECTION

Identify syntax errors, logical errors, and possible runtime errors.
If there are no obvious bugs, clearly say so.

2. CODE EXPLANATION

Explain what the original code does in simple beginner-friendly language.

3. CORRECTED AND OPTIMIZED CODE

Provide a corrected and optimized version of the code.
If no correction or optimization is necessary, explain that.
Keep the code beginner-friendly and readable.

4. ORIGINAL CODE - COMPLEXITY ANALYSIS

Analyse the user's original submitted code.

Include:
- Time Complexity with Big-O notation.
- Explain why this time complexity occurs.
- Space Complexity with Big-O notation.
- Explain the memory usage.

5. AI-GENERATED CODE - COMPLEXITY ANALYSIS

Analyse the corrected or optimized code you generated.

Include:
- Time Complexity with Big-O notation.
- Explain why this time complexity occurs.
- Space Complexity with Big-O notation.
- Explain the memory usage.

6. COMPLEXITY COMPARISON

Compare the original code and the AI-generated code.

Provide a table with these columns:

Metric | Original Code | AI-Generated Code | Improvement

Include:
- Time Complexity.
- Space Complexity.
- Algorithmic approach.
- Performance difference.

Explain whether the new code is actually more efficient.

If the time complexity remains the same, explain whether other improvements
were made, such as readability, bug correction, fewer operations, or
better implementation.

Do not claim an algorithmic improvement unless it is justified.

7. OPTIMIZATION SUMMARY

Clearly explain:
- What was improved.
- Whether time complexity improved.
- Whether space complexity improved.
- Any trade-offs between time and space.
- Whether the original code was already optimal.

Important:
- Do not execute the submitted code.
- Do not invent bugs or optimizations.
- If the code is incomplete, mention that.
- Clearly distinguish definite errors from possible issues.
- Analyse the actual algorithms, not just the syntax.
- Give accurate Big-O estimates.
- Do not claim an optimization when both versions have the same
  asymptotic complexity.
- Explain using beginner-friendly language.
- If the original code cannot be meaningfully optimized,
  clearly state that.

Python code to review:

{code}
"""

    # ======================================
    # 6. SEND REQUEST TO GEMINI
    # ======================================

    try:

        print("Sending code to Gemini...")

        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt
        )

        analysis = response.text

        if not analysis:
            return jsonify({
                "error": "Gemini returned an empty response. Please try again."
            }), 502

        print("Gemini review completed successfully!")

        return jsonify({
            "analysis": analysis
        }), 200

    # ======================================
    # 7. ERROR HANDLING
    # ======================================

    except Exception as error:

        error_message = str(error)

        print("Gemini API Error:", error_message)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({
                "error": "Gemini is temporarily experiencing high demand. Please try again later.",
                "retryable": True
            }), 503

        if "429" in error_message or "RESOURCE_EXHAUSTED" in error_message:

            return jsonify({
                "error": "Gemini API quota or rate limit reached. Please check your API usage.",
                "retryable": True
            }), 429

        return jsonify({
            "error": "Unable to review your code. Please check your API configuration.",
            "retryable": False
        }), 502


# ==========================================
# 8. START FLASK APPLICATION
# ==========================================

if __name__ == "__main__":

    print("Starting AI Code Review Assistant...")

    app.run(debug=True)
