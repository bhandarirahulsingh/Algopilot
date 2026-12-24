import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const InterviewQuestionBank = sequelize.define(
  "InterviewQuestionBank",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    company: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "All",
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    sample_answer: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tips: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    difficulty: {
      type: DataTypes.STRING(50),
      defaultValue: "Medium",
    },
  },
  {
    tableName: "interview_question_bank",
    timestamps: true,
    underscored: true,
  }
);

export default InterviewQuestionBank;
