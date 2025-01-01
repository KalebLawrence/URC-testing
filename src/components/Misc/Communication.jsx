import React, { useState, useEffect } from 'react';
import ROSLIB from 'roslib';

const Communication = () => {
  const [delay, setDelay] = useState(0.0);
  const [packetLoss, setPacketLoss] = useState(0.0);
  const [signalStrength, setSignalStrength] = useState(0.0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ros = new ROSLIB.Ros({
      url: 'ws://localhost:9090',
    });

    ros.on('connection', () => {
      console.log('Connected to ROS');
    });

    ros.on('error', (error) => {
      console.error('Error in ROS connection:', error);
      setError('ros connection error');
    });

    ros.on('close', () => {
      console.log('Connection closed');
    });

    const delayTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/signal_delay',
      messageType: 'std_msgs/msg/Float32',
    });

    const packetLossTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/packet_loss',
      messageType: 'std_msgs/msg/Float32',
    });

    const signalStrengthTopic = new ROSLIB.Topic({
      ros: ros,
      name: '/signal_strength',
      messageType: 'std_msgs/msg/Float32',
    });

    delayTopic.subscribe((message) => {
      setDelay(message.data);
    });

    packetLossTopic.subscribe((message) => {
      setPacketLoss(message.data);
    });

    signalStrengthTopic.subscribe((message) => {
      setSignalStrength(message.data);
    });

    return () => {
      delayTopic.unsubscribe();
      packetLossTopic.unsubscribe();
      signalStrengthTopic.unsubscribe();
      ros.close();
    };
  }, []);

  const styles = {
    label: {
      fontSize: '14px'
    },
    box: {
      backgroundColor: 'gray',
      color: 'white',
      padding: '5px',
    },
    text: {
      fontSize: '16px'
    }
  }

  return (
    <div style={styles.box}>
      <div style={styles.label} >communications</div>
        <div style={styles.text}>
          <div>delay: {delay.toFixed(2)} ms</div>
          <div>packet loss: {packetLoss.toFixed(2)} %</div>
          <div>signal strength: {signalStrength.toFixed(2)} dBm</div>
        </div>
    </div>
  );
};

export default Communication;
