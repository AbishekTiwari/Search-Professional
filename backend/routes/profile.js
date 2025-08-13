const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/auth');
const { uploadSingle, handleUploadError } = require('../middleware/upload');
const {
  createOrUpdateProfile,
  getMyProfile,
  getAllProfiles,
  getProfileByUserId,
  deleteProfile,
  rateProfile
} = require('../controllers/profileController');

const router = express.Router();

// Validation middleware (fields optional to allow partial saves)
const profileValidation = [
  body('education.degree').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Degree must be a string'),
  body('education.institution').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Institution must be a string'),
  body('education.field').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Field of study must be a string'),
  body('education.graduationYear').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Graduation year must be a string'),

  body('experience.title').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Job title must be a string'),
  body('experience.company').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Company must be a string'),
  body('experience.location').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Location must be a string'),
  body('experience.startDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Start date must be a string'),
  body('experience.endDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('End date must be a string'),
  body('experience.description').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Job description must be a string'),

  body('certificates.name').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Certificate name must be a string'),
  body('certificates.issuer').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Issuing organization must be a string'),
  body('certificates.issueDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Issue date must be a string'),
  body('certificates.expiryDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Expiry date must be a string'),
  body('certificates.credentialId').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Credential ID must be a string'),

  body('projects.title').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Project title must be a string'),
  body('projects.description').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Project description must be a string'),
  body('projects.technologies').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Technologies must be a string'),
  body('projects.projectUrl').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Project URL must be a string'),
  body('projects.githubUrl').optional({ nullable: true, checkFalsy: true }).isString().withMessage('GitHub URL must be a string'),
  body('projects.startDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Start date must be a string'),
  body('projects.endDate').optional({ nullable: true, checkFalsy: true }).isString().withMessage('End date must be a string'),

  body('skills').optional({ nullable: true }).isArray().withMessage('Skills must be an array'),
  body('profilePicture').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Profile picture must be a string path'),
];

const ratingValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
];

// Routes
// @route   POST /api/profile
// @desc    Create or update profile
// @access  Private
router.post('/', protect, profileValidation, createOrUpdateProfile);

// @route   GET /api/profile/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', protect, getMyProfile);

// @route   GET /api/profile
// @desc    Get all profiles (for search)
// @access  Public
router.get('/', getAllProfiles);

// @route   GET /api/profile/user/:userId
// @desc    Get profile by user ID
// @access  Public
router.get('/user/:userId', getProfileByUserId);

// @route   DELETE /api/profile
// @desc    Delete profile
// @access  Private
router.delete('/', protect, deleteProfile);

// @route   POST /api/profile/:profileId/rate
// @desc    Rate a profile
// @access  Private
router.post('/:profileId/rate', protect, ratingValidation, rateProfile);

// @route   POST /api/profile/upload
// @desc    Upload profile picture
// @access  Private
router.post('/upload', protect, uploadSingle, handleUploadError, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Return the file path
    res.json({
      success: true,
      data: {
        filename: req.file.filename,
        path: `/uploads/${req.file.filename}`,
        size: req.file.size,
        mimetype: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during file upload'
    });
  }
});

module.exports = router; 