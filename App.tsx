
import React, { useState, useCallback } from 'react';
import { Dish, ImageStyle } from './types';
import { parseMenu } from './services/geminiService';
import { DishCard } from './components/DishCard';
import { SpinnerIcon, CameraIcon } from './components/icons';

const App: React.FC = () => {
  const [menuText, setMenuText] = useState('');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [style, setStyle] = useState<ImageStyle>(ImageStyle.MODERN);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleParseMenu = useCallback(async () => {
    if (!menuText.trim()) {
      setError("Please enter a menu first.");
      return;
    }
    setIsParsing(true);
    setError(null);
    setDishes([]);
    try {
      const parsedDishes = await parseMenu(menuText);
      setDishes(parsedDishes);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsParsing(false);
    }
  }, [menuText]);

  const handleDishUpdate = useCallback((dishName: string, updates: Partial<Dish>) => {
    setDishes(prevDishes =>
      prevDishes.map(d => (d.name === dishName ? { ...d, ...updates } : d))
    );
  }, []);

  const styleOptions: ImageStyle[] = [ImageStyle.MODERN, ImageStyle.RUSTIC, ImageStyle.SOCIAL];
  
  const exampleMenu = `Appetizers
- Calamari Fritti - 14.99
  Lightly breaded and fried squid served with a spicy marinara sauce.
- Bruschetta al Pomodoro - 12.50
  Toasted bread with fresh tomatoes, garlic, basil, and olive oil.

Main Courses
- Lasagna alla Bolognese - 22.00
  Layers of pasta with a rich meat sauce, béchamel, and Parmesan cheese.
- Salmon Piccata - 28.50
  Grilled salmon fillet with a lemon, caper, and white wine sauce. Served with asparagus.
`;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3">
             <CameraIcon className="w-10 h-10 text-amber-400" />
             <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-500">
                Virtual Food Photographer
             </h1>
          </div>
          <p className="mt-2 text-lg text-gray-400">Generate stunning, professional food photography from your menu in seconds.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-amber-300">1. Your Menu</h2>
            <textarea
              value={menuText}
              onChange={(e) => setMenuText(e.target.value)}
              placeholder="Paste your menu here..."
              className="w-full h-64 bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
            />
            <button
                onClick={() => setMenuText(exampleMenu)}
                className="text-sm text-gray-400 hover:text-amber-300 mt-2 transition-colors"
            >
                Load Example Menu
            </button>


            <h2 className="text-2xl font-bold mt-6 mb-4 text-amber-300">2. Select a Style</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {styleOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyle(s)}
                  className={`p-4 rounded-lg text-center transition-all duration-200 border-2 ${
                    style === s ? 'bg-amber-600/30 border-amber-500' : 'bg-gray-700 border-gray-600 hover:border-gray-500'
                  }`}
                >
                  <span className="font-semibold">{s}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleParseMenu}
              disabled={isParsing}
              className="mt-6 w-full bg-amber-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-amber-500 transition-colors disabled:bg-gray-600 disabled:cursor-wait flex items-center justify-center text-lg"
            >
              {isParsing ? <SpinnerIcon className="mr-3" /> : <CameraIcon className="mr-3 h-5 w-5"/>}
              {isParsing ? 'Analyzing Menu...' : 'Generate Photos'}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>

          <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-amber-300">3. Your Photoshoot</h2>
            {isParsing ? (
                <div className="flex justify-center items-center h-full">
                    <SpinnerIcon className="w-12 h-12 text-amber-400" />
                </div>
            ) : dishes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto max-h-[80vh]">
                {dishes.map((dish) => (
                    <DishCard key={dish.name} dish={dish} style={style} onUpdate={handleDishUpdate} />
                ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                    <p>Your generated food photos will appear here.</p>
                    <p className="text-sm mt-1">Enter a menu and click "Generate Photos" to start.</p>
                </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
