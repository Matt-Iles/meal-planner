import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from './components/js/Header';
import MealList from './components/js/MealList';
import IngredientsPage from './components/js/IngredientsPage';
import MealsPage from './components/js/MealsPage';
import ShoppingListPage from './components/js/ShoppingListPage';

import './App.css';

import { db } from './firebase';
import { collection, getDocs, setDoc, doc } from 'firebase/firestore';

const App = () => {
  const [meals, setMeals] = useState(Array(7).fill(null));
  const [ingredients, setIngredients] = useState([]);  // Updated this line
  const [availableMeals, setAvailableMeals] = useState([]);
  const [isMealsFetched, setIsMealsFetched] = useState(false); // Avoid re-fetching meals
  const [isIngredientsFetched, setIsIngredientsFetched] = useState(false); // Avoid re-fetching ingredients

  const daysOfWeek = [
    'Friday',
    'Saturday',
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
  ];

  const generatePlan = useCallback((mealList = availableMeals) => {
    if (mealList.length === 0) {
      console.warn('No meals available to generate a plan.');
      return;
    }
    const randomMeals = [];
    const mealsCopy = [...mealList];
    for (let i = 0; i < daysOfWeek.length; i++) {
      if (mealsCopy.length === 0) break;
      const randomIndex = Math.floor(Math.random() * mealsCopy.length);
      randomMeals.push(mealsCopy.splice(randomIndex, 1)[0]);
    }
    setMeals(randomMeals);
  }, [availableMeals, daysOfWeek.length]);

  const fetchMeals = useCallback(async () => {
    if (!isMealsFetched) {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const fetchedMeals = mealsSnapshot.docs.map(doc => doc.data().meal);
        setAvailableMeals(fetchedMeals);
        setIsMealsFetched(true); // Mark meals as fetched
        generatePlan(fetchedMeals); // Generate plan only after fetching
      } catch (error) {
        console.error('Error fetching meals from Firebase:', error);
      }
    }
  }, [generatePlan, isMealsFetched]);

  useEffect(() => {
    fetchMeals();
  }, [fetchMeals]);

  const fetchIngredients = useCallback(async () => {
    if (!isIngredientsFetched) {
      try {
        const ingredientsCollection = collection(db, 'ingredients');
        const ingredientsSnapshot = await getDocs(ingredientsCollection);
        const ingredientsList = ingredientsSnapshot.docs.map(doc => doc.data());
        setIngredients(ingredientsList);
        setIsIngredientsFetched(true); // Mark ingredients as fetched
      } catch (error) {
        console.error('Error fetching ingredients:', error);
      }
    }
  }, [isIngredientsFetched]);

  useEffect(() => {
    fetchIngredients();
  }, [fetchIngredients]);

  const redoMeal = async (dayIndex) => {
    try {
      const availableMeals = meals.filter(
        (meal) => !meals.includes(meal) || meals[dayIndex] === meal
      );
      if (availableMeals.length === 0) {
        alert('No more unique meals available to assign.');
        return;
      }
      const randomIndex = Math.floor(Math.random() * availableMeals.length);
      const newMeal = availableMeals[randomIndex];
      const updatedMeals = [...meals];
      updatedMeals[dayIndex] = newMeal;
      setMeals(updatedMeals);
      const dayDocRef = doc(db, 'days', daysOfWeek[dayIndex]);
      await setDoc(dayDocRef, { meal: newMeal }, { merge: true });
      console.log(`Meal for ${daysOfWeek[dayIndex]} redone to "${newMeal}".`);
    } catch (error) {
      console.error('Error redoing meal:', error);
    }
  };

  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/ingredients" element={<IngredientsPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/shopping-list" element={<ShoppingListPage />} />
          <Route
            path="/"
            element={
              <div className="container">
                <MealList meals={meals} onRedo={redoMeal} />
                <button onClick={() => { generatePlan(availableMeals); }}>
                  Generate New Meal Plan
                </button>
              </div>
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
