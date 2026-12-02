import { useState } from "react";

export default function DiabetesFormComplete({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    gender: user?.gender || "Female", 
    age: user?.age || "", 
    bmi: user?.bmi || "", 
    hypertension: "0", 
    heart_disease: "0", 
    smoking_history: "never",
    HbA1c_level: "", 
    blood_glucose_level: ""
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
      HbA1c_level: formData.HbA1c_level ? Number(formData.HbA1c_level) : undefined,
      blood_glucose_level: formData.blood_glucose_level ? Number(formData.blood_glucose_level) : undefined,
    };
    onSubmit("diabetes", "complete", payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-border p-5 rounded-2xl shadow-sm space-y-4 my-2">
      <div className="flex justify-between items-center border-b pb-2">
        <h3 className="font-bold text-navy text-lg">Diabetes Assessment</h3>
        <span className="text-xs uppercase font-bold text-white bg-navy px-2 py-1 rounded">Complete Mode</span>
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
          <input type="number" name="age" value={formData.age} readOnly className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">BMI (From Profile)</label>
          <input type="number" step="0.1" name="bmi" value={formData.bmi} readOnly className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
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

        <div className="col-span-2 border-t pt-2 mt-2">
          <p className="text-xs font-bold text-teal mb-2">Lab Values (Optional - Leave blank if unknown)</p>
        </div>
        
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">HbA1c Level (%)</label>
          <input type="number" step="0.1" name="HbA1c_level" min="3" max="15" value={formData.HbA1c_level} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Blood Glucose (mg/dL)</label>
          <input type="number" name="blood_glucose_level" min="50" max="500" value={formData.blood_glucose_level} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
      </div>
      <button type="submit" className="w-full bg-navy text-white py-2 rounded-lg font-medium hover:opacity-90">Submit Complete Assessment</button>
    </form>
  );
}