import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import downloadPredictionReport from "../utils/downloadPredictionReport";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Download,
  Loader2,
} from "lucide-react";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    api
      .get("/predictions/history")
      .then((res) => setItems(res.data.data || []))
      .catch((err) => {
        console.error(err);
        setItems([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const riskStyles = (level) =>
    ({
      Low:      { bg: "#E6F4EA", text: "#207544" },
      Moderate: { bg: "#FEF3C7", text: "#946200" },
      High:     { bg: "#FEE2E2", text: "#B42332" },
    }[level] || { bg: "#F5FAF9", text: "#334155" });

  const normalizeDisease = (value) =>
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");

  const filtered =
    filter === "all"
      ? items
      : items.filter((i) => normalizeDisease(i.disease) === filter);

  const handleDownload = async (item) => {
    setDownloadingId(item._id);
    setDownloadError("");

    try {
      await downloadPredictionReport(item._id, "MediScan-Report.pdf");
    } catch (err) {
      console.error(err);
      setDownloadError(
        "Could not download that report. Please try again in a moment."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-pagebg px-6 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            to="/dashboard"
            className="text-bodytext hover:text-navy transition"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-navy">Screening History</h1>
            <p className="text-sm text-bodytext">
              All your previous health screenings
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: "all", label: "All" },
            { key: "diabetes", label: "Diabetes" },
            { key: "heart_disease", label: "Heart" },
            { key: "kidney_disease", label: "Kidney" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                filter === f.key
                  ? "bg-navy text-white"
                  : "bg-white border border-border text-bodytext hover:border-teal"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {downloadError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-riskHigh"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <p>{downloadError}</p>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-border rounded-xl p-10 text-center text-bodytext">
            Loading…
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-border rounded-xl p-10 text-center">
            <Clock className="mx-auto text-teal mb-3" size={32} />
            <p className="text-navy font-medium mb-1">No screenings yet</p>
            <p className="text-sm text-bodytext mb-4">
              Start a screening to build your history.
            </p>
            <Link
              to="/screen"
              className="inline-block bg-teal text-white px-5 py-2 rounded-xl font-medium hover:opacity-90 transition"
            >
              Start Screening
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const style = riskStyles(item.riskLevel);
              return (
                <div
                  key={item._id}
                  className="bg-white border border-border rounded-xl p-5 flex justify-between items-start"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-navy capitalize mb-1">
                      {item.disease?.replace("_", " ")}
                    </p>
                    <p className="text-xs text-bodytext mb-2">
                      {item.mode || "basic"} mode ·{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                    {item.symptoms?.[0] && (
                      <p className="text-sm text-bodytext italic">
                        "{item.symptoms[0]}"
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className="inline-block text-sm font-semibold px-3 py-1 rounded-full"
                      style={{ background: style.bg, color: style.text }}
                    >
                      {item.riskLevel}
                    </span>
                    <p className="text-xs text-bodytext mt-2">
                      {item.probability != null
                        ? `${(item.probability * 100).toFixed(1)}%`
                        : "—"}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      disabled={downloadingId === item._id}
                      aria-label={`Download PDF report for ${
                        item.disease || "this screening"
                      }`}
                      className="mt-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-teal transition hover:border-teal hover:bg-mint disabled:cursor-wait disabled:opacity-60"
                    >
                      {downloadingId === item._id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                      {downloadingId === item._id ? "Preparing…" : "Download PDF"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-bodytext text-center mt-10 leading-relaxed">
          ⚠️ All results are screening estimates, not medical diagnoses.
        </p>
      </div>
    </div>
  );
}