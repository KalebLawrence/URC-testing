/**
 * Component for starting cameras efficiently
 */
import React from 'react'

// Returns camera of form {id, }
function new_camera(id, name) {
    const f = false
    return { id, name, f };
}

const front_id = 25;
const r_hip_id = 26;
const l_hip_id = 21;

// Add camera information to this list as you figure them out
const cameras = [
  new_camera(-2, 'Fisheye'),
  new_camera(-1, 'Wrist Camera'),
  new_camera(3, 'Elbow'),
  new_camera(front_id, 'Front Bumper'),
  new_camera(r_hip_id, 'Right Hip'),
  new_camera(l_hip_id, 'Left Hip'),
  new_camera(12, 'Rear view under'),
  new_camera(19, 'Front under'),
  new_camera(33, 'Scoops'),
  new_camera(18, 'Carousel'),
  new_camera(24, 'Drill Cam'),
  new_camera(22, 'Gimbal Cam'),
  // TODO need the other cameras when people can get them on

  // XXX remove test cameras
  new_camera(31, 'Common lab test camera'),
]

/** Copied from settings.hpp
  lowest, ///< 160x90, 5fps
  low, ///< 320x180, 5fps
  lowish, ///< 320x180, 10fps
  okayish, ///< 640x360, 5fps
  okay, ///< 640x360, 10fps
  okayer, ///< 640x360, 15fps
  medium, ///< 1280x720, 10fps
  mediumish, ///< 1280x720, 15fps
  highish, ///< 1920x1080, 5fps
  high, ///< 1920x1080, 10fps
  higher, ///< 1920x1080, 15fps
  highest ///< 1920x1080, 20fps
*/

const qualities = [
  'lowest (160x90, 5fps)',
  'low (320x180, 5fps)',
  'lowish (320x180, 10fps)',
  'okayish (640x360, 5fps)',
  'okay (640x360, 10fps)',
  'okayer (640x360, 15fps)',
  'medium (1280x720, 10fps)',
  'mediumish (1280x720, 15fps)',
  'highish (1920x1080, 5fps)',
  'high (1920x1080, 10fps)',
  'higher (1920x1080, 15fps)',
  'highest (1920x1080, 20fps)'
]

const CamControlHeader = ({streamUpdateFunc, camBarList}) => {
  const [selectedCameraId, setSelectedCameraId] = React.useState(cameras[0].id); // Default to the first camera (will be the one displayed in the list)
  const [currentQuality, setCurrentQuality] = React.useState(0);

  // var currentQuality = 0; // Just start at 0 because yeah
  return (
    <div style={styles.headerContainer}>
      {/* Dropdown list of available cameras */}
      <div>
        <div>Camera</div>
        <select 
          onChange={(e) => {
            setSelectedCameraId(parseInt(e.target.value))
          }}>
          {cameras.map((camera, index) => (
            <option key={index} value={camera.id}>
              {camera.name + ' (' + camera.id + ')'}
              {/* {camera.f ? ' (on)' : ' (off)'} */}
            </option>
          ))}
        </select>
      </div>
      {/* Dropdown list for selecting camera quality */}
      <div>
        <div>Quality</div>
        <select
          onChange={(e) => {
            setCurrentQuality(parseInt(e.target.value))
            console.log(`Cameras will be set to quality ${e.target.value}: ${qualities[parseInt(e.target.value)]}`)
          }}>
          {qualities.map((quality, index) => (
            <option key={quality} value={index}>
              {quality} {/* Display the quality description */}
            </option>
          ))}
        </select>
      </div>

      <div>
        <button onClick={() => {
          // Start the three drive cameras
          streamUpdateFunc(front_id, true, 2);
          streamUpdateFunc(l_hip_id, true, 2);
          streamUpdateFunc(r_hip_id, true, 2);
        }}
          style={styles.presetButton}>
          Driver
        </button>
        <button onClick={() => {
          // Only do it right if we find one, otherwise do it scuffed because we don't know which canvas is right OR one is missing
          if (camBarList) {
            const frontRect = camBarList.find(obj => obj.name === 'camera25');
            const leftRect = camBarList.find(obj => obj.name === 'camera21');
            const rightRect = camBarList.find(obj => obj.name === 'camera26');
            if (frontRect) {
              frontRect.set({
                left: 400,  // Move right
                top: 100,   // Move down
                scaleX: 1.5, // Scale horizontally
                scaleY: 1.5  // Scale vertically
              });

              frontRect.fire('moving');
              frontRect.fire('scaling');
              frontRect.blur();
            }
            if (leftRect) {
              leftRect.set({
                left: 0,  // Move right
                top: 100,   // Move down
                scaleX: 1.2, // Scale horizontally
                scaleY: 1.2  // Scale vertically
              });

              leftRect.fire('moving');
              leftRect.fire('scaling', { target: leftRect});
            }
            if (rightRect) {
              rightRect.set({
                left: 900,  // Move right
                top: 100,   // Move down
                scaleX: 1.2, // Scale horizontally
                scaleY: 1.2  // Scale vertically
              });

              rightRect.fire('moving', { target: rightRect});
              rightRect.fire('scaling', { target: rightRect});
            }
          }     
        }}
          style={styles.presetButton}>
          Adjust position
        </button>
      </div>


      <button onClick={() => {

        // Move their elements

      }}
        style={styles.presetButton}>
        Manipulator
      </button>

      {/* Numeric warning Button for STREAM starting (quality based) */}
      <button onClick={() => {
        if (currentQuality >= 6) {
          var ret = window.confirm(`Starting a stream at quality ${currentQuality} (${qualities[currentQuality]}) may cause performance issues. Are you sure you want to continue?`);
          if (!ret) {
            return; // User cancelled
          }
        }
        streamUpdateFunc(selectedCameraId, true, currentQuality)
      }}
        style={styles.startButton}>
        Start Stream
      </button>
    </div>
  );
}

const styles = {
  headerContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px',
    backgroundColor: '#333',
    color: '#fff',
    height: '35px', // total height of 55px
  },
  startButton: {
    padding: '10px 20px',
    backgroundColor: '#007BFF',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  presetButton: {
    padding: '4px 4px',
    margin: '0 0 1px 0 ',
    backgroundColor: '#007BFF',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    display: 'block'
  }
};

export default CamControlHeader;