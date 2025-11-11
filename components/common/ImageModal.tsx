import React from 'react';
import { GeneratedImage } from '../../types';

interface ImageModalProps {
  image: GeneratedImage;
  onClose: () => void;
  onDownload: () => void;
}

export const ImageModal: React.FC<ImageModalProps> = ({ image, onClose, onDownload }) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full m-4 relative animate-slide-in-bottom"
        onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 transition-colors z-10"
          aria-label="Close"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        
        <div className="md:flex">
            <div className="md:w-2/3">
                 <img src={image.url} alt={image.prompt} className="w-full h-auto object-contain rounded-l-lg max-h-[80vh]" />
            </div>
            <div className="md:w-1/3 p-6 flex flex-col justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Prompt</h3>
                    <p className="text-gray-600 text-sm">{image.prompt}</p>
                </div>
                <button 
                    onClick={onDownload} 
                    className="w-full mt-6 bg-gray-900 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors inline-flex items-center justify-center"
                >
                     <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Descargar
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
