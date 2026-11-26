import React, { useEffect, useState, useRef } from 'react';
import { db } from '../../firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import '../css/ShoppingListPage.css';

const ShoppingListPage = () => {
  const [shoppingList, setShoppingList] = useState([]);
  const [copied, setCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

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

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const copyAllToClipboard = async () => {
    if (!shoppingList || shoppingList.length === 0) return;

    const lines = shoppingList.map(item =>
      item.count && item.count > 1 ? `${item.name} (${item.count})` : item.name
    ).join('\n');

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        // Preferred modern API
        await navigator.clipboard.writeText(lines);
      } else {
        // Fallback for older browsers / iOS Safari: use a temporary textarea and execCommand
        const ta = document.createElement('textarea');
        ta.value = lines;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        // iOS requires setSelectionRange
        ta.setSelectionRange(0, ta.value.length);
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      setCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  return (
    <main className="shoppingPage">
      <div className="shoppingListToolbar">
        <div>
          <h1 className="shoppingListHeading">Shopping List</h1>
          <p className="shoppingListDescription">Everything you need for this week.</p>
        </div>
        <button
          className="copyButton"
          onClick={copyAllToClipboard}
          aria-label="Copy shopping list"
        >
          {copied ? 'Copied!' : 'Copy All'}
        </button>
      </div>

      {shoppingList.length > 0 ? (
        <ul className="shoppingListItems">
          {shoppingList.map((item, index) => (
            <li key={index} className="shoppingListItem">
              <span>{item.name}</span>
              {item.count > 1 && <span className="shoppingItemCount">×{item.count}</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="shoppingListEmpty">Your shopping list is empty.</p>
      )}
    </main>
  );
};

export default ShoppingListPage;
