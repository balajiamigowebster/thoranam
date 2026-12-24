import { DataTypes } from "sequelize";
import getSequelize from "@/lib/sequelize";

const sequelize = getSequelize();

if (sequelize.isDefined("Visitor")) {
  delete sequelize.models.Visitor;
}

export const Visitor = sequelize.define(
  "Visitor",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    visitor_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    visit_date: {
      type: DataTypes.STRING(20), // YYYY-MM-DD in IST
      allowNull: false,
    },
    page_path: {
      type: DataTypes.STRING(255),
      allowNull: true,
      defaultValue: "/",
    },
    ip_address: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    user_agent: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
  },
  {
    tableName: "visitors",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
      {
        unique: true,
        fields: ["visitor_id", "visit_date"],
      },
      {
        fields: ["visit_date"],
      },
    ],
  }
);

export default Visitor;
