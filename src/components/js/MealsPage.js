import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import '../css/MealsPage.css'

const MealsPage = () => {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');
  const [newIngredients, setNewIngredients] = useState({});
  const [expandedMeals, setExpandedMeals] = useState({});

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const mealsList = mealsSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .sort((a, b) => a.meal.localeCompare(b.meal)); // Sort alphabetically
        setMeals(mealsList);
      } catch (error) {
        console.error('Error fetching meals:', error);
      }
    };
    
    fetchMeals();
  }, []);

  const addMeal = async () => {
    if (newMeal) {
      try {
        const docRef = await addDoc(collection(db, 'meals'), { meal: newMeal, ingredients: [] });
        setMeals([...meals, { id: docRef.id, meal: newMeal, ingredients: [] }]);
        setNewMeal('');
      } catch (error) {
        console.error('Error adding meal:', error);
      }
    }
  };

  const removeMeal = async (id) => {
    try {
      await deleteDoc(doc(db, 'meals', id));
      setMeals(meals.filter(meal => meal.id !== id));
    } catch (error) {
      console.error('Error removing meal:', error);
    }
  };

  const editMeal = async (id, newName) => {
    try {
      await setDoc(doc(db, 'meals', id), { meal: newName }, { merge: true });
      setMeals(meals.map(meal => meal.id === id ? { ...meal, meal: newName } : meal));
    } catch (error) {
      console.error('Error editing meal:', error);
    }
  };

  const handleMealEditChange = (e, id) => {
    const newName = e.target.value;
    setMeals(meals.map(meal => meal.id === id ? { ...meal, meal: newName } : meal));
  };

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
        setNewIngredients(prev => ({ ...prev, [mealId]: '' }));
      } catch (error) {
        console.error('Error adding ingredient:', error);
      }
    }
  };

  const handleIngredientChange = (mealId, value) => {
    setNewIngredients(prev => ({ ...prev, [mealId]: value }));
  };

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

  const toggleDropdown = (mealId) => {
    setExpandedMeals(prev => ({ ...prev, [mealId]: !prev[mealId] }));
  };

  const handleInputAutoResize = (e) => {
    if (e.target) {
      e.target.style.height = "auto"; // Reset height to auto
      e.target.style.height = `${e.target.scrollHeight}px`; // Adjust height based on content
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Meals Page</h1>
        <div>
          <span className="meal-count">({meals.length} meals)</span>
        </div>
        
        <input
          type="text"
          value={newMeal}
          onChange={(e) => setNewMeal(e.target.value)}
          placeholder="Add new meal"
          onKeyDown={(e) => e.key === 'Enter' && addMeal()}
        />
        <button className="AddMealHeader" onClick={addMeal}>Add Meal</button>

        <ul className="meal-list">
        {meals.map((meal) => (
          <li key={meal.id} className="meal-item">
            <div className="meal-item-header">
              <input
                className="meal-page-input-textbox"
                value={meal.meal || ''} // Fallback to an empty string
                onChange={(e) => handleMealEditChange(e, meal.id)}
                onBlur={() => editMeal(meal.id, meal.meal)}
                onInput={handleInputAutoResize}
              />
              <button className="deleteButtonList" onClick={() => removeMeal(meal.id)}>Delete</button>
              <button className="showButton" onClick={() => toggleDropdown(meal.id)}>
                {expandedMeals[meal.id] ? 'Hide Ingredients' : 'Show Ingredients'}
              </button>
            </div>

            {expandedMeals[meal.id] && (
              <div className="ingredient-dropdown">
                <input
                  type="text"
                  value={newIngredients[meal.id] || ''}
                  onChange={(e) => handleIngredientChange(meal.id, e.target.value)}
                  placeholder="Add ingredient"
                  onKeyDown={(e) => e.key === 'Enter' && addIngredientToMeal(meal.id)}
                />
                <button className="addIngredientButtonList"onClick={() => addIngredientToMeal(meal.id)}>Add Ingredient</button>

                <ul className="ingredient-list">
                  {meal.ingredients &&
                    meal.ingredients.map((ingredient, index) => (
                      <ul key={index} className="ingredient-item">
                        {ingredient}
                        <button className="deleteButtonList" onClick={() => removeIngredientFromMeal(meal.id, ingredient)}>Delete</button>
                      </ul>
                    ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
      </header>

      
    </div>
  );
};

export default MealsPage;
