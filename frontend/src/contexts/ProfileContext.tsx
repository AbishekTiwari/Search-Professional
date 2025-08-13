import React, { createContext, useContext, useState, ReactNode } from 'react';

interface ProfileContextType {
  isProfileComplete: boolean;
  setIsProfileComplete: (complete: boolean) => void;
  profileData: any;
  setProfileData: (data: any) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

interface ProfileProviderProps {
  children: ReactNode;
}

export const ProfileProvider: React.FC<ProfileProviderProps> = ({ children }) => {
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [profileData, setProfileData] = useState(null);

  const value: ProfileContextType = {
    isProfileComplete,
    setIsProfileComplete,
    profileData,
    setProfileData,
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}; 