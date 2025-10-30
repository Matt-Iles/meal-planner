import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from './components/js/Header';
import MealList from './components/js/MealList';
import IngredientsPage from './components/js/IngredientsPage';
import MealsPage from './components/js/MealsPage';
import ShoppingListPage from './components/js/ShoppingListPage';

import './App.css';

import { db } from './firebase';
import { collection, getDocs, setDoc, doc, getDoc } from 'firebase/firestore';

const App = () => {
  const [meals, setMeals] = useState(() => Array.from({ length: 7 }, () => ({ meal: null, noMeal: false })));

  const [availableMeals, setAvailableMeals] = useState([]);
  const [isMealsFetched, setIsMealsFetched] = useState(false);

  const daysOfWeek = useMemo(() => [
    'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'
  ], []);

  // Function to generate a new meal plan
  // Example generatePlan that accepts allowedMealsByDay (array[7] of arrays of names)
  const generatePlan = (allowedMealsByDay) => {
    // simple greedy/random algorithm: try to pick unique meals across the week when possible
    const picked = new Set();
    const newMeals = allowedMealsByDay.map((pool, dayIndex) => {
      // remove already picked non-'No Meal Planned' options first
      const candidates = pool.filter(m => m !== 'No Meal Planned' && !picked.has(m));
      let choice;
      if (candidates.length === 0) {
        // fallback: allow previously picked or 'No Meal Planned'
        const fallback = pool.length ? pool : ['No Meal Planned'];
        choice = fallback[Math.floor(Math.random() * fallback.length)];
      } else {
        choice = candidates[Math.floor(Math.random() * candidates.length)];
      }
      if (choice && choice !== 'No Meal Planned') picked.add(choice);
      return { meal: choice || 'No Meal Planned', noMeal: false };
    });

    // update your meals state expecting an array of 7 day objects
    setMeals(newMeals);
    // also persist to DB if you store per-day docs (implement per your existing logic)
    newMeals.forEach(async (m, idx) => {
      const day = daysOfWeek[idx];
      try {
        await setDoc(doc(db, 'days', day), { meal: m.meal }, { merge: true });
      } catch (err) {
        console.error('Error saving generated meal:', err);
      }
    });
  };

  // Fetch meals and plan data from Firestore
  useEffect(() => {
    const fetchMealsAndPlan = async () => {
      try {
        // Fetch available meals
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const fetchedMeals = mealsSnapshot.docs.map(doc => doc.data().meal);
        setAvailableMeals(fetchedMeals);

        // Fetch meal plan and 'noMeal' status for each day
        const currentMeals = await Promise.all(
          daysOfWeek.map(async (day) => {
            const dayDocRef = doc(db, 'days', day);
            const dayDocSnap = await getDoc(dayDocRef);
            if (dayDocSnap.exists()) {
              const data = dayDocSnap.data();
              return { meal: data.meal || null, noMeal: data.noMeal || false };
            } else {
              return { meal: null, noMeal: false };
            }
          })
        );
        setMeals(currentMeals);

        setIsMealsFetched(true);
      } catch (error) {
        console.error('Error fetching meals or meal plan from Firebase:', error);
      }
    };

    if (!isMealsFetched) {
      fetchMealsAndPlan();
    }
  }, [isMealsFetched, daysOfWeek]);

  // Function to redo a meal for a specific day
  // Example onRedo that accepts (dayIndex, allowedMealsForThatDay)
  const onRedo = (dayIndex, allowedMealsForThatDay) => {
    const pool = (allowedMealsForThatDay && allowedMealsForThatDay.length) ? allowedMealsForThatDay : ['No Meal Planned', ...availableMeals];
    // remove current selection if possible
    const current = meals[dayIndex]?.meal;
    const candidates = pool.filter(m => m !== current);
    const pickPool = candidates.length ? candidates : pool;
    const choice = pickPool[Math.floor(Math.random() * pickPool.length)];
    const updated = meals.map((m, i) => i === dayIndex ? { ...m, meal: choice } : m);
    setMeals(updated);
    // persist
    const day = daysOfWeek[dayIndex];
    setDoc(doc(db, 'days', day), { meal: choice }, { merge: true }).catch(console.error);
  };

  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="/Meals" element={<MealsPage />} />
          <Route path="/Shopping-List" element={<ShoppingListPage meals={meals} />} />
          <Route
            path="/"
            element={
              <div className="container">
                <MealList
                  meals={meals} 
                  onRedo={onRedo} 
                  generatePlan={generatePlan} 
                  availableMeals={availableMeals}
                  setMeals={setMeals}
                />
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
