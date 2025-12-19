"""
BioBERT Model Inference Example
Example code for calling BioBERT model endpoint for entity extraction
"""
import requests
import json
from typing import Dict, Any, List

# Example: TorchServe endpoint
BIOBERT_ENDPOINT = "http://localhost:8081/predictions/biobert"

def extract_entities_biobert(text: str) -> Dict[str, Any]:
    """
    Extract medical entities using BioBERT model
    
    Input:
    - text: Raw text from report
    
    Output:
    {
        "entities": [
            {"text": "Paracetamol", "type": "DRUG", "confidence": 0.92},
            {"text": "skin rash", "type": "SYMPTOM", "confidence": 0.88}
        ],
        "normalized": {
            "drug": "Paracetamol",
            "symptom": "Skin Rash"
        }
    }
    """
    payload = {
        "text": text,
        "model": "biobert"
    }
    
    try:
        response = requests.post(BIOBERT_ENDPOINT, json=payload, timeout=30)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"BioBERT inference error: {e}")
        raise

# Example usage:
# text = "Patient developed skin rash after taking Paracetamol 500mg for 3 days"
# result = extract_entities_biobert(text)
# print(f"Drugs: {[e['text'] for e in result['entities'] if e['type'] == 'DRUG']}")
# print(f"Symptoms: {[e['text'] for e in result['entities'] if e['type'] == 'SYMPTOM']}")

