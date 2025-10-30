import React, { useEffect, useState } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

const ShoppingListPage = () => {
  const [shoppingList, setShoppingList] = useState([]);

  useEffect(() => {
    const fetchShoppingList = async () => {
      try {
        // Fetch general ingredients from the ingredients collection
        const ingredientsCollection = collection(db, 'ingredients');
        const ingredientsSnapshot = await getDocs(ingredientsCollection);
        const ingredientsList = ingredientsSnapshot.docs.map(d => d.data().name);

        // Fetch weekly meal plan from the 'days' collection
        const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        const dayDocRefs = daysOfWeek.map(day => doc(db, 'days', day));
        const dayDocSnaps = await Promise.all(dayDocRefs.map(ref => getDoc(ref)));

        const weekMeals = dayDocSnaps
          .map((snap, index) => ({ data: snap.data(), day: daysOfWeek[index] }))
          .filter(({ data }) => data && !data.noMeal && data.meal)
          .map(({ data }) => data.meal);


        // Fetch all documents in the 'meals' collection and filter for relevant meals
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);

        const mealIngredients = [];
        mealsSnapshot.forEach(mealDoc => {
          const mealData = mealDoc.data();
          if (weekMeals.includes(mealData.meal) && mealData.ingredients) {
            mealIngredients.push(...mealData.ingredients);
          }
        });

        // Combine the fetched meal ingredients with the general ingredients list
        const combinedShoppingList = [...ingredientsList, ...mealIngredients];

        // Create a frequency map for items
        const frequencyMap = combinedShoppingList.reduce((acc, item) => {
          acc[item] = (acc[item] || 0) + 1;
          return acc;
        }, {});

        // Transform frequency map into an array for rendering and sort alphabetically
        const shoppingListArray = Object.entries(frequencyMap)
          .map(([item, count]) => ({ name: item, count }))
          .sort((a, b) => a.name.localeCompare(b.name)); // Sort alphabetically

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
            {item.name} {item.count > 1 && `*${item.count}`}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ShoppingListPage;
