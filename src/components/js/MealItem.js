import React from 'react';
import '../css/MealItem.css';

const MealItem = ({ day, meal, onRedo, checkboxId }) => {
  return (
    <tr>
      <td className="windowListMeal">{day}-</td>
      <td>{meal || 'No Meal Planned'}</td>
      <td>
        <button className="redoButton" onClick={onRedo}>
          Redo
        </button>
      </td>
      <td>
        <label className="customCheckbox">
          <input className="checkBoxEmpty" id={checkboxId} type="checkbox" />
          <span className="checkmark"></span>
        </label>
      </td>
    </tr>
  );
};

export default MealItem;
