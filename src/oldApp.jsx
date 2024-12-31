// import React from 'react';
// import NavBar from './components/NavBar/NavBar';
// import Cameras from './components/Cameras/Cameras';
// import DataFooter from './components/DataFooter/DataFooter';
// import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
// import MapPage from './components/Map/Map';

// const App = () => {
//   return (
//     <Router>
//       <main style={styles.main}>

//         <div style={styles.topBox}>
//           <NavBar/>
//         </div>

//         <div style={styles.centerBox}>
//           <Routes>
//             <Route path="/" element={
//               <div></div>
//             } />
//             <Route path="/Cameras" element={
//               <Cameras/>
//             }/>
//             <Route path="/Map" element={
//               <MapPage/>
//             }/>
//             <Route path="/Science" element={
//               <div>
//                 science stuff
//               </div>
//             }/>
//             <Route path="/Manipulator" element={
//               <div>
//                 manipulator stuff
//               </div>
//             }/>


//           </Routes>
//         </div>


//         <div style={styles.bottomBox}>
//         <DataFooter/>
//         </div>
//       </main>
//     </Router>
    
//   );
// };

// const styles = {
//   main: {
//     display: 'flex',
//     flexDirection: 'column',
//     height: '100vh',
//   },
//   topBox: {
//     backgroundColor: '',
//     height: '5%',     
//     width: '100%',     
//     display: 'flex',     
//     justifyContent: 'center',     
//     alignItems: 'center',
//   },
//   centerBox: {
//     backgroundColor: 'blue',
//     height: '75%',
//     width: '100%',
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     overflow: 'hidden',
//   },
//   bottomBox: {
//     height: '20%', 
//     width: '100%', 
//     display: 'flex',
//     flexDirection: 'row',
//   },
//   buffer: {
//     width: '2px',
//     backgroundColor: 'transparent', 
//   },
//   bottomThird1: {
//     backgroundColor: 'lightgreen',
//     flex: '1',
//   },
//   bottomThird2: {
//     backgroundColor: 'lightcoral',
//     flex: '1',
//   },
//   bottomThird3: {
//     backgroundColor: 'lightblue',
//     flex: '1',
//   },
// };

// const styles2 = {
//   navbar: {
//     position: 'fixed',
//     top: 0,
//     right: 0,
//     height: '100%',
//     width: '10%',
//     // minWidth: '100px',
//     backgroundColor: 'red',
//     color: 'white',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     textAlign: 'center',
//   },

// }

// const App2 = () => {
//   return (
//     <div>
//       <div style={styles2.navbar}>
//         navbar
//       </div>

//     </div>
//   );
// }

// export default App2;

const styles2 = {
  navbar: {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100%',
    width: '5%', // 5% of the viewport width
    minWidth: '50px',
    backgroundColor: 'red',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    zIndex: 10, // Ensures it is on top layer
  },
  rightBox: {
    position: 'fixed',
    top: 0,
    right: 0,
    height: '100%',
    width: '40%', // 40% of the viewport width
    backgroundColor: 'blue',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between', // Evenly spaces the green boxes
    // padding: '10px', // Adds 10px buffer between the edge and the green boxes
    // zIndex: 10, // Ensures it is on top layer
  },
  greenBox: {
    backgroundColor: 'green',
    // Each green box takes up 30% of the height of the blue box
    // marginLeft: '10px', // Adds 10px space between each green box
  },
};

const App2 = () => {
  return (
    <div>
      <div style={styles2.navbar}>
        Red Bar
      </div>
      <div style={styles2.rightBox}>
        <div style={styles2.greenBox}></div>
        <div style={styles2.greenBox}></div>
        <div style={styles2.greenBox}></div>
      </div>
    </div>
  );
};

export default App2;



