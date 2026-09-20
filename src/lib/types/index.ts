// Domain Types & Zod Schemas for Dependency Intelligence Platform V1
import { z } from "zod";

export type Role = "product_manager" | "dependency_owner" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export type InitiativeStatus =
  | "Draft"
  | "Analyzing"
  | "Needs Validation"
  | "In Tracking"
  | "Completed"
  | "Archived";

export interface Initiative {
  id: string;
  name: string;
  problem_statement: string;
  lob?: string;
  capability?: string;
  initiative_type?: string;
  customer_internal_impact?: string;
  status: InitiativeStatus;
  target_date?: string;
  created_at: string;
  updated_at: string;
}

export type QuestionType = "yes_no" | "multiple_choice" | "text";

export interface ClarificationQuestion {
  id: string;
  initiative_id: string;
  question: string;
  question_type: QuestionType;
  options?: string[];
  answer?: string;
  resolved: boolean;
  uncertainty_notes?: string;
  created_at: string;
}

export interface AnalysisVersion {
  id: string;
  initiative_id: string;
  version_number: number;
  trigger_event: string;
  kb_version: string;
  rule_versions: string[];
  summary: string;
  diff_data?: {
    added: string[];
    removed: string[];
    changed: Array<{ team: string; from: string; to: string; reason?: string }>;
  };
  created_at: string;
}

export type ConfidenceLevel = "High" | "Medium" | "Potential";
export type Classification = "Known / Direct" | "Inferred" | "Potential";
export type RecommendationStatus =
  | "Recommended"
  | "Needs Validation"
  | "Confirmed"
  | "Rejected";

export interface DependencyRecommendation {
  id: string;
  initiative_id: string;
  analysis_version_id: string;
  team_id?: string;
  team_name: string;
  category: string;
  dependency_type: string;
  confidence: ConfidenceLevel;
  classification: Classification;
  why: string;
  evidence: string[];
  conditions?: string;
  confidence_factors: string[];
  source: string;
  status: RecommendationStatus;
  rejection_reason?: string;
  created_at: string;
}

export type DependencyStatus =
  | "Not Started"
  | "In Progress"
  | "Waiting on Team"
  | "Blocked"
  | "Completed"
  | "At Risk";

export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type PriorityLevel = "Low" | "Medium" | "High" | "Critical";

export interface Dependency {
  id: string;
  initiative_id: string;
  team_id?: string;
  team_name: string;
  category: string;
  dependency_type: string;
  owner_id?: string | null;
  owner_name: string; // 'Unassigned' by default
  status: DependencyStatus;
  target_date?: string;
  required_by_date?: string;
  risk: RiskLevel;
  priority: PriorityLevel;
  notes?: string;
  source: string;
  confidence: ConfidenceLevel;
  evidence: string[];
  blocked_reason?: string | null;
  blocking_team_or_dep?: string | null;
  date_blocked?: string | null;
  expected_resolution_date?: string | null;
  aging_days: number;
  resolution_notes?: string;
  completed_date?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DependencyStatusHistory {
  id: string;
  dependency_id: string;
  previous_status?: string;
  new_status: string;
  changed_by: string;
  change_reason?: string;
  created_at: string;
}

export interface ProposedChanges {
  status?: DependencyStatus;
  target_date?: string;
  risk?: RiskLevel;
  blocker?: {
    is_blocked: boolean;
    reason?: string;
    blocking_team?: string;
    expected_resolution?: string;
  };
  related_dependency?: string;
  notes?: string;
  ai_insight?: string;
}

export interface DependencyUpdate {
  id: string;
  dependency_id: string;
  author_id: string;
  author_name: string;
  raw_text: string;
  ai_proposed_changes: ProposedChanges;
  is_confirmed: boolean;
  confirmed_at?: string;
  created_at: string;
}

export interface Stage1Insights {
  components: string[];
  systems: string[];
  apis: string[];
  data_stores: string[];
  security: string[];
  cloud: string[];
}

export interface Stage2Impact {
  new_dependencies: Array<{ team: string; confidence: ConfidenceLevel; why: string }>;
  strengthened: Array<{ team: string; from: ConfidenceLevel; to: ConfidenceLevel; why: string }>;
  changed_confidence: Array<{ team: string; from: ConfidenceLevel; to: ConfidenceLevel; why: string }>;
}

export interface ArchitectureFile {
  id: string;
  initiative_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  file_url?: string;
  stage1_insights: Stage1Insights;
  stage2_impact: Stage2Impact;
  created_at: string;
}

export interface EnterpriseTeam {
  id: string;
  name: string;
  category: string;
  description: string;
  applicable_lobs: string[];
  keywords_triggers: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type RuleStatus = "Draft" | "Under Review" | "Approved" | "Published" | "Retired";

export interface EnterpriseRule {
  id: string;
  title: string;
  condition_text: string;
  target_teams: string[];
  category: string;
  status: RuleStatus;
  version: string;
  effective_date: string;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeGap {
  id: string;
  team_name: string;
  category: string;
  initiative_id: string;
  evidence: string[];
  pm_confirmed: boolean;
  resolved: boolean;
  created_at: string;
}

export type GovernanceStatus = "Under Review" | "Approved" | "Rejected" | "Deferred";

export interface GovernanceQueueItem {
  id: string;
  pattern_name: string;
  description: string;
  supporting_initiative_ids: string[];
  frequency: number;
  affected_teams: string[];
  affected_lobs: string[];
  potential_future_impact: string;
  status: GovernanceStatus;
  proposed_rule?: {
    title: string;
    condition: string;
    target_teams: string[];
  };
  created_at: string;
  updated_at: string;
}

export type NotificationType = "info" | "warning" | "blocker" | "ai_insight" | "kb_impact";

export interface AppNotification {
  id: string;
  recipient_role: "product_manager" | "dependency_owner" | "admin" | "all";
  recipient_user_id?: string;
  initiative_id?: string;
  dependency_id?: string;
  title: string;
  message: string;
  type: NotificationType;
  is_read: boolean;
  created_at: string;
}

export interface AuditEvent {
  id: string;
  initiative_id?: string;
  dependency_id?: string;
  actor_name: string;
  actor_role: string;
  is_ai: boolean;
  event_type: string;
  action_summary: string;
  diff_details?: Record<string, any>;
  created_at: string;
}

export interface DependencyRelationship {
  id: string;
  source_dependency_id: string;
  target_dependency_id: string;
  relationship_type: "depends_on" | "blocks" | "upstream" | "downstream";
  created_at: string;
}

// Zod schemas for validation
export const CreateInitiativeSchema = z.object({
  name: z.string().min(3, "Initiative name must be at least 3 characters"),
  problem_statement: z.string().min(10, "Problem statement must provide meaningful context"),
  lob: z.string().optional(),
  target_date: z.string().optional(),
});

export const NaturalLanguageUpdateSchema = z.object({
  raw_text: z.string().min(5, "Update must contain sufficient details"),
});

export const BulkDecisionSchema = z.object({
  initiative_id: z.string(),
  confirm_ids: z.array(z.string()),
  reject_ids: z.array(z.string()),
  rejection_reasons: z.record(z.string()).optional(),
});
