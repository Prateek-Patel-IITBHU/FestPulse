
import dotenv from "dotenv";
import mongoose from "mongoose";
import xlsx from "xlsx";

import connectDB from "./config/db.js";

import {
  Campaign,
  Person,
  Registration,
  RegistrationHistory,
  CheckIn,
  Engagement,
  DailyMarketing,
  Target,
  Event,
} from "./models/Data.js";

dotenv.config();

const workbook = xlsx.readFile("./data/Attendee Dataset.xlsx", {
  cellDates: true,
});

const readSheet = (sheetName) => {
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(`Missing Excel sheet: ${sheetName}`);
  }

  return xlsx.utils.sheet_to_json(sheet, {
    defval: null,
    raw: true,
  });
};

const importRows = async (Model, rows, key) => {
  if (!rows.length) return;

  const operations = rows.map((row) => ({
    updateOne: {
      filter: { [key]: String(row[key]) },
      update: { $set: row },
      upsert: true,
    },
  }));

  await Model.bulkWrite(operations, { ordered: false });

  console.log(`Imported ${rows.length} records into ${Model.collection.name}`);
};

const importData = async () => {
  try {
    await connectDB();

    // Event information
    const events = readSheet("Event");
    await importRows(Event, events, "event_name");

    // Campaigns
    const campaigns = readSheet("Campaigns").map((row) => ({
      ...row,
      campaignId: String(row.campaign_id),
      name: row.campaign_name,
      targetAudience: row.target_audience,
      owner: row.owner_name,
      plannedStartAt: row.planned_start_at,
      plannedEndAt: row.planned_end_at,
    }));

    await importRows(Campaign, campaigns, "campaignId");

    // People and acquisition funnel
    await importRows(Person, readSheet("People"), "person_id");

    await importRows(
      Registration,
      readSheet("Registrations"),
      "registration_id"
    );

    await importRows(
      RegistrationHistory,
      readSheet("Registration History"),
      "history_id"
    );

    await importRows(CheckIn, readSheet("Check-ins"), "event_id");

    await importRows(
      Engagement,
      readSheet("Interest and Engagement"),
      "interaction_id"
    );

    // Marketing performance and targets
    await importRows(
      DailyMarketing,
      readSheet("Daily Marketing"),
      "activity_id"
    );

    await importRows(Target, readSheet("Targets"), "target_version");

    console.log("\nFestPulse data import completed successfully!");
  } catch (error) {
    console.error("Data import failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

importData();
