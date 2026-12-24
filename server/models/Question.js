import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Question = sequelize.define(
  "Question",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    difficulty: {
      type: DataTypes.ENUM("Beginner", "Easy", "Medium", "Hard"),
      allowNull: false,
      defaultValue: "Easy",
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    constraints: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    hints: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    solution_explanation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    company: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    topic: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    snippet_js: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    snippet_python: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    snippet_java: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    snippet_cpp: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    tableName: "questions",
    timestamps: true,
    underscored: true,
    updatedAt: false,
  }
);

export default Question;
