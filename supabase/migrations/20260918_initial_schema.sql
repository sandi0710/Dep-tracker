-- Supabase PostgreSQL Migration: Initial Schema
-- Migration: 20260918_initial_schema.sql
-- Dependency Intelligence Platform V1

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users & Demo Roles
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL CHECK (role IN ('product_manager', 'dependency_owner', 'admin')),
    avatar TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Initiatives
CREATE TABLE IF NOT EXISTS initiatives (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    problem_statement TEXT NOT NULL,
    lob TEXT,
    capability TEXT,
    initiative_type TEXT,
    customer_internal_impact TEXT,
    status TEXT NOT NULL DEFAULT 'Analyzing' CHECK (status IN ('Draft', 'Analyzing', 'Needs Validation', 'In Tracking', 'Completed', 'Archived')),
    target_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Clarification Questions
CREATE TABLE IF NOT EXISTS clarification_questions (
    id TEXT PRIMARY KEY,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    question_type TEXT NOT NULL CHECK (question_type IN ('yes_no', 'multiple_choice', 'text')),
    options JSONB, -- Array of string options
    answer TEXT,
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    uncertainty_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Analysis Versions
CREATE TABLE IF NOT EXISTS analysis_versions (
    id TEXT PRIMARY KEY,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    trigger_event TEXT NOT NULL, -- e.g., 'Initial Analysis', 'Post-Clarification', 'Architecture Upload', 'Re-analyzed'
    kb_version TEXT NOT NULL DEFAULT 'v1.0',
    rule_versions JSONB DEFAULT '["v1.0"]'::jsonb,
    summary TEXT NOT NULL,
    diff_data JSONB, -- { added: [], removed: [], changed: [] }
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Dependency Recommendations (Pre-confirmation candidates)
CREATE TABLE IF NOT EXISTS dependency_recommendations (
    id TEXT PRIMARY KEY,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    analysis_version_id TEXT NOT NULL REFERENCES analysis_versions(id) ON DELETE CASCADE,
    team_id TEXT,
    team_name TEXT NOT NULL,
    category TEXT NOT NULL,
    dependency_type TEXT NOT NULL,
    confidence TEXT NOT NULL CHECK (confidence IN ('High', 'Medium', 'Potential')),
    classification TEXT NOT NULL CHECK (classification IN ('Known / Direct', 'Inferred', 'Potential')),
    why TEXT NOT NULL,
    evidence JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of strings or {source, snippet}
    conditions TEXT,
    confidence_factors JSONB DEFAULT '[]'::jsonb,
    source TEXT NOT NULL, -- 'Problem Statement', 'Clarification', 'Architecture', 'Enterprise Rule', 'Historical Pattern'
    status TEXT NOT NULL DEFAULT 'Recommended' CHECK (status IN ('Recommended', 'Needs Validation', 'Confirmed', 'Rejected')),
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Confirmed Dependencies (Real Tracker Records)
CREATE TABLE IF NOT EXISTS dependencies (
    id TEXT PRIMARY KEY,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    team_id TEXT,
    team_name TEXT NOT NULL,
    category TEXT NOT NULL,
    dependency_type TEXT NOT NULL,
    owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    owner_name TEXT NOT NULL DEFAULT 'Unassigned',
    status TEXT NOT NULL DEFAULT 'Not Started' CHECK (status IN ('Not Started', 'In Progress', 'Waiting on Team', 'Blocked', 'Completed', 'At Risk')),
    target_date DATE,
    required_by_date DATE,
    risk TEXT NOT NULL DEFAULT 'Low' CHECK (risk IN ('Low', 'Medium', 'High', 'Critical')),
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    notes TEXT,
    source TEXT NOT NULL,
    confidence TEXT NOT NULL CHECK (confidence IN ('High', 'Medium', 'Potential')),
    evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
    blocked_reason TEXT,
    blocking_team_or_dep TEXT,
    date_blocked TIMESTAMPTZ,
    expected_resolution_date DATE,
    aging_days INT NOT NULL DEFAULT 0,
    resolution_notes TEXT,
    completed_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Dependency Status History
CREATE TABLE IF NOT EXISTS dependency_status_history (
    id TEXT PRIMARY KEY,
    dependency_id TEXT NOT NULL REFERENCES dependencies(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    change_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Dependency Updates (Natural Language & Proposed Changes)
CREATE TABLE IF NOT EXISTS dependency_updates (
    id TEXT PRIMARY KEY,
    dependency_id TEXT NOT NULL REFERENCES dependencies(id) ON DELETE CASCADE,
    author_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    raw_text TEXT NOT NULL,
    ai_proposed_changes JSONB NOT NULL, -- { status, target_date, risk, blocker, notes }
    is_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Architecture Files & 2-Stage Analysis
CREATE TABLE IF NOT EXISTS architecture_files (
    id TEXT PRIMARY KEY,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size INT NOT NULL,
    file_url TEXT,
    stage1_insights JSONB NOT NULL, -- { components: [], systems: [], apis: [], data_stores: [], security: [], cloud: [] }
    stage2_impact JSONB NOT NULL, -- { new_dependencies: [], strengthened: [], changed_confidence: [] }
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Enterprise Teams (Knowledge Base)
CREATE TABLE IF NOT EXISTS enterprise_teams (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    applicable_lobs JSONB NOT NULL DEFAULT '["All"]'::jsonb,
    keywords_triggers JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Enterprise Rules (Governed Explicit Rules)
CREATE TABLE IF NOT EXISTS enterprise_rules (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    condition_text TEXT NOT NULL,
    target_teams JSONB NOT NULL, -- ['IAM', 'Security']
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Published' CHECK (status IN ('Draft', 'Under Review', 'Approved', 'Published', 'Retired')),
    version TEXT NOT NULL DEFAULT 'v1.0',
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Enterprise Knowledge Gaps
CREATE TABLE IF NOT EXISTS knowledge_gaps (
    id TEXT PRIMARY KEY,
    team_name TEXT NOT NULL,
    category TEXT NOT NULL,
    initiative_id TEXT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
    evidence JSONB NOT NULL DEFAULT '[]'::jsonb,
    pm_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. Governance Queue (Emerging Historical Patterns)
CREATE TABLE IF NOT EXISTS governance_queue (
    id TEXT PRIMARY KEY,
    pattern_name TEXT NOT NULL,
    description TEXT NOT NULL,
    supporting_initiative_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    frequency INT NOT NULL DEFAULT 1,
    affected_teams JSONB NOT NULL,
    affected_lobs JSONB NOT NULL,
    potential_future_impact TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Under Review' CHECK (status IN ('Under Review', 'Approved', 'Rejected', 'Deferred')),
    proposed_rule JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. In-App Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    recipient_role TEXT NOT NULL CHECK (recipient_role IN ('product_manager', 'dependency_owner', 'admin', 'all')),
    recipient_user_id TEXT,
    initiative_id TEXT REFERENCES initiatives(id) ON DELETE CASCADE,
    dependency_id TEXT REFERENCES dependencies(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('info', 'warning', 'blocker', 'ai_insight', 'kb_impact')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Audit Events (Searchable Audit Trail)
CREATE TABLE IF NOT EXISTS audit_events (
    id TEXT PRIMARY KEY,
    initiative_id TEXT,
    dependency_id TEXT,
    actor_name TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    is_ai BOOLEAN NOT NULL DEFAULT FALSE,
    event_type TEXT NOT NULL, -- e.g., 'dependency_confirmed', 'owner_update', 'rule_published', 'ai_proposal'
    action_summary TEXT NOT NULL,
    diff_details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. Dependency Relationships
CREATE TABLE IF NOT EXISTS dependency_relationships (
    id TEXT PRIMARY KEY,
    source_dependency_id TEXT NOT NULL REFERENCES dependencies(id) ON DELETE CASCADE,
    target_dependency_id TEXT NOT NULL REFERENCES dependencies(id) ON DELETE CASCADE,
    relationship_type TEXT NOT NULL CHECK (relationship_type IN ('depends_on', 'blocks', 'upstream', 'downstream')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indices for rapid enterprise search and filtering
CREATE INDEX IF NOT EXISTS idx_dependencies_initiative ON dependencies(initiative_id);
CREATE INDEX IF NOT EXISTS idx_dependencies_status ON dependencies(status);
CREATE INDEX IF NOT EXISTS idx_dependencies_risk ON dependencies(risk);
CREATE INDEX IF NOT EXISTS idx_dependencies_owner ON dependencies(owner_name);
CREATE INDEX IF NOT EXISTS idx_recommendations_initiative ON dependency_recommendations(initiative_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_initiative ON audit_events(initiative_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_is_ai ON audit_events(is_ai);
