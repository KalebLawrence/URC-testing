import React from "react";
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
  },
  leftSidebar: {
    width:"40px",
    backgroundColor: "gray",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: "5px",
  },
  rightSidebar: {
    backgroundColor: "lightgray",
    display: "flex",
    flexDirection: "column",
    padding: "5px",
    gap: '5px',
    color: "#ffffff",
  },
  motorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",  // For drivetrain: 2x2 grid
    gridTemplateRows: "repeat(2, 1fr)",
    gap: "10px",
  },
  manipulatorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",  // For manipulator: 2x3 grid
    gridTemplateRows: "repeat(2, 1fr)",
    gap: "10px",
  },
  diagnostics: {
    marginTop: "5px",
    marginBottom: "5px",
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

// New Visualizer Component
const RobotVisualizer = () => {
  return (
    <div style={{ height: "300px", width: "100%", background: "black", flexShrink: 0 }}>
      <iframe
        src="http://localhost:7000"
        width="100%"
        height="100%"
        style={{ border: "none" }}
        title="Robot Simulation"
      />
    </div>
  );
};

const drivebaseConfig = [
  { label: "front (L)", motorTopicPath: "/drivetrain/front_left" },
  { label: "front (R)", motorTopicPath: "/drivetrain/front_right" },
  { label: "drill", motorTopicPath: "/science/drill" }, // Doesn't actually go here but it looks better this way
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

const diagnosticsGraphInfo = [
  { label: "CPU (%)", topic: "/cpu_usage", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  { label: "memory (%)", topic: "/memory_usage", color: "blue", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  
  // { label: "network Rx (Mbps)", topic: "/network_usage", color: "purple", messageType: 'geometry_msgs/msg/Vector3', messageAttribute: "x" },
  // { label: "network Tx (Mbps)", topic: "/network_usage", color: "yellow", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "y" },
  
  { label: "ping (ms)", topic: "/ping_rtt", color: "orange", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  
  // { label: "signal base (dB)", topic: "/signal_strength", color: "purple", messageType: 'geometry_msgs/msg/Vector3', messageAttribute: "x" },
  // { label: "signal rover (dB)", topic: "/signal_strength", color: "orange", messageType: 'geometry_msgs/msg/Vector3', messageAttribute: "y" },
]

const App = () => {
  return (
    <Router>
      <div style={styles.container}>
        <div style={styles.leftSidebar}>
          <NavBar/>
        </div>
        <div style={styles.content}>
          <Routes>
            <Route
              path="/"
              element={
                <div>
                </div>
              }
            />
            <Route
              path="/Cameras"
              element={
                <div style={styles.cameraGroup}>
                  <Cameras label="Camera Feed" />
                </div>
              }
            />
            <Route
              path="/Map"
              element={
                <div style={styles.MapGroup}>
                  <MapPage />
                </div>
              }
            />
            <Route path="/Science" element={
                <div style={styles.ScienceGroup}>
                  <SciencePage />
                </div>
              } />
            <Route path="/Manipulator" element={<div>Manipulator</div>} />
          </Routes>
        </div>
        <div style={styles.rightSidebar}>
		<div style={{ color: "black", fontWeight: "bold", marginBottom: "5px" }}>
            	Live Simulation
          	</div>
          <RobotVisualizer />
          <ArmDebug/>
          <div style={styles.motorGroupsContainer}>
            <div style={styles.motorGroup}>
              <div style={styles.motorColumnLabel}>drivetrain</div>
              <div style={styles.motorGrid}>
                {drivebaseConfig.map((config, index) => (
                  <ResetMotor
                    key={index}
                    label={config.label}
                    motorTopicPath={config.motorTopicPath}
                  />
                ))}
              </div>
            </div>
            <div style={styles.motorGroup}>
              <div style={styles.motorColumnLabel}>manipulator</div>
              <div style={styles.manipulatorGrid}>
                {manipulatorConfig.map((config, index) => (
                  <ResetMotor
                    key={index}
                    label={config.label}
                    motorTopicPath={config.motorTopicPath}
                  />
                ))}
              </div>
            </div>
          </div>
          <div>
            <GimbalControl/>
          </div>
          <div>
            <PoseData/>
          </div>
        </div>
      </div>
    </Router>
  );
};

export default App;
