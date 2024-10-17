import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, setDoc, addDoc, deleteDoc, doc } from 'firebase/firestore';
import '../css/IngredientsPage.css'; // Create a CSS file for styling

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

  const editIngredient = async (id, newName) => {
    const ingredientDocRef = doc(db, 'ingredients', id);
    await setDoc(ingredientDocRef, { name: newName }, { merge: true });
    
    // Fetch updated ingredients
    const ingredientsSnapshot = await getDocs(collection(db, 'ingredients'));
    const updatedIngredients = ingredientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setIngredients(updatedIngredients);
  };

  const handleEditChange = (e, id) => {
    const updatedIngredients = ingredients.map(ingredient => 
      ingredient.id === id ? { ...ingredient, name: e.target.value } : ingredient
    );
    setIngredients(updatedIngredients);
    
    // Automatically save the change to Firestore
    editIngredient(id, e.target.value);
  };

  return (
    <div>
      <h1>Default Shopping List</h1>
      <input 
        type="text" 
        value={newIngredient} 
        onChange={(e) => setNewIngredient(e.target.value)} 
        placeholder="Add new item" 
      />
      <button onClick={addIngredient}>Add Item</button>
      <ul>
        {ingredients.map(ingredient => (
          <li key={ingredient.id}>
            <input 
              value={ingredient.name} 
              onChange={(e) => handleEditChange(e, ingredient.id)} 
            />
            <button onClick={() => removeIngredient(ingredient.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default IngredientsPage;
