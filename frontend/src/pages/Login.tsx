import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

function roleHome(role: string): string {
  if (role === 'ADMIN') return '/admin';
  if (role === 'TEACHER') return '/teacher';
  return '/student';
}

export default function Login() {
  const navigate = useNavigate();
  const { user, isLoading, refetch } = useAuth();
  const { t } = useTranslation();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  // Redirect away if already authenticated
  useEffect(() => {
    if (!isLoading && user) {
      navigate(roleHome(user.role), { replace: true });
    }
  }, [user, isLoading, navigate]);

  const loginMutation = useMutation({
    mutationFn: (data: LoginForm) => authApi.login(data.username, data.password),
    onSuccess: async (loggedInUser) => {
      await refetch();
      toast.success(`Welcome, ${loggedInUser.name}!`);
      navigate(roleHome(loggedInUser.role), { replace: true });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Invalid credentials');
    },
  });

  // Show spinner while the initial session check runs
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4">
      <div className="w-full max-w-md">
        <div className="card">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-primary-600 mb-2">Infaq Jemma</h1>
            <p className="text-gray-600">{t('login')}</p>
          </div>

          <form onSubmit={handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
            <div>
              <label className="label">{t('username')}</label>
              <input
                type="text"
                {...register('username')}
                className="input"
                placeholder={t('username')}
                autoComplete="username"
              />
              {errors.username && (
                <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="label">{t('password')}</label>
              <input
                type="password"
                {...register('password')}
                className="input"
                placeholder={t('password')}
                autoComplete="current-password"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="btn-primary w-full py-3 text-base"
            >
              {loginMutation.isPending ? t('loading') : t('login')}
            </button>
          </form>

          <div className="mt-6 flex justify-center">
            <LanguageSwitcher />
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500 space-y-1">
          <p className="font-medium text-gray-600">Demo accounts:</p>
          <p>Admin: <code className="bg-gray-100 px-1 rounded">admin</code> / <code className="bg-gray-100 px-1 rounded">admin123</code></p>
          <p>Teacher: <code className="bg-gray-100 px-1 rounded">ustaz.ahmed</code> / <code className="bg-gray-100 px-1 rounded">teacher123</code></p>
          <p>Student: <code className="bg-gray-100 px-1 rounded">bilal.m</code> / <code className="bg-gray-100 px-1 rounded">student123</code></p>
        </div>
      </div>
    </div>
  );
}
