
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Campaigns from "./pages/Campaigns";
import Tasks from "./pages/Tasks";
import AIAnalyst from "./pages/AIAnalyst";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/campaigns" element={<Campaigns />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/ai-analyst" element={<AIAnalyst />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
