import cloudniary from "#config/cloudinary.js";
import { User } from "#models/User.js";
import { generateToken } from "#utils/utils.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
  const { fullName, email, password, bio } = req.body;
  try {
    if (!fullName || !email || !password || !bio) {
      return res
        .status(500)
        .json({ success: false, message: "Missing Details" });
    }
    const user = await User.findOne({ email });
    if (user) {
      return res.json({
        success: false,
        message: "Account already exists with this email",
      });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      bio,
    });
    const token = generateToken(newUser._id);
    res.status(201).json({
      success: true,
      message: "User registered successfully !",
      userData: newUser,
      token,
    });
  } catch (error) {
    console.log("Error sigining user :", error);
    res.status(500).json({
      success: false,
      message: error?.message || "Internal server error !",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { password, email } = req.body;
    const userData = await User.findOne({ email });
    const isPasswordMatch = await bcrypt.compare(password, userData.password);
    if (!isPasswordMatch) {
      res
        .status(500)
        .json({ success: false, message: "Invalid credentials !" });
    }
    const token = generateToken(userData._id);
    res.json({
      success: true,
      message: "Login successfully",
      userData,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error?.message || "Internal server error !",
    });
  }
};

export const checkAuth = async (req, res) => {
  res.json({ success: true, user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio, fullName } = req.body;
    const userId = req.user._id;
    let updatedUser;
    if (!profilePic) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { bio, fullName },
        { runValidators: true, new: true }
      );
    } else {
      const upload = await cloudniary.uploader.upload(profilePic);
      updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          profilePic: upload.secure_url,
          bio,
          fullName,
        },
        { runValidators: true, new: true }
      );
    }
    res.json({
      success: true,
      message: "Profile updated successfully !",
      user: updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};
