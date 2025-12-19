-- AUSHADHI-NET Database Schema
-- PostgreSQL Migration Script

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('citizen', 'doctor', 'hospital', 'regulator')),
    specialty VARCHAR(100), -- For doctors
    hospital_id UUID, -- For hospital staff
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Reports table (citizen reports)
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    medicine_id VARCHAR(255),
    medicine_name VARCHAR(255) NOT NULL,
    why_taken TEXT,
    duration VARCHAR(50),
    duration_unit VARCHAR(20) CHECK (duration_unit IN ('days', 'weeks', 'months')),
    still_taking BOOLEAN,
    problem_description TEXT NOT NULL,
    problem_start_date DATE,
    severity VARCHAR(20) CHECK (severity IN ('mild', 'moderate', 'severe')),
    age_group VARCHAR(20),
    gender VARCHAR(20),
    city VARCHAR(100),
    state VARCHAR(100),
    status VARCHAR(50) DEFAULT 'submitted' CHECK (status IN ('draft', 'submitted', 'processing', 'cleaned', 'processed')),
    ml_confidence FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_medicine_id ON reports(medicine_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_reports_state ON reports(state);

-- Hospital reports table
CREATE TABLE IF NOT EXISTS hospital_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID REFERENCES users(id),
    patient_id VARCHAR(255) NOT NULL,
    patient_age VARCHAR(20),
    patient_gender VARCHAR(20),
    medicine_id VARCHAR(255),
    medicine_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    frequency VARCHAR(50),
    route VARCHAR(50),
    indication TEXT,
    adverse_event VARCHAR(255) NOT NULL,
    event_start_date DATE NOT NULL,
    event_end_date DATE,
    severity VARCHAR(50) NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening')),
    outcome VARCHAR(50),
    causality VARCHAR(50),
    reporter_name VARCHAR(255) NOT NULL,
    reporter_designation VARCHAR(100),
    status VARCHAR(50) DEFAULT 'submitted',
    ml_confidence FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_hospital_reports_hospital_id ON hospital_reports(hospital_id);
CREATE INDEX idx_hospital_reports_medicine_id ON hospital_reports(medicine_id);
CREATE INDEX idx_hospital_reports_adverse_event ON hospital_reports(adverse_event);
CREATE INDEX idx_hospital_reports_created_at ON hospital_reports(created_at);

-- Signals table
CREATE TABLE IF NOT EXISTS signals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    drug_id VARCHAR(255) NOT NULL,
    drug_name VARCHAR(255) NOT NULL,
    symptom_id VARCHAR(255) NOT NULL,
    symptom_name VARCHAR(255) NOT NULL,
    confidence_score FLOAT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'validated', 'rejected', 'escalated')),
    report_count INTEGER DEFAULT 0,
    regions_affected INTEGER DEFAULT 0,
    severity_trend VARCHAR(50),
    doctor_agreement_fraction FLOAT DEFAULT 0.0,
    validation_count INTEGER DEFAULT 0,
    volume_24h FLOAT,
    source_weighted_volume FLOAT,
    avg_confidence FLOAT,
    time_slope FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_signals_drug_id ON signals(drug_id);
CREATE INDEX idx_signals_symptom_id ON signals(symptom_id);
CREATE INDEX idx_signals_status ON signals(status);
CREATE INDEX idx_signals_confidence_score ON signals(confidence_score);
CREATE INDEX idx_signals_created_at ON signals(created_at);
-- Composite index for analytics
CREATE INDEX idx_signals_drug_symptom_time ON signals(drug_id, symptom_id, created_at);

-- Validations table
CREATE TABLE IF NOT EXISTS validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    signal_id UUID REFERENCES signals(id) NOT NULL,
    doctor_id UUID REFERENCES users(id) NOT NULL,
    q1_observing VARCHAR(20) NOT NULL CHECK (q1_observing IN ('yes', 'no', 'unsure')),
    q2_frequency_increase VARCHAR(20) NOT NULL CHECK (q2_frequency_increase IN ('none', 'mild', 'high')),
    q3_plausibility VARCHAR(20) NOT NULL CHECK (q3_plausibility IN ('low', 'med', 'high')),
    q4_severity_observed VARCHAR(20) NOT NULL CHECK (q4_severity_observed IN ('mild', 'severe')),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(signal_id, doctor_id) -- One validation per doctor per signal
);

CREATE INDEX idx_validations_signal_id ON validations(signal_id);
CREATE INDEX idx_validations_doctor_id ON validations(doctor_id);
CREATE INDEX idx_validations_created_at ON validations(created_at);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id VARCHAR(255),
    user_id UUID REFERENCES users(id),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL,
    ip_address VARCHAR(45),
    request_body JSONB,
    response_status INTEGER,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_endpoint ON audit_logs(endpoint);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_request_id ON audit_logs(request_id);

-- Cleaned reports table (after ML processing)
CREATE TABLE IF NOT EXISTS cleaned_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_report_id UUID, -- Can reference reports or hospital_reports
    report_type VARCHAR(50) NOT NULL CHECK (report_type IN ('citizen', 'hospital', 'social')),
    drug_id VARCHAR(255) NOT NULL,
    drug_name VARCHAR(255) NOT NULL,
    symptom_id VARCHAR(255) NOT NULL,
    symptom_name VARCHAR(255) NOT NULL,
    source VARCHAR(50) NOT NULL,
    ml_confidence FLOAT,
    roberta_classification JSONB,
    biobert_entities JSONB,
    state VARCHAR(100),
    severity VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cleaned_reports_drug_id ON cleaned_reports(drug_id);
CREATE INDEX idx_cleaned_reports_symptom_id ON cleaned_reports(symptom_id);
CREATE INDEX idx_cleaned_reports_source ON cleaned_reports(source);
CREATE INDEX idx_cleaned_reports_created_at ON cleaned_reports(created_at);
-- Composite index for signal aggregation
CREATE INDEX idx_cleaned_reports_drug_symptom_time ON cleaned_reports(drug_id, symptom_id, created_at);

