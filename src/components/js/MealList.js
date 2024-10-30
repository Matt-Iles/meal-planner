import MealItem from './MealItem';
import '../css/MealList.css';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase'; // Make sure this is the correct path to your Firebase config

const MealList = ({ meals, setMeals, onRedo, generatePlan, toggleNoMeal, availableMeals }) => {
  const daysOfWeek = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];

  const handleMealSelect = async (selectedMeal, dayIndex) => {
    const updatedMeals = meals.map((meal, index) => 
      index === dayIndex ? { ...meal, meal: selectedMeal } : meal
    );
    setMeals(updatedMeals);

    // Save the selected meal to Firestore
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
              onMealSelect={(selectedMeal) => handleMealSelect(selectedMeal, index)}
              toggleNoMeal={() => toggleNoMeal(index)}
              checkboxId={`check${index}`}
              availableMeals={availableMeals}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
