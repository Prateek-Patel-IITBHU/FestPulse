
import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    campaignId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    channel: String,
    targetAudience: String,
    objective: String,
    owner: String,
    registrations: { type: Number, default: 0 },
    attendees: { type: Number, default: 0 },
    budget: { type: Number, default: 0 },
    spent: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Planned", "Active", "Paused", "Completed"],
      default: "Active",
    },
    plannedStartAt: Date,
    plannedEndAt: Date,
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    owner: { type: String, default: "Unassigned" },
    dueDate: Date,
    status: {
      type: String,
      enum: ["Todo", "In Progress", "Completed"],
      default: "Todo",
    },
    campaign: { type: String, default: "" },
  },
  { timestamps: true }
);

// Flexible schema for importing original Excel records.
// Source columns are preserved as they appear in the workbook.
const sourceSchema = (key) =>
  new mongoose.Schema(
    { [key]: { type: String, required: true, unique: true } },
    { strict: false, versionKey: false }
  );

export const Campaign = mongoose.model("Campaign", campaignSchema);
export const Task = mongoose.model("Task", taskSchema);

export const Person = mongoose.model("Person", sourceSchema("person_id"));
export const Registration = mongoose.model(
  "Registration",
  sourceSchema("registration_id")
);
export const RegistrationHistory = mongoose.model(
  "RegistrationHistory",
  sourceSchema("history_id")
);
export const CheckIn = mongoose.model("CheckIn", sourceSchema("event_id"));
export const Engagement = mongoose.model(
  "Engagement",
  sourceSchema("interaction_id")
);
export const DailyMarketing = mongoose.model(
  "DailyMarketing",
  sourceSchema("activity_id")
);
export const Target = mongoose.model("Target", sourceSchema("target_version"));
export const Event = mongoose.model("Event", sourceSchema("event_name"));
