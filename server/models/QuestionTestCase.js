import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const QuestionTestCase = sequelize.define(
  "QuestionTestCase",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    question_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    input: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    expected_output: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    is_hidden: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "question_test_cases",
    timestamps: false,
  }
);

export default QuestionTestCase;
