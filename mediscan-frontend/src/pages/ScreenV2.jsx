import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import api from "../services/api";
import downloadPredictionReport from "../utils/downloadPredictionReport";
import {
  AlertCircle,
  ArrowRight,
  Download,
  Droplets,
  HeartPulse,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Undo2,
} from "lucide-react";

const INITIAL_MESSAGE = {
  role: "bot",
  text: "Hi! I'm **MediScan**, your AI health assistant. What would you like to check today?",
};

const START_OPTIONS = [
  {
    key: "diabetes",
    title: "Diabetes screening",
    description: "Blood sugar, lifestyle and related risk factors",
    icon: Droplets,
    message:
      "I want a diabetes screening. Please guide me step by step and ask one question at a time.",
  },
  {
    key: "heart",
    title: "Heart screening",
    description: "Chest pain, blood pressure and heart risk factors",
    icon: HeartPulse,
    message:
      "I want a heart disease screening. Please guide me step by step and ask one question at a time.",
  },
];

const RISK_STYLES = {
  Low: {
    label: "Low risk",
    badge: "bg-emerald-50 text-riskLow border-emerald-200",
    text: "text-riskLow",
    bar: "bg-riskLow",
    panel: "bg-emerald-50/70 border-emerald-100",
  },
  Moderate: {
    label: "Moderate risk",
    badge: "bg-amber-50 text-riskMod border-amber-200",
    text: "text-riskMod",
    bar: "bg-riskMod",
    panel: "bg-amber-50/70 border-amber-100",
  },
  High: {
    label: "High risk",
    badge: "bg-red-50 text-riskHigh border-red-200",
    text: "text-riskHigh",
    bar: "bg-riskHigh",
    panel: "bg-red-50/70 border-red-100",
  },
};

function getQuickReplies(text) {
  if (!text) return [];
  const lower = text.toLowerCase();

  if (/(what is your|choose your|select your).*(gender|sex)|gender\?/i.test(lower)) {
    return ["Female", "Male", "Other"];
  }

  if (/chest pain type|type of chest pain|ata.*nap.*asy|chest pain.*\(ata/i.test(lower)) {
    return [
      { label: "Atypical (ATA)", value: "ATA" },
      { label: "Non-anginal (NAP)", value: "NAP" },
      { label: "Asymptomatic (ASY)", value: "ASY" },
      { label: "Typical (TA)", value: "TA" },
    ];
  }

  if (/exercise.*angina|angina.*exercise/i.test(lower)) {
    return ["Yes", "No"];
  }

  if (/do you (have|suffer from).*(hypertension|high blood pressure)|known hypertension/i.test(lower)) {
    return ["Yes", "No"];
  }

  if (/do you (have|suffer from).*(heart disease|heart condition)|known heart disease/i.test(lower)) {
    return ["Yes", "No"];
  }

  if (/smoking history|do you smoke|smoker|smoking status/i.test(lower)) {
    return ["Never", "Former", "Current"];
  }

  if (/\becg\b|resting ecg/i.test(lower)) {
    return ["Normal", "ST", "LVH", "I don't know"];
  }

  if (/st.?slope/i.test(lower)) {
    return ["Up", "Flat", "Down", "I don't know"];
  }

  if (/fasting (blood sugar|bs|glucose)/i.test(lower)) {
    return ["Yes", "No", "I don't know"];
  }

  if (/cholesterol|hba1c|blood glucose|oldpeak|lab value|blood test/i.test(lower)) {
    return ["I don't know"];
  }

  if (/^(do|does|did|are|is|have|has|would|could|can)\b/i.test(text.trim())) {
    return ["Yes", "No"];
  }

  return [];
}

function getInputHint(text) {
  if (!text) return { placeholder: "Describe how you're feeling…", numeric: false };
  const lower = text.toLowerCase();

  if (/how old|your age|\bage\b/i.test(lower)) {
    return { placeholder: "Type your age, e.g. 45", numeric: true };
  }
  if (/\bbmi\b|body mass index/i.test(lower)) {
    return { placeholder: "Type your BMI, e.g. 24.5", numeric: true };
  }
  if (/blood pressure|resting bp|\bbp\b/i.test(lower)) {
    return { placeholder: "Type a number, e.g. 120", numeric: true };
  }
  if (/max(imum)? heart rate|maxhr/i.test(lower)) {
    return { placeholder: "Type a number, e.g. 150", numeric: true };
  }
  if (/cholesterol|hba1c|glucose|oldpeak/i.test(lower)) {
    return { placeholder: "Type a number, or tap “I don't know”", numeric: true };
  }

  return { placeholder: "Type your answer…", numeric: false };
}

export default function ScreenV2() {
  const navigate = useNavigate();
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const hasStarted = messages.some((message) => message.role === "user");
  const userTurns = messages.filter((message) => message.role === "user").length;
  const lastBotMessage = [...messages]
    .reverse()
    .find((message) => message.role === "bot");
  const lastBotText = lastBotMessage?.text || "";
  const inputHint = getInputHint(lastBotText);
  const quickReplies =
    hasStarted && !busy && !result ? getQuickReplies(lastBotText) : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy, result]);

  const sendMessage = async (raw) => {
    const trimmed = raw.trim();
    if (!trimmed || busy || result) return;

    const history = messages.map(({ role, text }) => ({ role, text }));
    const userMessage = { role: "user", text: trimmed };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setError("");
    setBusy(true);

    try {
      const { data } = await api.post("/chat", {
        message: trimmed,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            data?.reply ||
            "I couldn't generate a response. Please try asking again.",
        },
      ]);

      if (data?.status === "complete" && data?.result) {
        setResult({
          ...data.result,
          predictionId: data.predictionId || data.result.predictionId,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.reply ||
          "I'm having trouble connecting right now. Please try again in a moment."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const restart = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
    setResult(null);
    setError("");
    inputRef.current?.focus();
  };

  const undoLastAnswer = () => {
    const lastUserIndex = messages
      .map((message) => message.role)
      .lastIndexOf("user");

    if (lastUserIndex === -1 || busy) return;

    setMessages((prev) => prev.slice(0, lastUserIndex));
    setError("");
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col bg-pagebg">
      <div className="mx-auto flex h-[calc(100dvh-64px)] w-full max-w-3xl flex-col overflow-hidden bg-surface shadow-card sm:my-4 sm:h-[calc(100dvh-96px)] sm:rounded-3xl sm:border sm:border-border">
        {/* Header */}
        <header className="shrink-0 bg-navy px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mint text-teal">
              <HeartPulse size={22} strokeWidth={2} />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-navy bg-emerald-400" />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold leading-tight sm:text-lg">
                MediScan Assistant
              </h1>
              <p className="truncate text-xs text-white/70">
                {hasStarted
                  ? `Step ${Math.max(1, userTurns)} · AI health screening`
                  : "Guided health screening · Powered by Groq"}
              </p>
            </div>

            {hasStarted && !result && (
              <button
                type="button"
                onClick={restart}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-mint transition hover:bg-white/15 disabled:opacity-50"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">Start over</span>
              </button>
            )}

            <div className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-mint sm:flex">
              <ShieldCheck size={14} />
              Private
            </div>
          </div>
        </header>

        {/* Messages */}
        <div
          className="flex-1 space-y-4 overflow-y-auto bg-pagebg px-4 py-5 sm:px-6"
          aria-live="polite"
          aria-label="Screening conversation"
        >
          {messages.map((message, index) => (
            <ChatMessage key={`${message.role}-${index}`} message={message} />
          ))}

          {!hasStarted && !busy && !result && (
            <StartOptions onSelect={sendMessage} onFocusInput={() => inputRef.current?.focus()} />
          )}

          {busy && <TypingIndicator />}

          {quickReplies.length > 0 && (
            <QuickReplies options={quickReplies} onSelect={sendMessage} />
          )}

          {hasStarted && !busy && !result && (
            <div className="pl-10">
              <button
                type="button"
                onClick={undoLastAnswer}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-teal"
              >
                <Undo2 size={13} />
                Undo last answer
              </button>
            </div>
          )}

          {error && (
            <div
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-riskHigh"
              role="alert"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {result && (
            <ResultCard
              result={result}
              onViewHistory={() => navigate("/history")}
              onRestart={restart}
            />
          )}

          <div ref={bottomRef} />
        </div>

        {/* Bottom bar */}
        <div className="shrink-0 border-t border-border bg-surface p-3 sm:p-4">
          {result ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted">
                Screening complete. Your result has been saved.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-mint sm:flex-none"
                >
                  <RotateCcw size={16} />
                  New screening
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal/90 sm:flex-none"
                >
                  View history
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <label htmlFor="chat-input" className="sr-only">
                  Describe your symptoms or answer the question
                </label>
                <input
                  id="chat-input"
                  ref={inputRef}
                  autoFocus
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={inputHint.placeholder}
                  inputMode={inputHint.numeric ? "decimal" : "text"}
                  disabled={busy}
                  className="min-w-0 flex-1 rounded-xl border border-border bg-pagebg px-4 py-3 text-sm text-bodytext outline-none transition placeholder:text-muted focus:border-teal focus:ring-2 focus:ring-teal/20 disabled:cursor-not-allowed disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  aria-label="Send message"
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-teal text-white transition hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={18} />
                </button>
              </form>

              <p className="mt-2 px-1 text-[11px] leading-relaxed text-muted">
                MediScan provides preliminary screening only — not a medical
                diagnosis. Always consult a qualified healthcare professional.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StartOptions({ onSelect, onFocusInput }) {
  return (
    <div className="space-y-3">
      <p className="pl-10 text-xs font-medium text-muted">
        Choose a screening to begin
      </p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {START_OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onSelect(option.message)}
              className="group flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 text-left shadow-soft transition hover:border-teal hover:shadow-card"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint text-teal">
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-navy">
                  {option.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                  {option.description}
                </span>
              </span>
              <ArrowRight
                size={16}
                className="shrink-0 text-muted transition group-hover:text-teal"
              />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onFocusInput}
        className="ml-10 text-xs font-medium text-teal underline-offset-4 hover:underline"
      >
        Or describe your symptoms in your own words
      </button>
    </div>
  );
}

function QuickReplies({ options, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2 pl-10">
      {options.map((option) => {
        const label = typeof option === "string" ? option : option.label;
        const value = typeof option === "string" ? option : option.value;

        return (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(value)}
            className="rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-navy shadow-soft transition hover:border-teal hover:bg-mint"
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function ChatMessage({ message }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-teal px-4 py-3 text-sm leading-relaxed text-white shadow-soft">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-teal">
        <HeartPulse size={16} />
      </div>

      <div className="max-w-[88%] rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-bodytext shadow-soft">
        <ReactMarkdown
          components={{
            p: ({ node: _node, ...props }) => (
              <p className="mb-2 last:mb-0" {...props} />
            ),
            strong: ({ node: _node, ...props }) => (
              <strong className="font-semibold text-navy" {...props} />
            ),
            ul: ({ node: _node, ...props }) => (
              <ul className="ml-4 list-disc space-y-1" {...props} />
            ),
            ol: ({ node: _node, ...props }) => (
              <ol className="ml-4 list-decimal space-y-1" {...props} />
            ),
            li: ({ node: _node, ...props }) => <li className="pl-0.5" {...props} />,
            a: ({ node: _node, ...props }) => (
              <a
                className="font-medium text-teal underline underline-offset-2"
                target="_blank"
                rel="noreferrer"
                {...props}
              />
            ),
          }}
        >
          {message.text}
        </ReactMarkdown>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint text-teal">
        <HeartPulse size={16} />
      </div>
      <div
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3.5 shadow-soft"
        aria-label="MediScan is typing"
      >
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal/60"
            style={{ animationDelay: `${dot * 140}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function ResultCard({ result, onViewHistory, onRestart }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const riskKey = result?.riskLevel === "Medium" ? "Moderate" : result?.riskLevel;
  const style = RISK_STYLES[riskKey] || RISK_STYLES.Low;

  const probability =
    typeof result?.probability === "number"
      ? Math.min(1, Math.max(0, result.probability))
      : null;
  const percent =
    probability === null ? null : Math.round(probability * 1000) / 10;

  const handleDownload = async () => {
    if (!result?.predictionId) return;

    setDownloading(true);
    setDownloadError("");

    try {
      await downloadPredictionReport(
        result.predictionId,
        `MediScan-${result.disease || "Report"}.pdf`
      );
    } catch (err) {
      console.error(err);
      setDownloadError(
        "Could not download the report. Please try again in a moment."
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      className="mt-2 overflow-hidden rounded-3xl border border-border bg-surface shadow-card"
      aria-label="Screening result"
    >
      <div className="border-b border-border bg-mint/50 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal">
          Screening complete
        </p>
        <h2 className="mt-1 text-xl font-bold text-navy">
          {result?.disease || "Your result"}
        </h2>
        <p className="mt-0.5 text-xs text-muted">
          {result?.modelName ? `${result.modelName} · ` : ""}
          {result?.mode ? `${result.mode} mode` : "preliminary screening"}
        </p>
      </div>

      <div className="p-5">
        <div className={`rounded-2xl border p-4 ${style.panel}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted">Risk level</p>
              <p className={`mt-1 text-2xl font-bold ${style.text}`}>
                {riskKey || "Unknown"}
              </p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
            >
              {style.label}
            </span>
          </div>

          {percent !== null && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">Model probability</span>
                <span className="font-semibold text-navy">{percent}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/80">
                <div
                  className={`h-full rounded-full ${style.bar}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          This estimate comes from a machine-learning screening model. It is
          not a diagnosis and does not replace professional medical evaluation.
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || !result?.predictionId}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal/90 disabled:cursor-wait disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {downloading ? "Preparing…" : "Download PDF"}
          </button>
          <button
            type="button"
            onClick={onViewHistory}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy/90"
          >
            View history
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-mint"
          >
            <RotateCcw size={16} />
            Start another
          </button>
        </div>

        {downloadError && (
          <p className="mt-2 text-xs text-riskHigh" role="alert">
            {downloadError}
          </p>
        )}
      </div>
    </section>
  );
}
