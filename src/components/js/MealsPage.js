import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';

const MealsPage = () => {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');
  const [newIngredients, setNewIngredients] = useState({}); // To track ingredients for each meal

  // Fetch meals only once on component mount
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

  // Add a new meal to Firestore and update local state
  const addMeal = async () => {
    if (newMeal) {
      try {
        const docRef = await addDoc(collection(db, 'meals'), { meal: newMeal, ingredients: [] });
        setMeals([...meals, { id: docRef.id, meal: newMeal, ingredients: [] }]);
        setNewMeal(''); // Clear the input after adding
      } catch (error) {
        console.error('Error adding meal:', error);
      }
    }
  };

  // Remove a meal from Firestore and update local state
  const removeMeal = async (id) => {
    try {
      await deleteDoc(doc(db, 'meals', id));
      setMeals(meals.filter(meal => meal.id !== id)); // Update local state without re-fetching all meals
    } catch (error) {
      console.error('Error removing meal:', error);
    }
  };

  // Edit a meal's name and update local state without re-fetching all meals
  const editMeal = async (id, newName) => {
    try {
      await setDoc(doc(db, 'meals', id), { meal: newName }, { merge: true });
      setMeals(meals.map(meal => meal.id === id ? { ...meal, meal: newName } : meal));
    } catch (error) {
      console.error('Error editing meal:', error);
    }
  };

  // Handle meal name changes
  const handleMealEditChange = (e, id) => {
    const newName = e.target.value;
    const updatedMeals = meals.map(meal => meal.id === id ? { ...meal, meal: newName } : meal);
    setMeals(updatedMeals);
  };

  // Add an ingredient to a meal and update local state
  const addIngredientToMeal = async (mealId) => {
    const ingredient = newIngredients[mealId];

    if (ingredient) {
      try {
        const mealDocRef = doc(db, 'meals', mealId);
        const mealSnapshot = await getDoc(mealDocRef);
        const currentIngredients = mealSnapshot.data().ingredients || [];

        const updatedIngredients = [...currentIngredients, ingredient];
        await setDoc(mealDocRef, { ingredients: updatedIngredients }, { merge: true });

        setMeals(meals.map(meal => meal.id === mealId ? { ...meal, ingredients: updatedIngredients } : meal));
        setNewIngredients(prev => ({ ...prev, [mealId]: '' })); // Clear input after adding
      } catch (error) {
        console.error('Error adding ingredient:', error);
      }
    }
  };

  // Handle ingredient input change for each meal
  const handleIngredientChange = (mealId, value) => {
    setNewIngredients(prev => ({ ...prev, [mealId]: value }));
  };

  // Remove an ingredient from a meal and update local state
  const removeIngredientFromMeal = async (mealId, ingredientToRemove) => {
    try {
      const mealDocRef = doc(db, 'meals', mealId);
      const mealSnapshot = await getDoc(mealDocRef);
      const currentIngredients = mealSnapshot.data().ingredients || [];

      const updatedIngredients = currentIngredients.filter(ingredient => ingredient !== ingredientToRemove);
      await setDoc(mealDocRef, { ingredients: updatedIngredients }, { merge: true });

      setMeals(meals.map(meal => meal.id === mealId ? { ...meal, ingredients: updatedIngredients } : meal));
    } catch (error) {
      console.error('Error removing ingredient:', error);
    }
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
            <input 
              value={meal.meal} 
              onChange={(e) => handleMealEditChange(e, meal.id)} 
              onBlur={() => editMeal(meal.id, meal.meal)} // Save changes when input loses focus
            />
            <button onClick={() => removeMeal(meal.id)}>Delete</button>

            <div>
              <input 
                type="text" 
                value={newIngredients[meal.id] || ''} 
                onChange={(e) => handleIngredientChange(meal.id, e.target.value)} 
                placeholder="Add ingredient" 
              />
              <button onClick={() => addIngredientToMeal(meal.id)}>Add Ingredient</button>
              
              <ul>
                {meal.ingredients && meal.ingredients.map((ingredient, index) => (
                  <li key={index}>
                    {ingredient} 
                    <button onClick={() => removeIngredientFromMeal(meal.id, ingredient)}>Delete</button>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MealsPage;
