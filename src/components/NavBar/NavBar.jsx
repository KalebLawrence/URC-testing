import React from 'react';
import { NavLink } from 'react-router-dom';

const NavBar = () => {
  const styles = {
    navbar: {
      height: '100%',
      width: '100%',
      backgroundColor: '#CCC',
      display: 'flex',
      justifyContent: 'space-between',
    },
    NavLink: {
      fontSize: 16,
      color: '#000',
      flex: 1,
      height: '100%',
      textDecoration: 'none',
      backgroundColor: '#BBB',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      transition: 'background-color 0.3s ease',
    },
    NavLinkActive: {
      fontWeight: 'bold', // Active link styling
    },
  };

  const handleMouseEnter = (e) => {
    e.currentTarget.style.backgroundColor = '#888';
  };
  const handleMouseLeave = (e) => {
    e.currentTarget.style.backgroundColor = '#BBB';
  };

  return (
    <nav style={styles.navbar}>
      <NavLink
        to="/"
        style={({ isActive }) =>
          isActive ? { ...styles.NavLink, ...styles.NavLinkActive } : styles.NavLink
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        Home
      </NavLink>
      <NavLink
        to="/Cameras"
        style={({ isActive }) =>
          isActive ? { ...styles.NavLink, ...styles.NavLinkActive } : styles.NavLink
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        Cameras
      </NavLink>
      <NavLink
        to="/Map"
        style={({ isActive }) =>
          isActive ? { ...styles.NavLink, ...styles.NavLinkActive } : styles.NavLink
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        Map
      </NavLink>
      <NavLink
        to="/Science"
        style={({ isActive }) =>
          isActive ? { ...styles.NavLink, ...styles.NavLinkActive } : styles.NavLink
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        Science
      </NavLink>
      <NavLink
        to="/Manipulator"
        style={({ isActive }) =>
          isActive ? { ...styles.NavLink, ...styles.NavLinkActive } : styles.NavLink
        }
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        Manipulator
      </NavLink>
    </nav>
  );
};

export default NavBar;
