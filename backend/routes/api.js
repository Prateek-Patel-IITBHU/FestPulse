
import express from "express";
import {
  Campaign,
  Task,
  Person,
  Registration,
  CheckIn,
  DailyMarketing,
  Target,
} from "../models/Data.js";
import { analyzeGrowth } from "../services/analytics.service.js";

const router = express.Router();

// ==========================================
// HELPER: Calculate campaign performance
// ==========================================

const getCampaignPerformance = async () => {
  const externalPeople = await Person.distinct("person_id", {
    person_type: "external",
  });

  const [registrations, checkIns, marketing] = await Promise.all([
    Registration.find({
      person_id: { $in: externalPeople },
    }).lean(),

    CheckIn.find({
      person_id: { $in: externalPeople },
      result: "admitted",
      verification: "verified",
    }).lean(),

    DailyMarketing.find().lean(),
  ]);

  const campaignStats = {};

  const getStats = (campaignId) => {
    if (!campaignStats[campaignId]) {
      campaignStats[campaignId] = {
        registrations: new Set(),
        attendees: new Set(),
        spent: 0,
      };
    }

    return campaignStats[campaignId];
  };

  registrations.forEach((registration) => {
    const stats = getStats(registration.campaign_id);
    stats.registrations.add(registration.registration_id);
  });

  checkIns.forEach((checkIn) => {
    const stats = getStats(checkIn.campaign_id);
    stats.attendees.add(checkIn.person_id);
  });

  marketing.forEach((activity) => {
    const stats = getStats(activity.campaign_id);
    stats.spent += Number(activity.marketing_spend_inr || 0);
  });

  return {
    externalPeople,
    registrations,
    checkIns,
    campaignStats,
    marketing,
  };
};

// ==========================================
// DASHBOARD
// ==========================================

router.get("/dashboard", async (req, res) => {
  try {
    const [campaigns, targets, performance] = await Promise.all([
      Campaign.find().sort({ name: 1 }).lean(),
      Target.find().sort({ effective_at: -1 }).lean(),
      getCampaignPerformance(),
    ]);

    const {
      externalPeople,
      registrations,
      checkIns,
      campaignStats,
      marketing,
    } = performance;

    const totalAttendees = new Set(
      checkIns.map((item) => item.person_id)
    ).size;

    const totalRegistrations = new Set(
      registrations.map((item) => item.registration_id)
    ).size;

    const totalSpend = marketing.reduce(
      (sum, item) => sum + Number(item.marketing_spend_inr || 0),
      0
    );

    const attendanceRate = totalRegistrations
      ? (totalAttendees / totalRegistrations) * 100
      : 0;

    const campaignPerformance = campaigns.map((campaign) => {
      const stats = campaignStats[campaign.campaignId];

      const campaignRegistrations = stats
        ? stats.registrations.size
        : 0;

      const campaignAttendees = stats
        ? stats.attendees.size
        : 0;

      return {
        ...campaign,
        registrations: campaignRegistrations,
        attendees: campaignAttendees,
        spent: stats ? stats.spent : 0,
        attendanceRate: campaignRegistrations
          ? Number(
              (
                (campaignAttendees / campaignRegistrations) *
                100
              ).toFixed(1)
            )
          : 0,
      };
    });

    // Daily marketing chart data
    const dailyData = {};

    marketing.forEach((item) => {
      if (!item.activity_date) return;

      const date = new Date(item.activity_date)
        .toISOString()
        .slice(0, 10);

      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          spend: 0,
          clicks: 0,
          impressions: 0,
          reportedReach: 0,
        };
      }

      dailyData[date].spend += Number(
        item.marketing_spend_inr || 0
      );

      dailyData[date].clicks += Number(item.clicks || 0);

      dailyData[date].impressions += Number(
        item.impressions || 0
      );

      dailyData[date].reportedReach += Number(
        item.reported_reach || 0
      );
    });

    const chart = Object.values(dailyData).sort(
      (a, b) => a.date.localeCompare(b.date)
    );

    res.status(200).json({
      success: true,

      metrics: {
        identifiedPeople: externalPeople.length,
        registrations: totalRegistrations,
        attendees: totalAttendees,
        attendanceRate: Number(attendanceRate.toFixed(1)),
        marketingSpend: totalSpend,
        costPerAttendee: totalAttendees
          ? Number((totalSpend / totalAttendees).toFixed(2))
          : 0,
      },

      targets: targets[0] || null,
      chart,
      campaigns: campaignPerformance,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// CAMPAIGNS: Get all
// ==========================================

router.get("/campaigns", async (req, res) => {
  try {
    const [campaigns, performance] = await Promise.all([
      Campaign.find().sort({ name: 1 }).lean(),
      getCampaignPerformance(),
    ]);

    const result = campaigns.map((campaign) => {
      const stats = performance.campaignStats[campaign.campaignId];

      const registrations = stats
        ? stats.registrations.size
        : 0;

      const attendees = stats
        ? stats.attendees.size
        : 0;

      return {
        ...campaign,
        registrations,
        attendees,
        spent: stats ? stats.spent : 0,
        attendanceRate: registrations
          ? Number(
              ((attendees / registrations) * 100).toFixed(1)
            )
          : 0,
      };
    });

    res.json({
      success: true,
      campaigns: result,
    });
  } catch (error) {
    console.error("Campaign fetch error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// CAMPAIGNS: Create
// ==========================================

router.post("/campaigns", async (req, res) => {
  try {
    const campaign = await Campaign.create(req.body);

    res.status(201).json({
      success: true,
      campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// CAMPAIGNS: Update
// ==========================================

router.patch("/campaigns/:id", async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "channel",
      "targetAudience",
      "objective",
      "owner",
      "budget",
      "status",
      "plannedStartAt",
      "plannedEndAt",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found",
      });
    }

    res.json({
      success: true,
      campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// TASKS: Get all
// ==========================================

router.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ dueDate: 1 });

    res.json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// TASKS: Create
// ==========================================

router.post("/tasks", async (req, res) => {
  try {
    const task = await Task.create(req.body);

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// TASKS: Update
// ==========================================

router.patch("/tasks/:id", async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "owner",
      "dueDate",
      "status",
      "campaign",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// AI GROWTH ANALYST
// ==========================================

router.post("/ai/analyze", async (req, res) => {
  try {
    const { question } = req.body;

    if (
      !question ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a question.",
      });
    }

    if (question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Question is too long. Maximum 2000 characters.",
      });
    }

    // Fetch actual database data
    const [campaigns, performance, targets] = await Promise.all([
      Campaign.find().sort({ name: 1 }).lean(),
      getCampaignPerformance(),
      Target.find().sort({ effective_at: -1 }).limit(1).lean(),
    ]);

    const {
      externalPeople,
      registrations,
      checkIns,
      campaignStats,
      marketing,
    } = performance;

    // Overall metrics
    const totalAttendees = new Set(
      checkIns.map((item) => item.person_id)
    ).size;

    const totalRegistrations = new Set(
      registrations.map((item) => item.registration_id)
    ).size;

    const totalSpend = marketing.reduce(
      (sum, item) => sum + Number(item.marketing_spend_inr || 0),
      0
    );

    // Campaign-level metrics
    const campaignSummary = campaigns.map((campaign) => {
      const stats = campaignStats[campaign.campaignId];

      const campaignRegistrations = stats
        ? stats.registrations.size
        : 0;

      const campaignAttendees = stats
        ? stats.attendees.size
        : 0;

      const spent = stats ? stats.spent : 0;

      return {
        name: campaign.name,
        channel: campaign.channel,
        registrations: campaignRegistrations,
        attendees: campaignAttendees,
        netSpend: Number(spent.toFixed(2)),

        attendanceRate: campaignRegistrations
          ? Number(
              (
                (campaignAttendees / campaignRegistrations) *
                100
              ).toFixed(1)
            )
          : 0,

        costPerRegistration: campaignRegistrations
          ? Number(
              (spent / campaignRegistrations).toFixed(2)
            )
          : null,

        costPerAttendee: campaignAttendees
          ? Number(
              (spent / campaignAttendees).toFixed(2)
            )
          : null,
      };
    });

    // ======================================
    // DETERMINISTIC CAMPAIGN RANKINGS
    // ======================================

    const campaignsWithAttendees = campaignSummary.filter(
      (campaign) =>
        campaign.attendees > 0 &&
        campaign.costPerAttendee !== null
    );

    const campaignsWithRegistrations = campaignSummary.filter(
      (campaign) =>
        campaign.registrations > 0 &&
        campaign.costPerRegistration !== null
    );

    const rankings = {
      highestAttendanceConversion: [
        ...campaignsWithRegistrations,
      ].sort(
        (a, b) => b.attendanceRate - a.attendanceRate
      )[0] || null,

      lowestCostPerAttendee: [
        ...campaignsWithAttendees,
      ].sort(
        (a, b) => a.costPerAttendee - b.costPerAttendee
      )[0] || null,

      secondLowestCostPerAttendee: [
        ...campaignsWithAttendees,
      ].sort(
        (a, b) => a.costPerAttendee - b.costPerAttendee
      )[1] || null,

      lowestCostPerRegistration: [
        ...campaignsWithRegistrations,
      ].sort(
        (a, b) => a.costPerRegistration - b.costPerRegistration
      )[0] || null,

      highestNetSpend: [
        ...campaignSummary,
      ].sort(
        (a, b) => b.netSpend - a.netSpend
      )[0] || null,
    };

    // ======================================
    // AI CONTEXT
    // ======================================

    const context = {
      event: "CampusFest 2025",

      dataNote:
        "Synthetic historical assignment dataset. Financial values are in INR. Marketing spend is net posted spend, including credits.",

      metrics: {
        identifiedPeople: externalPeople.length,
        registrations: totalRegistrations,
        attendees: totalAttendees,

        attendanceRate: totalRegistrations
          ? Number(
              (
                (totalAttendees / totalRegistrations) *
                100
              ).toFixed(1)
            )
          : 0,

        netMarketingSpend: Number(totalSpend.toFixed(2)),

        costPerAttendee: totalAttendees
          ? Number(
              (totalSpend / totalAttendees).toFixed(2)
            )
          : 0,
      },

      targets: targets[0] || null,

      campaigns: campaignSummary,

      // Backend-calculated rankings are authoritative
      rankings,
    };

    // Get AI analysis
    const answer = await analyzeGrowth({
      question: question.trim(),
      context,
    });

    res.status(200).json({
      success: true,
      answer,
    });
  } catch (error) {
    console.error("AI Analyst error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "AI analysis failed",
    });
  }
});

export default router;
