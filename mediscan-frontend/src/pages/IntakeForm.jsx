import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext"; // 👈 IMPORT AUTH
export default function IntakeForm() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth(); // 👈 GET setUser (We will add this to AuthContext next)
  
  const [formData, setFormData] = useState({
    age: user?.age || "", 
    gender: user?.gender || "Male", 
    height: user?.height || "", 
    weight: user?.weight || ""
  });
  const [bmi, setBmi] = useState(user?.bmi || null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const newData = { ...formData, [e.target.name]: e.target.value };
    setFormData(newData);

    if (newData.height && newData.weight) {
      const heightM = newData.height / 100;
      const calcBmi = (newData.weight / (heightM * heightM)).toFixed(1);
      setBmi(calcBmi);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...formData, bmi: Number(bmi) };
      
      // 1. Send to Node backend
      const { data } = await api.put("/users/profile", payload);
      
      // 2. Update the React state if successful
      if (data.success && data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user); // This will work now!
      }
      
      navigate("/dashboard"); 
      
    } catch (err) {
      // 👇 THIS WILL SHOW US THE EXACT NODE ERROR
      console.error("SERVER ERROR:", err.response?.data || err.message);
      alert(`Failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-pagebg flex justify-center py-12 px-4">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-border p-8 shadow-card">
        <h2 className="text-2xl font-bold text-navy mb-2">Complete Your Profile</h2>
        <p className="text-sm text-bodytext mb-6">This helps our AI skip the basic questions later.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-navy mb-1">Age</label>
            <input type="number" name="age" required value={formData.age} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" />
          </div>

          <div>
            <label className="block text-sm font-medium text-navy mb-1">Gender</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-navy mb-1">Height (cm)</label>
              <input type="number" name="height" required value={formData.height} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-1">Weight (kg)</label>
              <input type="number" name="weight" required value={formData.weight} onChange={handleChange} className="w-full px-4 py-2 border rounded-xl" />
            </div>
          </div>

          {bmi && (
            <div className="bg-mint p-4 rounded-xl text-center mt-4">
              <p className="text-sm text-navy font-medium">Your Calculated BMI</p>
              <p className="text-2xl font-bold text-teal">{bmi}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full bg-teal text-white py-3 rounded-xl font-medium mt-4">
            {loading ? "Saving..." : "Save and Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}