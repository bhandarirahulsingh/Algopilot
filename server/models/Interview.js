import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Interview = sequelize.define(
  "Interview",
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
    role: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    company: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "General Tech",
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "Technical Interview",
    },
    experience: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    mode: {
      type: DataTypes.ENUM("HR", "Technical", "DSA", "System Design", "OOPs", "DBMS", "OS", "CN"),
      allowNull: false,
      defaultValue: "Technical",
    },
    resume_text: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    final_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    technical_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    problem_solving_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    communication_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    accuracy_score: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    feedback_report: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("Incompleted", "completed"),
      defaultValue: "Incompleted",
    },
    video_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    tableName: "interviews",
    timestamps: true,
    underscored: true,
  }
);

export default Interview;
