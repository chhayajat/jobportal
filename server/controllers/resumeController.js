import Users from "../models/userModel.js";
import fs from "fs";
import path from "path";

/**
 * UPLOAD resume
 * POST /api/resume
 */

export const uploadMyResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const user = await Users.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // delete old resume if exists
    if (user.resume?.filename) {
      const oldPath = path.join(
        "server/uploads/resumes",
        user.resume.filename
      );
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: (req.file.size / 1024).toFixed(2) + " KB",
      uploadedAt: new Date(),
    };

    await user.save();

    res.status(201).json({
      message: "Resume uploaded successfully",
      resume: user.resume,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET resume info
 * GET /api/resume
 */
export const getMyResume = async (req, res) => {
  const user = await Users.findById(req.user._id);

  if (!user.resume) {
    return res.status(404).json({ message: "No resume uploaded" });
  }

  res.json(user.resume);
};

/**
 * DOWNLOAD resume
 * GET /api/resume/download
 */
export const downloadMyResume = async (req, res) => {
  const user = await Users.findById(req.user._id);

  if (!user.resume) {
    return res.status(404).json({ message: "No resume found" });
  }

  const filePath = path.join("server/uploads/resumes", user.resume.filename);

  res.download(filePath, user.resume.originalName);
};

/**
 * DELETE resume
 * DELETE /api/resume
 */
export const deleteMyResume = async (req, res) => {
  const user = await Users.findById(req.user._id);

  if (!user.resume) {
    return res.status(404).json({ message: "No resume to delete" });
  }

  const filePath = path.join("server/uploads/resumes", user.resume.filename);

  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  user.resume = undefined;
  await user.save();

  res.json({ message: "Resume deleted successfully" });
};
