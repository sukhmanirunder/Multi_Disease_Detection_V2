const PDFDocument = require("pdfkit");

const COLORS = {
  navy: "#123B55",
  teal: "#168C91",
  mint: "#EAF5F5",
  page: "#F7FAFC",
  border: "#E2E8F0",
  text: "#243746",
  muted: "#718096",
  white: "#FFFFFF",
};

const RISK_THEME = {
  Low: { background: "#E6F4EA", accent: "#207544" },
  Moderate: { background: "#FEF3C7", accent: "#946200" },
  High: { background: "#FEE2E2", accent: "#B42332" },
};

const FEATURE_LABELS = {
  gender: "Gender",
  age: "Age",
  bmi: "BMI (kg/m2)",
  hypertension: "Hypertension",
  heart_disease: "Heart disease",
  smoking_history: "Smoking history",
  HbA1c_level: "HbA1c level (%)",
  blood_glucose_level: "Blood glucose level (mg/dL)",
  Age: "Age",
  Sex: "Sex",
  ChestPainType: "Chest pain type",
  RestingBP: "Resting blood pressure (mm Hg)",
  Cholesterol: "Cholesterol (mg/dL)",
  FastingBS: "Fasting blood sugar > 120 mg/dL",
  RestingECG: "Resting ECG",
  MaxHR: "Maximum heart rate (bpm)",
  ExerciseAngina: "Exercise-induced angina",
  Oldpeak: "Oldpeak (ST depression, mm)",
  ST_Slope: "ST slope",
};

const FEATURE_VALUE_LABELS = {
  gender: { Male: "Male", Female: "Female", Other: "Other" },
  hypertension: { 0: "No", 1: "Yes" },
  heart_disease: { 0: "No", 1: "Yes" },
  FastingBS: { 0: "No", 1: "Yes" },
  Sex: { M: "Male", F: "Female" },
  ExerciseAngina: { Y: "Yes", N: "No" },
  ChestPainType: {
    ATA: "Atypical angina (ATA)",
    NAP: "Non-anginal pain (NAP)",
    ASY: "Asymptomatic (ASY)",
    TA: "Typical angina (TA)",
  },
  RestingECG: {
    Normal: "Normal",
    ST: "ST-T abnormality",
    LVH: "Left ventricular hypertrophy",
  },
  ST_Slope: { Up: "Up", Flat: "Flat", Down: "Down" },
};

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function truncate(value, maxLength = 90) {
  const text = String(value ?? "");
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

function capitalize(value) {
  const text = String(value ?? "");
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "—";
}

function formatFeatureValue(key, value) {
  const mapped = FEATURE_VALUE_LABELS[key]?.[value];
  if (mapped !== undefined) return mapped;

  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") return JSON.stringify(value);

  const text = String(value ?? "—");
  return text ? capitalize(text) : "—";
}

function riskKeyFor(prediction) {
  if (prediction.riskLevel === "Medium") return "Moderate";
  return RISK_THEME[prediction.riskLevel] ? prediction.riskLevel : "Low";
}

function probabilityPercent(prediction) {
  const probability = Number(prediction.probability);
  if (!Number.isFinite(probability)) return "—";
  return `${(Math.min(1, Math.max(0, probability)) * 100).toFixed(1)}%`;
}

function addPage(doc) {
  doc.addPage();
  doc
    .fillColor(COLORS.muted)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("MEDISCAN · SCREENING REPORT (CONTINUED)", 50, 28, {
      characterSpacing: 1,
    });
  return 58;
}

function ensureSpace(doc, y, needed) {
  if (y + needed > 775) return addPage(doc);
  return y;
}

function sectionTitle(doc, title, y) {
  y = ensureSpace(doc, y, 34);
  doc
    .fillColor(COLORS.teal)
    .font("Helvetica-Bold")
    .fontSize(8)
    .text(title.toUpperCase(), 50, y, { characterSpacing: 1.1 });
  return y + 16;
}

function drawKeyValueRows(doc, y, rows) {
  rows.forEach(([label, value], index) => {
    y = ensureSpace(doc, y, 24);

    if (index % 2 === 0) {
      doc.rect(50, y, 495, 22).fill(COLORS.page);
    }

    doc
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(9)
      .text(label, 62, y + 6, { width: 150, lineBreak: false });

    doc
      .fillColor(COLORS.text)
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(truncate(value, 90), 220, y + 6, {
        width: 310,
        lineBreak: false,
      });

    y += 22;
  });

  return y;
}

function drawFooter(doc) {
  const y = 800;

  doc
    .moveTo(50, y)
    .lineTo(545, y)
    .strokeColor(COLORS.border)
    .lineWidth(1)
    .stroke();

  doc
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(7.5)
    .text("MediScan · Confidential health information", 50, y + 9, {
      width: 300,
    })
    .text("Generated from saved screening data", 350, y + 9, {
      width: 195,
      align: "right",
    });
}

function renderReport(doc, { prediction, user }) {
  const pageWidth = doc.page.width;
  const riskKey = riskKeyFor(prediction);
  const risk = RISK_THEME[riskKey];

  // Header
  doc.rect(0, 0, pageWidth, 118).fill(COLORS.navy);
  doc.roundedRect(50, 32, 44, 44, 12).fill(COLORS.teal);
  doc
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .fontSize(23)
    .text("M", 50, 43, { width: 44, align: "center" });

  doc
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .fontSize(21)
    .text("MediScan", 108, 35);
  doc
    .fillColor(COLORS.mint)
    .font("Helvetica")
    .fontSize(10)
    .text("Health Screening Report", 108, 63);

  doc
    .fillColor("#B9D6D8")
    .font("Helvetica")
    .fontSize(8)
    .text("GENERATED", 350, 38, { width: 195, align: "right" });
  doc
    .fillColor(COLORS.white)
    .font("Helvetica-Bold")
    .fontSize(9.5)
    .text(formatDate(new Date()), 350, 52, { width: 195, align: "right" });

  // Patient card
  let y = 136;
  doc.roundedRect(50, y, 495, 68, 10).fill(COLORS.mint);

  doc
    .fillColor(COLORS.muted)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("PATIENT", 66, y + 12, { characterSpacing: 1 });
  doc
    .fillColor(COLORS.text)
    .font("Helvetica-Bold")
    .fontSize(12)
    .text(truncate(user?.name || "MediScan user", 50), 66, y + 27, {
      width: 220,
      lineBreak: false,
    });
  doc
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(8.5)
    .text(truncate(user?.email || "—", 60), 66, y + 46, {
      width: 220,
      lineBreak: false,
    });

  doc
    .fillColor(COLORS.muted)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("REPORT ID", 310, y + 12, { characterSpacing: 1 });
  doc
    .fillColor(COLORS.text)
    .font("Helvetica")
    .fontSize(8.5)
    .text(String(prediction._id), 310, y + 27, {
      width: 220,
      lineBreak: false,
    });
  doc
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(8.5)
    .text(formatDate(prediction.createdAt), 310, y + 46, {
      width: 220,
      lineBreak: false,
    });

  // Result card
  y = 222;
  doc.roundedRect(50, y, 495, 88, 12).fill(risk.background);

  doc
    .fillColor(COLORS.muted)
    .font("Helvetica-Bold")
    .fontSize(7.5)
    .text("SCREENING RESULT", 66, y + 13, { characterSpacing: 1 });
  doc
    .fillColor(COLORS.navy)
    .font("Helvetica-Bold")
    .fontSize(17)
    .text(truncate(prediction.disease || "Screening", 45), 66, y + 29, {
      width: 280,
      lineBreak: false,
    });
  doc
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(9)
    .text(
      `${capitalize(prediction.mode || "basic")} mode · ${truncate(
        prediction.modelName || "Machine learning model",
        48
      )}`,
      66,
      y + 56,
      { width: 280, lineBreak: false }
    );

  doc
    .fillColor(risk.accent)
    .font("Helvetica-Bold")
    .fontSize(23)
    .text(riskKey, 360, y + 16, { width: 169, align: "right" });
  doc
    .fillColor(COLORS.muted)
    .font("Helvetica")
    .fontSize(8.5)
    .text(`${probabilityPercent(prediction)} model probability`, 360, y + 52, {
      width: 169,
      align: "right",
    });

  // Assessment details
  y = 340;
  y = sectionTitle(doc, "Assessment details", y);
  y = drawKeyValueRows(doc, y, [
    ["Disease", prediction.disease || "—"],
    ["Screening mode", capitalize(prediction.mode || "basic")],
    ["Model", prediction.modelName || "—"],
    ["Model version", prediction.modelVersion || "—"],
    ["Probability", probabilityPercent(prediction)],
    ["Screening date", formatDate(prediction.createdAt)],
  ]);

  // Inputs used
  y += 18;
  y = sectionTitle(doc, "Inputs used in this screening", y);

  const inputEntries = Object.entries(prediction.inputData || {}).filter(
    ([key, value]) =>
      !["session_id", "mode"].includes(key) &&
      value !== null &&
      value !== undefined &&
      value !== ""
  );

  if (inputEntries.length === 0) {
    doc
      .fillColor(COLORS.muted)
      .font("Helvetica")
      .fontSize(9)
      .text("No input details were saved for this screening.", 50, y, {
        width: 495,
      });
    y = doc.y + 14;
  } else {
    inputEntries.forEach(([key, value], index) => {
      y = ensureSpace(doc, y, 23);

      if (index % 2 === 0) {
        doc.rect(50, y, 495, 22).fill(COLORS.page);
      }

      doc
        .fillColor(COLORS.muted)
        .font("Helvetica")
        .fontSize(9)
        .text(FEATURE_LABELS[key] || capitalize(key), 62, y + 6, {
          width: 220,
          lineBreak: false,
        });

      doc
        .fillColor(COLORS.text)
        .font("Helvetica-Bold")
        .fontSize(9)
        .text(formatFeatureValue(key, value), 300, y + 6, {
          width: 230,
          lineBreak: false,
        });

      y += 22;
    });
  }

  // Reported symptoms
  const symptomText = Array.isArray(prediction.symptoms)
    ? prediction.symptoms.filter(Boolean).join(" ")
    : String(prediction.symptoms || "");

  if (symptomText.trim()) {
    y += 18;
    y = sectionTitle(doc, "Reported symptoms", y);

    const textHeight = doc
      .font("Helvetica")
      .fontSize(9.5)
      .heightOfString(symptomText, { width: 463 });
    const boxHeight = Math.min(170, textHeight + 24);

    y = ensureSpace(doc, y, boxHeight + 10);

    doc.roundedRect(50, y, 495, boxHeight, 8).fill(COLORS.page);
    doc
      .fillColor(COLORS.text)
      .font("Helvetica")
      .fontSize(9.5)
      .text(truncate(symptomText, 700), 66, y + 12, {
        width: 463,
        height: boxHeight - 24,
        ellipsis: true,
      });
    y += boxHeight + 14;
  }

  // Disclaimer
  y = ensureSpace(doc, y + 12, 92);
  doc.roundedRect(50, y, 495, 82, 8).fill("#FFF7ED");
  doc
    .fillColor("#946200")
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("Important", 66, y + 13);
  doc
    .fillColor(COLORS.text)
    .font("Helvetica")
    .fontSize(8.5)
    .text(
      "This report is a preliminary screening estimate from a machine-learning model. It is not a medical diagnosis and does not replace evaluation by a qualified healthcare professional. If you have severe or worsening symptoms, seek medical care immediately.",
      66,
      y + 29,
      { width: 463 }
    );

  drawFooter(doc);
}

function buildReportPdf({ prediction, user }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
      info: {
        Title: `MediScan Report - ${prediction.disease || "Screening"}`,
        Author: "MediScan",
        Subject: "Health screening report",
        Creator: "MediScan",
      },
    });

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    try {
      renderReport(doc, { prediction, user });
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

function buildReportFilename(prediction) {
  const disease = String(prediction.disease || "screening")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const date = new Date(prediction.createdAt || Date.now())
    .toISOString()
    .slice(0, 10);

  return `MediScan-${disease || "screening"}-${date}.pdf`;
}

module.exports = {
  buildReportPdf,
  buildReportFilename,
};
