import React from 'react';
import Select from 'react-select';
import { BiRefresh } from 'react-icons/bi'; // Add this import
import '../css/MealItem.css';

const MealItem = ({
  day,
  meal,
  onRedo,
  onMealSelect,
  availableMeals,
  attendance,
  onAttendanceChange
  }) => {

  const people = ['Matt', 'Abbie', 'Mum', 'Dad'];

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
      <td className="windowListMeal">{day} -</td>
      <td className="mealItemColumn">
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
          <BiRefresh size={20} />
        </button>
      </td>
      <td className="mealItemPersonColumn">
        <div className="attendance-checkboxes">
          {people.map(person => (
            <label key={person} className="attendance-label">
              <input
                type="checkbox"
                checked={!attendance[person]}
                onChange={() => onAttendanceChange(day, person)}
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
