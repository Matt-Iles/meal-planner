import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';

const MealsPage = () => {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');

  // Fetch meals from Firestore on component mount
  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const mealsList = mealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMeals(mealsList);
      } catch (error) {
        console.error('Error fetching meals:', error);
      }
    };

    fetchMeals();
  }, []);

  // Add a new meal to Firestore
  const addMeal = async () => {
    if (newMeal) {
      await addDoc(collection(db, 'meals'), { meal: newMeal });
      setNewMeal('');

      // Fetch the updated meal list after adding
      const mealsSnapshot = await getDocs(collection(db, 'meals'));
      const updatedMeals = mealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMeals(updatedMeals);
    }
  };

  // Remove a meal from Firestore
  const removeMeal = async (id) => {
    await deleteDoc(doc(db, 'meals', id));

    // Update local state by removing the deleted meal
    setMeals(meals.filter(meal => meal.id !== id));
  };

  return (
    <div>
      <h1>Meals List</h1>
      <input 
        type="text" 
        value={newMeal} 
        onChange={(e) => setNewMeal(e.target.value)} 
        placeholder="Add new meal" 
      />
      <button onClick={addMeal}>Add Meal</button>
      <ul>
        {meals.map(meal => (
          <li key={meal.id}>
            {meal.meal} 
            <button onClick={() => removeMeal(meal.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MealsPage;
