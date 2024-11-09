import React from 'react';
import { Link } from 'react-router-dom';

const NavBar = () => {
  const styles = {
    navbar: {
      height: '100%',
      width: '100%',
      backgroundColor: '#CCC',
      display: 'flex',
      justifyContent: 'space-between',
    },
    link: {
      fontSize: 20,
      color: '#000',
      flex: 1,
      height: '100%',
      textDecoration: 'none',
      backgroundColor: '#BBB',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      transition: 'background-color 0.3s ease'
    },
  };

  const handleMouseEnter = (e) => { e.currentTarget.style.backgroundColor = '#888'; };
  const handleMouseLeave = (e) => { e.currentTarget.style.backgroundColor = '#BBB'; };

  return (
    <nav style={styles.navbar}>
      <Link to="/" style={styles.link} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>Home</Link>
      <Link to="/Cameras" style={styles.link} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>Cameras</Link>
      <Link to="/Map" style={styles.link} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>Map</Link>
      <Link to="/Science" style={styles.link} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>Science</Link>
      <Link to="/Manipulator" style={styles.link} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>Manipulator</Link>
    </nav>
  );
};

export default NavBar;