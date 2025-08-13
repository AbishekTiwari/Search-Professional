import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useProfile } from '../contexts/ProfileContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { 
  GraduationCap, 
  Briefcase, 
  Award, 
  FolderOpen, 
  ChevronLeft, 
  ChevronRight,
  Check,
  SkipForward,
  User
} from 'lucide-react';

interface ProfileSetupData {
  education: {
    degree: string;
    institution: string;
    field: string;
    graduationYear: string;
    gpa?: string;
  };
  experience: {
    title: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  };
  certificates: {
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
    credentialId?: string;
  };
  projects: {
    title: string;
    description: string;
    technologies: string;
    projectUrl?: string;
    githubUrl?: string;
    startDate: string;
    endDate?: string;
  };
  profilePicture?: string;
}

const ProfileSetup: React.FC = () => {
  const navigate = useNavigate();
  const { setIsProfileComplete, setProfileData } = useProfile();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const steps = [
    { id: 0, title: 'Education', icon: GraduationCap, color: 'bg-blue-500' },
    { id: 1, title: 'Experience', icon: Briefcase, color: 'bg-green-500' },
    { id: 2, title: 'Certificates', icon: Award, color: 'bg-purple-500' },
    { id: 3, title: 'Projects', icon: FolderOpen, color: 'bg-orange-500' },
    { id: 4, title: 'Profile Picture', icon: User, color: 'bg-pink-500' },
  ];

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ProfileSetupData>();

  const currentStepData = watch();

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    setCompletedSteps(prev => new Set(Array.from(prev).concat([currentStep])));
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('profilePicture', file);

    try {
      const response = await api.post('/profile/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setUploadedImage(response.data.data.path);
        toast.success('Profile picture uploaded successfully!');
      }
    } catch (error) {
      console.error('File upload error:', error);
      toast.error('Failed to upload profile picture');
    }
  };

  const handleComplete = async () => {
    try {
      setIsSubmitting(true);
      
      // Prepare profile data with uploaded image
      const profileDataToSave = {
        ...currentStepData,
        profilePicture: uploadedImage,
        skills: currentStepData.projects?.technologies?.split(',').map((tech: string) => tech.trim()) || []
      };

      // Save to backend
      const response = await api.post('/profile', profileDataToSave);
      
      if (response.data.success) {
        // Save profile data to context and mark as complete
        setProfileData(profileDataToSave);
        setIsProfileComplete(true);
        toast.success('Profile setup completed successfully!');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Profile save error:', error);
      toast.error('Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = (data: ProfileSetupData) => {
    setCompletedSteps(prev => new Set(Array.from(prev).concat([currentStep])));
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Education
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <div className={`inline-flex p-3 rounded-full ${steps[0].color} text-white mb-4`}>
                <GraduationCap className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Education</h2>
              <p className="text-gray-600">Tell us about your academic background</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                <select
                  {...register('education.degree', { required: 'Degree is required' })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Degree</option>
                  <option value="High School">High School</option>
                  <option value="Associate's">Associate's</option>
                  <option value="Bachelor's">Bachelor's</option>
                  <option value="Master's">Master's</option>
                  <option value="Doctorate">Doctorate</option>
                  <option value="Other">Other</option>
                </select>
                {errors.education?.degree && (
                  <p className="mt-1 text-sm text-red-600">{errors.education.degree.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Field of Study</label>
                <input
                  {...register('education.field', { required: 'Field of study is required' })}
                  type="text"
                  placeholder="e.g., Computer Science"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.education?.field && (
                  <p className="mt-1 text-sm text-red-600">{errors.education.field.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Institution</label>
                <input
                  {...register('education.institution', { required: 'Institution is required' })}
                  type="text"
                  placeholder="e.g., University of Technology"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.education?.institution && (
                  <p className="mt-1 text-sm text-red-600">{errors.education.institution.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Graduation Year</label>
                <input
                  {...register('education.graduationYear', { required: 'Graduation year is required' })}
                  type="number"
                  min="1950"
                  max="2030"
                  placeholder="e.g., 2023"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.education?.graduationYear && (
                  <p className="mt-1 text-sm text-red-600">{errors.education.graduationYear.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GPA (Optional)</label>
                <input
                  {...register('education.gpa')}
                  type="text"
                  placeholder="e.g., 3.8/4.0"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        );

      case 1: // Experience
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <div className={`inline-flex p-3 rounded-full ${steps[1].color} text-white mb-4`}>
                <Briefcase className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Work Experience</h2>
              <p className="text-gray-600">Share your professional journey</p>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                  <input
                    {...register('experience.title', { required: 'Job title is required' })}
                    type="text"
                    placeholder="e.g., Senior Developer"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.experience?.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.experience.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                  <input
                    {...register('experience.company', { required: 'Company is required' })}
                    type="text"
                    placeholder="e.g., Tech Corp"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.experience?.company && (
                    <p className="mt-1 text-sm text-red-600">{errors.experience.company.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    {...register('experience.location', { required: 'Location is required' })}
                    type="text"
                    placeholder="e.g., New York, NY"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.experience?.location && (
                    <p className="mt-1 text-sm text-red-600">{errors.experience.location.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    {...register('experience.startDate', { required: 'Start date is required' })}
                    type="month"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.experience?.startDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.experience.startDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <input
                    {...register('experience.endDate')}
                    type="month"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    {...register('experience.current')}
                    type="checkbox"
                    id="current"
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="current" className="ml-2 block text-sm text-gray-900">
                    I currently work here
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  {...register('experience.description', { required: 'Description is required' })}
                  rows={4}
                  placeholder="Describe your responsibilities and achievements..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.experience?.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.experience.description.message}</p>
                )}
              </div>
            </div>
          </div>
        );

      case 2: // Certificates
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <div className={`inline-flex p-3 rounded-full ${steps[2].color} text-white mb-4`}>
                <Award className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Certifications</h2>
              <p className="text-gray-600">Showcase your professional certifications</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Certificate Name</label>
                <input
                  {...register('certificates.name', { required: 'Certificate name is required' })}
                  type="text"
                  placeholder="e.g., AWS Certified Developer"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.certificates?.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.certificates.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issuing Organization</label>
                <input
                  {...register('certificates.issuer', { required: 'Issuer is required' })}
                  type="text"
                  placeholder="e.g., Amazon Web Services"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.certificates?.issuer && (
                  <p className="mt-1 text-sm text-red-600">{errors.certificates.issuer.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Issue Date</label>
                <input
                  {...register('certificates.issueDate', { required: 'Issue date is required' })}
                  type="month"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {errors.certificates?.issueDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.certificates.issueDate.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date (Optional)</label>
                <input
                  {...register('certificates.expiryDate')}
                  type="month"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Credential ID (Optional)</label>
                <input
                  {...register('certificates.credentialId')}
                  type="text"
                  placeholder="e.g., AWS-123456"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>
        );

      case 3: // Projects
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <div className={`inline-flex p-3 rounded-full ${steps[3].color} text-white mb-4`}>
                <FolderOpen className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
              <p className="text-gray-600">Highlight your best work and achievements</p>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Project Title</label>
                  <input
                    {...register('projects.title', { required: 'Project title is required' })}
                    type="text"
                    placeholder="e.g., E-commerce Platform"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.projects?.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.projects.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Technologies Used</label>
                  <input
                    {...register('projects.technologies', { required: 'Technologies are required' })}
                    type="text"
                    placeholder="e.g., React, Node.js, MongoDB"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.projects?.technologies && (
                    <p className="mt-1 text-sm text-red-600">{errors.projects.technologies.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <input
                    {...register('projects.startDate', { required: 'Start date is required' })}
                    type="month"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.projects?.startDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.projects.startDate.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date (Optional)</label>
                  <input
                    {...register('projects.endDate')}
                    type="month"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Live URL (Optional)</label>
                  <input
                    {...register('projects.projectUrl')}
                    type="url"
                    placeholder="https://project-demo.com"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">GitHub URL (Optional)</label>
                  <input
                    {...register('projects.githubUrl')}
                    type="url"
                    placeholder="https://github.com/username/project"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Description</label>
                <textarea
                  {...register('projects.description', { required: 'Description is required' })}
                  rows={4}
                  placeholder="Describe your project, its purpose, and your role..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                {errors.projects?.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.projects.description.message}</p>
                )}
              </div>
            </div>
          </div>
        );

      case 4: // Profile Picture
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="text-center mb-8">
              <div className={`inline-flex p-3 rounded-full ${steps[4].color} text-white mb-4`}>
                <User className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Profile Picture</h2>
              <p className="text-gray-600">Add a professional photo to complete your profile</p>
            </div>
            
            <div className="text-center">
              <div className="max-w-md mx-auto">
                <div className="mb-6">
                  {uploadedImage ? (
                    <div className="w-32 h-32 mx-auto">
                      <img
                        src={`http://localhost:5000${uploadedImage}`}
                        alt="Profile"
                        className="w-32 h-32 mx-auto rounded-full object-cover border-4 border-pink-200"
                      />
                      <p className="text-sm text-green-600 mt-2">✓ Profile picture uploaded</p>
                    </div>
                  ) : (
                    <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-pink-400 transition-colors duration-200">
                      <div className="text-center">
                        <User className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500">Upload Photo</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Upload a professional headshot or profile photo
                  </p>
                  <p className="text-xs text-gray-500">
                    Recommended: Square image, at least 400x400 pixels. Max size: 5MB
                  </p>
                  
                  <div className="flex justify-center space-x-4">
                    <label className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors duration-200 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      Choose File
                    </label>
                    <button
                      type="button"
                      onClick={() => setUploadedImage(null)}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                    >
                      {uploadedImage ? 'Remove' : 'Skip for Now'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Let's Set Up Your Profile
          </h1>
          <p className="text-xl text-gray-600">
            Complete your professional profile to help employers find you
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-12">
          <div className="flex space-x-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                    completedSteps.has(step.id)
                      ? 'bg-green-500 border-green-500 text-white'
                      : currentStep === step.id
                      ? `${step.color} border-transparent text-white`
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}
                >
                  {completedSteps.has(step.id) ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <step.icon className="h-6 w-6" />
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-16 h-0.5 transition-all duration-300 ${
                      completedSteps.has(step.id) ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentStep === 0}
            className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
              currentStep === 0
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-gray-50 shadow-md'
            }`}
          >
            <ChevronLeft className="h-5 w-5 mr-2" />
            Previous
          </button>

          <div className="flex space-x-4">
            <button
              onClick={handleSkip}
              className="flex items-center px-6 py-3 rounded-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200"
            >
              <SkipForward className="h-5 w-5 mr-2" />
              Skip
            </button>

            <button
              onClick={handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="flex items-center px-8 py-3 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  {currentStep === steps.length - 1 ? 'Complete Profile' : 'Next'}
                  <ChevronRight className="h-5 w-5 ml-2" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup; 