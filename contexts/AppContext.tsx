import React, { createContext, useContext, useState, useMemo, useEffect, ReactNode } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { Invoice, ChatMessage, DesignResult, FoodAnalysis, Restaurant, GeneratedImage } from '../types';

interface AppContextType {
  // Invoices
  invoices: Invoice[];
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
  // Assistant
  chat: Chat | null;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  // Home Designer
  originalImage: File | null;
  setOriginalImage: React.Dispatch<React.SetStateAction<File | null>>;
  designResults: DesignResult[];
  setDesignResults: React.Dispatch<React.SetStateAction<DesignResult[]>>;
  // Food Analyzer
  foodImageFile: File | null;
  setFoodImageFile: React.Dispatch<React.SetStateAction<File | null>>;
  foodAnalysis: FoodAnalysis | null;
  setFoodAnalysis: React.Dispatch<React.SetStateAction<FoodAnalysis | null>>;
  restaurants: Restaurant[];
  setRestaurants: React.Dispatch<React.SetStateAction<Restaurant[]>>;
  // Image Generator
  generatedImages: GeneratedImage[];
  setGeneratedImages: React.Dispatch<React.SetStateAction<GeneratedImage[]>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Fix: Initialize GoogleGenAI with a named apiKey parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [designResults, setDesignResults] = useState<DesignResult[]>([]);
  const [foodImageFile, setFoodImageFile] = useState<File | null>(null);
  const [foodAnalysis, setFoodAnalysis] = useState<FoodAnalysis | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);

  useEffect(() => {
    // Initialize the chat session
    const chatInstance = ai.chats.create({
      model: 'gemini-2.5-flash',
      // Fix: The config is the same as the models.generateContent config.
      config: {
        systemInstruction: 'Eres un asistente de IA útil para una aplicación multifuncional. Ayuda a los usuarios a navegar y utilizar las funciones: Gestión de Facturas, Diseñador de Hogar, Analizador de Comida y Creador de Imágenes. Sé conciso y amigable.',
      },
    });
    setChat(chatInstance);
    setMessages([{ role: 'model', text: '¡Hola! ¿Cómo puedo ayudarte a usar la aplicación hoy?' }]);
  }, []);

  const value = useMemo(() => ({
    invoices, setInvoices,
    chat, messages, setMessages,
    originalImage, setOriginalImage,
    designResults, setDesignResults,
    foodImageFile, setFoodImageFile,
    foodAnalysis, setFoodAnalysis,
    restaurants, setRestaurants,
    generatedImages, setGeneratedImages,
  }), [invoices, chat, messages, originalImage, designResults, foodImageFile, foodAnalysis, restaurants, generatedImages]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
