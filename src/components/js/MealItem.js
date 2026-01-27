import React from 'react';
import { PEOPLE } from '../../constants';
import Select from 'react-select';
import { BiRefresh } from 'react-icons/bi';
import '../css/MealItem.css';

// Ensure you accept availableMeals as array of strings (we pass names from MealList)
const MealItem = ({
  day,
  meal,
  onRedo,
  onMealSelect,
  availableMeals = [],
  attendance,
  onAttendanceChange
}) => {

  // Build options defensively and remove duplicates (ensure single "No Meal Planned")
  const seen = new Set();
  const mealOptions = [];

  // always include the "No Meal Planned" option first
  mealOptions.push({ value: 'No Meal Planned', label: 'No Meal Planned' });
  seen.add('No Meal Planned');

  (availableMeals || []).forEach(m => {
    const name = (typeof m === 'string') ? m : (m.name || m.meal || '');
    if (!name) return;
    if (seen.has(name)) return; // skip duplicates
    seen.add(name);
    mealOptions.push({ value: name, label: name });
  });

  const customStyles = {
    control: (provided) => ({
      ...provided,
      minHeight: '40px',
      height: 'auto',
      wordWrap: 'break-word',
      fontSize: '14px',
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: '2px 2px',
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
      <td className="windowListMeal">{day}</td>
      <td className="mealItemColumn">
        <Select
          value={mealOptions.find((opt) => opt.value === meal) || null}
          onChange={(option) => onMealSelect(option ? option.value : 'No Meal Planned')}
          options={mealOptions}
          styles={customStyles}
          className="mealSelect"
          classNamePrefix="select"
          isSearchable
        />
      </td>
      <td>
        <button className="redoButton" onClick={onRedo} aria-label={`Redo ${day}`}>
          <BiRefresh size={20} />
        </button>
      </td>
      <td className="mealItemPersonColumn">
        <div className="attendance-checkboxes">
          {PEOPLE.map(person => (
            <label key={person} className="attendance-label">
              <input
                type="checkbox"
                checked={!attendance?.[person]}
                onChange={() => {
                  onAttendanceChange(person);
                }}
              />
              <span>{person}</span>
            </label>
          ))}
        </div>
      </td>
    </tr>
  );
};

export default MealItem;
