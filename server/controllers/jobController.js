import Job from "../models/jobModel.js";

export const createJob = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Only employers can post jobs" });
    }

    const {
      title,
      category,
      type,
      location,
      experience,
      salary,
      description,
      requirements,
      responsibilities,
      benefits,
    } = req.body;

    const job = await Job.create({
      title,
      category,
      type,
      location,
      experience,
      salary,
      description,

      requirements: requirements.split("\n"),
      responsibilities: responsibilities.split("\n"),
      benefits: benefits ? benefits.split("\n") : [],

      createdBy: req.user._id,
    });

    res.status(201).json({
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getAllJobs = async (req, res) => {
  const jobs = await Job.find();
  res.json(jobs);
};

export const getJobById = async (req, res) => {
  const job = await Job.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate("createdBy", "companyName website description");
  

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  res.json(job);
};

/**
 * GET employer posted jobs
 * GET /api/jobs/my
 */
export const getMyJobs = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Access denied" });
    }

    const jobs = await Job.find({ createdBy: req.user._id }).sort({
      createdAt: -1,
    });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * PATCH job status
 * PATCH /api/jobs/:id/status
 */
export const toggleJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    job.status = job.status === "active" ? "inactive" : "active";
    await job.save();

    res.json({
      message: "Job status updated",
      status: job.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * DELETE job
 * DELETE /api/jobs/:id
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await job.deleteOne();

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * GET featured jobs (Home page)
 * GET /api/jobs/featured
 */
export const getFeaturedJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: "active" })
      .sort({ createdAt: -1 })
      .limit(6);

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
/**
 * SEARCH jobs
 * GET /api/jobs/search
 */
/**
 * ADVANCED JOB SEARCH (Jobs page)
 * GET /api/jobs/search
 */
export const searchJobs = async (req, res) => {
  try {
    const {
      keyword,
      location,
      category,
      jobType,
      experience,
      page = 1,
      limit = 9,
    } = req.query;

    const query = { status: "active" };

    // 🔍 keyword search
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ];
    }

    // 📍 location
    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    // 🏷️ category (single or array)
    if (category) {
      const categories = Array.isArray(category) ? category : [category];
      query.category = { $in: categories };
    }

    // 💼 job type
    if (jobType) {
      const types = Array.isArray(jobType) ? jobType : [jobType];
      query.type = { $in: types };
    }

    // 🎓 experience (basic match)
    if (experience) {
      const exps = Array.isArray(experience) ? experience : [experience];
      query.experience = { $regex: exps.join("|"), $options: "i" };
    }

    const skip = (page - 1) * limit;

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const totalJobs = await Job.countDocuments(query);

    res.json({
      jobs,
      totalJobs,
      totalPages: Math.ceil(totalJobs / limit),
      currentPage: Number(page),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/**
 * GET job categories with counts
 * GET /api/jobs/categories
 */
export const getJobCategories = async (req, res) => {
  try {
    const categories = await Job.aggregate([
      { $match: { status: "active" } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          name: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
