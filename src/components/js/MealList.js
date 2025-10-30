import React, { useState, useEffect } from 'react';
import MealItem from './MealItem';
import '../css/MealList.css';
import { doc,getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const MealList = ({ meals, setMeals, onRedo, generatePlan, availableMeals }) => {

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Add state for attendance
  const [attendance, setAttendance] = React.useState(() => {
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
    const newAttendance = {
      ...attendance,
      [day]: {
      ...attendance[day],
      [person]: !attendance[day][person]
      }
    };
    setAttendance(newAttendance);

    // Update Firestore
    const dayDocRef = doc(db, 'days', day);
    try {
      await setDoc(dayDocRef, {
        attendance: newAttendance[day]
      }, { merge: true });
      console.log(`Attendance for ${day} updated in Firestore.`);
    } catch (error) {
      console.error('Error updating attendance in Firestore:', error);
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

  return (
    <div className="mealList">
      <h2>Meal List:</h2>
      <button className="NewMealButton" onClick={() => generatePlan(availableMeals)}>Generate New Meal Plan</button>
      <table className="tableMeal">
        <thead>
          <tr>
            <th className="mealDayColumn">Day</th>
            <th className="mealMealColumn">Meal</th>
            <th className="mealRedoColumn"></th>
            <th className="mealPersonColumn">Attendance</th>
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
                onRedo={() => onRedo(index)}
                onMealSelect={(selectedMeal) => handleMealSelect(selectedMeal, index)}
                availableMeals={allowedMeals}
                attendance={attendance[day]}
                onAttendanceChange={handleAttendanceChange}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MealList;
