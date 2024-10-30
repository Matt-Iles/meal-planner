import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  const [meals, setMeals] = useState(Array(7).fill({ meal: null, noMeal: false }));
  const [availableMeals, setAvailableMeals] = useState([]);
  const [isMealsFetched, setIsMealsFetched] = useState(false);

  const daysOfWeek = useMemo(() => [
    'Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday',
  ], []);

  // Function to generate a new meal plan
  const generatePlan = useCallback((mealList = availableMeals) => {
    if (mealList.length === 0) {
      console.warn('No meals available to generate a plan.');
      return;
    }
    const randomMeals = [];
    const mealsCopy = [...mealList];
    for (let i = 0; i < 7; i++) {
      if (mealsCopy.length === 0) break;
      const randomIndex = Math.floor(Math.random() * mealsCopy.length);
      randomMeals.push({ meal: mealsCopy.splice(randomIndex, 1)[0], noMeal: false });
    }
    setMeals(randomMeals);

    // Save generated meal plan with 'noMeal' field to Firestore
    daysOfWeek.forEach(async (day, index) => {
      const dayDocRef = doc(db, 'days', day);
      await setDoc(dayDocRef, { meal: randomMeals[index].meal, noMeal: randomMeals[index].noMeal }, { merge: true });
    });
  }, [availableMeals, daysOfWeek]);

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
  const redoMeal = async (dayIndex) => {
    try {
      const remainingMeals = availableMeals.filter(
        meal => !meals.some(m => m.meal === meal) || meals[dayIndex].meal === meal
      );
      if (remainingMeals.length === 0) {
        alert('No more unique meals available to assign.');
        return;
      }
      const randomIndex = Math.floor(Math.random() * remainingMeals.length);
      const newMeal = remainingMeals[randomIndex];
      const updatedMeals = [...meals];
      updatedMeals[dayIndex] = { meal: newMeal, noMeal: false };
      setMeals(updatedMeals);

      const dayDocRef = doc(db, 'days', daysOfWeek[dayIndex]);
      await setDoc(dayDocRef, { meal: newMeal, noMeal: false }, { merge: true });
      console.log(`Meal for ${daysOfWeek[dayIndex]} redone to "${newMeal}".`);
    } catch (error) {
      console.error('Error redoing meal:', error);
    }
  };

  // Function to toggle "No Meal" state and update Firestore
  const toggleNoMeal = async (dayIndex) => {
    const updatedMeals = [...meals];
    updatedMeals[dayIndex].noMeal = !updatedMeals[dayIndex].noMeal;
    setMeals(updatedMeals);

    const dayDocRef = doc(db, 'days', daysOfWeek[dayIndex]);
    await setDoc(dayDocRef, { noMeal: updatedMeals[dayIndex].noMeal }, { merge: true });
  };

  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/shopping-list" element={<ShoppingListPage meals={meals} />} />
          <Route
            path="/"
            element={
              <div className="container">
                <MealList
                  meals={meals} 
                  onRedo={redoMeal} 
                  generatePlan={generatePlan} 
                  toggleNoMeal={toggleNoMeal} 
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
