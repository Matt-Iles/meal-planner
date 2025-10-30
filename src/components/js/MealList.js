import React, { useEffect, useState, useMemo } from 'react';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase';
import { PEOPLE } from '../../constants';
import MealItem from './MealItem';
import '../css/MealList.css';

// helper to normalize meal objects to { name, notLikedBy }
const normalizeMeals = (list) => {
  return (list || []).map(item => {
    if (typeof item === 'string') return { name: item, notLikedBy: {} };
    // handle different shapes
    return { name: item.meal || item.name || '', notLikedBy: item.notLikedBy || {} };
  });
};

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const MealList = ({ meals, setMeals, onRedo, generatePlan, availableMeals }) => {
  const [fullMealData, setFullMealData] = useState([]);
  
  // Load full meal data including notLikedBy information
  useEffect(() => {
    const loadMealData = async () => {
      try {
        const mealsCollection = collection(db, 'meals');
        const mealsSnapshot = await getDocs(mealsCollection);
        const mealsData = mealsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setFullMealData(mealsData);
      } catch (error) {
        console.error('Error loading meal data:', error);
      }
    };
    loadMealData();
  }, []);

  // Add state for attendance (keep this here so buildAllowedMealsByDay can use it)
  const [attendance, setAttendance] = useState(() => {
    const initial = {};
    daysOfWeek.forEach(day => {
      initial[day] = {
        Matt: true,
        Abbie: true,
        Mum: true,
        Dad: true
      };
    });
    return initial;
  });

  // memoize allowedMealsByDay so it updates when attendance or available meals change
  const allowedMealsByDay = useMemo(() => {
    return daysOfWeek.map(day => {
      // Get list of absent people for this day
      const absentPeople = Object.entries(attendance[day] || {})
        .filter(([_, isPresent]) => !isPresent)
        .map(([person]) => person);

      // Filter meals that are not liked by absent people
      const allowedMeals = fullMealData
        .filter(meal => {
          // Skip meals that are disliked by any absent person
          const isAllowed = !absentPeople.some(person => 
            meal.notLikedBy && meal.notLikedBy[person]
          );
          return isAllowed;
        })
        .map(meal => meal.meal); // Get meal names

      return ['No Meal Planned', ...allowedMeals];
    });
  }, [attendance, fullMealData]);

  // Load attendance data on component mount
  useEffect(() => {
    const loadAttendance = async () => {
      const newAttendance = {};
      
      for (const day of daysOfWeek) {
        const dayDoc = await getDoc(doc(db, 'days', day));
        if (dayDoc.exists() && dayDoc.data().attendance) {
          newAttendance[day] = dayDoc.data().attendance;
        } else {
          // Set default values if no data exists
          newAttendance[day] = {
            Matt: true,
            Abbie: true,
            Mum: true,
            Dad: true
          };
        }
      }
      setAttendance(newAttendance);
    };

    loadAttendance();
  }, []); // Empty dependency array means this runs once on mount

  const handleAttendanceChange = async (day, person) => {
    try {
      // Create new attendance state
      const newAttendance = {
        ...attendance,
        [day]: {
          ...attendance[day],
          [person]: !attendance[day][person]
        }
      };

      // Update local state first
      setAttendance(newAttendance);
      console.log('Updated attendance state:', newAttendance[day]); // Debug log

      // Update Firestore
      const dayDocRef = doc(db, 'days', day);
      await setDoc(dayDocRef, {
        attendance: newAttendance[day]
      }, { merge: true });

      console.log('Updated Firestore successfully'); // Debug log
    } catch (error) {
      console.error('Error updating attendance:', error);
      // Revert local state if DB update fails
      setAttendance(attendance);
    }
  };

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

  // generate uses allowedMealsByDay
  const handleGenerate = () => generatePlan(allowedMealsByDay);

  return (
    <div className="mealList">
      <h2>Meal List:</h2>
      <button className="NewMealButton" onClick={handleGenerate}>
        Generate New Meal Plan
      </button>
      <table className="tableMeal">
        <thead>
          <tr>
            <th>Day</th>
            <th>Meal</th>
            <th></th>
            <th>Attendance</th>
          </tr>
        </thead>
        <tbody>
          {daysOfWeek.map((day, index) => {
            const allowedForDay = allowedMealsByDay[index];
            
            // Filter out meals already used in other days
            const pickedMeals = meals
              .map((m, i) => (i !== index ? m.meal : null))
              .filter(m => m && m !== 'No Meal Planned');

            const finalAllowedMeals = [
              ...allowedForDay.filter(m => 
                m === meals[index]?.meal || !pickedMeals.includes(m)
              )
            ];

            return (
              <MealItem
                key={index}
                day={day}
                meal={meals[index]?.meal || 'No Meal Planned'}
                onRedo={() => onRedo(index, finalAllowedMeals)}
                onMealSelect={(selectedMeal) => handleMealSelect(selectedMeal, index)}
                availableMeals={finalAllowedMeals}
                attendance={attendance[day]}
                onAttendanceChange={(person) => {
                  console.log('MealList received attendance change:', day, person); // Debug log
                  handleAttendanceChange(day, person);
                }}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
