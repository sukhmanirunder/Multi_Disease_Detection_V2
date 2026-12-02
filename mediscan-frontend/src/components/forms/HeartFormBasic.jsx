import { useState } from "react";

export default function HeartFormBasic({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    Age: user?.age || "", 
    Sex: user?.gender === "Male" ? "M" : "F", 
    ChestPainType: "NotSure", 
    RestingBP: "", 
    MaxHR: "", 
    ExerciseAngina: "NotSure"
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      Age: formData.Age ? Number(formData.Age) : undefined,
      RestingBP: formData.RestingBP ? Number(formData.RestingBP) : undefined,
      MaxHR: formData.MaxHR ? Number(formData.MaxHR) : undefined,
      ChestPainType: formData.ChestPainType === "NotSure" ? undefined : formData.ChestPainType,
      ExerciseAngina: formData.ExerciseAngina === "NotSure" ? undefined : formData.ExerciseAngina,
    };
    onSubmit("heart", "basic", payload);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-border p-5 rounded-2xl shadow-sm space-y-4 my-2">
      <div className="flex justify-between items-center border-b pb-2">
        <h3 className="font-bold text-navy text-lg">Heart Assessment</h3>
        <span className="text-xs uppercase font-bold text-teal bg-mint px-2 py-1 rounded">Basic Mode</span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-bodytext mb-1">Age (From Profile)</label>
          <input type="number" name="Age" readOnly value={formData.Age} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100 cursor-not-allowed" />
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
          <label className="block text-xs font-medium text-bodytext mb-1">Resting BP (mm Hg)</label>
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
      </div>
      <p className="text-xs text-bodytext italic mt-2">* Don't know a medical value? Leave it blank and we'll estimate it for you.</p>
      <button type="submit" className="w-full bg-teal text-white py-2 rounded-lg font-medium hover:opacity-90">Submit Basic Assessment</button>
    </form>
  );
}