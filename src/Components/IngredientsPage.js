import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';

const IngredientsPage = () => {
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState('');

  useEffect(() => {
    const fetchIngredients = async () => {
      const ingredientsCollection = collection(db, 'ingredients');
      const ingredientsSnapshot = await getDocs(ingredientsCollection);
      const ingredientsData = ingredientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setIngredients(ingredientsData);
    };

    fetchIngredients();
  }, []);

  const addIngredient = async () => {
    if (newIngredient) {
      await addDoc(collection(db, 'ingredients'), { name: newIngredient });
      setNewIngredient('');
      
      // Refresh the ingredients list after adding a new ingredient
      const ingredientsSnapshot = await getDocs(collection(db, 'ingredients'));
      const ingredientsData = ingredientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setIngredients(ingredientsData);
    }
  };

  const removeIngredient = async (id) => {
    await deleteDoc(doc(db, 'ingredients', id));
    
    // Update local state by removing the deleted ingredient
    setIngredients(ingredients.filter(ingredient => ingredient.id !== id));
  };

  return (
    <div>
      <h1>Ingredients</h1>
      <input 
        type="text" 
        value={newIngredient} 
        onChange={(e) => setNewIngredient(e.target.value)} 
        placeholder="Add new ingredient" 
      />
      <button onClick={addIngredient}>Add Ingredient</button>
      <ul>
        {ingredients.map(ingredient => (
          <li key={ingredient.id}>
            {ingredient.name} <button onClick={() => removeIngredient(ingredient.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default IngredientsPage;
