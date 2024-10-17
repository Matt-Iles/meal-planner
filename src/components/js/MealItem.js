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
        <input className="checkBoxEmpty" id={checkboxId} type="checkbox" />
      </td>
    </tr>
  );
};

export default MealItem;
