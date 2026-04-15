from flask import Flask, request, jsonify, render_template, send_file
from brain import get_brain
from context_data import SAFETY_TIPS
from complaint_engine import format_complaint_text, generate_pdf
import io
from context_data import SAFETY_TIPS
import random
import os

app = Flask(__name__)

# Initialize AI Brain
brain = get_brain()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')
    
    if not user_message:
        return jsonify({"error": "No message provided"}), 400
    
    result = brain.find_match(user_message)
    
    if result['success']:
        response = {
            "type": "match",
            "category": result['data']['category'],
            "understanding": result['data']['understanding'],
            "why_this_happens": result['data']['why_this_happens'],
            "immediate_actions": result['data']['immediate_actions'],
            "prevent_loss": result['data']['prevent_loss'],
            "file_complaint": result['data']['file_complaint'],
            "smart_tip": result['data']['smart_tip'],
            "score": result['score']
        }
    else:
        response = {
            "type": "unknown",
            "message": result['message'],
            "score": result['score']
        }
    
    return jsonify(response)

@app.route('/tips')
def get_tips():
    # Return 3 random unique tips
    tips = random.sample(SAFETY_TIPS, min(3, len(SAFETY_TIPS)))
    return jsonify(tips)

@app.route('/generate_complaint', methods=['POST'])
def generate_complaint():
    data = request.json
    text_report = format_complaint_text(data)
    return jsonify({"success": True, "report": text_report})

@app.route('/download_pdf', methods=['POST'])
def download_pdf():
    data = request.json
    text_report = format_complaint_text(data)
    pdf_bytes = generate_pdf(text_report)
    
    return send_file(
        io.BytesIO(pdf_bytes),
        mimetype='application/pdf',
        as_attachment=True,
        download_name='Formal_Complaint_SafeNetAI.pdf'
    )

if __name__ == '__main__':
    app.run(debug=True, port=5000)
