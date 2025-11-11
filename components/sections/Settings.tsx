import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const languages = [
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ja', name: '日本語', flag: '🇯🇵' },
    { code: 'es-AR', name: 'Español (Arg)', flag: '🇦🇷' },
    { code: 'ca', name: 'Català', flag: '🏴' },
    { code: 'val', name: 'Valencià', flag: '🏴' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

const Settings: React.FC = () => {
    const { theme, setTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();

    const sections = [
        { titleKey: 'settings_guides_invoices_title', textKey: 'settings_guides_invoices_text' },
        { titleKey: 'settings_guides_assistant_title', textKey: 'settings_guides_assistant_text' },
        { titleKey: 'settings_guides_designer_title', textKey: 'settings_guides_designer_text' },
        { titleKey: 'settings_guides_food_title', textKey: 'settings_guides_food_text' },
        { titleKey: 'settings_guides_images_title', textKey: 'settings_guides_images_text' },
    ];

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{t('settings_title')}</h1>

            {/* Appearance Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-2 text-gray-700 dark:text-gray-200">{t('settings_appearance_title')}</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-4">{t('settings_appearance_desc')}</p>
                <div className="flex items-center space-x-4">
                    <label className="text-gray-700 dark:text-gray-200">{t('settings_appearance_theme_label')}:</label>
                    <div className="flex rounded-md bg-gray-100 dark:bg-gray-700 p-1">
                        <button 
                            onClick={() => setTheme('light')}
                            className={`px-3 py-1 text-sm font-medium rounded-md ${theme === 'light' ? 'bg-white dark:bg-gray-500 text-gray-800 dark:text-white' : 'text-gray-500 dark:text-gray-300'}`}
                        >{t('settings_appearance_theme_light')}</button>
                        <button 
                            onClick={() => setTheme('dark')}
                            className={`px-3 py-1 text-sm font-medium rounded-md ${theme === 'dark' ? 'bg-white dark:bg-gray-500 text-gray-800 dark:text-white' : 'text-gray-500 dark:text-gray-300'}`}
                        >{t('settings_appearance_theme_dark')}</button>
                    </div>
                </div>
            </div>

            {/* Language Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-2 text-gray-700 dark:text-gray-200">{t('settings_language_title')}</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-4">{t('settings_language_desc')}</p>
                <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full max-w-xs p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                    {languages.map(lang => (
                        <option key={lang.code} value={lang.code}>
                            {lang.flag} {lang.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Guides Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                <h2 className="text-xl font-semibold mb-2 text-gray-700 dark:text-gray-200">{t('settings_guides_title')}</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-6">{t('settings_guides_desc')}</p>
                <div className="space-y-6">
                    {sections.map(section => (
                        <div key={section.titleKey}>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{t(section.titleKey)}</h3>
                            <p className="text-gray-600 dark:text-gray-300 mt-1">{t(section.textKey)}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Settings;
