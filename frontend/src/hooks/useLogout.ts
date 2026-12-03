import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export function useLogout() {
  const navigate = useNavigate();
  const { refetch } = useAuth();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      refetch();
      navigate('/login');
      toast.success('Logged out successfully');
    },
  });
}
