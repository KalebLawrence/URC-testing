import React, { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import NavBar from "./components/Misc/NavBar";
import Cameras from "./components/Cameras/Cameras";
import MapPage from "./components/Map/Map";
import SciencePage from "./components/Science/Science";
import ResetMotor from "./components/Misc/ResetMotor"
import ArmDebug from "./components/Manipulator/ArmDebug";
import GimbalControl from "./components/Misc/GimbalControl";
import PoseData from "./components/Misc/PoseData";

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    overflow: "hidden", // Prevents scrollbars when window is moved near edges
  },
  leftSidebar: {
    width: "40px",
    backgroundColor: "gray",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    zIndex: 10, // Ensures sidebar stays on top
  },
  content: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: "5px",
    position: "relative", // Needed for the draggable window to measure coordinates relative to this
  },
  rightSidebar: {
    backgroundColor: "lightgray",
    display: "flex",
    flexDirection: "column",
    padding: "5px",
    gap: '5px',
    color: "#ffffff",
    width: "300px",
    overflowY: "auto",
    zIndex: 10,
  },
  motorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gridTemplateRows: "repeat(2, 1fr)",
    gap: "10px",
  },
  manipulatorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gridTemplateRows: "repeat(2, 1fr)",
    gap: "10px",
  },
cameraGroup: {
    height: "100%",
    width: "100%",
  },
  MapGroup: {
    display: "flex",
    justifyContent: "center",
  },
  ScienceGroup: {
    display: "flex",
  },
  motorColumnLabel: {
    color: "black",
    fontSize: "16px",
    marginBottom: '5px'
  },
};
// --- 1. VISUALIZER COMPONENT ---
const RobotVisualizer = ({ height = "300px", width = "100%" }) => {
  return (
    <div style={{ 
      height: height, 
      width: width, 
      background: "black", 
      flexShrink: 0,
      border: "none", 
      overflow: "hidden"
    }}>
      <iframe
        src="http://localhost:7000"
        width="100%"
        height="100%"
        style={{ border: "none", pointerEvents: "auto" }} // pointerEvents auto allows clicking inside iframe
        title="Robot Simulation"
      />
    </div>
  );
};

// --- 2. NEW DRAGGABLE WINDOW COMPONENT ---
const DraggableWindow = ({ children, title = "Window" }) => {
  const [position, setPosition] = useState({ x: 100, y: 50 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Mouse Down on Title Bar: Start Dragging
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  // Global Mouse Move: Update Position
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div style={{
      position: 'absolute',
      left: position.x,
      top: position.y,
      width: '600px',   // Initial Width
      height: '500px',  // Initial Height
      backgroundColor: 'white',
      border: '2px solid #333',
      boxShadow: '5px 5px 15px rgba(0,0,0,0.3)',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      resize: 'both',
      overflow: 'hidden',
      minWidth: '200px',
      minHeight: '150px',
    }}>
      {/* Title Bar (Drag Handle) */}
      <div 
        onMouseDown={handleMouseDown}
        style={{
          height: '30px',
          backgroundColor: '#333',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '10px',
          cursor: 'move', // Shows the move icon
          fontWeight: 'bold',
          fontSize: '14px',
          userSelect: 'none'
        }}
      >
        {title}
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, width: '100%', height: '100%' }}>
        {children}
      </div>
      
      {/* Resize overlay */}
      <div style={{
        position: 'absolute',
        bottom: 0, right: 0,
        width: '15px', height: '15px',
        cursor: 'nwse-resize',
        zIndex: 101
      }} />
    </div>
  );
};

const drivebaseConfig = [
  { label: "front (L)", motorTopicPath: "/drivetrain/front_left" },
  { label: "front (R)", motorTopicPath: "/drivetrain/front_right" },
  { label: "drill", motorTopicPath: "/science/drill" },
  { label: "back (L)", motorTopicPath: "/drivetrain/back_left" },
  { label: "back (R)", motorTopicPath: "/drivetrain/back_right" },
];

const manipulatorConfig = [
  { label: "rail", motorTopicPath: "/manipulator/linear_rail" },
  { label: "shoulder", motorTopicPath: "/manipulator/shoulder" },
  { label: "elbow", motorTopicPath: "/manipulator/elbow" },
  { label: "pitch", motorTopicPath: "/manipulator/wrist_pitch" },
  { label: "roll", motorTopicPath: "/manipulator/wrist_roll" },
  { label: "claw", motorTopicPath: "/manipulator/claw" },
];

const App = () => {
  const [showSidebarViz, setShowSidebarViz] = useState(true);

  return (
    <Router>
      <div style={styles.container}>
        <div style={styles.leftSidebar}>
          <NavBar />
        </div>
        
        <div style={styles.content}>
          <Routes>
            <Route path="/" element={<div></div>} />
            <Route path="/Cameras" element={<div style={styles.cameraGroup}><Cameras label="Camera Feed" /></div>} />
            <Route path="/Map" element={<div style={styles.MapGroup}><MapPage /></div>} />
            <Route path="/Science" element={<div style={styles.ScienceGroup}><SciencePage /></div>} />
            
            {/* --- DRAGGABLE WINDOW --- */}
            <Route
              path="/Manipulator"
              element={
                <div style={{ width: '100%', height: '100%' }}>
                  <h2 style={{ marginLeft: '20px' }}>Manipulator Workspace</h2>
                  <p style={{ marginLeft: '20px', color: 'gray' }}>
                    Drag the window header to move. Drag the bottom-right corner to resize.
                  </p>
                  
                  {/* The Draggable Window */}
                  <DraggableWindow title="Arm Visualizer">
                    {/* We pass 100% so it fills the window as resized */}
                    <RobotVisualizer height="100%" width="100%" />
                  </DraggableWindow>
                  
                </div>
              }
            />
            {/* ----------------------------- */}
            
          </Routes>
        </div>

        <div style={styles.rightSidebar}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px", color: "black", fontWeight: "bold" }}>
            <span>Live Simulation</span>
            <button 
              onClick={() => setShowSidebarViz(!showSidebarViz)}
              style={{ cursor: "pointer", fontSize: "12px", padding: "2px 5px", backgroundColor: "#555", color: "white", border: "none", borderRadius: "4px" }}
            >
              {showSidebarViz ? "Hide" : "Show"}
            </button>
          </div>
          
          {showSidebarViz && <RobotVisualizer />}
          <ArmDebug />
          
          <div style={styles.motorGroupsContainer}>
            <div style={styles.motorGroup}>
              <div style={styles.motorColumnLabel}>drivetrain</div>
              <div style={styles.motorGrid}>
                {drivebaseConfig.map((config, index) => (
                  <ResetMotor key={index} label={config.label} motorTopicPath={config.motorTopicPath} />
                ))}
              </div>
            </div>
            <div style={styles.motorGroup}>
              <div style={styles.motorColumnLabel}>manipulator</div>
              <div style={styles.manipulatorGrid}>
                {manipulatorConfig.map((config, index) => (
                  <ResetMotor key={index} label={config.label} motorTopicPath={config.motorTopicPath} />
                ))}
              </div>
            </div>
          </div>
          <div><GimbalControl /></div>
          <div><PoseData /></div>
        </div>
      </div>
    </Router>
  );
};

export default App;
