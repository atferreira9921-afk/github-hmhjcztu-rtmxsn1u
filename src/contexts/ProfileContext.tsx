import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface ProfileContextType {
  selectedUserId: string | null;
  isJointView: boolean;
  setSelectedUserId: (userId: string | null) => void;
  setIsJointView: (isJoint: boolean) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isJointView, setIsJointView] = useState(false);

  // Initialize with current user
  useEffect(() => {
    if (user?.id && !selectedUserId) {
      setSelectedUserId(user.id);
    }
  }, [user?.id, selectedUserId]);

  return (
    <ProfileContext.Provider value={{ 
      selectedUserId, 
      isJointView,
      setSelectedUserId,
      setIsJointView
    }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
}
