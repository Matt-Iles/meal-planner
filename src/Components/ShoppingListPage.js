import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore'; // Use getDoc instead of getDocs

const ShoppingListPage = () => {
  const [shoppingList, setShoppingList] = useState([]);

  useEffect(() => {
    const fetchShoppingList = async () => {
      try {
        const shoppingListDocRef = doc(db, 'defaultShoppingList', 'WbN6Y474KtuqNIS8bpTD'); // Replace with the actual document ID
        const shoppingListDocSnap = await getDoc(shoppingListDocRef);

        if (shoppingListDocSnap.exists()) {
          const shoppingListData = shoppingListDocSnap.data();
          setShoppingList(shoppingListData.Items || []); // Get the 'Items' array field
        } else {
          console.error('No shopping list document found!');
        }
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
          <li key={index}>{item}</li> // Assuming each item is just a string in the array
        ))}
      </ul>
    </div>
  );
};

export default ShoppingListPage;
