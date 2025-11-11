export enum AppSection {
  Invoices = 'Invoices',
  Assistant = 'Assistant',
  HomeDesigner = 'HomeDesigner',
  FoodAnalyzer = 'FoodAnalyzer',
  ImageGenerator = 'ImageGenerator',
  Settings = 'Settings',
}

export interface Invoice {
  id: string;
  fileName: string;
  provider: string;
  date: string;
  totalAmount: number;
  taxes: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface DesignResult {
    style: string;
    description: string;
    imageUrl: string;
    recommendations: Array<{ name: string; url: string }>;
}

export interface FoodAnalysis {
  dishName: string;
  ingredients: string[];
  recipe: string[];
  benefits: string[];
}

export interface Restaurant {
    title: string;
    uri: string;
}

export interface GeneratedImage {
    id: string;
    prompt: string;
    url: string;
}
