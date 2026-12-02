// CLASS 3 LIVE CODING: intentionally unimplemented.
// Generate: validate goal ID, load goal, build prompt, invoke LLM, save plan.
// Chat: validate prompt, invoke LLM (stateless), return {response}.

import { llm } from "../services/llm.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import StudyGoal from "../models/StudyGoal.js";
import { generateStudyPlan } from "../services/planner.service.js";
import StudyPlan from "../models/StudyPlan.js";


export async function generatePlan(req, res) {
  try {
    const { goalId } = req.body;
    const goal = await StudyGoal.findById(goalId);
    // res.send(goal)

    const today = new Date();
    const deadline = goal.deadline
    const days = Math.round(
      (deadline-today) / (24*60*60*1000)
    ) + 1;

    if (days <= 0) {
        return res.status(400).json({
          error: "Study goal deadline has already passed",
        });
      }

    // Keep the initial demo within the output budget
    if (days > 30) {
      return res.status(400).json({
        error: "AI plans currently support up to 30 days",
      });
    }

    const generatedPlan = await generateStudyPlan(goal, days)
    const studyPlan = await StudyPlan.create({
      goalId: goalId, 
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan: generatedPlan, 
      source: "ai",
      tasks: [],
    })
    // schema for study plan
    // goalId, title, generatedPlan, source, tasks

    return res.status(201).json(studyPlan);
  }
  catch (error) {
    console.error("Plan Generation Error:", error.message);
    return res.status(500).json({
      error: "Failed to generate study plan",
    });
  }
}

export async function chat(req, res) {
  try {
    const { prompt } = req.body 
    const messages = [
      {role: 'system' , content: STUDY_ASSISTANT_SYSTEM_PROMPT  },
      {role: "user" , content: prompt }
    ]
    const result = await llm.invoke(messages);
    return res.json({
      response: result.text,
    });

  } catch (error) {
    console.error("LangChain call failed:", error.message);
    return res.status(502).json({
      error: "AI service failed",
    });
  }
}