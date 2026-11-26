import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import {
  FaCalendarAlt,
  FaCarrot,
  FaLeaf,
  FaMoon,
  FaShoppingBasket,
  FaSignOutAlt,
  FaSun,
  FaUtensils,
} from 'react-icons/fa';
import { auth } from '../../firebase';
import '../css/Header.css';

const Header = () => {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('meal-planner-theme') || 'light'
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('meal-planner-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(currentTheme => currentTheme === 'light' ? 'dark' : 'light');
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const linkClassName = ({ isActive }) =>
    `headerLink${isActive ? ' active' : ''}`;

  return (
    <header className="headerSection">
      <NavLink to="/" end className="headerBrand" aria-label="Meal Planner home">
        <FaCalendarAlt aria-hidden="true" />
        <span>Meal Planner</span>
      </NavLink>

      <nav className="headerNav" aria-label="Main navigation">

        <NavLink to="/Meals" className={linkClassName} aria-label="My Meals">
          <FaUtensils aria-hidden="true" />
          <span>My Meals</span>
        </NavLink>

        <NavLink to="/ingredients" className={linkClassName}>
          <FaCarrot aria-hidden="true" />
          <span>Ingredients</span>
        </NavLink>

        <NavLink to="/Shopping-List" className={linkClassName}>
          <FaShoppingBasket aria-hidden="true" />
          <span>Shopping List</span>
        </NavLink>

        <button
          type="button"
          className="headerAction"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light'
            ? <FaMoon aria-hidden="true" />
            : <FaSun aria-hidden="true" />}
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>

        <button
          type="button"
          className="headerAction signOutButton"
          onClick={handleSignOut}
        >
          <FaSignOutAlt aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </nav>
    </header>
  );
};

export default Header;
