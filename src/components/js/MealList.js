import MealItem from './MealItem';
import '../css/MealList.css';

const MealList = ({ meals, onRedo, generatePlan, toggleNoMeal, availableMeals }) => {
  const daysOfWeek = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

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
              meal={meals[index]?.meal || 'No Meal Planned'}
              noMeal={meals[index]?.noMeal || false}
              onRedo={() => onRedo(index)}
              toggleNoMeal={() => toggleNoMeal(index)}
              checkboxId={`check${index}`}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
