import { useAuth } from '@/contexts/AuthContext';

export const useAuthToken = () => {
  const { token, isAuthenticated } = useAuth();
  return { token, isAuthenticated };
};
