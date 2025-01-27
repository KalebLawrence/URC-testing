import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import NavBar from "./components/Misc/NavBar";
import CmdVelJoystick from "./components/Misc/CmdVelJoystick";

import Cameras from "./components/Cameras/Cameras";
import MapPage from "./components/Map/Map";
import RosTopicCanvasGraph from "./components/Misc/RosTopicCanvasGraph";
import ResetMotor from "./components/Misc/ResetMotor"


const styles = {
  container: {
    display: "flex",
    height: "100vh",
  },
  leftSidebar: {
    width: "2%",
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
  motorColumnLabel: {
    color: "black",
    fontSize: "20px"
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
    { label: "Topic 1", topic: "/topic1", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 2", topic: "/topic2", color: "blue", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "x" },
    { label: "Topic 3", topic: "/topic3", color: "green", messageType: "nav_msgs/msg/Odometry", messageAttribute: "pose.pose.orientation.x" },
    { label: "Topic 4", topic: "/topic4", color: "purple", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 5", topic: "/topic5", color: "orange", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 6", topic: "/topic6", color: "yellow", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 7", topic: "/topic7", color: "pink", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 8", topic: "/topic8", color: "brown", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 9", topic: "/topic9", color: "cyan", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 10", topic: "/topic10", color: "lime", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 11", topic: "/topic11", color: "gray", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
    { label: "Topic 12", topic: "/topic12", color: "violet", messageType: "std_msgs/msg/Float32", messageAttribute: "data" }
];

const graph2Info = [
  { label: "Sensor 1", topic: "/topic11", color: "red", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  { label: "Sensor 2", topic: "/topic12", color: "blue", messageType: "std_msgs/msg/Float32", messageAttribute: "data" },
  { label: "Vector3 Sensor", topic: "/topic2", color: "green", messageType: "geometry_msgs/msg/Vector3", messageAttribute: "x" },

];

const App = () => {
  return (
    <Router>
      <div style={styles.container}>
        <div style={styles.leftSidebar}>
          <NavBar />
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
            <Route path="/Science" element={<div>Science</div>} />
            <Route path="/Manipulator" element={<div>Manipulator</div>} />
          </Routes>
        </div>
        <div style={styles.rightSidebar}>
        <RosTopicCanvasGraph 
        topicInfo={graph1Info} 
        title={"Graph 1"} 
        canvasHeight={300} 
        canvasWidth={500}/>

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

            <div>
            <CmdVelJoystick timerDelay={2000} topicPath={"/cmd_vel"} size={"120px"}/>
            </div>

          </div>

          <RosTopicCanvasGraph 
          topicInfo={graph2Info} 
          title={"Graph 2"} 
          canvasHeight={300} 
          canvasWidth={500}/>
        </div>
      </div>
    </Router>
  );
};

export default App;
