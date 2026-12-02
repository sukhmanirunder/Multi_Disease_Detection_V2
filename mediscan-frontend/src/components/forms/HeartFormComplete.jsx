import { useState } from "react";

export default function HeartFormComplete({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    Age: user?.age || "", 
    Sex: user?.gender === "Male" ? "M" : "F", 
    ChestPainType: "NotSure", 
    RestingBP: "", 
    Cholesterol: "", 
    FastingBS: "0",
    RestingECG: "Normal", 
    MaxHR: "", 
    ExerciseAngina: "NotSure", 
    Oldpeak: "", 
    ST_Slope: "Up"
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      Age: formData.Age ? Number(formData.Age) : undefined,
      RestingBP: formData.RestingBP ? Number(formData.RestingBP) : undefined,
      Cholesterol: formData.Cholesterol ? Number(formData.Cholesterol) : undefined,
      FastingBS: Number(formData.FastingBS),
      MaxHR: formData.MaxHR ? Number(formData.MaxHR) : undefined,
      Oldpeak: formData.Oldpeak ? Number(formData.Oldpeak) : undefined,
      ChestPainType: formData.ChestPainType === "NotSure" ? undefined : formData.ChestPainType,
      ExerciseAngina: formData.ExerciseAngina === "NotSure" ? undefined : formData.ExerciseAngina,
    };
    onSubmit("heart", "complete", payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-border p-5 rounded-2xl shadow-sm space-y-4 my-2">
      <div className="flex justify-between items-center border-b pb-2">
        <h3 className="font-bold text-navy text-lg">Heart Assessment</h3>
        <span className="text-xs uppercase font-bold text-white bg-navy px-2 py-1 rounded">Complete Mode</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Age (From Profile)</label>
          <input type="number" name="Age" value={formData.Age} readOnly className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Sex (From Profile)</label>
          <select name="Sex" value={formData.Sex} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50">
            <option value="M">Male</option>
            <option value="F">Female</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Chest Pain Type</label>
          <select name="ChestPainType" value={formData.ChestPainType} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="NotSure">I'm not sure</option>
            <option value="TA">Typical Angina</option>
            <option value="ATA">Atypical Angina</option>
            <option value="NAP">Non-Anginal Pain</option>
            <option value="ASY">Asymptomatic</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Resting BP</label>
          <input type="number" name="RestingBP" min="50" max="250" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Max Heart Rate</label>
          <input type="number" name="MaxHR" min="50" max="220" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Exercise Angina?</label>
          <select name="ExerciseAngina" value={formData.ExerciseAngina} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="NotSure">I'm not sure</option>
            <option value="N">No</option>
            <option value="Y">Yes</option>
          </select>
        </div>

        <div className="col-span-2 border-t pt-2 mt-2"><p className="text-xs font-bold text-teal">Lab Values (Optional)</p></div>
        
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Cholesterol (mg/dL)</label>
          <input type="number" name="Cholesterol" min="50" max="600" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Fasting Blood Sugar &gt; 120?</label>
          <select name="FastingBS" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="0">No</option>
            <option value="1">Yes</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Resting ECG</label>
          <select name="RestingECG" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="Normal">Normal</option>
            <option value="ST">ST-T Abnormality</option>
            <option value="LVH">LV Hypertrophy</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Oldpeak (ST Depression)</label>
          <input type="number" step="0.1" name="Oldpeak" min="-3" max="10" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Leave blank if unknown" />
        </div>
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">ST Slope</label>
          <select name="ST_Slope" onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-sm">
            <option value="Up">Upsloping</option>
            <option value="Flat">Flat</option>
            <option value="Down">Downsloping</option>
          </select>
        </div>
      </div>
      <button type="submit" className="w-full bg-navy text-white py-2 rounded-lg font-medium hover:opacity-90">Submit Complete Assessment</button>
    </form>
  );
}