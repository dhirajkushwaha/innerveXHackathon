"""
Signal Aggregation Engine
Groups cleaned reports into candidate signals and computes weighted scores
"""
from typing import List, Dict, Any
from datetime import datetime, timedelta
from collections import defaultdict

# TODO: Import database models and ML client
# from app.database import get_db
# from app.models.report import CleanedReport
# from app.models.signal import Signal
# from app.services.ml_client import ml_client
# from app.events.producer import kafka_producer

# Configuration thresholds
MIN_REPORTS_FOR_SIGNAL = 3  # TODO: Tune this threshold
MIN_CONFIDENCE_SCORE = 0.6  # TODO: Tune this threshold
TIME_WINDOW_HOURS = 24  # Reports within this window are grouped together

def aggregate_signals(cleaned_reports: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Aggregate cleaned reports into candidate signals
    
    Pseudocode:
    1. Group reports by (drug_id, symptom_id) within time window
    2. For each group, compute:
       - volume_24h: Number of reports in last 24 hours
       - source_weighted_volume: Weighted count by source type
       - avg_confidence: Average ML confidence score
       - doctor_agreement_fraction: Fraction of doctors who validated
       - time_slope: Rate of increase in reports over time
    3. Compute weighted score using XGBoost features
    4. If score > threshold, create candidate signal
    5. Publish CANDIDATE_SIGNAL_CREATED event
    """
    # Group reports by (drug_id, symptom_id)
    grouped_reports = defaultdict(list)
    
    for report in cleaned_reports:
        key = (report.get('drug_id'), report.get('symptom_id'))
        grouped_reports[key].append(report)
    
    candidate_signals = []
    
    for (drug_id, symptom_id), reports in grouped_reports.items():
        # Filter reports within time window
        now = datetime.now()
        recent_reports = [
            r for r in reports
            if (now - datetime.fromisoformat(r['created_at'])).total_seconds() / 3600 <= TIME_WINDOW_HOURS
        ]
        
        if len(recent_reports) < MIN_REPORTS_FOR_SIGNAL:
            continue
        
        # Compute features for XGBoost
        features = compute_features(recent_reports)
        
        # Get confidence score from XGBoost model
        # TODO: Call ml_client.predict_signal_confidence(features)
        confidence_score = 0.75  # Placeholder
        
        if confidence_score >= MIN_CONFIDENCE_SCORE:
            # Create candidate signal
            signal = {
                'signal_id': f"signal_{datetime.now().timestamp()}",
                'drug_id': drug_id,
                'drug_name': recent_reports[0].get('drug_name'),
                'symptom_id': symptom_id,
                'symptom_name': recent_reports[0].get('symptom_name'),
                'confidence_score': confidence_score,
                'report_count': len(recent_reports),
                'regions_affected': len(set(r.get('state') for r in recent_reports if r.get('state'))),
                'severity_trend': compute_severity_trend(recent_reports),
                'created_at': datetime.now().isoformat(),
                'features': features
            }
            
            candidate_signals.append(signal)
            
            # Publish CANDIDATE_SIGNAL_CREATED event
            # TODO: kafka_producer.publish("signals.candidate", {
            #     "event": "CANDIDATE_SIGNAL_CREATED",
            #     "signalId": signal['signal_id'],
            #     "data": signal,
            #     "timestamp": datetime.now().isoformat()
            # })
    
    return candidate_signals

def compute_features(reports: List[Dict[str, Any]]) -> Dict[str, float]:
    """
    Compute XGBoost feature vector from reports
    Features:
    - volume_24h: Number of reports in last 24 hours
    - source_weighted_volume: Weighted count by source (hospital=1.0, citizen=0.7, social=0.5)
    - avg_confidence: Average ML confidence from RoBERTa/BioBERT
    - doctor_agreement_fraction: Fraction of doctors who validated positively
    - time_slope: Rate of increase in reports (reports/hour)
    """
    now = datetime.now()
    
    # Volume in last 24 hours
    volume_24h = len(reports)
    
    # Source weighted volume
    source_weights = {
        'hospital': 1.0,
        'citizen': 0.7,
        'social': 0.5
    }
    source_weighted_volume = sum(
        source_weights.get(r.get('source', 'citizen'), 0.5)
        for r in reports
    )
    
    # Average ML confidence
    confidences = [r.get('ml_confidence', 0.5) for r in reports if r.get('ml_confidence')]
    avg_confidence = sum(confidences) / len(confidences) if confidences else 0.5
    
    # Doctor agreement fraction (placeholder - needs validation data)
    doctor_agreement_fraction = 0.0  # TODO: Compute from validations table
    
    # Time slope: rate of increase
    if len(reports) > 1:
        sorted_reports = sorted(reports, key=lambda x: x.get('created_at', ''))
        first_time = datetime.fromisoformat(sorted_reports[0].get('created_at', now.isoformat()))
        last_time = datetime.fromisoformat(sorted_reports[-1].get('created_at', now.isoformat()))
        time_diff_hours = max((last_time - first_time).total_seconds() / 3600, 1)
        time_slope = len(reports) / time_diff_hours
    else:
        time_slope = 0.0
    
    return {
        'volume_24h': float(volume_24h),
        'source_weighted_volume': float(source_weighted_volume),
        'avg_confidence': float(avg_confidence),
        'doctor_agreement_fraction': float(doctor_agreement_fraction),
        'time_slope': float(time_slope)
    }

def compute_severity_trend(reports: List[Dict[str, Any]]) -> str:
    """
    Compute severity trend: Increasing, Stable, or Decreasing
    """
    severities = [r.get('severity') for r in reports if r.get('severity')]
    if not severities:
        return "Unknown"
    
    # Simple heuristic: compare first half vs second half
    mid = len(severities) // 2
    first_half_avg = sum(1 if s in ['severe', 'moderate'] else 0 for s in severities[:mid]) / max(mid, 1)
    second_half_avg = sum(1 if s in ['severe', 'moderate'] else 0 for s in severities[mid:]) / max(len(severities) - mid, 1)
    
    if second_half_avg > first_half_avg * 1.2:
        return "Increasing"
    elif second_half_avg < first_half_avg * 0.8:
        return "Decreasing"
    else:
        return "Stable"

