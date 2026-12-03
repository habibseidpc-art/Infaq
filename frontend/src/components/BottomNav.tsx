import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const { user } = useAuth();
  const { t } = useTranslation();

  if (!user) return null;

  const links = {
    ADMIN: [
      { to: '/admin', label: t('dashboard'), icon: '📊' },
      { to: '/admin/teachers', label: t('teachers'), icon: '👨‍🏫' },
      { to: '/admin/students', label: t('students'), icon: '👨‍🎓' },
      { to: '/admin/courses', label: t('courses'), icon: '📚' },
      { to: '/admin/ranking', label: t('ranking'), icon: '🏆' },
    ],
    TEACHER: [
      { to: '/teacher', label: t('courses'), icon: '📚' },
      { to: '/teacher/advice', label: t('advice'), icon: '💬' },
    ],
    STUDENT: [
      { to: '/student', label: t('courses'), icon: '📚' },
      { to: '/student/summary', label: t('summary'), icon: '📊' },
      { to: '/student/advice', label: t('advice'), icon: '💬' },
    ],
  };

  const userLinks = links[user.role] || [];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-20">
      <div className="flex justify-around">
        {userLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/admin' || link.to === '/teacher' || link.to === '/student'}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 px-3 text-xs ${
                isActive ? 'text-primary-600' : 'text-gray-600'
              }`
            }
          >
            <span className="text-2xl mb-1">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
