import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';

const MealsPage = () => {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');
  const [newIngredients, setNewIngredients] = useState({}); // Object to store ingredient inputs for each meal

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
      await addDoc(collection(db, 'meals'), { meal: newMeal, ingredients: [] });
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

  const editMeal = async (id, newName) => {
    const mealDocRef = doc(db, 'meals', id);
    await setDoc(mealDocRef, { meal: newName }, { merge: true });

    // Fetch the updated meal list after editing
    const mealsSnapshot = await getDocs(collection(db, 'meals'));
    const updatedMeals = mealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setMeals(updatedMeals);
  };

  const handleMealEditChange = (e, id) => {
    const newName = e.target.value;
    const updatedMeals = meals.map(meal => 
      meal.id === id ? { ...meal, meal: newName } : meal
    );
    setMeals(updatedMeals);

    // Automatically save the change
    editMeal(id, newName);
  };

  // Add ingredient to a specific meal
  const addIngredientToMeal = async (mealId) => {
    const ingredient = newIngredients[mealId]; // Get the specific ingredient for the meal

    if (ingredient) {
      const mealDocRef = doc(db, 'meals', mealId);

      // Fetch the current ingredients for the meal
      const mealSnapshot = await getDoc(mealDocRef);
      const currentIngredients = mealSnapshot.data().ingredients || [];

      // Add new ingredient to the meal's ingredients array
      await setDoc(mealDocRef, { ingredients: [...currentIngredients, ingredient] }, { merge: true });

      // Clear the input field for this meal
      setNewIngredients(prevState => ({ ...prevState, [mealId]: '' }));

      // Fetch the updated meal list after adding the ingredient
      const mealsSnapshot = await getDocs(collection(db, 'meals'));
      const updatedMeals = mealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMeals(updatedMeals);
    }
  };

  const handleIngredientChange = (mealId, value) => {
    // Update the specific meal's ingredient input
    setNewIngredients(prevState => ({ ...prevState, [mealId]: value }));
  };

  // Remove an ingredient from a specific meal
  const removeIngredientFromMeal = async (mealId, ingredientToRemove) => {
    const mealDocRef = doc(db, 'meals', mealId);

    // Fetch the current ingredients for the meal
    const mealSnapshot = await getDoc(mealDocRef);
    const currentIngredients = mealSnapshot.data().ingredients || [];

    // Filter out the ingredient to remove
    const updatedIngredients = currentIngredients.filter(ingredient => ingredient !== ingredientToRemove);

    // Update the Firestore document
    await setDoc(mealDocRef, { ingredients: updatedIngredients }, { merge: true });

    // Fetch the updated meal list after removing the ingredient
    const mealsSnapshot = await getDocs(collection(db, 'meals'));
    const updatedMeals = mealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setMeals(updatedMeals);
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
            />
            <button onClick={() => removeMeal(meal.id)}>Delete</button>
            
            <div>
              <input 
                type="text" 
                value={newIngredients[meal.id] || ''} // Use the meal-specific input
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
