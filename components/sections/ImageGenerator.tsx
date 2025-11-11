import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAppContext } from '../../contexts/AppContext';
import { generateImage, generateImageFromImageAndText } from '../../services/geminiService';
import { Button } from '../common/Button';
import { Spinner } from '../common/Spinner';
import ImageModal from '../common/ImageModal';
import { GeneratedImage } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

const aspectRatios = ["1:1", "16:9", "9:16", "4:3", "3:4"];

const imageStyles = [
    { nameKey: 'imageGenerator_style_none', value: 'none' },
    { nameKey: 'imageGenerator_style_photorealistic', value: 'photorealistic' },
    { nameKey: 'imageGenerator_style_fantasy', value: 'fantasy art' },
    { nameKey: 'imageGenerator_style_anime', value: 'anime style' },
    { nameKey: 'imageGenerator_style_retro', value: 'retro style' },
    { nameKey: 'imageGenerator_style_cyberpunk', value: 'cyberpunk' },
    { nameKey: 'imageGenerator_style_steampunk', value: 'steampunk' },
    { nameKey: 'imageGenerator_style_watercolor', value: 'watercolor painting' },
    { nameKey: 'imageGenerator_style_cartoon', value: 'cartoon style' },
    { nameKey: 'imageGenerator_style_3d', value: '3D render' },
    { nameKey: 'imageGenerator_style_pixel', value: 'pixel art' },
    { nameKey: 'imageGenerator_style_origami', value: 'origami' },
    { nameKey: 'imageGenerator_style_cinematic', value: 'cinematic lighting' },
];

const MicrophoneIcon: React.FC<{className?: string}> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
);


const ImageGenerator: React.FC = () => {
    const { generatedImages, setGeneratedImages } = useAppContext();
    const [prompt, setPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState('1:1');
    const [style, setStyle] = useState('none');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [editPrompt, setEditPrompt] = useState('');
    const [editImageFile, setEditImageFile] = useState<File | null>(null);
    const [editImageUrl, setEditImageUrl] = useState<string>('');
    
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
    const { t } = useLanguage();
    
    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'es-ES';

            recognition.onresult = (event: any) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                       setPrompt(prev => prev + event.results[i][0].transcript);
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
            };
            recognitionRef.current = recognition;
        }

        return () => {
             if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) return;
        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            recognitionRef.current.start();
            setIsListening(true);
        }
    };


    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        setIsLoading(true);
        setError(null);
        try {
            const finalPrompt = style === 'none' ? prompt : `${prompt}, ${style}`;
            const imageUrl = await generateImage(finalPrompt, aspectRatio);
            const newImage: GeneratedImage = {
                id: `img-${Date.now()}`,
                prompt: finalPrompt,
                url: imageUrl,
            };
            setGeneratedImages(prev => [newImage, ...prev]);
            setPrompt('');
        } catch (e) {
            console.error(e);
            setError(t('imageGenerator_error_generate'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleGenerateFromImage = async () => {
        if (!editPrompt.trim() || !editImageFile) return;
        setIsLoading(true);
        setError(null);
        try {
            const imageUrl = await generateImageFromImageAndText(editImageFile, editPrompt);
            const newImage: GeneratedImage = {
                id: `img-${Date.now()}`,
                prompt: `(Editado) ${editPrompt}`,
                url: imageUrl,
            };
            setGeneratedImages(prev => [newImage, ...prev]);
            setEditPrompt('');
            setEditImageFile(null);
            setEditImageUrl('');
        } catch (e) {
            console.error(e);
            setError(t('imageGenerator_error_edit'));
        } finally {
            setIsLoading(false);
        }
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const file = acceptedFiles[0];
            setEditImageFile(file);
            const url = URL.createObjectURL(file);
            setEditImageUrl(url);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false });

    const handleDownload = () => {
        if (!selectedImage) return;
        const link = document.createElement('a');
        link.href = selectedImage.url;
        link.download = `${selectedImage.prompt.slice(0, 30).replace(/[/\\?%*:|"<>]/g, '-')}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">{t('imageGenerator_title')}</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Text to Image */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">{t('imageGenerator_createText_title')}</h2>
                    <div className="space-y-4">
                         <div className="relative">
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder={t('imageGenerator_createText_prompt_placeholder')}
                                className="w-full p-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-transparent"
                                rows={4}
                            />
                            <button onClick={toggleListening} className={`absolute top-2 right-2 p-1 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-200 hover:bg-gray-300'}`}>
                                <MicrophoneIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('imageGenerator_createText_style_label')}</label>
                                <select
                                    value={style}
                                    onChange={(e) => setStyle(e.target.value)}
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                                >
                                    {imageStyles.map(s => <option key={s.value} value={s.value}>{t(s.nameKey)}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('imageGenerator_createText_aspect_label')}</label>
                                <select
                                    value={aspectRatio}
                                    onChange={(e) => setAspectRatio(e.target.value)}
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                                >
                                    {aspectRatios.map(ar => <option key={ar} value={ar}>{ar}</option>)}
                                </select>
                            </div>
                        </div>
                        <Button onClick={handleGenerate} isLoading={isLoading} className="w-full">
                            {t('general_generate')}
                        </Button>
                    </div>
                </div>

                {/* Image to Image */}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-200">{t('imageGenerator_edit_title')}</h2>
                    <div className="space-y-4">
                        <div {...getRootProps()} className={`p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'}`}>
                            <input {...getInputProps()} />
                            {editImageUrl ? (
                                <img src={editImageUrl} alt="Preview" className="max-h-24 mx-auto rounded" />
                            ) : (
                                <p className="text-gray-500 dark:text-gray-400 text-sm">{isDragActive ? t('imageGenerator_edit_dropzone_active') : t('imageGenerator_edit_dropzone')}</p>
                            )}
                        </div>
                         <textarea
                            value={editPrompt}
                            onChange={(e) => setEditPrompt(e.target.value)}
                            placeholder={t('imageGenerator_edit_prompt_placeholder')}
                            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-transparent"
                            rows={2}
                            disabled={!editImageFile}
                        />
                         <Button onClick={handleGenerateFromImage} isLoading={isLoading} className="w-full" disabled={!editImageFile || !editPrompt.trim()}>
                            {t('imageGenerator_edit_button')}
                        </Button>
                    </div>
                </div>
            </div>

            {error && <p className="text-red-500 text-center">{error}</p>}
            
            <div>
                <h2 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200">{t('imageGenerator_gallery_title')}</h2>
                {generatedImages.length === 0 && !isLoading ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">{t('imageGenerator_gallery_empty')}</p>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {isLoading && generatedImages.length === 0 && (
                            <div className="col-span-full flex justify-center py-8"><Spinner /></div>
                        )}
                        {generatedImages.map(img => (
                            <div key={img.id} className="group relative cursor-pointer overflow-hidden rounded-lg" onClick={() => setSelectedImage(img)}>
                                <img src={img.url} alt={img.prompt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity duration-300" />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedImage && (
                <ImageModal 
                    image={selectedImage}
                    onClose={() => setSelectedImage(null)}
                    onDownload={handleDownload}
                />
            )}
        </div>
    );
};

export default ImageGenerator;
