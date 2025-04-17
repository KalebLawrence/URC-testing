import React, { useEffect } from 'react';
import SingleCam from './SingleCam';

const Cameras = ({ label, url }) => {
  // No idea how react works but need to get the variable (or just hard-coded for now) list of cameras
  useEffect(() => {
    
    return () => {
      
    };
  }); // Only watch `url`

  // Sorry idk how to do this yet I'll get around to it - Bill
  const cameras = [
    26, // left
    25, // front
    21, //right
    // -1, //wrist - permanent
    31, // wrist - temp
  ]

  // TODO unnamed "camArrayContainer needs some work to be useful"
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={styles.camArrayContainer}>
        {cameras.map((item, index) => (
          <SingleCam camera_id={item}></SingleCam>
        ))}
      </div>
    </div>
  );
};

const styles = {
  cameraContainer: {
    width: '400px',

    backgroundColor: 'gray',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    textAlign: 'center',
    cursor: 'move',
    // position: 'absolute', // Make sure the container is positioned absolutely within its parent
  },
  cameraView: {
    objectFit: 'cover',
    width: '100%', // Adjust the image size
    height: '100%', // Adjust the image size
  },
  label: {
    fontSize: '14px',
    color: 'white',
    marginTop: '4px',
  },
  camArrayContainer: {
    display:'inline'
  }
};

export default Cameras;
