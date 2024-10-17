import React from 'react';
import { Link } from 'react-router-dom';
import '../css/Header.css'; // Create a CSS file for styling

const Header = () => {
  return (
    <header className="headerSection">
      <Link to="/"><h1>Meal Planner</h1></Link>
      <nav>
        <Link to="/Meals">Meals List</Link>
        <Link to="/ingredients">Ingredients List</Link>
        <Link to="/Shopping-List">Shopping List Page</Link>
        
      </nav>
    </header>
  );
};

export default Header;
