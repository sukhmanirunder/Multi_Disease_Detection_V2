import { useState } from "react";

export default function DiabetesFormBasic({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    gender: user?.gender || "Female", 
    age: user?.age || "", 
    bmi: user?.bmi || "", 
    hypertension: "0", 
    heart_disease: "0", 
    smoking_history: "never"
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      age: Number(formData.age),
      bmi: Number(formData.bmi),
      hypertension: Number(formData.hypertension),
      heart_disease: Number(formData.heart_disease),
    };
    onSubmit("diabetes", "basic", payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-border p-5 rounded-2xl shadow-sm space-y-4 my-2">
      <div className="flex justify-between items-center border-b pb-2">
        <h3 className="font-bold text-navy text-lg">Diabetes Assessment</h3>
        <span className="text-xs uppercase font-bold text-teal bg-mint px-2 py-1 rounded">Basic Mode</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50">
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Age (From Profile)</label>
          <input type="number" name="age" required min="1" max="120" value={formData.age} onChange={handleChange} readOnly className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">BMI (From Profile)</label>
          <input type="number" step="0.1" name="bmi" required min="10" max="60" value={formData.bmi} onChange={handleChange} readOnly className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Smoking History</label>
          <select name="smoking_history" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="never">Never</option>
            <option value="former">Former</option>
            <option value="current">Current</option>
            <option value="ever">Ever</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Hypertension?</label>
          <select name="hypertension" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Heart Disease?</label>
          <select name="heart_disease" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </div>
      </div>
      <button type="submit" className="w-full bg-teal text-white py-2 rounded-lg font-medium hover:opacity-90">Submit Basic Assessment</button>
    </form>
  );
}