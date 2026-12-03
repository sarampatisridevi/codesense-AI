# 🤖 AI Code Review Assistant

An AI-powered code review application built using **Python, Flask, and Google Gemini AI**. It helps developers identify coding errors, understand their code, generate corrected solutions, and analyse algorithm efficiency.

The application provides intelligent code reviews with detailed explanations, optimization suggestions, and time and space complexity comparisons.

## 🚀 Features

### 1. 🐛 Bug Detection
- Identifies syntax errors.
- Detects logical errors.
- Highlights potential runtime errors.

### 2. 💡 Code Explanation
- Explains submitted code in simple language.
- Helps beginners understand program logic.
- Provides step-by-step insights.

### 3. ⚡ AI Code Correction
- Generates corrected Python code.
- Suggests optimized implementations.
- Improves code readability and efficiency.

### 4. 📊 Complexity Analysis
- Analyses original code complexity.
- Analyses AI-generated code complexity.
- Explains Time Complexity (Big-O).
- Explains Space Complexity (Big-O).

### 5. 🔍 Complexity Comparison
- Compares original and AI-generated code.
- Displays complexity comparisons.
- Identifies performance improvements.
- Explains optimization trade-offs.

### 6. 🕒 Review History
- Automatically saves completed code reviews.
- Allows users to revisit previous reviews.
- View previously submitted code and AI analysis.
- Delete individual records or clear all history.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| Google Gemini AI | AI-powered code analysis |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| LocalStorage | Review history storage |
| python-dotenv | Environment variable management |

## 📁 Project Structure

```text
AI-Code-Review-Assistant/
│
├── app.py
├── .env
├── requirements.txt
│
├── templates/
│   └── index.html
│
├── static/
│   ├── style.css
│   └── script.js
│
└── README.md
```

## ⚙️ Installation and Setup

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### Step 2: Navigate to the Project

```bash
cd AI-Code-Review-Assistant
```

### Step 3: Create a Virtual Environment

```bash
python -m venv venv
```

### Step 4: Activate the Environment

**Windows:**

```bash
venv\Scripts\activate
```

### Step 5: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 6: Configure Gemini API Key

Create a `.env` file in the root directory.

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace `your_gemini_api_key` with your actual Gemini API key.

Never upload your `.env` file or expose your API key on GitHub.

### Step 7: Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

## 🔄 How It Works

1. User enters Python code into the application.
2. Flask receives the submitted code.
3. The backend sends the code and review instructions to Google Gemini AI.
4. Gemini analyses the code and generates feedback.
5. The application displays bugs, explanations, corrected code, and complexity analysis.
6. The completed review is saved in browser LocalStorage.
7. Users can revisit or delete previous reviews through the History section.

## 🎯 Project Objective

The primary objective of this project is to simplify code reviewing and help developers improve their programming skills through AI-powered assistance.

It aims to reduce manual debugging effort, improve code quality, and help developers understand algorithm efficiency.

## 🔮 Future Enhancements

- Support for multiple programming languages.
- Downloadable code review reports.
- Syntax highlighting.
- Graphical time and space complexity visualization.
- User authentication and cloud-based review history.
- Advanced code optimization recommendations.

## 👩‍💻 Author

**Sridevi Sarampati**

AI Code Review Assistant

---

⭐ If you find this project useful, consider giving it a star!