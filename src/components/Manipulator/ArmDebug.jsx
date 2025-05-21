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
    linear_rail: 0,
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

  // FIXME subscribe

  // Text-only debug of arm
  return (
    <div>
      <div style={styles.armDebug}>
        <h2>Arm Debug</h2>
        <p>Shoulder: {armState.shoulder}°</p>
        <p>Elbow: {armState.elbow}°</p>
        <p>Wrist Pitch: {armState.wrist_pitch}°</p>
        <p>Wrist Roll: {armState.wrist_roll}°</p>
        <p>Linear Rail: {armState.linear_rail} m</p>
        <p>**Elbow-Shoulder: {armState.elbow-armState.shoulder}°</p>
      </div>
    </div>
  );
}

const styles = {
  armDebug: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: 'black',
    padding: '10px',
    borderRadius: '5px',
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
  },
}

export default ArmDebug;