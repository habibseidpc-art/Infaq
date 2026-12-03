import React from 'react';
import { useTranslation } from 'react-i18next';

interface EmptyStateProps {
  message?: string;
  icon?: string;
}

export default function EmptyState({ message, icon = '📭' }: EmptyStateProps) {
  const { t } = useTranslation();
  
  return (
    <div className="card text-center py-12">
      <div className="text-6xl mb-4">{icon}</div>
      <p className="text-gray-500">{message || t('noData')}</p>
    </div>
  );
}
