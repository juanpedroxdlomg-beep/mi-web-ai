import React, { useState, useCallback, Suspense, lazy } from 'react';
import { AppSection } from '../types';
import Sidebar from './Sidebar';
import { Spinner } from './common/Spinner';
import { AppProvider } from '../contexts/AppContext';

const InvoiceManager = lazy(() => import('./sections/InvoiceManager'));
const AiAssistant = lazy(() => import('./sections/AiAssistant'));
const HomeDesigner = lazy(() => import('./sections/HomeDesigner'));
const FoodAnalyzer = lazy(() => import('./sections/FoodAnalyzer'));
const ImageGenerator = lazy(() => import('./sections/ImageGenerator'));
const Settings = lazy(() => import('./sections/Settings'));

const Dashboard: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.Invoices);

  const renderSection = useCallback(() => {
    switch (activeSection) {
      case AppSection.Invoices:
        return <InvoiceManager />;
      case AppSection.Assistant:
        return <AiAssistant />;
      case AppSection.HomeDesigner:
        return <HomeDesigner />;
      case AppSection.FoodAnalyzer:
        return <FoodAnalyzer />;
      case AppSection.ImageGenerator:
        return <ImageGenerator />;
      case AppSection.Settings:
        return <Settings />;
      default:
        return <InvoiceManager />;
    }
  }, [activeSection]);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-800">
      <Sidebar 
        activeSection={activeSection} 
        setActiveSection={setActiveSection} 
      />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <AppProvider>
            <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                    <Spinner size="lg"/>
                </div>
            }>
                {renderSection()}
            </Suspense>
        </AppProvider>
      </main>
    </div>
  );
};

export default Dashboard;