import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { collection, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { PEOPLE } from '../constants';

const MealsContext = createContext(null);

export function MealsProvider({ children }) {
  const [meals, setMeals] = useState([]);
  const [loadingMeals, setLoadingMeals] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchMeals() {
      try {
        const snapshot = await getDocs(collection(db, 'meals'));
        const mealsList = await Promise.all(snapshot.docs.map(async (mealDoc) => {
          const data = mealDoc.data();
          const notLikedBy = data.notLikedBy ?? PEOPLE.reduce((result, person) => {
            result[person] = false;
            return result;
          }, {});

          if (!data.notLikedBy) {
            await setDoc(doc(db, 'meals', mealDoc.id), { notLikedBy }, { merge: true });
          }

          return { id: mealDoc.id, ...data, notLikedBy };
        }));

        mealsList.sort((a, b) => (a.meal || '').localeCompare(b.meal || ''));
        if (!cancelled) setMeals(mealsList);
      } catch (error) {
        console.error('Error fetching meals:', error);
      } finally {
        if (!cancelled) setLoadingMeals(false);
      }
    }

    fetchMeals();
    return () => { cancelled = true; };
  }, []);

  const availableMeals = useMemo(
    () => meals.map(meal => meal.meal).filter(Boolean),
    [meals]
  );

  return (
    <MealsContext.Provider value={{ meals, setMeals, availableMeals, loadingMeals }}>
      {children}
    </MealsContext.Provider>
  );
}

export function useMeals() {
  const context = useContext(MealsContext);
  if (!context) throw new Error('useMeals must be used within MealsProvider');
  return context;
}