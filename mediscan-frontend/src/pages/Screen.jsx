import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useAuth } from "../context/AuthContext";

// 👇 Import the 4 specific forms
import DiabetesFormBasic from "../components/forms/DiabetesFormBasic";
import DiabetesFormComplete from "../components/forms/DiabetesFormComplete";
import HeartFormBasic from "../components/forms/HeartFormBasic";
import HeartFormComplete from "../components/forms/HeartFormComplete";

export default function Screen() {
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const { user } = useAuth(); // 👈 Get the user profile

  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! I'm MediScan. Describe your symptoms and I'll guide you through a health screening." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const send = async (overrideMessage = null) => {
    const trimmed = overrideMessage || input.trim();
    if (!trimmed || busy || done) return;

    if (!overrideMessage) {
      setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
      setInput("");
    }
    setBusy(true);

    try {
      const cleanHistory = messages.slice(1);
      const { data } = await api.post("/chat", { message: trimmed, history: cleanHistory });

      if (data.status === "emergency") {
        setDone(true);
        setMessages((prev) => [...prev, { role: "bot", text: data.reply, isEmergency: true }]);
      } else if (data.status === "ask_mode") {
        setMessages((prev) => [
          ...prev, 
          { role: "bot", text: data.reply },
          { role: "mode_selector", disease: data.disease }
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "bot", text: data.reply }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", text: "Error connecting to AI." }]);
    } finally {
      setBusy(false);
    }
  };

  const selectMode = (disease, mode) => {
    setMessages((prev) => [
      ...prev,
      { role: "bot", text: `Got it. Here is the ${mode} assessment form:` },
      { role: "form", disease: disease, mode: mode }
    ]);
  };

  const handleFormSubmit = async (disease, mode, features) => {
    // 🚨 FINAL SANITY CHECK 🚨
    if (features.age > 120 || features.Age > 120) {
      return alert("Please enter a realistic age (0-120).");
    }
    if (features.bmi > 60) {
      return alert("BMI above 60 is highly unusual. Please verify your weight and height.");
    }
    if (features.HbA1c_level > 15) {
      return alert("HbA1c levels above 15% are extremely rare. Please verify your input.");
    }
    if (features.blood_glucose_level > 500) {
      return alert("Blood glucose above 500 mg/dL is an emergency. Please consult a doctor immediately.");
    }
    if (features.RestingBP > 250) {
      return alert("Resting blood pressure above 250 is an emergency. Please consult a doctor immediately.");
    }

    setBusy(true);
    setMessages((prev) => [...prev, { role: "bot", text: "Analyzing your assessment..." }]);

    try {
      const { data } = await api.post("/chat/predict", { disease, mode, features });
      setDone(true);
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: data.reply },
        { role: "result", result: data.result, disease: data.result.disease }
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", text: "Failed to generate prediction." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-pagebg flex justify-center py-6 px-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-border shadow-card flex flex-col h-[85vh]">
        
        <div className="px-6 py-4 border-b border-border flex items-center gap-3">
          <div className="w-10 h-10 bg-mint rounded-xl flex items-center justify-center">
            <span className="text-teal font-bold">AI</span>
          </div>
          <div>
            <h2 className="font-bold text-navy leading-tight">MediScan Assistant</h2>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {messages.map((m, i) => (
            <div key={i}>
              {m.role !== "form" && m.role !== "result" && m.role !== "mode_selector" && (
                <Message msg={m} />
              )}

              {/* Mode Selector */}
              {m.role === "mode_selector" && (
                <div className="flex flex-col gap-2 my-4 pl-4 border-l-2 border-teal">
                  <p className="text-sm font-medium text-navy mb-1">Choose assessment mode:</p>
                  <button 
                    onClick={() => selectMode(m.disease, "complete")}
                    className="bg-white border border-teal text-teal px-4 py-2 rounded-lg text-sm font-medium hover:bg-mint text-left transition"
                  >
                    <strong>Complete Mode:</strong> I know my lab values (more accurate)
                  </button>
                  <button 
                    onClick={() => selectMode(m.disease, "basic")}
                    className="bg-white border border-border text-bodytext px-4 py-2 rounded-lg text-sm font-medium hover:bg-pagebg text-left transition"
                  >
                    <strong>Basic Mode:</strong> I don't know my lab values
                  </button>
                </div>
              )}

              {/* 👇 THIS IS WHERE THE FORMS GO 👇 */}
              {m.role === "form" && m.disease === "diabetes" && m.mode === "basic" && (
                <DiabetesFormBasic user={user} onSubmit={handleFormSubmit} />
              )}
              {m.role === "form" && m.disease === "diabetes" && m.mode === "complete" && (
                <DiabetesFormComplete user={user} onSubmit={handleFormSubmit} />
              )}
              {m.role === "form" && m.disease === "heart" && m.mode === "basic" && (
                <HeartFormBasic user={user} onSubmit={handleFormSubmit} />
              )}
              {m.role === "form" && m.disease === "heart" && m.mode === "complete" && (
                <HeartFormComplete user={user} onSubmit={handleFormSubmit} />
              )}

              {m.role === "result" && (
                <ResultCard result={m.result} disease={m.disease} onNavigate={navigate} />
              )}
            </div>
          ))}
          {busy && <div className="text-sm text-bodytext italic px-4">MediScan is thinking…</div>}
          <div ref={bottomRef} />
        </div>

        {!done && (
          <div className="border-t border-border p-4 flex gap-2">
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type your symptoms..."
              disabled={busy}
              className="flex-1 px-4 py-2.5 border border-border rounded-xl text-navy outline-none focus:border-teal"
            />
            <button onClick={() => send()} disabled={busy || !input.trim()} className="bg-teal text-white px-4 rounded-xl disabled:opacity-50">
              <Send size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Message({ msg }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end mb-2">
        <div className="bg-teal text-white px-4 py-2.5 rounded-2xl rounded-br-sm max-w-[80%] text-sm">{msg.text}</div>
      </div>
    );
  }

  const isEmergency = msg.isEmergency;

  return (
    <div className="flex justify-start w-full mb-2">
      <div className={`px-5 py-4 rounded-2xl rounded-bl-sm max-w-[90%] text-sm shadow-sm ${
        isEmergency ? "bg-red-50 border-2 border-red-500 text-red-900" : "bg-mint text-navy"
      }`}>
        <ReactMarkdown components={{ 
          strong: ({node, ...props}) => <span className={`font-bold block mt-2 mb-1 ${isEmergency ? "text-red-700" : "text-teal"}`} {...props} />, 
          ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 mt-1" {...props} />, 
          p: ({node, ...props}) => <p className="mb-2" {...props} /> 
        }}>
          {msg.text}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function ResultCard({ result, disease, onNavigate }) {
  const colors = { Low: "text-riskLow bg-green-50", Moderate: "text-riskMod bg-amber-50", High: "text-riskHigh bg-red-50" };
  const style = colors[result.riskLevel] || colors.Low;

  return (
    <div className="w-full bg-white border-2 border-border rounded-2xl p-5 mt-2 shadow-sm">
      <p className="text-xs uppercase text-bodytext tracking-wider mb-2">{disease} Result</p>
      <div className={`rounded-xl p-4 mb-4 ${style}`}>
        <p className="text-sm mb-1">Risk Level</p>
        <p className="text-2xl font-bold">{result.riskLevel}</p>
        <p className="text-sm mt-1">Probability: {(result.probability * 100).toFixed(1)}%</p>
      </div>
      <button onClick={() => onNavigate("/history")} className="w-full bg-navy text-white py-2 rounded-lg text-sm font-medium hover:opacity-90 transition">View in History</button>
    </div>
  );
}