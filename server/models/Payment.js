import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Payment = sequelize.define(
  "Payment",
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
    plan_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    credits: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    razorpay_order_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    razorpay_payment_id: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("created", "paid", "failed"),
      defaultValue: "created",
    },
  },
  {
    tableName: "payments",
    timestamps: true,
    underscored: true,
    updatedAt: false,
  }
);

export default Payment;
