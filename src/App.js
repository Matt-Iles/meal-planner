import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import MealList from './components/MealList';


import IngredientsPage from './components/IngredientsPage';
import MealsPage from './components/MealsPage'; // Create this component
import ShoppingListPage from './components/ShoppingListPage'; // Create this component

import './App.css'; // Global styles

import { db } from './firebase';
import {
  collection,
  getDocs,
  setDoc,
  addDoc,
  doc,
  getDoc,
} from 'firebase/firestore';

const App = () => {
  const [meals, setMeals] = useState(Array(7).fill(null)); // Initialize with 7 nulls for each day
  const [ingredients, setIngredients] = useState([]);
  const [availableMeals, setAvailableMeals] = useState([]); // List of all available meals from Firebase

  const daysOfWeek = [
    'Friday',
    'Saturday',
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
  ];

  /**
   * Fetch existing meals from Firestore 'days' collection on component mount.
   */
  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);

        // Get all available meals from Firebase
        const fetchedMeals = mealsSnapshot.docs.map(doc => doc.data().meal);
        setAvailableMeals(fetchedMeals);

        // Initialize the meal list with random meals for each day
        generatePlan(fetchedMeals); // Generate the initial plan
      } catch (error) {
        console.error('Error fetching meals from Firebase:', error);
      }
    };

    fetchMeals();
  }, []);

  /**
   * Fetch ingredients from Firebase Firestore.
   */
  const fetchIngredients = async () => {
    try {
      const ingredientsCollection = collection(db, 'ingredients');
      const ingredientsSnapshot = await getDocs(ingredientsCollection);
      
      // Log the snapshot to check if documents are being retrieved
      console.log('Ingredients snapshot:', ingredientsSnapshot);
  
      const ingredientsList = ingredientsSnapshot.docs.map(doc => {
        return doc.data();
      });
  
      setIngredients(ingredientsList);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
    }
  };

  useEffect(() => {
    fetchIngredients(); // Fetch ingredients when component mounts
  }, []);

  /**
   * Redo a meal for a specific day by selecting a new random meal.
   * @param {number} dayIndex - Index of the day to redo (0 for Friday, 6 for Thursday).
   */
  const redoMeal = async (dayIndex) => {
    try {
      // Filter out already assigned meals, allowing the current meal to be reselected
      const availableMeals = meals.filter(
        (meal) => !meals.includes(meal) || meals[dayIndex] === meal
      );

      if (availableMeals.length === 0) {
        alert('No more unique meals available to assign.');
        return;
      }

      // Select a random meal from availableMeals
      const randomIndex = Math.floor(Math.random() * availableMeals.length);
      const newMeal = availableMeals[randomIndex];

      // Update local state
      const updatedMeals = [...meals];
      updatedMeals[dayIndex] = newMeal;
      setMeals(updatedMeals);

      // Update Firestore
      const dayDocRef = doc(db, 'days', daysOfWeek[dayIndex]);
      await setDoc(dayDocRef, { meal: newMeal }, { merge: true });

      console.log(`Meal for ${daysOfWeek[dayIndex]} redone to "${newMeal}".`);
    } catch (error) {
      console.error('Error redoing meal:', error);
    }
  };

  const generatePlan = (mealList = availableMeals) => {
    if (mealList.length === 0) {
      console.warn('No meals available to generate a plan.');
      return;
    }
    
    
    const randomMeals = [];
    const mealsCopy = [...mealList]; // Make a copy of the available meals
    // Loop through each day of the week
    for (let i = 0; i < daysOfWeek.length; i++) {
      if (mealsCopy.length === 0) break; // Prevent duplication if we run out of meals
      const randomIndex = Math.floor(Math.random() * mealsCopy.length);
      randomMeals.push(mealsCopy.splice(randomIndex, 1)[0]); // Select and remove the meal from the array
    }
  
    // Update the meals state
    setMeals(randomMeals);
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
                <button onClick={() => { generatePlan(availableMeals);  }}>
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