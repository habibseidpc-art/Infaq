import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useLogout } from '../hooks/useLogout';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const { t } = useTranslation();

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-10">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold text-primary-600">
            Infaq Jemma
          </Link>
          
          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.name}</span>
            <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full">
              {user.role}
            </span>
            <LanguageSwitcher />
            <button
              onClick={() => logout()}
              className="text-sm text-red-600 hover:text-red-700 font-medium"
            >
              {t('logout')}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
