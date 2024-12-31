import React, { useEffect, useState } from 'react';
import CmdVelJoystick from '../CmdVelJoystick/CmdVelJoystick';
import ROSLIB from 'roslib';

const DISP_NUM_LIM = 100.00;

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
      url: 'ws://localhost:9090',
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

    const topics = [
      { name: '/front_left_data', key: 'frontleft' },
      { name: '/front_right_data', key: 'frontright' },
      { name: '/back_left_data', key: 'backleft' },
      { name: '/back_right_data', key: 'backright' },

      { name: '/rail_data', key: 'rail' },
      { name: '/shoulder_data', key: 'shoulder' },
      { name: '/elbow_data', key: 'elbow' },
      { name: '/pitch_data', key: 'pitch' },
      { name: '/roll_data', key: 'roll' },
      { name: '/claw_data', key: 'claw' },

    ];

    const subscriptions = topics.map(({ name, key }) => {
      const topic = new ROSLIB.Topic({
        ros: ros,
        name: name,
        messageType: 'std_msgs/Float64',
      });

      // Uncomment the commented portions to get real data
      topic.subscribe((message) => {
        // if (message.volts !== undefined && message.amps !== undefined) {
          setMotors((prevMotors) => ({
            ...prevMotors,
            [key]: {
              // volts: message.volts,
              // amps: message.amps,
              volts: message.data,
              amps: message.data,
            },
          }));
        // }
      });

      return topic;
    });

    return () => {
      subscriptions.forEach((topic) => topic.unsubscribe());
    };
  }, []);

  const renderMotorData = (name, motor) => (
    <div key={name} style={styles.dataBox}>
      <div style={styles.label}>{name}</div>
      <div style={styles.grid}>
        <div style={styles.number}>
          {motor.volts > DISP_NUM_LIM ? "large volts" : `${motor.volts.toFixed(1)} volts`}<br />
          {motor.amps > DISP_NUM_LIM ? "large amps" : `${motor.amps.toFixed(1)} amps`}
        </div>
        <div style={styles.resetButton}>Reset</div>
      </div>
    </div>
  );
  

  const drivetrainMotors = [
    { name: 'Front (L)', motor: motors.frontleft },
    { name: 'Front (R)', motor: motors.frontright },
    { name: 'Back (L)', motor: motors.backleft },
    { name: 'Back (R)', motor: motors.backright },
  ];

  const manipulatorMotors = [
    { name: 'Rail', motor: motors.rail },
    { name: 'Shoulder', motor: motors.shoulder },
    { name: 'Elbow', motor: motors.elbow },
    { name: 'Pitch', motor: motors.pitch },
    { name: 'Roll', motor: motors.roll },
    { name: 'Claw', motor: motors.claw },
  ];

const styles = {
    footer: {
      display: 'flex',
      flexDirection: 'row',
      backgroundColor: '#DDD',
      width: '100%',
      alignItems: 'center',
    },
    footerElectronicsData: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      // width: '100%',
      paddingLeft: '10px',
      paddingRight: '10px',
    },
    groupContainer: {
      marginBottom: '15px',
    },
    manipulatorGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(6, 1fr)',
      gap: '5px',
    },
    driveGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '5px',
    },
    dataBox: {
      backgroundColor: '#888',
      color: 'white',
      flexDirection: 'column',
      height: '60px',
      width: '80px',
    },
    label: {
      fontSize: '15px',
      margin: '4px',
      textAlign: 'left',
    },
    title: {
      fontSize: '12px',
    },
    number: {
      fontSize: '15px',
      margin: '-6px',
      textAlign: 'center',
    },
    grid: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
    resetButton:{
      backgroundColor: '#FF0000',
      margin: '8px',
      width: '80px',
      height: '17px',
      fontSize: '15px',
      textAlign: 'center',
      
    },
    communicationContainer: {
      backgroundColor: '#FF0000',
      fontSize: '16px',
      width: '100px',
      height: '100px',
      textAlign: 'center',
      flexDirection: 'column',


    },
  };

  return (
    <div style={styles.footer}>
      <CmdVelJoystick></CmdVelJoystick>

      <div style={styles.footerElectronicsData}>
        <div style={styles.groupContainer}>
          <div style={styles.title}>Drivetrain</div>
          <div style={styles.driveGrid}>
            {drivetrainMotors.map(({ name, motor }) => renderMotorData(name, motor))}
          </div>
        </div>
        <div style={styles.groupContainer}>
        <div style={styles.title}>Manipulator</div>
        <div style={styles.manipulatorGrid}>
            {manipulatorMotors.map(({ name, motor }) => renderMotorData(name, motor))}
          </div>
        </div>
      </div>

      <div style={styles.communicationContainer}>
        <div>hi</div>
        <div>bye</div>

      </div>

      <div>
        Signal Strength
      </div>

    </div>

  );
};

export default DataFooter;