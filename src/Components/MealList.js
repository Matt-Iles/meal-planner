import React, { useEffect, useState } from 'react';
import MealItem from './MealItem';
import { db } from '../firebase'; // Ensure correct Firebase config
import { collection, getDocs } from 'firebase/firestore';
import './MealList.css'; // CSS for styling

const MealList = () => {
  const [meals, setMeals] = useState(Array(7).fill(null)); // Initialize with 7 nulls (one for each day)
  const [availableMeals, setAvailableMeals] = useState([]); // List of all available meals from Firebase
  const daysOfWeek = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

  // Fetch meals from Firebase when the component mounts
  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);

        // Get all available meals from Firebase
        const fetchedMeals = mealsSnapshot.docs.map(doc => doc.data().meal);
        setAvailableMeals(fetchedMeals);

        // Randomly assign initial meals for each day from available meals
        const initialMeals = [...fetchedMeals];
        const assignedMeals = Array(7).fill(null).map(() => {
          if (initialMeals.length > 0) {
            const randomIndex = Math.floor(Math.random() * initialMeals.length);
            return initialMeals.splice(randomIndex, 1)[0];
          }
          return null;
        });
        setMeals(assignedMeals);
      } catch (error) {
        console.error('Error fetching meals from Firebase:', error);
      }
    };

    fetchMeals();
  }, []);

  // Function to redo a meal for a specific day
  const redoMeal = (index) => {
    const currentMeals = [...meals];
    const remainingMeals = availableMeals.filter(meal => !currentMeals.includes(meal)); // Avoid duplicates

    if (remainingMeals.length > 0) {
      const randomIndex = Math.floor(Math.random() * remainingMeals.length);
      currentMeals[index] = remainingMeals[randomIndex]; // Assign a new random meal to that day
    } else {
      // If no remaining meals are available, keep the current meal
      console.log('No more meals to assign. Keeping the current meal.');
    }

    setMeals(currentMeals); // Update the meals list
  };

  return (
    <div className="mealList">
      <h2>Meal List:</h2>
      <table className="tableMeal">
        <thead>
          <tr>
            <th>Day</th>
            <th>Meal</th>
            <th></th>
            <th>No Meal</th>
          </tr>
        </thead>
        <tbody>
          {daysOfWeek.map((day, index) => (
            <MealItem
              key={index}
              day={day}
              meal={meals[index] || 'No Meal Planned'}
              onRedo={() => redoMeal(index)} // Call the redoMeal function
              checkboxId={`check${index}`}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
