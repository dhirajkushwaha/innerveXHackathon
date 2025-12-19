"""
ML Client - Wrapper for ML model inference endpoints
Handles communication with RoBERTa, BioBERT, and XGBoost models
"""
import requests
import json
from typing import Dict, Any, Optional
import os

class MLClient:
    """Client for ML model inference"""
    
    def __init__(self):
        self.roberta_url = os.getenv("ROBERTA_MODEL_URL", "http://localhost:8080/predictions/roberta")
        self.biobert_url = os.getenv("BIOBERT_MODEL_URL", "http://localhost:8081/predictions/biobert")
        self.xgboost_url = os.getenv("XGBOOST_MODEL_URL", "http://localhost:8082/predictions/xgboost")
        self.timeout = 30
    
    async def classify_with_roberta(self, text: str) -> Dict[str, Any]:
        """
        Classify text using RoBERTa model
        Input: Raw text from report
        Output: Classification results with confidence scores
        """
        # TODO: Implement actual API call
        # Example payload:
        payload = {
            "text": text,
            "model": "roberta-base"
        }
        
        try:
            # response = requests.post(self.roberta_url, json=payload, timeout=self.timeout)
            # return response.json()
            
            # Mock response
            return {
                "classification": "adverse_reaction",
                "confidence": 0.85,
                "categories": {
                    "severity": "moderate",
                    "type": "skin_reaction"
                }
            }
        except Exception as e:
            print(f"RoBERTa inference error: {e}")
            raise
    
    async def extract_entities_with_biobert(self, text: str) -> Dict[str, Any]:
        """
        Extract medical entities using BioBERT model
        Input: Raw text from report
        Output: Extracted entities (drug names, symptoms, etc.)
        """
        payload = {
            "text": text,
            "model": "biobert"
        }
        
        try:
            # response = requests.post(self.biobert_url, json=payload, timeout=self.timeout)
            # return response.json()
            
            # Mock response
            return {
                "entities": [
                    {"text": "Paracetamol", "type": "DRUG", "confidence": 0.92},
                    {"text": "skin rash", "type": "SYMPTOM", "confidence": 0.88}
                ],
                "normalized": {
                    "drug": "Paracetamol",
                    "symptom": "Skin Rash"
                }
            }
        except Exception as e:
            print(f"BioBERT inference error: {e}")
            raise
    
    async def predict_signal_confidence(self, features: Dict[str, float]) -> float:
        """
        Predict signal confidence score using XGBoost model
        Input: Feature vector (volume_24h, source_weighted_volume, etc.)
        Output: Confidence score (0-1)
        """
        payload = {
            "features": features
        }
        
        try:
            # response = requests.post(self.xgboost_url, json=payload, timeout=self.timeout)
            # result = response.json()
            # return result.get("confidenceScore", 0.0)
            
            # Mock response
            return 0.75
        except Exception as e:
            print(f"XGBoost inference error: {e}")
            raise

# Singleton instance
ml_client = MLClient()

