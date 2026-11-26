import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, runTransaction, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import MealItem from './MealItem';
import '../css/MealList.css';
import { useMeals } from '../../context/MealsContext';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const MealList = ({ meals, setMeals, onRedo, generatePlan }) => {
  const { meals: fullMealData } = useMeals();
  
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
    let cancelled = false;

    const loadAttendance = async () => {
      try {
        const snapshots = await Promise.all(
          daysOfWeek.map(day => getDoc(doc(db, 'days', day)))
        );

        const newAttendance = {};
        snapshots.forEach((snapshot, index) => {
          const day = daysOfWeek[index];
          newAttendance[day] =
            snapshot.exists() && snapshot.data().attendance
              ? snapshot.data().attendance
              : { Matt: true, Abbie: true, Mum: true, Dad: true };
        });

        if (!cancelled) setAttendance(newAttendance);
      } catch (error) {
        console.error('Error loading attendance:', error);
      }
    };

    loadAttendance();
    return () => {
      cancelled = true;
    };
  }, []); // Empty dependency array means this runs once on mount

  const handleAttendanceChange = async (day, person) => {
    const dayDocRef = doc(db, 'days', day);

    setAttendance(current => ({
      ...current,
      [day]: {
        ...current[day],
        [person]: !current[day]?.[person],
      },
    }));

    try {
      await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(dayDocRef);
        const currentValue = snapshot.exists()
          ? snapshot.get(`attendance.${person}`)
          : undefined;
        const nextValue = !(currentValue ?? true);
        const field = `attendance.${person}`;

        if (snapshot.exists()) {
          transaction.update(dayDocRef, { [field]: nextValue });
        } else {
          transaction.set(dayDocRef, {
            attendance: { [person]: nextValue },
          }, { merge: true });
        }

        return nextValue;
      });
    } catch (error) {
      console.error(`Error updating attendance for ${day}:`, error);

      try {
        const latest = await getDoc(dayDocRef);
        const saved = latest.exists()
          ? latest.data().attendance || {}
          : {};

        setAttendance(current => ({
          ...current,
          [day]: {
            Matt: true,
            Abbie: true,
            Mum: true,
            Dad: true,
            ...saved,
          },
        }));
      } catch (readError) {
        console.error(`Could not reload attendance for ${day}:`, readError);
      }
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
      <div className="mealListHeader">
        <h2>Meal List:</h2>
        <button className="NewMealButton" onClick={handleGenerate}>
          Generate New Meal Plan
        </button>
      </div>
      <div className="weeklyTableWrap">
        <table className="tableMeal">
          <thead>
            <tr>
              <th>Day</th>
              <th>Meal</th>
              <th></th>
              <th>Attendance?</th>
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
                  availableMeals={finalAllowedMeals.sort()}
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
    </div>
  );
};

export default MealList;
