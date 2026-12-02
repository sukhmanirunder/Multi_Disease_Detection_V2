import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom"; 
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import downloadPredictionReport from "../utils/downloadPredictionReport";
import {
  Activity,
  AlertCircle,
  Clock,
  Download,
  Loader2,
  TrendingUp,
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  // 1. HOOKS MUST GO FIRST (Before any if statements)
  useEffect(() => {
    if (!user) return; // Don't fetch if no user
    
    api.get("/predictions/history")
      .then((res) => setRecent(res.data.data.slice(0, 3)))
      .catch(() => setRecent([]))
      .finally(() => setLoading(false));
  }, [user]);

  // 2. NOW WE CAN DO THE CHECKS
   if (!user) return <Navigate to="/login" replace />;
  
  // 2. If profile is incomplete, force them to the form
  if (user.isProfileComplete === false) {
    return <Navigate to="/intake-form" replace />; 
  }
  const firstName = user?.name?.split(" ")[0] || "there";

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
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-navy mb-1">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-bodytext">
            Ready to check your health today?
          </p>
        </div>

        {/* Quick action cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-10">

          {/* Start screening — primary CTA */}
          <Link
            to="/screen"
            className="bg-teal text-white rounded-2xl p-6 hover:opacity-90 transition shadow-card md:col-span-2 flex items-center justify-between"
          >
            <div>
              <p className="text-sm opacity-90 mb-1">Start a new</p>
              <p className="text-2xl font-bold">Health Screening</p>
              <p className="text-sm opacity-90 mt-2">
                Answer a few questions to get a risk estimate
              </p>
            </div>
            <Activity size={48} className="opacity-80" />
          </Link>

          {/* History card */}
          <Link
            to="/history"
            className="bg-white border border-border rounded-2xl p-6 hover:border-teal transition shadow-card flex flex-col justify-between"
          >
            <Clock className="text-teal" size={28} />
            <div>
              <p className="text-sm text-bodytext mb-1 mt-4">View your</p>
              <p className="text-lg font-bold text-navy">Screening History</p>
            </div>
          </Link>
        </div>

        {/* Recent screenings */}
        <div>
          {downloadError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-riskHigh"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <p>{downloadError}</p>
            </div>
          )}

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-navy">Recent Screenings</h2>
            {recent.length > 0 && (
              <Link to="/history" className="text-sm text-teal font-medium hover:underline">
                View all →
              </Link>
            )}
          </div>

          {loading ? (
            <div className="bg-white border border-border rounded-xl p-8 text-center text-bodytext">
              Loading...
            </div>
          ) : recent.length === 0 ? (
            <div className="bg-white border border-border rounded-xl p-10 text-center">
              <TrendingUp className="mx-auto text-teal mb-3" size={32} />
              <p className="text-navy font-medium mb-1">No screenings yet</p>
              <p className="text-sm text-bodytext mb-4">
                Start your first screening to see your health insights here.
              </p>
              <Link
                to="/Screen"
                className="inline-block bg-teal text-white px-5 py-2 rounded-xl font-medium hover:opacity-90 transition"
              >
                Start Screening
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((r) => (
                <div
                  key={r._id}
                  className="bg-white border border-border rounded-xl p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-medium text-navy capitalize">{r.disease}</p>
                    <p className="text-xs text-bodytext">
                      {r.mode} mode · {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload(r)}
                      disabled={downloadingId === r._id}
                      aria-label={`Download PDF report for ${
                        r.disease || "this screening"
                      }`}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-teal transition hover:border-teal hover:bg-mint disabled:cursor-wait disabled:opacity-60"
                    >
                      {downloadingId === r._id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Download size={13} />
                      )}
                      PDF
                    </button>
                    <span
                      className="text-sm font-semibold px-3 py-1 rounded-full"
                      style={{
                        background:
                          r.riskLevel === "High" ? "#FEE2E2" :
                          r.riskLevel === "Moderate" ? "#FEF3C7" : "#E6F4EA",
                        color:
                          r.riskLevel === "High" ? "#B42332" :
                          r.riskLevel === "Moderate" ? "#946200" : "#207544",
                      }}
                    >
                      {r.riskLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Disclaimer */}
        <p className="text-xs text-bodytext text-center mt-12 leading-relaxed">
          ⚠️ MediScan provides preliminary screening only. It is not a medical diagnosis.
        </p>
      </div>
    </div>
  );
}