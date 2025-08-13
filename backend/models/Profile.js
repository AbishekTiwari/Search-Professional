const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: 'User',
			required: true,
			unique: true,
		},
		education: {
			degree: { type: String },
			institution: { type: String },
			field: { type: String },
			graduationYear: { type: String },
			gpa: { type: String },
		},
		experience: {
			title: { type: String },
			company: { type: String },
			location: { type: String },
			startDate: { type: String },
			endDate: { type: String },
			current: { type: Boolean, default: false },
			description: { type: String },
		},
		certificates: {
			name: { type: String },
			issuer: { type: String },
			issueDate: { type: String },
			expiryDate: { type: String },
			credentialId: { type: String },
		},
		projects: {
			title: { type: String },
			description: { type: String },
			technologies: { type: String },
			projectUrl: { type: String },
			githubUrl: { type: String },
			startDate: { type: String },
			endDate: { type: String },
		},
		profilePicture: { type: String },
		skills: [{ type: String }],
		rating: { type: Number, default: 0 },
		totalRatings: { type: Number, default: 0 },
		isComplete: { type: Boolean, default: false },
		isPublic: { type: Boolean, default: true },
	},
	{ timestamps: true }
);

// Text index for search across all string fields
ProfileSchema.index({ '$**': 'text' });

module.exports = mongoose.model('Profile', ProfileSchema);

 