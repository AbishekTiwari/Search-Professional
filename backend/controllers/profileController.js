const Profile = require('../models/Profile');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Create or update profile
// @route   POST /api/profile
// @access  Private
const createOrUpdateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      education,
      experience,
      certificates,
      projects,
      profilePicture,
      skills
    } = req.body;

    // Check if profile exists
    let profile = await Profile.findOne({ user: req.user.id });

    if (profile) {
      // Update existing profile
      profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        {
          $set: {
            education,
            experience,
            certificates,
            projects,
            profilePicture,
            skills,
            isComplete: true
          }
        },
        { new: true, runValidators: true }
      );
    } else {
      // Create new profile
      profile = new Profile({
        user: req.user.id,
        education,
        experience,
        certificates,
        projects,
        profilePicture,
        skills,
        isComplete: true
      });
      await profile.save();
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Profile creation/update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user profile
// @route   GET /api/profile/me
// @access  Private
const getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate('user', ['name', 'email', 'avatar']);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all profiles (for search)
// @route   GET /api/profile
// @access  Public
const getAllProfiles = async (req, res) => {
  try {
    const { search, skills, experience, limit = 20, page = 1 } = req.query;

    // Build filter object
    const filter = { isPublic: true };
    
    if (search) {
      filter.$text = { $search: search };
    }

    if (skills) {
      const skillArray = skills.split(',').map(skill => skill.trim());
      filter.skills = { $in: skillArray };
    }

    if (experience) {
      filter['experience.experience'] = experience;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const profiles = await Profile.find(filter)
      .populate('user', ['name', 'email', 'avatar'])
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ rating: -1, createdAt: -1 });

    const total = await Profile.countDocuments(filter);

    res.json({
      success: true,
      data: profiles,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / parseInt(limit)),
        hasNext: skip + profiles.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get all profiles error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get profile by user ID
// @route   GET /api/profile/user/:userId
// @access  Public
const getProfileByUserId = async (req, res) => {
  try {
    const profile = await Profile.findOne({ 
      user: req.params.userId,
      isPublic: true 
    }).populate('user', ['name', 'email', 'avatar']);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    console.error('Get profile by user ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete profile
// @route   DELETE /api/profile
// @access  Private
const deleteProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    await profile.remove();

    res.json({
      success: true,
      message: 'Profile deleted'
    });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Rate a profile
// @route   POST /api/profile/:profileId/rate
// @access  Private
const rateProfile = async (req, res) => {
  try {
    const { rating } = req.body;
    const profileId = req.params.profileId;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const profile = await Profile.findById(profileId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Check if user is rating their own profile
    if (profile.user.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot rate your own profile'
      });
    }

    // Update rating
    const currentTotal = profile.rating * profile.totalRatings;
    const newTotal = currentTotal + rating;
    profile.totalRatings += 1;
    profile.rating = newTotal / profile.totalRatings;

    await profile.save();

    res.json({
      success: true,
      data: {
        averageRating: profile.rating,
        totalRatings: profile.totalRatings
      }
    });
  } catch (error) {
    console.error('Rate profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  createOrUpdateProfile,
  getMyProfile,
  getAllProfiles,
  getProfileByUserId,
  deleteProfile,
  rateProfile
}; 