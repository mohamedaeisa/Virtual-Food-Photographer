
import React, { useState, useCallback } from 'react';
import { Dish, ImageStyle } from '../types';
import { generateFoodImage, editImage } from '../services/geminiService';
import { SpinnerIcon, WandIcon } from './icons';

interface DishCardProps {
  dish: Dish;
  style: ImageStyle;
  onUpdate: (dishName: string, updates: Partial<Dish>) => void;
}

const ImagePlaceholder: React.FC = () => (
    <div className="w-full aspect-[4/3] bg-gray-700/50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-600">
        <p className="text-gray-400">No Image Yet</p>
    </div>
);

const LoadingOverlay: React.FC<{ text: string }> = ({ text }) => (
    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm z-10">
        <SpinnerIcon className="w-8 h-8 text-amber-400" />
        <p className="mt-2 text-sm text-amber-300">{text}</p>
    </div>
);

export const DishCard: React.FC<DishCardProps> = ({ dish, style, onUpdate }) => {
  const [editPrompt, setEditPrompt] = useState('');

  const handleGenerateImage = useCallback(async () => {
    onUpdate(dish.name, { isGenerating: true, error: undefined });
    try {
      const imageUrl = await generateFoodImage(dish, style);
      onUpdate(dish.name, { imageUrl, originalImageUrl: imageUrl, isGenerating: false });
    } catch (e: any) {
      onUpdate(dish.name, { isGenerating: false, error: e.message });
    }
  }, [dish, style, onUpdate]);

  const handleEditImage = useCallback(async () => {
    if (!editPrompt || !dish.imageUrl) return;
    onUpdate(dish.name, { isEditing: true, error: undefined });
    try {
      const newImageUrl = await editImage(dish.imageUrl, editPrompt);
      onUpdate(dish.name, { imageUrl: newImageUrl, isEditing: false });
      setEditPrompt('');
    } catch (e: any) {
      onUpdate(dish.name, { isEditing: false, error: e.message });
    }
  }, [dish.imageUrl, dish.name, editPrompt, onUpdate]);

  const handleResetImage = useCallback(() => {
    onUpdate(dish.name, { imageUrl: dish.originalImageUrl });
  }, [dish.name, dish.originalImageUrl, onUpdate]);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 shadow-lg transition-all duration-300 hover:border-amber-500/50">
      <h3 className="text-xl font-bold text-amber-300">{dish.name}</h3>
      {dish.description && <p className="text-gray-400 mt-1 text-sm">{dish.description}</p>}

      <div className="mt-4 relative">
        {dish.isGenerating && <LoadingOverlay text="Generating..." />}
        {dish.isEditing && <LoadingOverlay text="Editing..." />}

        {dish.imageUrl ? (
          <img src={dish.imageUrl} alt={dish.name} className="w-full aspect-[4/3] object-cover rounded-lg" />
        ) : (
          <ImagePlaceholder />
        )}
      </div>

      {dish.error && <p className="text-red-400 text-xs mt-2">{dish.error}</p>}

      {!dish.imageUrl && (
        <button
          onClick={handleGenerateImage}
          disabled={dish.isGenerating}
          className="mt-4 w-full bg-amber-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-amber-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {dish.isGenerating ? <SpinnerIcon className="mr-2" /> : null}
          Generate Photo
        </button>
      )}

      {dish.imageUrl && (
        <div className="mt-4 space-y-2">
            <div className="flex space-x-2">
                <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g., 'Add a sprinkle of parsley'"
                    disabled={dish.isEditing}
                    className="flex-grow bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-amber-500 focus:border-amber-500 block w-full p-2.5"
                />
                <button
                    onClick={handleEditImage}
                    disabled={!editPrompt || dish.isEditing}
                    className="bg-indigo-600 text-white p-2.5 rounded-lg hover:bg-indigo-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex-shrink-0"
                >
                    <WandIcon className="w-5 h-5" />
                </button>
            </div>
            {dish.imageUrl !== dish.originalImageUrl && (
                <button
                    onClick={handleResetImage}
                    className="text-xs text-gray-400 hover:text-white transition-colors"
                >
                    Reset to original
                </button>
            )}
        </div>
      )}
    </div>
  );
};
