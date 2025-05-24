import React from 'react';
import { useState } from 'react';
import ROSLIB from 'roslib';

const ros = new ROSLIB.Ros({ url: "ws://localhost:9090" });

const GimbalControl = () => {
  const [gimbalAngle, setGimbalAngle] = useState(0);

  const gimbalAngleControl = new ROSLIB.Topic({
    ros: ros,
    name: '/gimbal_move_pos',
    messageType: 'std_msgs/msg/Float32',
  });
  
  return (
    <div>
      <div style={styles.gimbalControl}>
        <div style={styles.gimbalControlHeading}>Gimbal Control</div>
        <div>
          <label>
            Gimbal Angle:
            <input
              type="number"
              value={gimbalAngle}
              onChange={(e) => setGimbalAngle(e.target.value)}
            />
          </label>
        </div>
        <div>
          <button
            onClick={() => {
              const num = parseFloat(gimbalAngle);
              if (!isNaN(num)) {
                gimbalAngleControl.publish(new ROSLIB.Message({
                  data: num,
                }));
              }
            }}
          >
            Set Gimbal Angle
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  gimbalControl: {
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

export default GimbalControl;