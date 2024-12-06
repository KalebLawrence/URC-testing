import React from 'react';
import NavBar from './components/NavBar/NavBar';
// import DataGraph from './components/DataGraph/DataGraph';
import CmdVelJoystick from './components/CmdVelJoystick/CmdVelJoystick';
import Cameras from './components/Cameras/Cameras';
import DataFooter from './components/DataFooter/DataFooter';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import MapPage from './components/Map/Map';

const App = () => {
  return (
    <Router>
      <main style={styles.main}>
        <div style={styles.topBox}><NavBar/></div>
        <div style={styles.centerBox}>
        <Routes>


          <Route path="/" element={
            <div>
              <p>joystick controls</p>
              <CmdVelJoystick/>
            </div>
          } />
          <Route path="/Cameras" element={
            <Cameras/>
          }/>
          <Route path="/Map" element={
            <MapPage/>
          }/>
          <Route path="/Science" element={
            <div>
              science stuff
            </div>
          }/>
          <Route path="/Manipulator" element={
            <div>
              manipulator stuff
            </div>
          }/>


        </Routes>
        </div>


        <div style={styles.bottomBox}>
        <DataFooter/>

          {/* <div style={styles.bottomThird1}>Motor Data</div>
          <div style={styles.buffer}></div>
          <div style={styles.bottomThird2}>
            Selectable Data
            <DataGraph/>
            </div>
          <div style={styles.buffer}></div>
          <div style={styles.bottomThird3}>
            Selectable Data
            <DataGraph/>
            </div> */}
        </div>
      </main>
    </Router>
    
  );
};

const styles = {
  main: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
  },
  topBox: {
    backgroundColor: 'red',
    height: '5%',     
    width: '100%',     
    display: 'flex',     
    justifyContent: 'center',     
    alignItems: 'center',
  },
  centerBox: {
    backgroundColor: 'lightblue',
    height: '70%',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bottomBox: {
    height: '25%', 
    width: '100%', 
    display: 'flex',
    flexDirection: 'row',
  },
  buffer: {
    width: '2px',
    backgroundColor: 'transparent', 
  },
  bottomThird1: {
    backgroundColor: 'lightgreen',
    flex: '1',
  },
  bottomThird2: {
    backgroundColor: 'lightcoral',
    flex: '1',
  },
  bottomThird3: {
    backgroundColor: 'lightblue',
    flex: '1',
  },
};


export default App;
