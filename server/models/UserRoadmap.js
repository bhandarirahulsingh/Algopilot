import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const UserRoadmap = sequelize.define(
  "UserRoadmap",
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
    topic_slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("locked", "unlocked", "completed"),
      defaultValue: "locked",
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    solved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "user_roadmaps",
    timestamps: false,
  }
);

export default UserRoadmap;
