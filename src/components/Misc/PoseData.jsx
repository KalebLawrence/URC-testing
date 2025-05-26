import React from 'react';
import { useState, useEffect } from 'react';
import ROSLIB from 'roslib';

const ros = new ROSLIB.Ros({ url: "ws://localhost:9090" });

const PoseData = () => {
  const [heading, setHeading] = useState(0);
  const [position, setPosition] = useState({latitude: 0, longitude: 0});

  const headingOffset = 0;

  const rotationListener = new ROSLIB.Topic({
    ros: ros,
    name: '/health_monitor/chassis_orientation',
    messageType: 'geometry_msgs/msg/Vector3',
  });
  useEffect(() => {rotationListener.subscribe((message) => {
    setHeading((-message.z * (180 / Math.PI) + 360) % 360 + headingOffset);
    }
  );}, []);

  const positionListener = new ROSLIB.Topic({
    ros: ros,
    name: '/mavros/global_position/global',
    messageType: 'sensor_msgs/msg/NavSatFix',
  });
  useEffect(() => {positionListener.subscribe((message) => {
    setPosition({
      latitude: message.latitude,
      longitude: message.longitude,
    })});
  }, []);
  
  return (
    <div>
      <div style={styles.gimbalControl}>
        <div style={styles.gimbalControlHeading}>Pose Data</div>
        <div>
            <h3>Heading: {heading}°</h3>
            <h3>Position: {position.latitude.toFixed(6)} LAT, {position.longitude.toFixed(6)} LONG</h3>
        </div>
      </div>
    </div>
  );
}

const styles = {
  poseControl: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: 'black',
    padding: '1px 5px',
    borderRadius: '5px',
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
  },
  gimbalControlHeading: {
    fontSize: '1.5em',
    fontWeight: 'bold',
    marginBottom: '10px',
    marginTop: '0px',
  },
}

export default PoseData;