"""
Feature Engineering for XGBoost Model
Computes feature vectors from cleaned reports for signal confidence prediction
"""
from typing import List, Dict, Any
from datetime import datetime, timedelta
from collections import defaultdict

def compute_xgboost_features(cleaned_reports: List[Dict[str, Any]]) -> Dict[str, float]:
    """
    Compute XGBoost feature vector from a set of cleaned reports
    
    Features:
    1. volume_24h: Number of reports in last 24 hours
    2. source_weighted_volume: Weighted count by source type
       - hospital: 1.0
       - citizen: 0.7
       - social: 0.5
    3. avg_confidence: Average ML confidence from RoBERTa/BioBERT
    4. doctor_agreement_fraction: Fraction of doctors who validated positively
    5. time_slope: Rate of increase in reports (reports per hour)
    """
    now = datetime.now()
    twenty_four_hours_ago = now - timedelta(hours=24)
    
    # Filter reports in last 24 hours
    recent_reports = [
        r for r in cleaned_reports
        if datetime.fromisoformat(r.get('created_at', now.isoformat())) >= twenty_four_hours_ago
    ]
    
    # 1. Volume in last 24 hours
    volume_24h = len(recent_reports)
    
    # 2. Source weighted volume
    source_weights = {
        'hospital': 1.0,
        'citizen': 0.7,
        'social': 0.5
    }
    source_weighted_volume = sum(
        source_weights.get(r.get('source', 'citizen'), 0.5)
        for r in recent_reports
    )
    
    # 3. Average ML confidence
    confidences = [
        r.get('ml_confidence', 0.5)
        for r in recent_reports
        if r.get('ml_confidence') is not None
    ]
    avg_confidence = sum(confidences) / len(confidences) if confidences else 0.5
    
    # 4. Doctor agreement fraction (placeholder - needs validation data)
    # This would be computed from validations table
    doctor_agreement_fraction = 0.0  # TODO: Integrate with validation data
    
    # 5. Time slope: rate of increase in reports
    if len(recent_reports) > 1:
        sorted_reports = sorted(
            recent_reports,
            key=lambda x: datetime.fromisoformat(x.get('created_at', now.isoformat()))
        )
        first_time = datetime.fromisoformat(sorted_reports[0].get('created_at', now.isoformat()))
        last_time = datetime.fromisoformat(sorted_reports[-1].get('created_at', now.isoformat()))
        time_diff_hours = max((last_time - first_time).total_seconds() / 3600, 1)
        time_slope = len(recent_reports) / time_diff_hours
    else:
        time_slope = 0.0
    
    return {
        'volume_24h': float(volume_24h),
        'source_weighted_volume': float(source_weighted_volume),
        'avg_confidence': float(avg_confidence),
        'doctor_agreement_fraction': float(doctor_agreement_fraction),
        'time_slope': float(time_slope)
    }

def compute_features_for_signal(
    drug_id: str,
    symptom_id: str,
    cleaned_reports: List[Dict[str, Any]],
    validations: List[Dict[str, Any]] = None
) -> Dict[str, float]:
    """
    Compute features for a specific drug-symptom signal
    Includes doctor agreement fraction from validations
    """
    # Filter reports for this drug-symptom combination
    signal_reports = [
        r for r in cleaned_reports
        if r.get('drug_id') == drug_id and r.get('symptom_id') == symptom_id
    ]
    
    features = compute_xgboost_features(signal_reports)
    
    # Update doctor agreement fraction if validations provided
    if validations:
        positive_validations = [
            v for v in validations
            if v.get('q1_observing') == 'yes' and v.get('q2_frequency_increase') in ['mild', 'high']
        ]
        features['doctor_agreement_fraction'] = len(positive_validations) / len(validations) if validations else 0.0
    
    return features

