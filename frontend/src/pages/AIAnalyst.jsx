
import { useState } from "react";

import {
  Bot,
  Send,
  Sparkles,
  User,
  Loader2,
  RefreshCw,
  Lightbulb,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const suggestions = [
  "Which campaign has the highest attendance conversion?",
  "Which campaigns have the highest cost per attendee?",
  "How can we improve attendee registrations?",
  "Suggest three growth experiments for CampusFest.",
  "How should we optimize our marketing budget?",
];

export default function AIAnalyst() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm FestPulse AI Growth Analyst. I can analyze your campaign performance, attendee acquisition, marketing efficiency, and suggest practical growth experiments. What would you like to explore?",
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendQuestion = async (customQuestion) => {
    const text = (customQuestion || question).trim();

    if (!text || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: text },
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/ai/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: text,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "AI analysis failed");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.answer,
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion();
  };

  const resetChat = () => {
    setMessages([
      {
        role: "assistant",
        content:
          "Hello! I'm FestPulse AI Growth Analyst. Ask me anything about your festival growth data.",
      },
    ]);
    setError("");
    setQuestion("");
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="text-indigo-600" size={24} />

              <h2 className="text-2xl font-bold text-slate-900">
                AI Growth Analyst
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Your intelligent assistant for festival growth decisions
            </p>
          </div>

          <button
            onClick={resetChat}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            New Chat
          </button>
        </div>

        {/* AI INFORMATION */}
        <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
          <Bot className="mt-1 shrink-0 text-indigo-600" size={22} />

          <div>
            <p className="font-semibold text-indigo-900">
              Powered by FestPulse AI
            </p>

            <p className="mt-1 text-sm text-indigo-700">
              Analyzes your historical campaign data to identify
              opportunities and recommend measurable growth actions.
            </p>
          </div>
        </div>

        {/* CHAT WINDOW */}
        <section className="flex min-h-[480px] flex-col rounded-2xl border bg-white">

          <div className="flex-1 space-y-5 p-5 sm:p-6">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    message.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={19} />
                  )}
                </div>

                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                    message.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {message.content}
                </div>

              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Bot size={19} />
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
                  <Loader2 size={16} className="animate-spin" />
                  Analyzing your growth data...
                </div>
              </div>
            )}

          </div>

          {/* ERROR */}
          {error && (
            <div className="mx-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* INPUT */}
          <form
            onSubmit={handleSubmit}
            className="flex gap-3 border-t p-4 sm:p-5"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about campaigns, registrations, or growth..."
              disabled={loading}
              className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none focus:border-indigo-500 disabled:bg-slate-50"
            />

            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={17} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>

        </section>

        {/* SUGGESTED QUESTIONS */}
        <section className="rounded-2xl border bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Lightbulb size={19} className="text-amber-500" />

            <h3 className="font-semibold text-slate-900">
              Suggested Questions
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button
                key={item}
                onClick={() => sendQuestion(item)}
                disabled={loading}
                className="rounded-full border border-slate-200 px-4 py-2 text-left text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-slate-400">
          AI-generated recommendations should be reviewed before making
          business or budget decisions. Historical data is synthetic.
        </p>

      </div>
    </DashboardLayout>
  );
}
