# 🎪 FestPulse – AI-Powered Festival Growth Command Center

<p align="center">
  <strong>Turn Festival Data into Smarter Growth Decisions.</strong>
</p>

<p align="center">
  An AI-powered growth analytics platform that helps event organizers track attendee acquisition, optimize marketing campaigns, monitor performance, and make data-driven growth decisions.
</p>

<p align="center">
  <a href="https://fest-pulse-lemon.vercel.app">🌐 Live Application</a> •
  <a href="https://github.com/Prateek-Patel-IITBHU/FestPulse">💻 GitHub Repository</a>
</p>

---

## 🚀 Project Overview

**FestPulse** is an AI-powered Festival Growth Command Center developed for the RISA Labs Growth APM assignment.

The project focuses on **Challenge A – Attendee Growth**.

FestPulse provides a centralized platform to help event growth teams understand attendee acquisition, evaluate campaign performance, identify cost-efficient marketing channels, and generate actionable growth recommendations.

The application combines:

- Interactive growth analytics dashboards.
- Campaign performance tracking.
- Attendee acquisition funnel analysis.
- Growth task management.
- AI-powered business analysis and recommendations.

It uses synthetic CampusFest 2025 assignment data to demonstrate how event organizers can convert raw marketing and attendee data into meaningful business insights.

## 🎯 Problem Statement

Event organizers often face challenges in understanding and optimizing their attendee acquisition process.

Important questions include:

- Which marketing campaigns generate the highest registrations?
- Which campaigns bring the most verified attendees?
- Which acquisition channels have the lowest cost per attendee?
- Where are potential attendees dropping out of the acquisition funnel?
- How efficiently is the marketing budget being utilized?
- What actions should the growth team prioritize?

FestPulse addresses these challenges through centralized analytics, campaign comparisons, and AI-assisted decision-making.

---

## ✨ Key Features

### 1. 📊 Growth Overview Dashboard

A centralized dashboard to monitor the overall growth performance of an event.

- Track identified external people, registrations, and verified attendees.
- Monitor attendance conversion rates.
- Analyze total net marketing expenditure.
- Compare actual performance against approved growth targets.
- Visualize the attendee acquisition funnel.
- Analyze daily marketing expenditure and engagement metrics.

### 2. 📈 Campaign Performance Analytics

Evaluate the effectiveness and efficiency of different attendee acquisition campaigns.

- Campaign-wise registration and attendee comparison.
- Attendance conversion rate calculation.
- Cost per registration analysis.
- Cost per attendee analysis.
- Campaign expenditure comparison.
- Identification of high-performing and low-efficiency campaigns.
- Data-driven campaign optimization insights.

### 3. ✅ Growth Task Management

A task management module to organize and track growth-related activities.

- Create and manage tasks.
- Assign task owners.
- Set task deadlines.
- Associate tasks with campaigns.
- Track Todo, In Progress, and Completed statuses.
- Monitor overall task completion progress.

### 4. 🤖 AI Growth Analyst

An AI-powered analytical assistant integrated through the OpenRouter API.

The AI Growth Analyst helps users:

- Identify the campaign with the highest attendance conversion.
- Find the lowest cost-per-attendee campaign.
- Identify the second-lowest cost-per-attendee campaign.
- Discover campaigns with the highest net marketing expenditure.
- Compare campaign performance.
- Generate actionable growth recommendations.
- Suggest controlled experiments to improve attendee acquisition.

The backend calculates important campaign metrics and rankings before passing structured business context to the AI model. This helps improve the accuracy and consistency of analytical responses.

### 5. ☁️ Cloud Deployment

The application is deployed using cloud infrastructure.

- React frontend hosted on Vercel.
- Node.js and Express backend hosted on Render.
- MongoDB Atlas for cloud database storage.
- OpenRouter API for AI-powered analysis.
- Environment-based configuration for production API communication.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Charts and Visualization | Recharts |
| Icons | Lucide React |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| AI Integration | OpenRouter API |
| Data Processing | XLSX |
| Deployment | Vercel, Render |

---

## 🏗️ System Architecture

```text
                  FESTPULSE
                      |
                      |
             React + Vite Frontend
                   (Vercel)
                      |
                      |
                REST API Calls
                      |
                      |
             Node.js + Express
                  (Render)
                      |
             -------------------
             |                 |
             |                 |
        MongoDB Atlas     OpenRouter API
          Database          AI Analyst
             |                 |
             -------------------
                      |
                      |
             Growth Analytics
             & AI Recommendations
```

### Application Workflow

1. The frontend requests dashboard and campaign information through REST APIs.
2. The backend retrieves the relevant records from MongoDB Atlas.
3. Analytics logic calculates registrations, verified attendees, conversion rates, and campaign costs.
4. The frontend displays the results through interactive dashboards and charts.
5. For AI analysis, the backend prepares structured business context and sends it to OpenRouter.
6. The AI Growth Analyst returns recommendations based on the supplied dataset and calculated metrics.

---

## 📂 Project Structure

```text
FestPulse/
│
├── backend/
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   └── analytics.controller.js
│   │
│   ├── data/
│   │   └── Attendee Dataset.xlsx
│   │
│   ├── models/
│   │   └── Data.js
│   │
│   ├── routes/
│   │   └── api.js
│   │
│   ├── services/
│   │   └── analytics.service.js
│   │
│   ├── importData.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── AttendanceChart.jsx
│   │   │   │   ├── CampaignTable.jsx
│   │   │   │   └── StatCard.jsx
│   │   │   │
│   │   │   └── layout/
│   │   │       ├── DashboardLayout.jsx
│   │   │       ├── Header.jsx
│   │   │       └── Sidebar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── AIAnalyst.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Tasks.jsx
│   │   │
│   │   ├── services/
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── datasets/
│
├── documentation/
│
├── .gitignore
└── README.md
```

*Note: Environment files and dependency folders such as `node_modules` are excluded from this overview.*

---

## ⚙️ Installation and Setup

Follow these instructions to run FestPulse locally.

### Prerequisites

- Node.js and npm.
- MongoDB Atlas account.
- OpenRouter API key.

### 1. Clone the Repository

```bash
git clone https://github.com/Prateek-Patel-IITBHU/FestPulse.git

cd FestPulse
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=your_supported_openrouter_model
FRONTEND_URL=http://localhost:5173
```

Import the assignment dataset into MongoDB:

```bash
node importData.js
```

Start the backend server:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend

npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server and database status |
| GET | `/api/dashboard` | Retrieve dashboard metrics and analytics |
| GET | `/api/campaigns` | Retrieve campaign performance |
| POST | `/api/campaigns` | Create a campaign |
| PATCH | `/api/campaigns/:id` | Update campaign details |
| GET | `/api/tasks` | Retrieve growth tasks |
| POST | `/api/tasks` | Create a growth task |
| PATCH | `/api/tasks/:id` | Update task details |
| POST | `/api/ai/analyze` | Generate AI-powered growth analysis |

---

## 📊 Dataset and Analytical Approach

FestPulse uses the synthetic CampusFest 2025 assignment dataset.

The workbook contains multiple datasets:

- People
- Registrations
- Registration History
- Check-ins
- Interest and Engagement
- Campaigns
- Daily Marketing
- Targets
- Event

### Key Performance Indicators

**1. Attendance Rate**

Attendance Rate = (Verified Attendees / External Registrations) × 100

**2. Cost per Registration**

Cost per Registration = Net Marketing Spend / Registrations

**3. Cost per Attendee**

Cost per Attendee = Net Marketing Spend / Verified Attendees

### Sample Dataset Results

| Metric | Observed Value |
|---|---:|
| Identified External People | 3,625 |
| External Registrations | 2,800 |
| Verified Attendees | 2,050 |
| Attendance Rate | 73.2% |
| Net Marketing Spend | ₹2,74,000 |

### Analytical Considerations

- Attendees are counted using unique external people with verified admitted check-ins.
- Registration and attendee counts use unique external people.
- Marketing expenditure represents net posted debits less credits.
- Negative marketing spend values are retained as financial adjustments or credits.
- Campaign attribution is descriptive and does not establish causation.

**Dataset Disclaimer:** All CampusFest 2025 records and metrics are synthetic assignment data. They do not represent actual event performance.

---

## 🔐 Environment Variables and Security

Never upload actual API keys, database credentials, or private environment files to GitHub.

### Backend Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB Atlas connection string |
| `OPENROUTER_API_KEY` | OpenRouter API authentication |
| `OPENROUTER_MODEL` | Selected OpenRouter model |
| `FRONTEND_URL` | Allowed frontend origin for CORS |

### Frontend Variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

For production, configure environment variables separately in Vercel and Render.

---

## 🌐 Live Deployment

| Component | Deployment Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| AI Integration | OpenRouter |

**🚀 Live Application:**

https://fest-pulse-lemon.vercel.app

**💻 GitHub Repository:**

https://github.com/Prateek-Patel-IITBHU/FestPulse

---

## 🔮 Future Enhancements

Potential improvements to FestPulse include:

- Predictive attendee acquisition forecasting.
- Automated marketing budget allocation.
- Advanced audience segmentation.
- Real-time event registration integrations.
- Automated campaign optimization.
- Cohort-based attendee analytics.
- Improved retention and engagement tracking.

---

## 👨‍💻 Author

**Prateek Patel**

B.Tech – Chemical Engineering  
Indian Institute of Technology (BHU), Varanasi

GitHub: [Prateek-Patel-IITBHU](https://github.com/Prateek-Patel-IITBHU)

---

<p align="center">
  <strong>FestPulse – Making Every Festival a Growth Success Story. 🚀</strong>
</p>
