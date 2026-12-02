import { llm } from "./llm.service.js";
import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/GoalPrompt.js";

export async function generateStudyPlan(goals, days) {
  const prompt = buildStudyPlannerPrompt(goals, days);
  const messages = [
      { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: prompt }
  ];

  const result = await llm.invoke(messages);
  const generatedPlan = result.text?.trim();

  if (!generatedPlan) {
    throw new Error("AI returned an empty study plan");
  }
  return generatedPlan;
}
