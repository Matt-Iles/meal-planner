import React from 'react';
import '../css/MealItem.css';

const MealItem = ({ day, meal, noMeal, onRedo, onMealSelect, toggleNoMeal, checkboxId, availableMeals }) => {
  const handleMealChange = (event) => {
    const selectedMeal = event.target.value;
    onMealSelect(selectedMeal); // Call the function to update meal selection
  };

  return (
    <tr>
      <td className="windowListMeal">{day} -</td>
      <td>
        <select value={meal} onChange={handleMealChange}>
          <option value="No Meal Planned">No Meal Planned</option>
          {availableMeals.map((availableMeal, index) => (
            <option key={index} value={availableMeal}>
              {availableMeal}
            </option>
          ))}
        </select>
      </td>
      <td>
        <button className="redoButton" onClick={onRedo}>
          Redo
        </button>
      </td>
      <td>
        <label className="customCheckbox">
          <input
            className="checkBoxEmpty"
            id={checkboxId}
            type="checkbox"
            checked={noMeal}
            onChange={toggleNoMeal}
          />
          <span className="checkmark"></span>
        </label>
      </td>
    </tr>
  );
};

export default MealItem;
