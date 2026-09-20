// Progressive AI Analysis Engine & Hybrid Confidence Calculator
import { aiProvider } from "./ai-provider";
import {
  EnterpriseTeam,
  EnterpriseRule,
  DependencyRecommendation,
  ClarificationQuestion,
  KnowledgeGap,
  ConfidenceLevel,
  Classification,
} from "../types";

export interface AnalysisInput {
  initiativeId: string;
  name: string;
  problemStatement: string;
  clarificationAnswers?: Array<{ question: string; answer: string; resolved: boolean }>;
  architectureInsights?: {
    components: string[];
    systems: string[];
    apis: string[];
    data_stores: string[];
    security: string[];
  };
  teams: EnterpriseTeam[];
  rules: EnterpriseRule[];
}

export interface DomainAnalysis {
  lob: string;
  capability: string;
  initiative_type: string;
  customer_internal_impact: string;
  technical_implications: string[];
}

export interface AnalysisResult {
  domain: DomainAnalysis;
  recommendations: DependencyRecommendation[];
  clarificationQuestions: ClarificationQuestion[];
  knowledgeGaps: KnowledgeGap[];
  isFallback: boolean;
  engineMessage: string;
}

export class AnalysisEngine {
  async runAnalysis(input: AnalysisInput): Promise<AnalysisResult> {
    const isLiveAi = aiProvider.isConfigured();

    if (isLiveAi) {
      try {
        return await this.runLLMAnalysis(input);
      } catch (err) {
        console.error("Live AI failed, falling back to Enterprise Engine:", err);
      }
    }

    return this.runHeuristicEnterpriseAnalysis(input);
  }

  private async runLLMAnalysis(input: AnalysisInput): Promise<AnalysisResult> {
    const activeTeamsContext = input.teams
      .filter((t) => t.is_active)
      .map((t) => `- ${t.name} (${t.category}): ${t.description} [Triggers: ${t.keywords_triggers.join(", ")}]`)
      .join("\n");

    const rulesContext = input.rules
      .filter((r) => r.status === "Published")
      .map((r) => `- [${r.title}]: Condition: "${r.condition_text}" -> Target Teams: ${r.target_teams.join(", ")}`)
      .join("\n");

    const answersContext = (input.clarificationAnswers || [])
      .map((a) => `Q: ${a.question} -> A: ${a.answer}`)
      .join("\n");

    const archContext = input.architectureInsights
      ? JSON.stringify(input.architectureInsights, null, 2)
      : "None uploaded yet.";

    const systemPrompt = `You are the chief enterprise architecture & dependency intelligence engine for Product Managers.
Analyze the initiative problem statement and determine cross-functional dependencies across:
Business, Technology, Infrastructure, Data, Security, Design, Governance, Testing, External, Customer/Go-to-Market, and Downstream.

Use this Enterprise Knowledge Base:
${activeTeamsContext}

Use these Governed Enterprise Rules:
${rulesContext}

Known Clarifications:
${answersContext || "None yet."}

Architecture Insights:
${archContext}

Instructions:
1. Classify domain: LOB, Capability, Initiative Type, Impact (Customer-facing vs Internal).
2. Generate recommended dependencies. For each recommendation:
   - team_name: matching enterprise team or specify new team if it is a knowledge gap
   - category: matching taxonomy category
   - dependency_type: specific required work or contract
   - confidence: 'High' | 'Medium' | 'Potential'
   - classification: 'Known / Direct' | 'Inferred' | 'Potential'
   - why: clear rationale explaining why this was identified
   - evidence: list of specific snippets/reasons from problem statement, clarifications, architecture, or rules
   - conditions: conditions/assumptions under which this dependency remains applicable
   - confidence_factors: factors contributing to this confidence score
   - source: 'Problem Statement' | 'Clarification' | 'Architecture' | 'Enterprise Rule' | 'Historical Pattern'
3. Generate 2-4 targeted clarification questions ONLY if their answers would materially change the dependencies. Prefer multiple choice with 'Not sure' option.
4. If an important dependency does not exist in the Enterprise Knowledge Base, flag it as a knowledge gap.`;

    const userPrompt = `Initiative Name: ${input.name}
Problem Statement:
${input.problemStatement}

Return JSON with schema:
{
  "domain": {
    "lob": string,
    "capability": string,
    "initiative_type": string,
    "customer_internal_impact": string,
    "technical_implications": string[]
  },
  "recommendations": [
    {
      "team_name": string,
      "category": string,
      "dependency_type": string,
      "confidence": "High" | "Medium" | "Potential",
      "classification": "Known / Direct" | "Inferred" | "Potential",
      "why": string,
      "evidence": string[],
      "conditions": string,
      "confidence_factors": string[],
      "source": string
    }
  ],
  "clarification_questions": [
    {
      "question": string,
      "question_type": "yes_no" | "multiple_choice" | "text",
      "options": string[],
      "uncertainty_notes": string
    }
  ],
  "knowledge_gaps": [
    {
      "team_name": string,
      "category": string,
      "evidence": string[]
    }
  ]
}`;

    const llmResponse = await aiProvider.generateJSON<{
      domain: DomainAnalysis;
      recommendations: any[];
      clarification_questions: any[];
      knowledge_gaps: any[];
    }>({
      systemPrompt,
      userPrompt,
      temperature: 0.1,
    });

    const now = new Date().toISOString();
    const recommendations: DependencyRecommendation[] = (llmResponse.recommendations || []).map(
      (r, idx) => {
        const teamObj = input.teams.find(
          (t) => t.name.toLowerCase() === r.team_name?.toLowerCase()
        );
        return {
          id: `rec-${Date.now()}-${idx}`,
          initiative_id: input.initiativeId,
          analysis_version_id: "ver-latest",
          team_id: teamObj?.id,
          team_name: r.team_name,
          category: r.category || teamObj?.category || "Technology",
          dependency_type: r.dependency_type || "Cross-team Coordination",
          confidence: r.confidence || "Medium",
          classification: r.classification || "Inferred",
          why: r.why || "Identified during initiative analysis.",
          evidence: r.evidence || ["Problem Statement"],
          conditions: r.conditions || "Applicable during implementation",
          confidence_factors: r.confidence_factors || ["AI Semantic Analysis"],
          source: r.source || "Problem Statement",
          status: r.confidence === "High" ? "Recommended" : "Needs Validation",
          created_at: now,
        };
      }
    );

    const clarificationQuestions: ClarificationQuestion[] = (
      llmResponse.clarification_questions || []
    ).map((q, idx) => ({
      id: `cq-${Date.now()}-${idx}`,
      initiative_id: input.initiativeId,
      question: q.question,
      question_type: q.question_type || "multiple_choice",
      options: q.options || ["Yes", "No", "Not sure"],
      resolved: false,
      uncertainty_notes: q.uncertainty_notes,
      created_at: now,
    }));

    const knowledgeGaps: KnowledgeGap[] = (llmResponse.knowledge_gaps || []).map(
      (g, idx) => ({
        id: `kg-${Date.now()}-${idx}`,
        team_name: g.team_name,
        category: g.category || "External",
        initiative_id: input.initiativeId,
        evidence: g.evidence || ["Identified by AI reasoning"],
        pm_confirmed: false,
        resolved: false,
        created_at: now,
      })
    );

    return {
      domain: llmResponse.domain,
      recommendations,
      clarificationQuestions,
      knowledgeGaps,
      isFallback: false,
      engineMessage: "Analyzed with OpenAI model reasoning",
    };
  }

  // High-fidelity fallback heuristic engine: runs rule matching, triggers, and evidence weighting
  private runHeuristicEnterpriseAnalysis(input: AnalysisInput): AnalysisResult {
    const text = `${input.name} ${input.problemStatement}`.toLowerCase();
    const now = new Date().toISOString();

    // 1. Domain Heuristics
    let lob = "Digital Enterprise";
    let capability = "Platform Services";
    let impact = "Customer-facing";
    let initType = "Enhancement";

    if (text.includes("auth") || text.includes("passkey") || text.includes("login") || text.includes("mfa")) {
      lob = "Consumer Banking";
      capability = "Customer Identity & Security";
      initType = "Modernization";
    } else if (text.includes("insurance") || text.includes("policy") || text.includes("underwrite")) {
      lob = "Insurance";
      capability = "Policy Administration";
      initType = "New Capability";
      impact = "Customer & Internal";
    } else if (text.includes("portal") || text.includes("ui") || text.includes("widget")) {
      lob = "Consumer Banking";
      capability = "Digital Experience";
      initType = "Enhancement";
    } else if (text.includes("partner") || text.includes("credit bureau") || text.includes("vendor")) {
      lob = "Commercial Banking";
      capability = "Origination & Lending";
      initType = "Integration";
      impact = "External / Customer";
    } else if (text.includes("lakehouse") || text.includes("streaming") || text.includes("pipeline") || text.includes("data")) {
      lob = "Enterprise Data & Risk";
      capability = "Data Platform & AI";
      initType = "Platform Architecture";
      impact = "Internal";
    }

    const domain: DomainAnalysis = {
      lob,
      capability,
      initiative_type: initType,
      customer_internal_impact: impact,
      technical_implications: [
        "Cross-functional interface contract definition",
        "Security, authentication, and data privacy governance",
        "Target release sequencing and downstream consumer synchronization",
      ],
    };

    const recs: DependencyRecommendation[] = [];
    const matchedTeamIds = new Set<string>();

    // 2. Governed Enterprise Rules Check
    for (const rule of input.rules.filter((r) => r.status === "Published")) {
      const matchAuth =
        rule.id === "rule-1" &&
        (text.includes("auth") || text.includes("login") || text.includes("sso") || text.includes("fido") || text.includes("mfa"));
      const matchDb =
        rule.id === "rule-2" &&
        (text.includes("database") || text.includes("postgres") || text.includes("sql") || text.includes("schema") || text.includes("table"));
      const matchApi =
        rule.id === "rule-3" &&
        (text.includes("partner") || text.includes("third-party") || text.includes("external api") || text.includes("vendor"));
      const matchUx =
        rule.id === "rule-4" &&
        (text.includes("portal") || text.includes("customer") || text.includes("web") || text.includes("mobile") || text.includes("redesign"));
      const matchInsurance =
        rule.id === "rule-5" &&
        (text.includes("insurance") || text.includes("policy") || text.includes("underwrite") || text.includes("endorsement"));

      if (matchAuth || matchDb || matchApi || matchUx || matchInsurance) {
        for (const targetTeamName of rule.target_teams) {
          const team = input.teams.find((t) => t.name === targetTeamName);
          if (team && !matchedTeamIds.has(team.id)) {
            matchedTeamIds.add(team.id);
            recs.push({
              id: `rec-rule-${team.id}-${Date.now()}`,
              initiative_id: input.initiativeId,
              analysis_version_id: "ver-latest",
              team_id: team.id,
              team_name: team.name,
              category: team.category,
              dependency_type: `${team.name} Review & Sign-off`,
              confidence: "High",
              classification: "Known / Direct",
              why: `Initiative triggers governed enterprise rule: ${rule.title}`,
              evidence: [
                `Problem statement references key capabilities governed by Rule: "${rule.title}"`,
                `Enterprise Rule condition: "${rule.condition_text}"`,
              ],
              conditions: "Required prior to commercial release.",
              confidence_factors: ["Explicit Governed Enterprise Rule", "High direct relevance to problem statement"],
              source: "Enterprise Rule",
              status: "Recommended",
              created_at: now,
            });
          }
        }
      }
    }

    // 3. Keyword / Trigger Matching against Enterprise Teams
    for (const team of input.teams.filter((t) => t.is_active)) {
      if (matchedTeamIds.has(team.id)) continue;

      const matchedTriggers = team.keywords_triggers.filter((trigger) =>
        text.includes(trigger.toLowerCase())
      );

      if (matchedTriggers.length > 0) {
        matchedTeamIds.add(team.id);
        const isStrong = matchedTriggers.length >= 2;
        const confidence: ConfidenceLevel = isStrong ? "High" : "Medium";
        const classification: Classification = isStrong ? "Known / Direct" : "Inferred";

        recs.push({
          id: `rec-kw-${team.id}-${Date.now()}`,
          initiative_id: input.initiativeId,
          analysis_version_id: "ver-latest",
          team_id: team.id,
          team_name: team.name,
          category: team.category,
          dependency_type: `${team.name} Integration & Service Alignment`,
          confidence,
          classification,
          why: `Identified keyword triggers [${matchedTriggers.join(", ")}] aligned with ${team.name} responsibilities.`,
          evidence: [
            `Problem statement contains keywords: ${matchedTriggers.join(", ")}`,
            `Enterprise Knowledge Base team description: ${team.description}`,
          ],
          conditions: `Subject to validation during technical scoping.`,
          confidence_factors: [
            `Matched ${matchedTriggers.length} enterprise knowledge base trigger(s)`,
            "Domain alignment",
          ],
          source: "Enterprise Knowledge Base",
          status: confidence === "High" ? "Recommended" : "Needs Validation",
          created_at: now,
        });
      }
    }

    // 4. Clarification Answers Re-assessment
    if (input.clarificationAnswers && input.clarificationAnswers.length > 0) {
      for (const ans of input.clarificationAnswers) {
        if (!ans.resolved) continue;

        const ansLower = ans.answer.toLowerCase();

        // If user answered "Not sure" -> preserve relevant potential dependency with lowered confidence
        if (ansLower.includes("not sure")) {
          const potRec = recs.find((r) => r.confidence === "High" && r.category === "Technology");
          if (potRec) {
            potRec.confidence = "Potential";
            potRec.classification = "Potential";
            potRec.conditions = "Uncertainty recorded: PM selected 'Not sure'. Dependency preserved pending architecture clarity.";
            potRec.confidence_factors.push("Confidence lowered due to 'Not sure' clarification response");
          }
        }

        // Dedicated database confirmed
        if (ansLower.includes("new dedicated") || ansLower.includes("database")) {
          const dbaTeam = input.teams.find((t) => t.name.includes("Database"));
          if (dbaTeam) {
            const existing = recs.find((r) => r.team_id === dbaTeam.id);
            if (existing) {
              existing.confidence = "High";
              existing.classification = "Known / Direct";
              existing.evidence.push(`Clarification response: "${ans.answer}"`);
            } else {
              recs.push({
                id: `rec-clarify-dba-${Date.now()}`,
                initiative_id: input.initiativeId,
                analysis_version_id: "ver-latest",
                team_id: dbaTeam.id,
                team_name: dbaTeam.name,
                category: dbaTeam.category,
                dependency_type: "Dedicated Relational Store Provisioning",
                confidence: "High",
                classification: "Known / Direct",
                why: "Confirmed dedicated database requirement via clarification Q&A.",
                evidence: [`PM answered clarification: "${ans.answer}"`],
                conditions: "Applicable if dedicated schema partition is built.",
                confidence_factors: ["Direct Clarification Confirmation"],
                source: "Clarification Answer",
                status: "Recommended",
                created_at: now,
              });
            }
          }
        }
      }
    }

    // 5. Targeted Clarification Questions
    const clarificationQuestions: ClarificationQuestion[] = [];
    if (!input.clarificationAnswers || input.clarificationAnswers.length === 0) {
      if (text.includes("auth") || text.includes("passkey") || text.includes("login")) {
        clarificationQuestions.push(
          {
            id: `cq-gen-1-${Date.now()}`,
            initiative_id: input.initiativeId,
            question: "Will customer credentials or tokens be stored in a dedicated new database, or an existing enterprise store?",
            question_type: "multiple_choice",
            options: [
              "New dedicated customer credentials store",
              "Existing enterprise customer store",
              "Cloud-hosted identity provider",
              "Not sure",
            ],
            resolved: false,
            uncertainty_notes: "Clarifying whether DBA provisioning will be required.",
            created_at: now,
          },
          {
            id: `cq-gen-2-${Date.now()}`,
            initiative_id: input.initiativeId,
            question: "Are there customer-facing UI changes required on mobile (iOS/Android) as well as desktop web?",
            question_type: "yes_no",
            options: ["Yes", "No", "Not sure"],
            resolved: false,
            uncertainty_notes: "Determines UX Design & Accessibility scope.",
            created_at: now,
          }
        );
      } else if (text.includes("insurance") || text.includes("policy")) {
        clarificationQuestions.push({
          id: `cq-gen-3-${Date.now()}`,
          initiative_id: input.initiativeId,
          question: "Does this transaction require synchronous real-time lock against the core mainframe underwriting ledger?",
          question_type: "yes_no",
          options: ["Yes", "No", "Not sure"],
          resolved: false,
          uncertainty_notes: "Determines if Core Systems team must build real-time MQ message handler.",
          created_at: now,
        });
      } else {
        clarificationQuestions.push({
          id: `cq-gen-4-${Date.now()}`,
          initiative_id: input.initiativeId,
          question: "Will this service require inbound or outbound traffic to third-party partner APIs outside the corporate network?",
          question_type: "yes_no",
          options: ["Yes", "No", "Not sure"],
          resolved: false,
          uncertainty_notes: "Determines Partner Management and external firewall clearance.",
          created_at: now,
        });
      }
    }

    // 6. Enterprise Knowledge Gaps check (e.g. specialized hardware or biometric vendors)
    const knowledgeGaps: KnowledgeGap[] = [];
    if (text.includes("biometric") || text.includes("hardware token")) {
      knowledgeGaps.push({
        id: `kg-gen-${Date.now()}`,
        team_name: "Hardware Security & Biometric Vendor Management",
        category: "External",
        initiative_id: input.initiativeId,
        evidence: ["Problem statement references biometric hardware authentication requiring specialized vendor contracts."],
        pm_confirmed: false,
        resolved: false,
        created_at: now,
      });
    }

    return {
      domain,
      recommendations: recs,
      clarificationQuestions,
      knowledgeGaps,
      isFallback: true,
      engineMessage: "Pre-configured Enterprise Intelligence Engine active (Rule & Heuristic Mode)",
    };
  }
}

export const analysisEngine = new AnalysisEngine();
