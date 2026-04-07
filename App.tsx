
import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import { generateComposition } from './services/geminiService';
import { MagicWandIcon, LoadingSpinnerIcon } from './components/icons';

const App: React.FC = () => {
    const [productImage, setProductImage] = useState<string | null>(null);
    const [sceneImage, setSceneImage] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>(`The product location is on the bark of a dark brown tree trunk, partially obscured by vibrant green ferns and mossy ground cover. It is situated to the right of a white goat and behind a woman in a red outfit, approximately 85% from the left edge and 55% from the top edge of the image.`);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = useCallback(async () => {
        if (!productImage || !sceneImage) {
            setError("Please upload both a product and a scene image.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const result = await generateComposition(productImage, sceneImage, prompt);
            setGeneratedImage(result);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    }, [productImage, sceneImage, prompt]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
                        Visual Composition Expert
                    </h1>
                    <p className="mt-3 text-lg text-gray-400 max-w-2xl mx-auto">
                        Upload a product and a scene, describe the placement, and let AI create the perfect composition.
                    </p>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Panel */}
                    <div className="bg-gray-800/50 rounded-2xl p-6 space-y-6 shadow-lg border border-gray-700">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <ImageUploader 
                                id="product-uploader"
                                label="Product Image"
                                onImageUpload={setProductImage}
                                uploadedImage={productImage}
                            />
                            <ImageUploader
                                id="scene-uploader"
                                label="Scene Image"
                                onImageUpload={setSceneImage}
                                uploadedImage={sceneImage}
                            />
                        </div>

                        <div>
                            <label htmlFor="prompt" className="block text-sm font-medium text-cyan-400 mb-2">
                                Placement Instruction
                            </label>
                            <textarea
                                id="prompt"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                rows={6}
                                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 resize-none"
                                placeholder="Describe where to place the product..."
                            />
                        </div>

                        <button
                            onClick={handleGenerate}
                            disabled={!productImage || !sceneImage || isLoading}
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-600 hover:to-teal-700 text-white font-bold py-3 px-4 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                        >
                            {isLoading ? (
                                <>
                                    <LoadingSpinnerIcon className="h-5 w-5 animate-spin" />
                                    <span>Generating...</span>
                                </>
                            ) : (
                                <>
                                    <MagicWandIcon className="h-5 w-5" />
                                    <span>Generate Composition</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Output Panel */}
                    <div className="bg-gray-800/50 rounded-2xl p-6 shadow-lg border border-gray-700 flex items-center justify-center aspect-square lg:aspect-auto">
                        {isLoading && (
                            <div className="text-center">
                                <LoadingSpinnerIcon className="h-12 w-12 text-cyan-400 animate-spin mx-auto" />
                                <p className="mt-4 text-lg text-gray-400">Composing your image...</p>
                                <p className="text-sm text-gray-500">This may take a moment.</p>
                            </div>
                        )}
                        {error && (
                             <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                                <h3 className="font-bold">Error</h3>
                                <p>{error}</p>
                            </div>
                        )}
                        {!isLoading && !error && generatedImage && (
                            <img
                                src={generatedImage}
                                alt="Generated composition"
                                className="w-full h-full object-contain rounded-lg shadow-2xl"
                            />
                        )}
                        {!isLoading && !error && !generatedImage && (
                             <div className="text-center text-gray-500">
                                <p className="text-lg">Your generated image will appear here.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default App;
