"""
RoBERTa Model Inference Example
Example code for calling RoBERTa model endpoint for text classification
"""
import requests
import json
from typing import Dict, Any

# Example: TorchServe endpoint
ROBERTA_ENDPOINT = "http://localhost:8080/predictions/roberta"

def classify_text_roberta(text: str) -> Dict[str, Any]:
    """
    Classify text using RoBERTa model
    
    Input:
    - text: Raw text from report
    
    Output:
    {
        "classification": "adverse_reaction",
        "confidence": 0.85,
        "categories": {
            "severity": "moderate",
            "type": "skin_reaction"
        }
    }
    """
    payload = {
        "text": text,
        "model": "roberta-base"
    }
    
    try:
        response = requests.post(ROBERTA_ENDPOINT, json=payload, timeout=30)
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print(f"RoBERTa inference error: {e}")
        raise

# Example usage:
# text = "Patient developed skin rash after taking Paracetamol for 3 days"
# result = classify_text_roberta(text)
# print(f"Classification: {result['classification']}")
# print(f"Confidence: {result['confidence']}")

