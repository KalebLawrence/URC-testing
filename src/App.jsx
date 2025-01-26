import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import NavBar from "./components/Misc/NavBar";
import Motor from "./components/Misc/Motor";
import CmdVelJoystick from "./components/Misc/CmdVelJoystick";
import Communication from "./components/Misc/Diagnostics";
import RosCanvasGraph from "./components/Misc/RosCanvasGraph";

import Cameras from "./components/Cameras/Cameras";
import MapPage from "./components/Map/Map";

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
    justifyContent: "space-between",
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
  joystickContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: "50px",
    paddingBottom: "50px",
    backgroundColor: "gray",
    // marginTop: "5px",
    flexDirection: "column",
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
    color: "gray",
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

const graphingTopicMetadata = [
  {
    name: '/topic1',
    color: 'blue',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'float32',
    points: [],
  },
  {
    name: '/topic2',
    color: 'green',
    messageType: 'geometry_msgs/Vector3',
    messageElement: 'x',
    label: 'vector3x',
    points: [],
  },
  {
    name: '/topic3',
    color: 'red',
    messageType: 'nav_msgs/Odometry',
    messageElement: 'pose.pose.orientation.x',
    label: 'roll angle',
    points: [],
  },
  {
    name: '/topic4',
    color: 'cyan',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'name',
    points: [],
  },
  {
    name: '/topic5',
    color: 'purple',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic5',
    points: [],
  },
  {
    name: '/topic6',
    color: 'yellow',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic6',
    points: [],
  },
  {
    name: '/topic7',
    color: 'orange',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic7',
    points: [],
  },
  {
    name: '/topic8',
    color: 'lightblue',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic8',
    points: [],
  },
  {
    name: '/topic9',
    color: 'darkgreen',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic9',
    points: [],
  },
  {
    name: '/topic10',
    color: 'lightgreen',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic10',
    points: [],
  },
  {
    name: '/topic11',
    color: 'gray',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic11',
    points: [],
  },
  {
    name: '/topic12',
    color: 'black',
    messageType: 'std_msgs/Float32',
    messageElement: 'data',
    label: 'topic12',
    points: [],
  },
];

const graphingTopicMetadata2 = [
  {
    name: '/cmd_vel',
    color: 'blue',
    messageType: 'geometry_msgs/Twist',
    messageElement: 'linear.x',
    label: 'linear vel',
    points: [],
  },
  {
    name: '/cmd_vel',
    color: 'red',
    messageType: 'geometry_msgs/Twist',
    messageElement: 'angular.z',
    label: 'angular vel',
    points: [],
  },
]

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
                  <div style={styles.diagnostics}>
                  </div>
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
        <RosCanvasGraph topicData={graphingTopicMetadata} />

        <div style={styles.motorGroupsContainer}>
            <div style={styles.motorGroup}>
              <div style={styles.motorColumnLabel}>drivetrain</div>
              <div style={styles.motorGrid}>
                {drivebaseConfig.map((config, index) => (
                  <Motor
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
                  <Motor
                    key={index}
                    label={config.label}
                    motorTopicPath={config.motorTopicPath}
                  />
                ))}
              </div>
            </div>
          </div>

          
          <CmdVelJoystick timerDelay={1000} topicPath={"/cmd_vel"} />
          {/* <Communication /> */}

        </div>
      </div>
    </Router>
  );
};

export default App;
