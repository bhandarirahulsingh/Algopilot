import sequelize from "../config/db.js";
import User from "./User.js";
import Interview from "./Interview.js";
import InterviewQuestion from "./InterviewQuestion.js";
import Payment from "./Payment.js";
import Question from "./Question.js";
import QuestionTestCase from "./QuestionTestCase.js";
import DsaTopic from "./DsaTopic.js";
import UserRoadmap from "./UserRoadmap.js";
import UserSelectedTopic from "./UserSelectedTopic.js";
import CodeSubmission from "./CodeSubmission.js";
import InterviewQuestionBank from "./InterviewQuestionBank.js";

// ── Associations ──────────────────────────────────────────
// User ↔ Interview
User.hasMany(Interview, { foreignKey: "user_id", as: "interviews", onDelete: "CASCADE" });
Interview.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Interview ↔ InterviewQuestion
Interview.hasMany(InterviewQuestion, {
  foreignKey: "interview_id",
  as: "questions",
  onDelete: "CASCADE",
});
InterviewQuestion.belongsTo(Interview, {
  foreignKey: "interview_id",
  as: "interview",
});

// User ↔ Payment
User.hasMany(Payment, { foreignKey: "user_id", as: "payments", onDelete: "CASCADE" });
Payment.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Question ↔ QuestionTestCase
Question.hasMany(QuestionTestCase, {
  foreignKey: "question_id",
  as: "testCases",
  onDelete: "CASCADE",
});
QuestionTestCase.belongsTo(Question, {
  foreignKey: "question_id",
  as: "question",
});

// User ↔ UserRoadmap
User.hasMany(UserRoadmap, { foreignKey: "user_id", as: "roadmap", onDelete: "CASCADE" });
UserRoadmap.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Question ↔ UserRoadmap
Question.hasMany(UserRoadmap, { foreignKey: "question_id", onDelete: "CASCADE" });
UserRoadmap.belongsTo(Question, { foreignKey: "question_id", as: "questionData" });

// User ↔ UserSelectedTopic
User.hasMany(UserSelectedTopic, { foreignKey: "user_id", as: "selectedTopics", onDelete: "CASCADE" });
UserSelectedTopic.belongsTo(User, { foreignKey: "user_id", as: "user" });

// User ↔ CodeSubmission
User.hasMany(CodeSubmission, { foreignKey: "user_id", as: "submissions", onDelete: "CASCADE" });
CodeSubmission.belongsTo(User, { foreignKey: "user_id", as: "user" });

// Question ↔ CodeSubmission
Question.hasMany(CodeSubmission, { foreignKey: "question_id", as: "submissions", onDelete: "CASCADE" });
CodeSubmission.belongsTo(Question, { foreignKey: "question_id", as: "question" });

// ── Sync all tables ───────────────────────────────────────
export const syncDb = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL connection has been established successfully.");
    await sequelize.sync();
    console.log("All MySQL tables synced successfully.");
  } catch (error) {
    console.error("Unable to connect/sync MySQL database:", error);
  }
};

export {
  sequelize,
  User,
  Interview,
  InterviewQuestion,
  Payment,
  Question,
  QuestionTestCase,
  DsaTopic,
  UserRoadmap,
  UserSelectedTopic,
  CodeSubmission,
  InterviewQuestionBank,
};
