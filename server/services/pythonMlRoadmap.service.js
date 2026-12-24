import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";
import { generateMLPersonalizedPath } from "./mlRoadmap.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCRIPT_PATH = path.resolve(__dirname, "../ml/roadmap_model.py");

/**
 * Executes Scikit-Learn K-Nearest Neighbors (k-NN) roadmap recommender in Python
 * with automatic fallback to JS algorithmic engine.
 */
export async function runPythonMLRoadmap(allQuestions, options = {}) {
  return new Promise((resolve) => {
    try {
      const payload = {
        allQuestions: allQuestions.map((q) => ({
          id: q.id,
          title: q.title,
          difficulty: q.difficulty,
          topic: q.topic,
          company: q.company,
          sort_order: q.sort_order || 0,
        })),
        experienceLevel: options.experienceLevel || "Beginner",
        targetCompany: options.targetCompany || "google",
        timelineDays: options.timelineDays || 30,
        dailyHours: options.dailyHours || 2,
        focusTopics: options.focusTopics || (options.focusTopic ? [options.focusTopic] : ["arrays"]),
        userHistory: options.userHistory || {},
      };

      const pyProcess = spawn("python", [SCRIPT_PATH]);
      let stdoutData = "";
      let stderrData = "";

      pyProcess.stdin.write(JSON.stringify(payload));
      pyProcess.stdin.end();

      pyProcess.stdout.on("data", (chunk) => {
        stdoutData += chunk.toString();
      });

      pyProcess.stderr.on("data", (chunk) => {
        stderrData += chunk.toString();
      });

      pyProcess.on("close", (code) => {
        if (code === 0 && stdoutData.trim()) {
          try {
            const parsed = JSON.parse(stdoutData);
            if (parsed.orderedQuestions && parsed.orderedQuestions.length > 0) {
              // Attach original Sequelize question models
              const qMap = new Map();
              allQuestions.forEach((q) => qMap.set(q.id, q));

              parsed.orderedQuestions = parsed.orderedQuestions.map((item) => ({
                ...item,
                question: qMap.get(item.question.id) || item.question,
              }));

              return resolve({
                success: true,
                source: "scikit-learn-python",
                ...parsed,
              });
            }
          } catch (parseErr) {
            console.error("Python ML JSON parse error:", parseErr);
          }
        }

        console.warn(`Python ML exited with code ${code}, stderr: ${stderrData}. Using fallback recommendation engine.`);
        const fallbackResult = generateMLPersonalizedPath(allQuestions, options);
        resolve({
          success: true,
          source: "js-mcda-fallback",
          ...fallbackResult,
        });
      });

      pyProcess.on("error", (err) => {
        console.warn("Python execution error:", err.message, ". Using fallback recommendation engine.");
        const fallbackResult = generateMLPersonalizedPath(allQuestions, options);
        resolve({
          success: true,
          source: "js-mcda-fallback",
          ...fallbackResult,
        });
      });
    } catch (err) {
      console.error("runPythonMLRoadmap unexpected error:", err);
      const fallbackResult = generateMLPersonalizedPath(allQuestions, options);
      resolve({
        success: true,
        source: "js-mcda-fallback",
        ...fallbackResult,
      });
    }
  });
}
