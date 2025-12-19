# Kafka Topics Documentation

## Overview
AUSHADHI-NET uses Kafka for event-driven architecture. All topics use Avro schemas for data serialization.

## Topics

### 1. raw.social.posts
**Purpose**: Raw social media posts ingested from external sources

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "SocialPost",
  "fields": [
    {"name": "postId", "type": "string"},
    {"name": "platform", "type": "string"},
    {"name": "text", "type": "string"},
    {"name": "authorId", "type": ["null", "string"], "default": null},
    {"name": "timestamp", "type": "string"},
    {"name": "location", "type": ["null", "string"], "default": null}
  ]
}
```

### 2. user.reports.raw
**Purpose**: Raw citizen reports submitted via the frontend

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "UserReport",
  "fields": [
    {"name": "reportId", "type": "string"},
    {"name": "userId", "type": ["null", "string"], "default": null},
    {"name": "medicineName", "type": "string"},
    {"name": "problemDescription", "type": "string"},
    {"name": "severity", "type": "string"},
    {"name": "timestamp", "type": "string"}
  ]
}
```

### 3. hospital.adrs
**Purpose**: Hospital ADR reports

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "HospitalADR",
  "fields": [
    {"name": "adrId", "type": "string"},
    {"name": "hospitalId", "type": "string"},
    {"name": "patientId", "type": "string"},
    {"name": "medicineName", "type": "string"},
    {"name": "adverseEvent", "type": "string"},
    {"name": "severity", "type": "string"},
    {"name": "timestamp", "type": "string"}
  ]
}
```

### 4. ml.cleaned.reports
**Purpose**: Reports after ML processing (RoBERTa/BioBERT)

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "CleanedReport",
  "fields": [
    {"name": "reportId", "type": "string"},
    {"name": "originalReportId", "type": "string"},
    {"name": "reportType", "type": "string"},
    {"name": "drugId", "type": "string"},
    {"name": "drugName", "type": "string"},
    {"name": "symptomId", "type": "string"},
    {"name": "symptomName", "type": "string"},
    {"name": "source", "type": "string"},
    {"name": "mlConfidence", "type": "float"},
    {"name": "robertaClassification", "type": {"type": "map", "values": "string"}},
    {"name": "biobertEntities", "type": {"type": "array", "items": {"type": "map", "values": "string"}}},
    {"name": "state", "type": ["null", "string"], "default": null},
    {"name": "severity", "type": ["null", "string"], "default": null},
    {"name": "createdAt", "type": "string"}
  ]
}
```

### 5. signals.candidate
**Purpose**: Candidate signals created by aggregation engine

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "CandidateSignal",
  "fields": [
    {"name": "event", "type": "string"},
    {"name": "signalId", "type": "string"},
    {"name": "drugId", "type": "string"},
    {"name": "drugName", "type": "string"},
    {"name": "symptomId", "type": "string"},
    {"name": "symptomName", "type": "string"},
    {"name": "confidenceScore", "type": "float"},
    {"name": "reportCount", "type": "int"},
    {"name": "regionsAffected", "type": "int"},
    {"name": "severityTrend", "type": "string"},
    {"name": "features", "type": {"type": "map", "values": "float"}},
    {"name": "timestamp", "type": "string"}
  ]
}
```

**Event Types**:
- `CANDIDATE_SIGNAL_CREATED`: New candidate signal created

### 6. signals.validations
**Purpose**: Signal validation updates

**Schema** (Avro):
```json
{
  "type": "record",
  "name": "SignalValidation",
  "fields": [
    {"name": "event", "type": "string"},
    {"name": "signalId", "type": "string"},
    {"name": "validationId", "type": "string"},
    {"name": "doctorId", "type": "string"},
    {"name": "oldStatus", "type": ["null", "string"], "default": null},
    {"name": "newStatus", "type": "string"},
    {"name": "confidenceScore", "type": "float"},
    {"name": "timestamp", "type": "string"}
  ]
}
```

**Event Types**:
- `VALIDATION_SUBMITTED`: Doctor submitted validation
- `SIGNAL_STATUS_UPDATED`: Signal status changed (pending -> validated/rejected)

## Consumer Groups

- `ml-processing-consumer`: Consumes `user.reports.raw`, `hospital.adrs`, `raw.social.posts` → publishes to `ml.cleaned.reports`
- `signal-aggregation-consumer`: Consumes `ml.cleaned.reports` → publishes to `signals.candidate`
- `validation-consumer`: Consumes `signals.validations` → updates database

