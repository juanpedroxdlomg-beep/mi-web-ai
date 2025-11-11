import React, { useState, useEffect } from 'react';
import { Spinner } from './common/Spinner';

declare global {
    interface Window {
        auth: {
            login: () => void;
            register: () => void;
            loginGoogle: () => void;
            forgotPassword: () => void;
            logout: () => void;
        };
    }
}

const GoogleIcon = () => (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.519-3.487-11.187-8.264l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.021,35.591,44,30.138,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
    </svg>
);


const LoginPage: React.FC = () => {
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleAuthUpdate = (event: Event) => {
      const customEvent = event as CustomEvent;
      setUser(customEvent.detail.user);
      setIsLoading(false);
    };

    window.addEventListener('auth-update', handleAuthUpdate);
    
    return () => {
      window.removeEventListener('auth-update', handleAuthUpdate);
    };
  }, []);
  
  const LoggedOutView = () => (
    <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-lg shadow-md animate-fade-in">
        <h1 className="text-2xl font-bold text-center text-gray-800">Iniciar Sesión en General AI</h1>
        <div className="space-y-4">
            <div>
                <label htmlFor="email" className="text-sm font-medium text-gray-700 sr-only">Email</label>
                <input type="email" id="email" placeholder="Correo electrónico" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
                <label htmlFor="password" className="text-sm font-medium text-gray-700 sr-only">Contraseña</label>
                <input type="password" id="password" placeholder="Contraseña" className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
        </div>

        <div className="space-y-2">
            <button onClick={() => window.auth.login()} className="w-full px-4 py-2 font-semibold text-white bg-gray-900 rounded-md hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900">
                Iniciar Sesión
            </button>
            <button onClick={() => window.auth.register()} className="w-full px-4 py-2 font-semibold text-gray-800 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400">
                Registrarse
            </button>
             <button onClick={() => window.auth.loginGoogle()} className="w-full flex items-center justify-center px-4 py-2 font-semibold text-gray-800 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400">
                <GoogleIcon />
                Iniciar con Google
            </button>
        </div>

        <div className="text-sm text-center">
            <a href="#" onClick={(e) => { e.preventDefault(); window.auth.forgotPassword(); }} className="font-medium text-indigo-600 hover:text-indigo-500">
                ¿Olvidaste tu contraseña?
            </a>
        </div>
    </div>
  );

  const LoggedInView = () => (
     <div className="w-full max-w-sm p-8 space-y-6 text-center bg-white rounded-lg shadow-md animate-fade-in">
        <h1 className="text-2xl font-bold text-gray-800">Bienvenido a General AI</h1>
        <p id="user-info" className="text-gray-600 break-all">
            Sesión iniciada como: <span className="font-semibold">{user.email}</span>
        </p>
        <button onClick={() => window.auth.logout()} className="w-full px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
            Cerrar Sesión
        </button>
    </div>
  );

  return (
    <div className="flex items-center justify-center min-h-screen">
      {isLoading ? <Spinner size="lg" /> : user ? <LoggedInView /> : <LoggedOutView />}
    </div>
  );
};

export default LoginPage;
