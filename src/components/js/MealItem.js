import React from 'react';
import Select from 'react-select';
import '../css/MealItem.css';

const MealItem = ({
  day,
  meal,
  noMeal,
  onRedo,
  onMealSelect,
  toggleNoMeal,
  checkboxId,
  availableMeals,
}) => {
  const mealOptions = [
    { value: 'No Meal Planned', label: 'No Meal Planned' },
    ...availableMeals
      .slice()
      .sort((a, b) => a.localeCompare(b))
      .map((m) => ({ value: m, label: m })),
  ];  

  const customStyles = {
    control: (provided) => ({
      ...provided,
      minHeight: '40px',
      height: 'auto',
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      fontSize: '14px',
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: '2px 8px',
    }),
    menu: (provided) => ({
      ...provided,
      wordWrap: 'break-word',
      zIndex: 10,
    }),
    option: (provided) => ({
      ...provided,
      whiteSpace: 'normal',
      wordWrap: 'break-word',
    }),
    singleValue: (provided) => ({
      ...provided,
      whiteSpace: 'normal',
    }),
  };

  return (
    <tr>
      <td className="windowListMeal">{day} -</td>
      <td className="mealColumn">
        <Select
          value={mealOptions.find((opt) => opt.value === meal)}
          onChange={(option) => onMealSelect(option.value)}
          options={mealOptions}
          styles={customStyles}
          className="mealSelect"
          classNamePrefix="select"
        />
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
