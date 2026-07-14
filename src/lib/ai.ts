export interface AiRequest {
  action: "summarize_logs" | "appointment_questions" | "caregiver_handoff" | "visual_schedule" | "social_story" | "plain_language_report" | "find_strategies";
  authorizedFamilyId: string;
  input: Record<string, unknown>;
}

export interface AiResponse {
  content: string;
  generatedByAi: boolean;
  requiresParentReview: boolean;
  safeguards: string[];
}

export interface AiService {
  complete(request: AiRequest): Promise<AiResponse>;
}

export class MockAiService implements AiService {
  async complete(request: AiRequest): Promise<AiResponse> {
    const responses: Record<AiRequest["action"], string> = {
      summarize_logs: "Recent notes show a few moments when advance warning and a clear next step appeared helpful.",
      appointment_questions: "Would it help to use the same visual steps at home and school? Which supports should we try consistently before the next visit?",
      caregiver_handoff: "Today included steady sleep, a successful break request, and easier transitions with a countdown.",
      visual_schedule: "First: shoes on. Then: choose the car music.",
      social_story: "Sometimes plans change. An adult will show me what is happening next. I can ask for a break.",
      plain_language_report: "This report gathers the family's observations, recent wins, and strategies that appeared useful.",
      find_strategies: "Countdowns, picture choices, and headphones were marked helpful in recent family notes.",
    };
    return {
      content: responses[request.action],
      generatedByAi: true,
      requiresParentReview: true,
      safeguards: ["No diagnosis", "No medical advice", "No claim of causation", "Authorized family data only"],
    };
  }
}
