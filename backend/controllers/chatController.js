const { OpenAI } = require("openai");
const axios = require("axios");
const Prediction = require("../models/Prediction");
const User = require("../models/User");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8000";

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// =========================================================
// DEMOGRAPHIC IMPUTATION LOGIC
// =========================================================
function fillMissingValues(features, user) {
  if (!user || !user.age || !user.gender) return features;

  const isMale = user.gender === "Male";
  const age = user.age;

  // Convert empty strings to null first
  for (const key in features) {
    if (features[key] === "") features[key] = null;
  }

  // 1. Impute Heart Disease Missing Values
  if (features.RestingBP == null) {
    features.RestingBP = age > 60 ? (isMale ? 145 : 150) : (isMale ? 130 : 125);
  }
  if (features.Cholesterol == null) {
    features.Cholesterol = age > 50 ? (isMale ? 240 : 250) : (isMale ? 200 : 210);
  }
  if (features.MaxHR == null) {
    features.MaxHR = age > 50 ? 130 : 160;
  }
  if (features.Oldpeak == null) features.Oldpeak = 0.0; 
  if (features.FastingBS == null) features.FastingBS = 0;
  if (!features.RestingECG) features.RestingECG = "Normal";
  if (!features.ST_Slope) features.ST_Slope = "Up";
  if (!features.ChestPainType) features.ChestPainType = "ASY";
  if (!features.ExerciseAngina) features.ExerciseAngina = "N";

  // 2. Impute Diabetes Missing Values
  if (features.HbA1c_level == null) {
    features.HbA1c_level = age > 45 ? 6.2 : 5.6;
  }
  if (features.blood_glucose_level == null) {
    features.blood_glucose_level = age > 45 ? 120 : 95;
  }

  return features;
}

// 1. CHAT ROUTE (Only detects intent and triggers form)
exports.handleChat = async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    const user = await User.findById(req.user.userId);

    let profileContext = user?.isProfileComplete 
      ? `User is Age ${user.age}, Gender ${user.gender}, BMI ${user.bmi}.` 
      : "User profile is incomplete.";

    const messages = [
      {
        role: "system",
        content: `You are MediScan, a friendly health assistant.

USER CONTEXT:
${profileContext}

RULES:
1. EMERGENCY: If the user mentions severe chest pain, difficulty breathing, or fainting, output EXACTLY: {"action": "emergency"}
2. If they mention symptoms (thirst, chest pain, etc.), DO NOT immediately show a form. Ask 1-2 conversational follow-up questions to understand the context.
3. Once you are confident a screening is needed, you must ask if they have lab values. Output EXACTLY: {"action": "ask_mode", "disease": "diabetes"} OR {"action": "ask_mode", "disease": "heart"}
4. Never diagnose.`
      },
      ...history.map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.text })),
      { role: "user", content: message },
    ];

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: messages,
      temperature: 0.3,
    });

    const aiText = response.choices[0].message.content;

    const extractJSON = (text) => {
      const match = text.match(/\{.*\}/s);
      return match ? JSON.parse(match[0]) : null;
    };

    const jsonAction = extractJSON(aiText);

    if (jsonAction?.action === "emergency") {
      return res.json({
        status: "emergency",
        reply: "⚠️ **EMERGENCY WARNING:** Your symptoms may indicate a life-threatening condition. **Please call emergency services (like 911 or 112) or go to the nearest emergency room immediately.** I am an AI and cannot provide emergency medical care."
      });
    }

    if (jsonAction?.action === "ask_mode") {
      return res.json({
        status: "ask_mode",
        disease: jsonAction.disease,
        reply: `Based on our conversation, a ${jsonAction.disease} screening would be helpful.\n\nBefore I show you the form, **do you happen to know your recent lab values** (like cholesterol or blood glucose)? \n\nIf you have them, I can run a detailed Complete assessment. If you don't know them, no worries—I can run a Basic assessment instead.`
      });
    }

    return res.json({ status: "chatting", reply: aiText });

  } catch (error) {
    console.error("CHAT ERROR:", error.message);
    return res.status(500).json({ reply: "I'm having trouble connecting. Please try again." });
  }
};

// 2. PREDICTION ROUTE (Triggered by Form Submit)
exports.handleFormSubmit = async (req, res) => {
  try {
    const { disease, mode, features } = req.body;
    
    const user = await User.findById(req.user.userId);
    
    let finalFeatures = { ...features };
    
    // 1. Override with Profile
    if (user && user.isProfileComplete) {
      if (disease === "diabetes") {
        finalFeatures.age = Number(finalFeatures.age || user.age);
        finalFeatures.bmi = Number(finalFeatures.bmi || user.bmi);
        finalFeatures.gender = finalFeatures.gender || user.gender;
      } else if (disease === "heart") {
        finalFeatures.Age = Number(finalFeatures.Age || user.age);
        finalFeatures.Sex = finalFeatures.Sex || (user.gender === "Male" ? "M" : "F");
      }
    }

    // 2. Apply Imputation
    finalFeatures = fillMissingValues(finalFeatures, user);

    // 👇 3. THE FINAL SAFETY NET (Force exact types)
    if (disease === "heart") {
      finalFeatures.Age = Number(finalFeatures.Age || 50);
      finalFeatures.Sex = finalFeatures.Sex === "F" ? "F" : "M";
      finalFeatures.ChestPainType = finalFeatures.ChestPainType || "ASY";
      finalFeatures.RestingBP = Number(finalFeatures.RestingBP || 120);
      finalFeatures.Cholesterol = Number(finalFeatures.Cholesterol || 200);
      finalFeatures.FastingBS = Number(finalFeatures.FastingBS || 0);
      finalFeatures.RestingECG = finalFeatures.RestingECG || "Normal";
      finalFeatures.MaxHR = Number(finalFeatures.MaxHR || 150);
      finalFeatures.ExerciseAngina = finalFeatures.ExerciseAngina || "N";
      finalFeatures.Oldpeak = Number(finalFeatures.Oldpeak || 0.0);
      finalFeatures.ST_Slope = finalFeatures.ST_Slope || "Up";
    } else if (disease === "diabetes") {
      finalFeatures.age = Number(finalFeatures.age || 50);
      finalFeatures.bmi = Number(finalFeatures.bmi || 25);
      finalFeatures.gender = finalFeatures.gender || "Female";
      finalFeatures.hypertension = Number(finalFeatures.hypertension || 0);
      finalFeatures.heart_disease = Number(finalFeatures.heart_disease || 0);
      finalFeatures.smoking_history = finalFeatures.smoking_history || "never";
      finalFeatures.HbA1c_level = Number(finalFeatures.HbA1c_level || 5.5);
      finalFeatures.blood_glucose_level = Number(finalFeatures.blood_glucose_level || 100);
    }

    let endpoint = "";
    if (disease === "diabetes" && mode === "basic") endpoint = "/predict/diabetes/basic";
    if (disease === "diabetes" && mode === "complete") endpoint = "/predict/diabetes";
    if (disease === "heart" && mode === "basic") endpoint = "/predict/heart/basic";
    if (disease === "heart" && mode === "complete") endpoint = "/predict/heart";

    const fastApiRes = await axios.post(`${ML_SERVICE_URL}${endpoint}`, finalFeatures,{ timeout: 90000 });
    const result = fastApiRes.data;

    await Prediction.create({
      userId: req.user.userId,
      disease: result.disease,
      mode: result.mode,
      symptoms: ["Form Submission"],
      inputData: finalFeatures,
      prediction: Number(result.prediction),
      probability: result.probability,
      riskLevel: result.riskLevel,
      modelName: result.modelName,
      modelVersion: result.modelVersion,
    });

    const adviceRes = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "user",
          content: `The user's ${disease} risk is ${result.riskLevel} (${(result.probability*100).toFixed(1)}%). 
        Write a short summary and 4 lifestyle recommendations. Use bold headers and bullet points.`
        }
      ],
    });

    return res.json({
      status: "complete",
      reply: adviceRes.choices[0].message.content,
      result: result,
    });

  } catch (error) {
    console.error("FORM SUBMIT ERROR:", error.message);
    return res.status(500).json({ reply: "Failed to process the prediction." });
  }
};