import React from 'react';
import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggle = () => {
    const newLang = i18n.language === 'en' ? 'am' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <button
      onClick={toggle}
      className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-lg font-medium transition-colors"
    >
      {i18n.language === 'en' ? 'አማ' : 'EN'}
    </button>
  );
}
