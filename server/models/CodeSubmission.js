import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const CodeSubmission = sequelize.define(
  "CodeSubmission",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    question_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    language: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    code: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        "Accepted",
        "Wrong Answer",
        "Compilation Error",
        "Runtime Error",
        "Time Limit Exceeded"
      ),
      allowNull: false,
    },
    passed_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    total_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    runtime_ms: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    ai_detected: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    ai_confidence: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "code_submissions",
    timestamps: true,
    underscored: true,
    updatedAt: false,
  }
);

export default CodeSubmission;
