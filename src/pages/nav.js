
import React, { useState } from 'react';
import { styles } from './style';

export const navbar = () => {
// eslint-disable-next-line react-hooks/rules-of-hooks
const [isMenuOpen, setIsMenuOpen] = useState(false);

return (
    <nav style={styles.navbar}>
            <div style={styles.navContainer}>
                <a href="/" style={{ ...styles.logo, textDecoration: 'none', color: 'inherit' }}> Data Visualisation </a>
             <ul style={styles.navLinks}>
                <li><a href="#features" style={styles.navLink}>Fonctionnalités</a></li>
                <li><a href="#about" style={styles.navLink}>About us</a></li>
                <li><a href="#contact" style={styles.navLink}>Contact</a></li>
              </ul>
              <button 
                style={styles.mobileMenuButton}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                ☰
              </button>
            </div>
          </nav>
    );
}
  export default navbar;