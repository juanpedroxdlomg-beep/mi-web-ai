import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { DesignResult } from '../../types';
import { redesignRoom, getStyleRecommendations, editRedesignedRoom } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import { Button } from '../common/Button';
import { useAppContext } from '../../contexts/AppContext';

const base64toFile = (base64: string, filename: string): File => {
    const arr = base64.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) throw new Error("Invalid base64 string");
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

const HomeDesigner: React.FC = () => {
    const { originalImage, setOriginalImage, designResults, setDesignResults } = useAppContext();
    const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editPrompts, setEditPrompts] = useState<{ [key: string]: string }>({});
    
    useEffect(() => {
        if (originalImage) {
            const url = URL.createObjectURL(originalImage);
            setOriginalImageUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setOriginalImageUrl('');
        }
    }, [originalImage]);


    const handleDesignGeneration = useCallback(async (file: File) => {
        setIsLoading(true);
        setError(null);
        setDesignResults([]);
        setOriginalImage(file);

        try {
            const styles = ['Moderno', 'Nórdico', 'Clásico'];
            const results: DesignResult[] = [];
            
            for (const style of styles) {
                const [imageUrl, styleInfo] = await Promise.all([
                    redesignRoom(file, style),
                    getStyleRecommendations(style)
                ]);
                results.push({ style, imageUrl, ...styleInfo });
            }
            
            setDesignResults(results);
        } catch (e) {
            setError('Error al generar los diseños. Por favor, prueba con otra imagen.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [setOriginalImage, setDesignResults]);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            handleDesignGeneration(acceptedFiles[0]);
        }
    }, [handleDesignGeneration]);

    const handleEdit = async (style: string, imageUrl: string) => {
        const prompt = editPrompts[style];
        if (!prompt) return;

        setIsLoading(true);
        try {
            const imageFile = base64toFile(imageUrl, `${style.toLowerCase()}-design.png`);
            const newImageUrl = await editRedesignedRoom(imageFile, prompt);
            setDesignResults(prev => prev.map(res => res.style === style ? { ...res, imageUrl: newImageUrl } : res));
            setEditPrompts(prev => ({...prev, [style]: ''}));
        } catch (e) {
            setError(`Error al editar el diseño ${style}.`);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false });

    return (
        <div className="space-y-8 animate-fade-in text-gray-800">
            <div className="text-center">
                <h1 className="text-4xl font-bold">Diseña tu Hogar con IA</h1>
                <p className="mt-2 text-lg text-gray-600">Sube una foto de tu habitación y la transformaremos con nuevos estilos.</p>
            </div>

            {!originalImage && (
                <div {...getRootProps()} className={`mx-auto max-w-2xl p-12 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    <input {...getInputProps()} />
                     {isDragActive ?
                        <p className="text-blue-600">Suelta la imagen aquí...</p> :
                        <p className="text-gray-500">Arrastra una imagen o haz clic para seleccionarla</p>
                    }
                </div>
            )}
            
            {isLoading && (
                <div className="flex flex-col items-center justify-center text-center p-8">
                    <Spinner size="lg" />
                    <p className="mt-4 text-lg text-gray-600">Generando tus diseños... Esto puede tardar unos momentos.</p>
                </div>
            )}

            {error && <p className="text-red-500 text-center bg-red-100 p-3 rounded-md">{error}</p>}
            
            {designResults.length > 0 && (
                <div className="space-y-12">
                     <div className="text-center">
                        <Button onClick={() => { setOriginalImage(null); setDesignResults([]); }}>Empezar de nuevo</Button>
                    </div>
                    {designResults.map((result) => (
                        <div key={result.style} className="p-6 bg-white rounded-lg shadow-md animate-slide-in-bottom">
                            <h2 className="text-3xl font-bold mb-4">{result.style}</h2>
                            <p className="mb-6 text-gray-600">{result.description}</p>
                            <img src={result.imageUrl} alt={`${result.style} design`} className="w-full rounded-lg shadow-lg mb-6" />
                            
                            <div className="space-y-4">
                               <div className="flex items-center space-x-2">
                                    <input
                                        type="text"
                                        placeholder="Ej: 'cambia el sofá a color azul'"
                                        value={editPrompts[result.style] || ''}
                                        onChange={(e) => setEditPrompts(prev => ({...prev, [result.style]: e.target.value}))}
                                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <Button onClick={() => handleEdit(result.style, result.imageUrl)} isLoading={isLoading}>Ajustar</Button>
                                </div>

                                <div>
                                    <h3 className="text-xl font-semibold mb-2">Objetos recomendados:</h3>
                                    <ul className="list-disc list-inside space-y-1">
                                        {result.recommendations.map((item, i) => (
                                            <li key={i}>
                                                {item.name} - <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Buscar en tiendas</a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HomeDesigner;