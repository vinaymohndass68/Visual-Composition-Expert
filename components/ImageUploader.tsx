
import React, { useRef, useCallback } from 'react';
import { UploadIcon } from './icons';
import { fileToBase64 } from '../utils/imageUtils';

interface ImageUploaderProps {
    id: string;
    label: string;
    onImageUpload: (base64: string) => void;
    uploadedImage: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageUpload, uploadedImage }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                onImageUpload(base64);
            } catch (error) {
                console.error("Error converting file to base64:", error);
            }
        }
    }, [onImageUpload]);

    const handleClick = () => {
        inputRef.current?.click();
    };

    return (
        <div>
            <label className="block text-sm font-medium text-cyan-400 mb-2">{label}</label>
            <div
                onClick={handleClick}
                className="relative aspect-square w-full bg-gray-900/50 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center cursor-pointer hover:border-cyan-500 transition-colors duration-200 group overflow-hidden"
            >
                <input
                    type="file"
                    id={id}
                    ref={inputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
                {uploadedImage ? (
                    <img
                        src={uploadedImage}
                        alt={label}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                ) : (
                    <div className="text-center text-gray-500 group-hover:text-cyan-400 transition-colors">
                        <UploadIcon className="h-10 w-10 mx-auto mb-2" />
                        <span className="font-semibold">Click to upload</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageUploader;
