import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { findRestaurantsNearby, analyzeFoodPlate } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import { Button } from '../common/Button';
import { useAppContext } from '../../contexts/AppContext';

const FoodAnalyzer: React.FC = () => {
    const { foodImageFile, setFoodImageFile, foodAnalysis, setFoodAnalysis, restaurants, setRestaurants } = useAppContext();
    const [imageUrl, setImageUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [isFindingRestaurants, setIsFindingRestaurants] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    useEffect(() => {
        if (foodImageFile) {
            const url = URL.createObjectURL(foodImageFile);
            setImageUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setImageUrl('');
        }
    }, [foodImageFile]);

    const resetState = useCallback(() => {
        setFoodImageFile(null);
        setFoodAnalysis(null);
        setRestaurants([]);
        setIsLoading(false);
        setIsFindingRestaurants(false);
        setError(null);
    }, [setFoodImageFile, setFoodAnalysis, setRestaurants]);

    const handleAnalysis = useCallback(async (file: File) => {
        resetState();
        setFoodImageFile(file);
        setIsLoading(true);

        try {
            const analysisResult = await analyzeFoodPlate(file);
            setFoodAnalysis(analysisResult);
            
            setIsLoading(false);
            setIsFindingRestaurants(true);

            const findRestaurants = async (location: { latitude: number, longitude: number }) => {
                try {
                    const restaurantResult = await findRestaurantsNearby(analysisResult.dishName, location);
                    setRestaurants(restaurantResult);
                } catch (e) {
                    console.error("Error finding restaurants:", e);
                    setRestaurants([]);
                } finally {
                    setIsFindingRestaurants(false);
                }
            };

            const defaultLocation = { latitude: 40.416775, longitude: -3.703790 }; // Puerta del Sol, Madrid

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    findRestaurants({ latitude, longitude });
                },
                (geoError) => {
                    console.warn("Geolocation failed, using default location. Error:", geoError.message);
                    findRestaurants(defaultLocation);
                }
            );

        } catch (e) {
            setError('Error al analizar la imagen de comida. Por favor, prueba con otra.');
            console.error(e);
            setIsLoading(false);
        }
    }, [resetState, setFoodImageFile, setFoodAnalysis, setRestaurants]);
    
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            handleAnalysis(acceptedFiles[0]);
        }
    }, [handleAnalysis]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false });

    return (
        <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-gray-800">Analizador de Platos con IA</h1>
                <p className="mt-2 text-lg text-gray-600">Sube la foto de un plato y descubre todo sobre él.</p>
            </div>
            
            {!foodImageFile && (
                <div {...getRootProps()} className={`p-12 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    <input {...getInputProps()} />
                     {isDragActive ?
                        <p className="text-blue-600">Suelta la imagen aquí...</p> :
                        <p className="text-gray-500">Arrastra la foto de un plato o haz clic para seleccionarla</p>
                    }
                </div>
            )}
            
            {error && <p className="text-red-500 text-center bg-red-100 p-3 rounded-md">{error}</p>}
            
            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center p-8">
                    <Spinner size="lg" />
                    <p className="mt-4 text-lg text-gray-600">Analizando tu plato...</p>
                </div>
            )}

            {foodAnalysis && (
                <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md animate-slide-in-bottom">
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="md:w-1/3 flex-shrink-0">
                            <img src={imageUrl} alt={foodAnalysis.dishName} className="w-full h-auto rounded-lg shadow-lg object-cover" />
                             <Button onClick={resetState} className="w-full mt-4" variant="secondary">Analizar otro plato</Button>
                        </div>
                        <div className="md:w-2/3 space-y-6">
                            <h2 className="text-3xl font-bold text-gray-900">{foodAnalysis.dishName}</h2>
                            <div>
                                <h3 className="text-xl font-semibold border-b pb-2 mb-2">Ingredientes</h3>
                                <ul className="list-disc list-inside text-gray-700 space-y-1">
                                    {foodAnalysis.ingredients.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold border-b pb-2 mb-2">Receta paso a paso</h3>
                                <ol className="list-decimal list-inside text-gray-700 space-y-1">
                                    {foodAnalysis.recipe.map((step, i) => <li key={i}>{step}</li>)}
                                </ol>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold border-b pb-2 mb-2">Beneficios</h3>
                                 <ul className="list-disc list-inside text-gray-700 space-y-1">
                                    {foodAnalysis.benefits.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold border-b pb-2 mb-2">Restaurantes Cercanos</h3>
                                {isFindingRestaurants ? <div className="flex items-center space-x-2"><Spinner size="sm"/><span>Buscando restaurantes...</span></div> :
                                    restaurants.length > 0 ? (
                                        <div className="space-y-2">
                                            {restaurants.map((r, i) => (
                                                <a href={r.uri} key={i} target="_blank" rel="noopener noreferrer" className="block p-3 bg-gray-50 hover:bg-gray-100 rounded-md transition-colors">
                                                    {r.title}
                                                </a>
                                            ))}
                                        </div>
                                    ) : <p className="text-gray-500">No se encontraron restaurantes cercanos.</p>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FoodAnalyzer;