import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import NavBar from "./components/Misc/NavBar";
import CmdVelJoystick from "./components/Misc/CmdVelJoystick";

import Cameras from "./components/Cameras/Cameras";
import MapPage from "./components/Map/Map";
import SciencePage from "./components/Science/Science";

import RosTopicCanvasGraph from "./components/Misc/RosTopicCanvasGraph";
import RosTopicCanvasGraph2 from "./components/Misc/RosTopicCanvasGraph2";

import ResetMotor from "./components/Misc/ResetMotor"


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
  motorGroupsContainer: {
    display: "flex",
    gap: "10px",
  },
  motorGroup: {
    display: "flex",
    flexDirection: "column",
  },
  motorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",  // For drivetrain: 2x2 grid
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

const drivebaseConfig = [
  { label: "front (L)", motorTopicPath: "/drivetrain/front_left" },
  { label: "front (R)", motorTopicPath: "/drivetrain/front_right" },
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

const graph1Info = [
    { label: "Name", topic: "/topic1", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 2 Vector3.x", topic: "/topic2", color: "blue", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "x" },
    { label: "Topic 3 Odom.x", topic: "/topic3", color: "green", messageType: "nav_msgs/msg/Odometry", messageAttribute: "pose.pose.orientation.x" },
    { label: "Topic 4 F32", topic: "/topic4", color: "purple", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 5 F32", topic: "/topic5", color: "orange", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    
];
const graph2Info = [
    { label: "Topic 6 F32", topic: "/topic6", color: "darkcyan", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 7 F32", topic: "/topic7", color: "brown", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 10 F32", topic: "/topic10", color: "darkgreen", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Name", topic: "/topic1", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 2 Vector3.x", topic: "/topic2", color: "blue", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "x" },
    { label: "Topic 3 Odom.x", topic: "/topic3", color: "green", messageType: "nav_msgs/msg/Odometry", messageAttribute: "pose.pose.orientation.x" },
    { label: "Topic 4 F32", topic: "/topic4", color: "purple", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 5 F32", topic: "/topic5", color: "orange", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
];

const diagnosticsGraphInfo = [
  { label: "CPU usage (%)", topic: "/cpu_usage", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  { label: "memory usage (%)", topic: "/memory_usage", color: "blue", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  { label: "disk usage (%)", topic: "/disk_usage", color: "green", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  
  // { label: "network Rx (Mbps)", topic: "/network_usage", color: "purple", messageType: 'geometry_msgs/msg/Vector3', messageAttribute: "x" },
  // { label: "network Tx (Mbps)", topic: "/network_usage", color: "yellow", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "y" },
  
  { label: "ping RTT (ms)", topic: "/ping_rtt", color: "orange", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  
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
                  <Cameras label="Camera Feed" url="ws://127.0.0.1:8080" />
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
        <RosTopicCanvasGraph2
        topicInfo={graph1Info} 
        title={"Graph 1"} 
        canvasHeight={300} 
        canvasWidth={400}/>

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

            <div style={{display: 'flex',alignItems: 'center'}}>
            <CmdVelJoystick timerDelay={2000} topicPath={"/cmd_vel"} size={"150px"}/>
            </div>

          </div>

          <RosTopicCanvasGraph2
          topicInfo={diagnosticsGraphInfo} 
          title={"Computer Diagnostics"} 
          canvasHeight={100} 
          canvasWidth={400}/>
        </div>
      </div>
    </Router>
  );
};

export default App;
