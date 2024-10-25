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
        const ingredientsList = ingredientsSnapshot.docs.map(doc => doc.data().name);

        // Fetch weekly meal plan from the 'days' collection
        const daysOfWeek = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
        const weekMeals = [];

        for (const day of daysOfWeek) {
          const dayDocRef = doc(db, 'days', day);
          const dayDocSnap = await getDoc(dayDocRef);
          if (dayDocSnap.exists()) {
            const dayData = dayDocSnap.data();
            if (!dayData.noMeal && dayData.meal) {
              weekMeals.push(dayData.meal); // Add the meal name to weekMeals if not marked as 'noMeal'
            }
          }
        }

        // Fetch all documents in the 'meals' collection and filter for relevant meals
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);

        const mealIngredients = [];
        mealsSnapshot.forEach(doc => {
          const mealData = doc.data();
          // Only add ingredients if this meal is in the week's meal list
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

        // Transform frequency map into an array for rendering
        const shoppingListArray = Object.entries(frequencyMap).map(([item, count]) => ({
          name: item,
          count,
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
            {item.name} {item.count > 1 && `*${item.count}`}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ShoppingListPage;
