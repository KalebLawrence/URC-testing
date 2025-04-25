import React, { useEffect, useRef, useState } from 'react';
import SingleCam from './SingleCam';
import CamControlHeader from './CamControlHeader';
import { Canvas, Rect } from 'fabric';

const Cameras = ({ label, url }) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);

  // No idea how react works but need to get the variable (or just hard-coded for now) list of cameras
  useEffect(() => {
    let page = document.getElementById('Page');
    if (canvasRef.current) {
      const initCanvas = new Canvas(canvasRef.current, {
        width: page?.offsetWidth,
        height: page?.offsetHeight,
      })
      initCanvas.renderAll();
      setCanvas(initCanvas);
      
      return () => {
        initCanvas.dispose();
      };
    }
  }, []);

  const addCameraBar = (cid) => {
    if (canvas) {
      let bar = new Rect({
        top: 0, left: 0,
        originX: 'left',
        originY: 'top',
        width: 300,
        height: 200,
        fill: 'lightgray',
        name: 'camera'+cid,
        subTargetCheck: true,
        minScaleLimit: 0.25,
        lockScalingFlip: true,
      })
      bar.setControlsVisibility({
        mt: false, mb: false, ml: false, mr: false,
        tl: false, tr: false, bl: false,
        mtr: false,
      })
      bar.on('moving', () => {
        let camera = document.getElementById('camera'+cid);
        if (camera) {
          camera.style.left = bar.left+'px';
          camera.style.top = bar.top+'px';
        }
      })
      bar.on('scaling', () => {
        let camera = document.getElementById('camera'+cid+'_frame');
        if (camera) {
          camera.style.width = bar.width*bar.scaleX+'px';
          camera.style.height = bar.height*bar.scaleY+'px';
        }
      })
      canvas.add(bar);
    }
  }

  // TODO unnamed "camArrayContainer needs some work to be useful"
  const [streamingCams, setStreamingCams] = React.useState([]);

  const onStreamRefresh = (cid, starting) => {
    if (starting) {
      // Start and add the camera
      console.log('should have started: ', cid);
      if (!streamingCams.includes(cid)) {
        setStreamingCams((prevCams) => [...prevCams, cid]);
        addCameraBar(cid);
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

        if (canvas) {
          let object = null;
          let objects = canvas.getObjects();
          for (let i = 0; i < objects.length; i++) {
            if (objects[i].name && objects[i].name === 'camera'+cid) {
              object = objects[i];
              break;
            }
          }
          canvas.remove(object);
        }
        
      }
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <CamControlHeader streamUpdateFunc={onStreamRefresh}></CamControlHeader>
      <div style={styles.camArrayContainer} id='Page'>
        <canvas id='canvas' ref={canvasRef} />
        {streamingCams.map((item, index) => (
          <SingleCam key={index} camera_id={item} streamUpdateFunc={onStreamRefresh} canvas={canvas}></SingleCam>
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
    display:'block',
    height: 'calc(100% - 60px)',
  }
};

export default Cameras;
