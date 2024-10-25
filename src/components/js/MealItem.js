import React from 'react';
import '../css/MealItem.css';

const MealItem = ({ day, meal, noMeal, onRedo, toggleNoMeal, checkboxId }) => {
  return (
    <tr>
      <td className="windowListMeal">{day}-</td>
      <td>{meal}</td> {/* Only render the meal string */}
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
            checked={noMeal} // Bind to the individual noMeal state
            onChange={toggleNoMeal} // Toggle handler for the checkbox
          />
          <span className="checkmark"></span>
        </label>
      </td>
    </tr>
  );
};

export default MealItem;
