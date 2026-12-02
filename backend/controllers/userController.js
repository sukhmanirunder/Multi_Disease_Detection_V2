const User = require("../models/User");

exports.updateProfile = async (req, res) => {
  try {
    const { age, gender, height, weight, bmi } = req.body;
    
    // Ensure numbers are saved as numbers
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { 
        age: Number(age), 
        gender, 
        height: Number(height), 
        weight: Number(weight), 
        bmi: Number(bmi), 
        isProfileComplete: true 
      },
      { new: true }
    ).select("-password");
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found in database" });
    }

    res.json({ success: true, user });
  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Get Profile Error:", error);
    res.status(500).json({ message: "Failed to get profile" });
  }
};