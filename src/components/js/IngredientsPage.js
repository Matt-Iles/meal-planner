import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc } from 'firebase/firestore';
import "../css/IngredientsPage.css";

const IngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState('');

  // Fetch ingredients only once when the component mounts
  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const ingredientsCollection = collection(db, 'ingredients');
        const ingredientsSnapshot = await getDocs(ingredientsCollection);
        const ingredientsList = ingredientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
          .sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically
        setIngredients(ingredientsList);
      } catch (error) {
        console.error('Error fetching ingredients:', error);
      }
    };

    fetchIngredients();
  }, []);

  // Add a new ingredient to Firestore and update the local state
  const addIngredient = async () => {
    if (newIngredient) {
      try {
        const docRef = await addDoc(collection(db, 'ingredients'), { name: newIngredient });
        const updatedIngredients = [...ingredients, { id: docRef.id, name: newIngredient }]
          .sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically
        setIngredients(updatedIngredients);
        setNewIngredient(''); // Clear input after adding
      } catch (error) {
        console.error('Error adding ingredient:', error);
      }
    }
  };

  // Remove an ingredient from Firestore and update the local state
  const removeIngredient = async (id) => {
    try {
      await deleteDoc(doc(db, 'ingredients', id));
      setIngredients(ingredients.filter(ingredient => ingredient.id !== id)
        .sort((a, b) => a.name.localeCompare(b.name))); // Sort alphabetically after removing
    } catch (error) {
      console.error('Error removing ingredient:', error);
    }
  };

  // Edit an ingredient's name and update local state
  const editIngredient = async (id, newName) => {
    try {
      await setDoc(doc(db, 'ingredients', id), { name: newName }, { merge: true });
      const updatedIngredients = ingredients.map(ingredient =>
        ingredient.id === id ? { ...ingredient, name: newName } : ingredient
      ).sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically after editing
      setIngredients(updatedIngredients);
    } catch (error) {
      console.error('Error editing ingredient:', error);
    }
  };

  // Handle input changes for ingredient editing
  const handleIngredientEditChange = (e, id) => {
    const newName = e.target.value;
    setIngredients(ingredients.map(ingredient =>
      ingredient.id === id ? { ...ingredient, name: newName } : ingredient
    ).sort((a, b) => a.name.localeCompare(b.name))); // Sort alphabetically on each change
  };

  const isDuplicateIngredient = (name, currentId = null) => {
    return ingredients.some(ingredient => 
      ingredient.name.toLowerCase() === name.toLowerCase() && ingredient.id !== currentId
    );
  };

  return (
    <div className="container-ingredients">
      <header className="ingredientsPageHeader">
        <h1>Ingredients</h1>
        <span className="ingredients-count">({ingredients.length} ingredients)</span>
        <div className="input-container">
        <input 
          type="text" 
          value={newIngredient} 
          onChange={(e) => setNewIngredient(e.target.value)} 
          className={`ingredient-input ${isDuplicateIngredient(newIngredient) ? 'highlight-duplicate' : ''}`} // Add conditional class
          placeholder="Add new ingredient" 
          onKeyDown={(e) => e.key === 'Enter' && addIngredient()} // Handle Enter key press
        />  
        {isDuplicateIngredient(newIngredient) && (
          <span className="warning-text">This ingredient already exists!</span>
        )}
        </div>
        <button className="headerAddIngredientButton" onClick={addIngredient}>Add Ingredient</button>

        <ul className="ingredientPage-list">
        {ingredients.map(ingredient => (
          <li key={ingredient.id}>
            <input 
              value={ingredient.name} 
              onChange={(e) => handleIngredientEditChange(e, ingredient.id)} 
              onBlur={() => editIngredient(ingredient.id, ingredient.name)} // Save changes on blur
              className={`ingredient-input ${isDuplicateIngredient(ingredient.name, ingredient.id) ? 'highlight-duplicate' : ''}`} // Add conditional class
            />
            <button className="deleteButtonList" onClick={() => removeIngredient(ingredient.id)}>Delete</button>
          </li>
        ))}
      </ul>
      </header>

      
    </div>
  );
};

export default IngredientsPage;
