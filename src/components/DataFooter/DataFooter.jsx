import React, { useEffect, useState } from 'react';
import ROSLIB from 'roslib';

const DataFooter = () => {
  const [motors, setMotors] = useState({
    frontleft: { volts: 0, amps: 0 },
    frontright: { volts: 0, amps: 0 },
    backleft: { volts: 0, amps: 0 },
    backright: { volts: 0, amps: 0 },

    rail: { volts: 0, amps: 0 },
    shoulder: { volts: 0, amps: 0 },
    elbow: { volts: 0, amps: 0 },
    pitch: { volts: 0, amps: 0 },
    roll: { volts: 0, amps: 0 },
    claw: { volts: 0, amps: 0 },
  });

  useEffect(() => {
    const ros = new ROSLIB.Ros({
      url: 'ws://localhost:9090'
    });

    ros.on('error', (error) => {
      console.error("ROS WebSocket error:", error);
    });
    
    ros.on('connection', () => {
      console.log("Connected to ROS WebSocket");
    });
    
    ros.on('close', () => {
      console.log("ROS WebSocket connection closed");
    });

    const frontLeftTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/front_left_data',
      messageType: 'my_robot_msgs/SensorData'
    });

    const frontRightTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/front_right_data',
      messageType: 'my_robot_msgs/SensorData'
    });

    const backLeftTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/back_left_data',
      messageType: 'my_robot_msgs/SensorData'
    });

    const backRightTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/back_right_data',
      messageType: 'my_robot_msgs/SensorData'
    });

    // Subscribe to topics
    frontLeftTopic.subscribe((message) => {
      if (message.volts !== undefined && message.amps !== undefined) {
        setMotors((prevMotors) => ({
          ...prevMotors,
          frontleft: { volts: message.volts.toFixed(1), amps: message.amps.toFixed(1) },
        }));
      }
    });

    frontRightTopic.subscribe((message) => {
      if (message.volts !== undefined && message.amps !== undefined) {
        setMotors((prevMotors) => ({
          ...prevMotors,
          frontright: { volts: message.volts.toFixed(1), amps: message.amps.toFixed(1) },
        }));
      }
    });

    backLeftTopic.subscribe((message) => {
      if (message.volts !== undefined && message.amps !== undefined) {
        setMotors((prevMotors) => ({
          ...prevMotors,
          backleft: { volts: message.volts.toFixed(1), amps: message.amps.toFixed(1) },
        }));
      }
    });

    backRightTopic.subscribe((message) => {
      if (message.volts !== undefined && message.amps !== undefined) {
        setMotors((prevMotors) => ({
          ...prevMotors,
          backright: { volts: message.volts.toFixed(1), amps: message.amps.toFixed(1) },
        }));
      }
    });

    return () => {
      frontLeftTopic.unsubscribe();
      frontRightTopic.unsubscribe();
      backLeftTopic.unsubscribe();
      backRightTopic.unsubscribe();
    };
  }, []);

  const drivetrainMotors = [
    { name: 'Front Left', motor: motors.frontleft },
    { name: 'Front Right', motor: motors.frontright },
    { name: 'Back Left', motor: motors.backleft },
    { name: 'Back Right', motor: motors.backright },
  ];

  const manipulatorMotors = [
    { name: 'Rail', motor: motors.rail },
    { name: 'Shoulder', motor: motors.shoulder },
    { name: 'Elbow', motor: motors.elbow },
    { name: 'Pitch', motor: motors.pitch },
    { name: 'Roll', motor: motors.roll },
    { name: 'Claw', motor: motors.claw },
  ];
  
  return (
    <div style={styles.footer}>
      <div>
        <h4 style={styles.groupLabel}>Drivetrain</h4>
        <div style={styles.leftGrid}>
          {drivetrainMotors.map(({ name, motor }) => (
            <div key={name} style={styles.dataBox}>
              <h5 style={styles.title}>{name}</h5>
              <div style={styles.grid}>
                <div style={styles.number}>{motor.volts}</div>
                <div style={styles.label}>Voltage (Volts)</div>
                <div style={styles.number}>{motor.amps}</div>
                <div style={styles.label}>Current (Amps)</div>
              </div>
            </div>
          ))}
        </div>
      </div>
  
      <div>
        <h4 style={styles.groupLabel}>Manipulator</h4>
        <div style={styles.rightGrid}>
          {manipulatorMotors.map(({ name, motor }) => (
            <div key={name} style={styles.dataBox}>
              <h5 style={styles.title}>{name}</h5>
              <div style={styles.grid}>
                <div style={styles.number}>{motor.volts}</div>
                <div style={styles.label}>Voltage (Volts)</div>
                <div style={styles.number}>{motor.amps}</div>
                <div style={styles.label}>Current (Amps)</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
  
};

const styles = {
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    backgroundColor: '#DDD',
    width: '100%',
    paddingLeft: '10px',
    paddingRight: '10px',
  },
  leftGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gridTemplateRows: 'repeat(2, 1fr)',
    gap: '10px',
  },
  rightGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gridTemplateRows: 'repeat(2, 1fr)',
    gap: '10px',
  },
  dataBox: {
    backgroundColor: '#888',
    color: 'white',
    flexDirection: 'column',
    height: '120px',
    width: '120px',
  },
  title: {
    fontSize: '16px',
    margin: 5,
  },
  number: {
    fontSize: '24px',
    margin: 0,
  },
  label: {
    fontSize: '14px',
    margin: 0,
  },
  groupLabel: {
    textAlign: 'center',
    alignItems: 'center',
    marginBottom: '5px',
    fontSize: '18px',
    color: '#000',
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
};

export default DataFooter;