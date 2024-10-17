import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs } from 'firebase/firestore';

const ShoppingListPage = () => {
  const [shoppingList, setShoppingList] = useState([]);

  useEffect(() => {
    const fetchShoppingList = async () => {
      try {
        // Fetch ingredients from the ingredients collection
        const ingredientsCollection = collection(db, 'ingredients');
        const ingredientsSnapshot = await getDocs(ingredientsCollection);
        const ingredientsList = ingredientsSnapshot.docs.map(doc => doc.data().name); // Assuming each document has a name field

        // Fetch meals from the meals collection
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const mealsList = mealsSnapshot.docs.map(doc => doc.data()); // Get meal data

        // Combine ingredients from meals (flatten the arrays) and ingredients collection
        const mealIngredientsList = mealsList.flatMap(meal => meal.ingredients || []); // Extract ingredients from meals
        const combinedShoppingList = [...ingredientsList, ...mealIngredientsList]; // Combine lists

        // Create a frequency map for items
        const frequencyMap = combinedShoppingList.reduce((acc, item) => {
          acc[item] = (acc[item] || 0) + 1; // Count occurrences of each item
          return acc;
        }, {});

        // Transform frequency map into an array for rendering
        const shoppingListArray = Object.entries(frequencyMap).map(([item, count]) => ({
          name: item,
          count
        }));

        setShoppingList(shoppingListArray);
      } catch (error) {
        console.error('Error fetching shopping list:', error);
      }
    };

    fetchShoppingList();
  }, []);

  return (
    <div>
      <h1>Shopping List</h1>
      <ul>
        {shoppingList.map((item, index) => (
          <li key={index}>
            {item.name} {item.count > 1 && `*${item.count}`} {/* Show count if greater than 1 */}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ShoppingListPage;
