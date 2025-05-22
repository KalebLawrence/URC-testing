import React, { useEffect, useRef, useState } from 'react';
import SingleCam from './SingleCam';
import CamControlHeader from './CamControlHeader';
import { Canvas, Rect } from 'fabric';
import ROSLIB from 'roslib';

const ros = new ROSLIB.Ros({ url: "ws://localhost:9090" });
const stream_start = 1;
const stream_stop = 3;

const Cameras = ({ label, url }) => {
  const canvasRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [camBarList, setCamBarList] = useState([]);

  const cm_msg = new ROSLIB.Topic({
    ros,
    name: '/camera_manager',
    messageType: 'robot_interfaces/msg/CameraManagerCommand',
  });
  
  useEffect(() => {
    ros.on('connection', () => {
      console.log('Cameras connected to ROS!');
    });

    ros.on('error', (error) => {
      console.error('Cameras: connection error:', error);
    });

    ros.on('close', () => {
      console.log('Cameras: connection closed');
    });

    return () => {
      // ros.close();
      console.log('Cameras: ROS connection closed');
    };
  }, []);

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
        width: cid === -2 ? 300 : 320,
        height: cid === -2 ? 300: 180,
        // TODO fill blank or removed at some point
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
      setCamBarList((prevBars) => [...prevBars, bar])
    }
  }

  const removeCameraBar = (cid) => {
    if (canvas) {
      console.debug('before')
      console.debug(canvas.getObjects())
      const objects = canvas.getObjects();
      const barToRemove = objects.find(obj => obj.name === 'camera' + cid);
      if (barToRemove) {
        console.log((barToRemove))
        canvas.remove(barToRemove);
        setCamBarList((prevBars) => prevBars.filter((bar) => bar !== barToRemove));
      }
      console.debug('after')
      console.debug(canvas.getObjects())
    }
  }

  const [streamingCams, setStreamingCams] = React.useState([]);

  const onStreamRefresh = (cid, starting, reqQuality) => {
    console.log(`onStreamRefresh called with cid: ${cid}, starting: ${starting}, reqQuality: ${reqQuality}`);
    var tmp = cid;

    if (cid === -1) {
      tmp = 40; // Realsense array number
    } else if (cid === -2) {
      tmp = 80; // Fisheye array number
    }

    const effcid = tmp;
    if (starting) {
      // Start and add the camera
      if (!streamingCams.includes(effcid)) {
        setStreamingCams((prevCams) => [...prevCams, effcid]);
        addCameraBar(cid); // This uses raw cid because it matches the div name on special cases (-1, ...)
      }

      // TODO cover case (just downsize it to 640x360) of starting realsense too high (it's 848x480)

      // Publish the message anyway for safety
      const msg = {
        command_type: stream_start, // stream start
        camera_id: cid, // current camera
        quality: reqQuality, // Set quality as passed
        attribute: 100, // doesn't matter
        attr_value: 0 // doesn't matter
      }

      console.log(msg)

      cm_msg.publish(new ROSLIB.Message(msg));

      console.log(`published ${cid} start at quality ${reqQuality} `)
    } else {
      // Warn the user before ending the stream
      var ret = window.confirm(`Are you sure you want to stop the stream for camera ${cid}?`);
      if (ret) {
        // Stop and remove the camera
        if (streamingCams.includes(effcid)) {
          setStreamingCams((prevCams) => prevCams.filter((cam) => cam !== effcid));
          removeCameraBar(cid);
        }

        const msg = {
          command_type: stream_stop, // stream stop
          camera_id: cid, // current camera
          quality: 0, // irrelevant
          attribute: 100, // doesn't matter
          attr_value: 0 // doesn't matter
        }

        cm_msg.publish(new ROSLIB.Message(msg));
      }
    }
  };

  return (
    <div 
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        zIndex: 9999 // FIXME this isn't the solution
      }}>
      <CamControlHeader
        streamUpdateFunc={onStreamRefresh}
        camBarList={camBarList}
      ></CamControlHeader>
      <div style={styles.camArrayContainer} id='Page'>
        <canvas id='canvas' ref={canvasRef}/>
        {streamingCams.map((item, _index) => (
          <SingleCam
            key={item} // DO NOT MAKE THIS INDEX!! IT MUST BE CONSISTENT AS TO NOT RE-RENDER ON UPDATE!!
            camera_id={item}
            streamUpdateFunc={onStreamRefresh}
            cm_ros_interface={cm_msg}
            canvas={canvas}>
          </SingleCam>
        ))}
      </div>
    </div>
  );
};

const styles = {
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
