import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css'; // Create a CSS file for styling

const Header = () => {
  return (
    <header className="headerSection">
      <h1>Meal Planner</h1>
      <nav>
      <Link to="/">Home</Link>
        <Link to="/Meals">Meal List</Link>
        <Link to="/ingredients">Ingredients List</Link>
        <Link to="/Shopping-List">Shopping List Page</Link>
        
      </nav>
    </header>
  );
};

export default Header;
