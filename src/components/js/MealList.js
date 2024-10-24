import React, { useEffect, useState } from 'react';
import MealItem from './MealItem';
import '../css/MealList.css';

const MealList = ({ meals, onRedo, generatePlan, availableMeals }) => {
  const daysOfWeek = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

  // Fetch meals from Firebase when the component mounts
  useEffect(() => {
    if (availableMeals.length > 0) {
      // Call generatePlan on component mount
      generatePlan(availableMeals);
    }
  }, [availableMeals, generatePlan]);

  return (
    <div className="mealList">
      <h2>Meal List:</h2>
      <button onClick={() => generatePlan(availableMeals)}>Generate New Meal Plan</button>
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
              onRedo={() => onRedo(index)} // Call the onRedo function
              checkboxId={`check${index}`}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
