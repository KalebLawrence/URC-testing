import React, { useEffect, useState } from 'react';
import ROSLIB from 'roslib';

const ros = new ROSLIB.Ros({ url: "ws://localhost:9090" });

const ArmDebug = () => {
  useEffect(() => {
    ros.on('connection', () => {
      console.log('ArmDebug connected to ROS!');
    });

    ros.on('error', (error) => {
      console.error('ArmDebug: connection error:', error);
    });

    ros.on('close', () => {
      console.log('ArmDebug: connection closed');
    });

    return () => {
      // ros.close();
      console.log('ArmDebug: ROS connection closed');
    };
  }, []);

  /** COPIED FROM NOTES
  use name and position as key value pair
  name:
  - shoulder (units of deg) *-1
  - elbow (units of deg) *-1
  - wrist_pitch (deg straight)
  - wrist_roll (deg straight)
  - linear_rail (units of meters from motor/stop side)

  use elbow only in main area
  use elbow - shoulder in bottom or something
  */

  const [armState, setArmState] = useState({
    shoulder: 0,
    elbow: 0,
    wrist_pitch: 0,
    wrist_roll: 0,
    linear_rail: 0.0,
  });

  // Update arm state
  const updateArmState = (joint, value) => {
    setArmState((prevState) => ({
      ...prevState,
      [joint]: value,
    }));
  };

  const armDebugTopic = new ROSLIB.Topic({
    ros,
    name: '/manipulator/joint_pos',
    messageType: 'sensor_msgs/JointState',
  });

  armDebugTopic.subscribe((message) => {
    const jointNames = message.name;
    const jointPositions = message.position;

    // Update arm state based on the received message
    jointNames.forEach((jointName, index) => {
      const jointValue = jointPositions[index];
      updateArmState(jointName, jointValue);
    });
  });

  // Text-only debug of arm
  return (
    <div>
      <div style={styles.armDebug}>
        <p style={styles.armDebugHeading}>Arm Debug</p>
        <p>Shoulder: {Math.round(armState.shoulder)}°</p>
        <p>Elbow: {Math.round(armState.elbow)}°</p>
        <p>Wrist Pitch: {Math.round(armState.wrist_pitch)}°</p>
        <p>Wrist Roll: {Math.round(armState.wrist_roll)}°</p>
        <p style={{
            color: armState.linear_rail >= 0.36 || armState.linear_rail <= 0.06 ? "red" : "black",
            fontWeight: armState.linear_rail >= 0.36 || armState.linear_rail <= 0.06 ? "bold" : "normal",
          }}>Linear Rail: {armState.linear_rail.toFixed(3)} m</p>
        <p>**Elbow-Shoulder: {Math.round(armState.elbow - armState.shoulder)}°</p>
      </div>
    </div>
  );
}

const styles = {
  armDebug: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: 'black',
    padding: '1px 5px',
    borderRadius: '5px',
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
  },
  armDebugHeading: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginBottom: '10px',
    marginTop: '0px',
  },
}

export default ArmDebug;