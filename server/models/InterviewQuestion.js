import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const InterviewQuestion = sequelize.define(
  "InterviewQuestion",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    interview_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    difficulty: {
      type: DataTypes.STRING(50),
      defaultValue: "adaptive",
    },
    time_limit: {
      type: DataTypes.INTEGER,
      defaultValue: 50,
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    confidence: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    communication: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    correctness: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    order_index: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "interview_questions",
    timestamps: false,
  }
);

export default InterviewQuestion;
