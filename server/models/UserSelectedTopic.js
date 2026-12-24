import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const UserSelectedTopic = sequelize.define(
  "UserSelectedTopic",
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
    topic_slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("in_progress", "completed"),
      defaultValue: "in_progress",
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "user_selected_topics",
    timestamps: true,
    underscored: true,
  }
);

export default UserSelectedTopic;
