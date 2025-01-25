import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import NavBar from "./components/Misc/NavBar";

import Motor from "./components/Misc/Motor";
import CmdVelJoystick from "./components/Misc/CmdVelJoystick";
import Communication from "./components/Misc/Diagnostics"
import RosCanvasGraph from "./components/Misc/RosCanvasGraph"

import Cameras from "./components/Cameras/Cameras"
import MapPage from "./components/Map/Map"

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
      color: "#ffffff",
    },
    motorColumnsContainer: {
      display: "flex",
      justifyContent: "space-between",
      gap: "5px",
    },
    motorColumn: {
      display: "flex",
      flexDirection: "column",
      gap: "5px",
    },
    message: {
      textAlign: "center",
      marginTop: "5px",
      fontSize: "16px",
      backgroundColor: 'gray',
    },
    joystickContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        paddingTop: '50px',
        paddingBottom: '50px',
        backgroundColor: 'gray',
        marginTop: "5px",
        flexDirection: "column",
    },
    diagnostics: {
      marginTop: "5px",
      marginBottom: '5px',
    },
    rightMotorColumnLabel: {
      color: 'gray',
    },
    cameraGroup: {
      height: '100%',
      width: '100%',
    },
    MapGroup: {
      display: "flex",
      justifyContent: "center",
    }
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
    label: 'topic4',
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


const App = () => {
  return (
    <Router>
      <div style={styles.container}>
        <div style={styles.leftSidebar}>
          <NavBar />
        </div>
        <div style={styles.content}>
          <Routes>
            <Route path="/" element={

           <div>
              {/* <RosCanvasGraph topicData={graphingTopicMetadata}/> */}

              <div style={styles.diagnostics}>
              <Communication></Communication>
            </div>

            </div>
            } />
            <Route path="/Cameras" element={
              
              <div style={styles.cameraGroup}>
                <Cameras label="Camera Feed" url="ws://127.0.0.1:8080" />
              </div>
              
              }/>
            <Route path="/Map" element={

              <div style={styles.MapGroup}>
                <MapPage/>
              </div>

              } />
            <Route path="/Science" element={<div>Science </div>} />
            <Route path="/Manipulator" element={<div>Manipulator </div>} />
          </Routes>
        </div>
        <div style={styles.rightSidebar}>
        <RosCanvasGraph topicData={graphingTopicMetadata}/>
{/* 
          <div style={styles.motorColumnsContainer}>
            <div style={styles.motorColumn}>
              <div style={styles.rightMotorColumnLabel}>drivetrain</div> 
              {drivebaseConfig.map((config, index) => (
                <Motor
                  key={index}
                  label={config.label}
                  motorTopicPath={config.motorTopicPath}
                />
              ))}
            </div>
            <div style={styles.motorColumn}>
              <div style={styles.rightMotorColumnLabel}>manipulator</div> 
              {manipulatorConfig.map((config, index) => (
                <Motor
                  key={index}
                  label={config.label}
                  motorTopicPath={config.motorTopicPath}
                />
              ))}
            </div>
          </div> */}

            


            <CmdVelJoystick timerDelay={1000} topicPath={'/cmd_vel'}></CmdVelJoystick>

        </div>
      </div>
    </Router>
  );
};

export default App;