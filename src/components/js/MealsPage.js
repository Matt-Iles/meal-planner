import React, { useEffect, useState } from 'react';
import { PEOPLE } from '../../constants';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import '../css/MealsPage.css'
import DeleteConfirmModal from './DeleteConfirmModal';

const MealsPage = () => {
  const [meals, setMeals] = useState([]);
  const [newMeal, setNewMeal] = useState('');
  const [newIngredients, setNewIngredients] = useState({});
  const [expandedMeals, setExpandedMeals] = useState({});
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, mealId: null, mealName: '' });

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);

        const mealsList = await Promise.all(
          mealsSnapshot.docs.map(async (docSnap) => {
            const data = docSnap.data();

            // Ensure notLikedBy exists in DB; if not, create defaults and write back
            let mealNotLikedBy = data.notLikedBy;
            if (!mealNotLikedBy) {
              mealNotLikedBy = PEOPLE.reduce((acc, person) => {
                acc[person] = false;
                return acc;
              }, {});
              // write default to firestore (merge so we don't overwrite other fields)
              await setDoc(doc(db, 'meals', docSnap.id), { notLikedBy: mealNotLikedBy }, { merge: true });
            }

            return {
              id: docSnap.id,
              ...data,
              notLikedBy: mealNotLikedBy
            };
          })
        );

        // Sort alphabetically by meal name
        mealsList.sort((a, b) => (a.meal || '').localeCompare(b.meal || ''));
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
        // create default notLikedBy object
        const defaultNotLikedBy = PEOPLE.reduce((acc, person) => {
          acc[person] = false;
          return acc;
        }, {});

        const docRef = await addDoc(collection(db, 'meals'), {
          meal: newMeal,
          ingredients: [],
          notLikedBy: defaultNotLikedBy
        });

        setMeals([...meals, { id: docRef.id, meal: newMeal, ingredients: [], notLikedBy: defaultNotLikedBy }]);
        setNewMeal('');
      } catch (error) {
        console.error('Error adding meal:', error);
      }
    }
  };

  // Update removeMeal to handle the modal
  const removeMeal = async (id) => {
    const mealToDelete = meals.find(meal => meal.id === id);
    setDeleteModal({ 
      isOpen: true, 
      mealId: id, 
      mealName: mealToDelete.meal 
    });
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteDoc(doc(db, 'meals', deleteModal.mealId));
      setMeals(meals.filter(meal => meal.id !== deleteModal.mealId));
      setDeleteModal({ isOpen: false, mealId: null, mealName: '' });
    } catch (error) {
      console.error('Error removing meal:', error);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, mealId: null, mealName: '' });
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

  const handleNotLikedByChange = async (mealId, person) => {
    try {
      const meal = meals.find(m => m.id === mealId);
      const updatedNotLikedBy = {
        ...meal.notLikedBy,
        [person]: !meal.notLikedBy[person]
      };

      // Update Firestore
      const mealDocRef = doc(db, 'meals', mealId);
      await setDoc(mealDocRef, { notLikedBy: updatedNotLikedBy }, { merge: true });

      // Update local state
      setMeals(meals.map(meal => 
        meal.id === mealId 
          ? { ...meal, notLikedBy: updatedNotLikedBy }
          : meal
      ));
    } catch (error) {
      console.error('Error updating not liked by:', error);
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

        <ul className="mealList">
        {meals.map((meal) => (
          <li key={meal.id} className="mealItem">
            <div className="mealItemHeader">
              <input
                className="mealPageInputTextbox"
                value={meal.meal || ''} // Fallback to an empty string
                onChange={(e) => handleMealEditChange(e, meal.id)}
                onBlur={() => editMeal(meal.id, meal.meal)}
              />
              <button className="deleteButtonList" onClick={() => removeMeal(meal.id)}>Delete</button>
              <button className="showButton" onClick={() => toggleDropdown(meal.id)}>
                {expandedMeals[meal.id] ? 'Hide Ingredients' : 'Show Ingredients'}
              </button>
            </div>

            {expandedMeals[meal.id] && (
              <div className="ingredientDropdown">
                <div className="notLikedBy-container">
                  <h4>Not Liked By:</h4>
                  <div className="notLikedBy-checkboxes">
                    {PEOPLE.map(person => (
                      <label key={person} className="notLikedBy-label">
                        <input
                          type="checkbox"
                          checked={meal.notLikedBy?.[person] || false}
                          onChange={() => handleNotLikedByChange(meal.id, person)}
                        />
                        <span>{person}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  value={newIngredients[meal.id] || ''}
                  onChange={(e) => handleIngredientChange(meal.id, e.target.value)}
                  placeholder="Add ingredient"
                  onKeyDown={(e) => e.key === 'Enter' && addIngredientToMeal(meal.id)}
                />
                <button className="addIngredientButtonList"onClick={() => addIngredientToMeal(meal.id)}>Add Ingredient</button>

                <ul className="ingredientList">
                  {meal.ingredients &&
                    meal.ingredients.map((ingredient, index) => (
                      <ul key={index} className="ingredientItem">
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

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        mealName={deleteModal.mealName}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
};

export default MealsPage;
