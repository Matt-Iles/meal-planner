import { Link } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import '../css/Header.css'; // Create a CSS file for styling

const Header = () => {
  return (
    <header className="headerSection">
      <Link to="/"><h1>Meal Planner</h1></Link>
      <nav className="headerNav">
        <Link to="/meals" className="headerLink">Meals Page</Link>
        <Link to="/ingredients" className="headerLink">Shopping List</Link>
        <Link to="/shopping-list" className="headerLink">Shopping List Page</Link>
        <button className="signOutButton" onClick={() => signOut(auth)}>
          Sign Out
        </button>
      </nav>
    </header>
  );
};

export default Header;
