import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: true, // Nullable for legacy Google login, but required for registered users
    },
    role: {
      type: DataTypes.ENUM("user", "admin"),
      defaultValue: "user",
    },
    credits: {
      type: DataTypes.INTEGER,
      defaultValue: 1000,
    },
    target_role: {
      type: DataTypes.STRING(150),
      defaultValue: "Software Development Engineer",
    },
    preparation_goal: {
      type: DataTypes.TEXT,
      defaultValue: "Crack FAANG / Top Tech Interviews",
    },
    streak: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    last_active_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    reset_token: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    reset_token_expiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "users",
    timestamps: true,
    underscored: true,
  }
);

export default User;
