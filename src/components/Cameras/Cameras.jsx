import React, { useEffect } from 'react';
import SingleCam from './SingleCam';
import CamControlHeader from './CamControlHeader';

const Cameras = ({ label, url }) => {
  // No idea how react works but need to get the variable (or just hard-coded for now) list of cameras
  useEffect(() => {
    
    return () => {
      
    };
  });

  // TODO unnamed "camArrayContainer needs some work to be useful"
  const [streamingCams, setStreamingCams] = React.useState([]);

  const onStreamRefresh = (cid, starting) => {
    if (starting) {
      // Start and add the camera
      console.log('should have started: ', cid);
      if (!streamingCams.includes(cid)) {
        setStreamingCams((prevCams) => [...prevCams, cid]);
      }
    } else {
      // Warn the user before ending the stream
      var ret = window.confirm(`Are you sure you want to stop the stream for camera ${cid}?`);
      if (!ret) {
        return;
      }
      // Stop and remove the camera
      console.log('should have stopped: ', cid);
      if (streamingCams.includes(cid)) {
        setStreamingCams((prevCams) => prevCams.filter((cam) => cam !== cid));
      }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <CamControlHeader streamUpdateFunc={onStreamRefresh}></CamControlHeader>
      <div style={styles.camArrayContainer}>
        {streamingCams.map((item, index) => (
          <SingleCam key={index} camera_id={item} streamUpdateFunc={onStreamRefresh}></SingleCam>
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
