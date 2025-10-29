// MealList.js
import MealItem from './MealItem';
import '../css/MealList.css';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const MealList = ({ meals, setMeals, onRedo, generatePlan, toggleNoMeal, availableMeals }) => {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleMealSelect = async (selectedMeal, dayIndex) => {
    const updatedMeals = meals.map((meal, index) =>
      index === dayIndex ? { ...meal, meal: selectedMeal } : meal
    );
    setMeals(updatedMeals);

    const day = daysOfWeek[dayIndex];
    const dayDocRef = doc(db, 'days', day);

    try {
      await setDoc(dayDocRef, { meal: selectedMeal }, { merge: true });
      console.log(`Meal for ${day} updated to "${selectedMeal}" in Firestore.`);
    } catch (error) {
      console.error('Error updating meal in Firestore:', error);
    }
  };

  return (
    <div className="mealList">
      <h2>Meal List:</h2>
      <button className="NewMealButton" onClick={() => generatePlan(availableMeals)}>Generate New Meal Plan</button>
      <table className="tableMeal">
        <thead>
          <tr>
            <th>Day</th>
            <th className="mealColumn">Meal</th>
            <th></th>
            <th>No Meal</th>
          </tr>
        </thead>
        <tbody>
          {daysOfWeek.map((day, index) => {
            // Get all selected meals except this row’s meal
            const pickedMeals = meals
              .map((m, i) => (i !== index ? m.meal : null))
              .filter((m) => m && m !== 'No Meal Planned');

            // Create a filtered meal list, keeping this row’s selection if needed
            const allowedMeals = [
              'No Meal Planned',
              ...availableMeals.filter(
                (m) =>
                  m === meals[index]?.meal || !pickedMeals.includes(m)
              )
            ];

            return (
              <MealItem
                key={index}
                day={day}
                meal={meals[index]?.meal || 'No Meal Planned'}
                noMeal={meals[index]?.noMeal || false}
                onRedo={() => onRedo(index)}
                onMealSelect={(selectedMeal) => handleMealSelect(selectedMeal, index)}
                toggleNoMeal={() => toggleNoMeal(index)}
                checkboxId={`check${index}`}
                availableMeals={allowedMeals}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
