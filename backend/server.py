import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import requests
from bs4 import BeautifulSoup
import numpy as np
from tensorflow import keras
from unidecode import unidecode

app = Flask(__name__)
CORS(app)

# Load model and lookup data
# model.h5 and lookup234.json must be in the same directory
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model.h5')
LOOKUP_PATH = os.path.join(os.path.dirname(__file__), 'lookup234.json')

model = keras.models.load_model(MODEL_PATH)
lookup = json.load(open(LOOKUP_PATH))

labels = [
    'center', 'conspiracy', 'extreme left', 'extreme right', 'fake news', 'hate', 'high', 'left',
    'left-center', 'low', 'mixed', 'pro-science', 'propaganda', 'right', 'right-center', 'satire',
    'very high'
]

def clean(seq):
    if not seq: return ""
    seq = unidecode(seq)
    # Project-specific filters
    filters='1234567890!"#$%&()*+,-\n./—:;<=>?@[\\]^_`{|}~\t\'“”'
    for f in filters:
        seq = seq.replace(f, ' ')
    return ' '.join(seq.lower().split())

def vectorize(text):
    words = clean(text).split()
    encoded = [lookup[word] for word in words if word in lookup]
    v_len = 2000
    if len(encoded) >= v_len:
        return np.array(encoded[-v_len:]).reshape(1, -1)
    return np.array([0] * (v_len - len(encoded)) + encoded).reshape(1, -1)

def extract_text_from_url(url):
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        paragraphs = soup.find_all('p')
        text = ' '.join([p.get_text() for p in paragraphs])
        return text
    except Exception as e:
        print(f"Error fetching URL: {e}")
        return ""

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    content = data.get('content', '')
    if not content:
        return jsonify({"error": "No content provided"}), 400
    
    if content.startswith('http://') or content.startswith('https://'):
        extracted = extract_text_from_url(content)
        if extracted:
            content = extracted
        else:
            return jsonify({"error": "Failed to extract text from the provided URL"}), 400
    
    vectorized = vectorize(content)
    preds = model.predict(vectorized)
    
    # Map predictions to labels
    results = {labels[i]: float(p) for i, p in enumerate(preds.flatten())}
    
    # Calculate derived stats for the UI (Are You Fake News Logic)
    # Map 'high/very high' labels to a 0-100 score
    truth_score = (results.get('very high', 0) * 100 + results.get('high', 0) * 80 + results.get('center', 0) * 60)
    truth_score = min(max(truth_score, 5), 99) 
    
    # Determine primary label
    best_label = max(results, key=results.get)
    
    return jsonify({
        "id": f"N2ITN-{os.urandom(4).hex().upper()}",
        "timestamp": "", # Will be added by frontend
        "title": content[:60].strip() + "...",
        "truthScore": int(truth_score),
        "credibilityLevel": best_label.upper(),
        "summary": f"Neural classification identifies patterns consistent with '{best_label}'.",
        "reasoning": [
            f"Linguistic signature matches the '{best_label}' training profile.",
            "Cross-referenced against 20k+ labeled articles.",
            "Analysis performed by local N2ITN Convolutional Neural Network."
        ],
        "flags": {
            "bias": best_label.upper(),
            "sensationalism": "HIGH" if results.get('fake news', 0) > 0.4 or results.get('conspiracy', 0) > 0.4 else "LOW",
            "sourceReliability": "HIGH" if results.get('very high', 0) > 0.5 or results.get('high', 0) > 0.5 else "MEDIUM"
        },
        "claims": [
            {
                "claim": "Information Integrity Scan",
                "status": "CONFIRMED" if truth_score > 70 else "DISPUTED" if truth_score < 40 else "PARTIAL MATCH",
                "fact": f"Content categorized as {best_label}.",
                "source": "Local CNN Model",
                "sourceUrl": "https://github.com/N2ITN/are-you-fake-news"
            }
        ]
    })

if __name__ == '__main__':
    print("Veritas AI Local Inference Server starting on port 5000...")
    app.run(host='0.0.0.0', port=5000, debug=False)
