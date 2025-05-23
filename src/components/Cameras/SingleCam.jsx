/**
 * Component for a singular camera that is to be displayed by Cameras.jsx
 */
import ROSLIB from 'roslib';
import React from 'react';

const hardware_restart = 4;
const attribute_modify = 5;
const attr_stream_resolution = 7;
const attr_stream_fps = 9;

function getUrl(cid) {
  if (cid === -1) {
    return "http://192.168.1.69:8889/wrist"
  } else if (cid === -2) {
    return "http://192.168.1.69:8889/fisheye"
  } else if (cid >= 0) {
    return "http://192.168.1.69:8889/logi" + cid
  } else {
    console.error(`Invalid cid ${cid} of type ${typeof (cid)}`)
    return ''
  }
}

function make_res_obj(resStr, qualId) {
  const obj = {}
  obj.res = resStr;
  obj.quality_id = qualId;
  return obj;
}

// Just has resolutions and a midpoint-ish quality (as you don't need the fps component)
const resolutions = [
  make_res_obj('160x90', 0), // lowest
  make_res_obj('320x180', 1), // low/lowish
  make_res_obj('640x360', 4), // okayish/okay/okayer
  make_res_obj('1280x720', 6), // medium/mediumish
  make_res_obj('1920x1080', 10) // highish/high/higher/highest
]

function flip(cid) {
  let camera = document.getElementById('camera' + cid + '_frame');
  if (camera) {
    if (camera.style.transform === '') {
      camera.style.transform = 'rotate(180deg)';
      console.log('flipped ', cid);
    } else {
      camera.style.transform = '';
      console.log('unflipped ', cid)
    }
  }
}

const SingleCam = ({
  camera_id,
  streamUpdateFunc,
  canvas,
  cm_ros_interface
}) => {
  if (!cm_ros_interface) {
    console.error(`cm_ros_interface is not defined in SingleCam ${camera_id} component - settings will not be available`);
  }

  // Realsense is hidden in index 40
  if (camera_id === 40) {
    camera_id = -1; // Realsense special case
    console.log('Changing camera_id to -1 for Realsense special case');
  }

  // Fisheye is hidden in index 80
  if (camera_id === 80) {
    camera_id = -2;
    console.log('Changing camera_id to -2 for fisheye special case');
  }

  // TODO see if we can pass in the current quality from the parent component to default these correctly
  const [desired_fps, setDesiredFps] = React.useState('15');
  const [currentResolution, setCurrentResolution] = React.useState(1); // Default to low resolution (320x180)

  const change_fps = (fps) => {
    if (fps > 30) {
      fps = 30;
    }
    if (fps <= 0) {
      fps = 1;
    }
    cm_ros_interface.publish(new ROSLIB.Message({
      command_type: attribute_modify,
      camera_id: camera_id,
      quality: 0, // doesn't matter
      attribute: attr_stream_fps,
      attr_value: fps
    }));
    console.log(`Set FPS for camera ${camera_id} to ${fps}`);
  }

  const change_res = (resolution_id) => {
    if (resolution_id < 0 || resolution_id > 10) {
      console.error(`Invalid resolution ID: ${resolution_id} for camera ${camera_id}`);
      return;
    }

    // Confirm if they choose a high resolution
    if (resolution_id >= 6) {
      const confirmMessage = `Setting a high resolution may cause performance issues. Are you sure you want to set the resolution to ${resolutions.find(res => res.quality_id === resolution_id).res}?`;
      if (!window.confirm(confirmMessage)) {
        return;
      }
    }

    cm_ros_interface.publish(new ROSLIB.Message({
      command_type: attribute_modify,
      camera_id: camera_id,
      quality: 0, // doesn't matter
      attribute: attr_stream_resolution,
      attr_value: resolution_id
    }));
    console.log(`Set resolution for camera ${camera_id} to ${resolution_id}`);
  }

  const hardwareRestart = () => {
    cm_ros_interface.publish(new ROSLIB.Message({
      command_type: hardware_restart,
      camera_id: camera_id,
      quality: 0, // doesn't matter
      attribute: 0, // doesn't matter
      attr_value: 0 // doesn't matter
    }));

    console.log(`Sent hardware restart command for camera ${camera_id}`);
  }

  const title = 'cam_' + camera_id
  return (
    <div id={'camera' + camera_id} style={styles.container}>
      <div style={styles.ID_display}>{camera_id}</div>
      <div>
        <iframe
          // style={styles.frameStyle}
          style={camera_id === -2 ? styles.squareFrameStyle : styles.frameStyle}
          title={title}
          src={getUrl(camera_id)}
          id={'camera' + camera_id + '_frame'}
        ></iframe>
      </div>

      {/* Controls for the camera */}
      <details style={{
        pointerEvents: 'auto',
        cursor: 'pointer'
      }}>
        <summary>Controls</summary>
        <div>
          {/* First row of controls */}
          <div>
            {/* Stop Stream button */}
            <button onClick={() => streamUpdateFunc(camera_id, false, 0)} style={styles.startButton}>
              Stop Stream
            </button>

            {/* FPS input field */}
            <input
              style={styles.inputStyle}
              type="text"
              value={desired_fps}
              onChange={(e) => {
                if (e.target.value.length > 2) {
                  e.target.value = e.target.value.substring(0, 2); // limit input to 2 digits
                }
                const fps = parseInt(e.target.value);
                if (!isNaN(fps)) {
                  if (fps > 0 && e.target.value[0] === '0') {
                    e.target.value = e.target.value.substring(1); // remove leading zero if any
                  }
                  setDesiredFps(e.target.value);
                } else if (e.target.value === '') {
                  setDesiredFps('0')
                } else {
                  console.warn(`Use numbers only for FPS input. Erroneous input: ${e.target.value}`);
                }
              }}
            />
            <button onClick={() => change_fps(parseInt(desired_fps))} style={styles.startButton}>
              Set FPS
            </button>
          </div>

          {/* Second row of controls */}
          <div style={{ marginTop: '8px' }}>
            {/* Resolution dropdown */}
            <select
              style={styles.clickFix}
              onChange={(e) => {
                console.log(`Selected resolution ID: ${e.target.value} corresponds to ${resolutions.find(res => res.quality_id === parseInt(e.target.value)).res} (You must still press the button to set this)`);
                setCurrentResolution(parseInt(e.target.value));
              }}
              defaultValue={currentResolution}
            >
              {resolutions.map((resObj, index) => (
                <option key={index} value={resObj.quality_id}>
                  {resObj.res} {/* Display the resolution string */}
                </option>
              ))}
            </select>
            <button style={styles.startButton} onClick={() => {
              change_res(currentResolution);
            }}>
              Set Resolution
            </button>
          </div>

          {/* Third row */}
          <div style={{ marginTop: '8px' }}>
            {/* Hardware restart */}
            <button style={styles.hwResetButton} onClick={() => hardwareRestart()}>
              Hardware Restart
            </button>
            {/* Flip buttons */}
            <button onClick={() => flip(camera_id)} style={styles.utilityButton}>
              Flip
            </button>
          </div>
        </div>
      </details>
    </div>
  );
}

const styles = {
  container: {
    position: 'absolute',
    left: 0,
    top: 0,
    transform: 'translateY(55px)',
    pointerEvents: 'none',
    backgroundColor: 'lightgray',
    padding: '4px',
    borderRadius: '6px',
  },
  ID_display: {
    borderRadius: '8px',
    margin: '3px',
    position: 'absolute',
    fontSize: '2em',
    color: 'white',
    backgroundColor: 'gray',
    opacity: 0.4,
  },
  frameStyle: {
    width: '320px',
    height: '180px',
    // background: 'linear-gradient(90deg,rgba(42, 123, 155, 1) 0%, rgba(87, 199, 133, 1) 50%, rgba(237, 221, 83, 1) 100%)',
  },
  squareFrameStyle: {
    width: '300px',
    height: '300px',
  },
  // button: {
  //   display: 'inline-block',
  //   padding: '3px 8px',
  //   backgroundColor: '#FF4B10',
  //   color: '#fff',
  //   border: 'none',
  //   borderRadius: '5px',
  //   cursor: 'pointer',
  //   pointerEvents: 'auto',
  //   marginRight: '5px',
  // },
  startButton: {
    display: 'inline-block',
    padding: '3px 8px',
    backgroundColor: '#FF4B10',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    pointerEvents: 'auto',
    cursor: 'pointer',
  },
  inputStyle: {
    width: '3.5rem',
    pointerEvents: 'auto',
  },
  hwResetButton: {
    // margin: '0 0 0 8px',
    padding: '3px 8px',
    backgroundColor: '#FF2222',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    pointerEvents: 'auto',
    cursor: 'pointer',
  },
  utilityButton: {
    display: 'inline-block',
    padding: '3px 8px',
    backgroundColor: '#8E98FF',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    pointerEvents: 'auto',
    marginRight: '5px',
  }
}

export default SingleCam;