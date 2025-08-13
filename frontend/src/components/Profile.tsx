import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProfile } from '../contexts/ProfileContext';
import { 
  GraduationCap, 
  Briefcase, 
  Award, 
  FolderOpen, 
  User,
  Mail,
  Calendar,
  MapPin,
  ExternalLink,
  Github,
  Globe,
  Edit3
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { profileData, isProfileComplete } = useProfile();

  if (!user) {
    return null;
  }

  if (!isProfileComplete || !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto bg-yellow-100 rounded-full flex items-center justify-center mb-6">
            <User className="h-12 w-12 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile Not Complete</h2>
          <p className="text-gray-600 mb-6">Please complete your profile setup to view this page.</p>
          <Link
            to="/profile-setup"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Edit3 className="h-5 w-5 mr-2" />
            Complete Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Professional Profile</h1>
            <Link
              to="/dashboard"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              {/* Profile Picture */}
              <div className="text-center mb-6">
                <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold mb-4">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                <p className="text-gray-600">{user.email}</p>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-3 text-gray-400" />
                  <span>Member since {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <User className="h-4 w-4 mr-3 text-gray-400" />
                  <span className="capitalize">{user.role}</span>
                </div>
              </div>

              {/* Contact Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="h-4 w-4 mr-3 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Professional Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Education Section */}
            {profileData.education && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                    <GraduationCap className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Education</h3>
                </div>
                
                <div className="bg-blue-50 rounded-xl p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-blue-900">Degree</p>
                      <p className="text-lg text-blue-800">{profileData.education.degree}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-900">Field of Study</p>
                      <p className="text-lg text-blue-800">{profileData.education.field}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-900">Institution</p>
                      <p className="text-lg text-blue-800">{profileData.education.institution}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-900">Graduation Year</p>
                      <p className="text-lg text-blue-800">{profileData.education.graduationYear}</p>
                    </div>
                    {profileData.education.gpa && (
                      <div>
                        <p className="text-sm font-medium text-blue-900">GPA</p>
                        <p className="text-lg text-blue-800">{profileData.education.gpa}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Experience Section */}
            {profileData.experience && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                    <Briefcase className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Work Experience</h3>
                </div>
                
                <div className="bg-green-50 rounded-xl p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xl font-semibold text-green-900">{profileData.experience.title}</h4>
                        <p className="text-lg text-green-800 font-medium">{profileData.experience.company}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center text-sm text-green-700 mb-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          {profileData.experience.location}
                        </div>
                        <div className="text-sm text-green-600">
                          {profileData.experience.startDate} - {profileData.experience.current ? 'Present' : profileData.experience.endDate}
                        </div>
                      </div>
                    </div>
                    <div className="text-green-800 leading-relaxed">
                      {profileData.experience.description}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Certificates Section */}
            {profileData.certificates && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                    <Award className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Certifications</h3>
                </div>
                
                <div className="bg-purple-50 rounded-xl p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-purple-900">Certificate</p>
                      <p className="text-lg text-purple-800 font-semibold">{profileData.certificates.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-900">Issuing Organization</p>
                      <p className="text-lg text-purple-800">{profileData.certificates.issuer}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-900">Issue Date</p>
                      <p className="text-lg text-purple-800">{profileData.certificates.issueDate}</p>
                    </div>
                    {profileData.certificates.expiryDate && (
                      <div>
                        <p className="text-sm font-medium text-purple-900">Expiry Date</p>
                        <p className="text-lg text-purple-800">{profileData.certificates.expiryDate}</p>
                      </div>
                    )}
                    {profileData.certificates.credentialId && (
                      <div>
                        <p className="text-sm font-medium text-purple-900">Credential ID</p>
                        <p className="text-lg text-purple-800 font-mono">{profileData.certificates.credentialId}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Projects Section */}
            /*dhsadhaouid?sadokfnsafnaf*/
            {profileData.projects && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mr-4">
                    <FolderOpen className="h-6 w-6 text-orange-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">Projects</h3>
                </div>
                
                <div className="bg-orange-50 rounded-xl p-6">
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xl font-semibold text-orange-900 mb-2">{profileData.projects.title}</h4>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {profileData.projects.technologies.split(',').map((tech: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-orange-200 text-orange-800 text-sm rounded-full"
                          >
                            {tech.trim()}
                          </span>
                        ))}
                      </div>
                      <p className="text-orange-800 leading-relaxed mb-4">
                        {profileData.projects.description}
                      </p>
                      <div className="flex items-center text-sm text-orange-700 mb-2">
                        <Calendar className="h-4 w-4 mr-2" />
                        {profileData.projects.startDate} - {profileData.projects.endDate || 'Ongoing'}
                      </div>
                      <div className="flex space-x-4">
                        {profileData.projects.projectUrl && (
                          <a
                            href={profileData.projects.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-orange-700 hover:text-orange-800 transition-colors duration-200"
                          >
                            <Globe className="h-4 w-4 mr-1" />
                            Live Demo
                          </a>
                        )}
                        {profileData.projects.githubUrl && (
                          <a
                            href={profileData.projects.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-orange-700 hover:text-orange-800 transition-colors duration-200"
                          >
                            <Github className="h-4 w-4 mr-1" />
                            GitHub
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile; 