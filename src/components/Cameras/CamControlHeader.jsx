/**
 * Component for starting cameras efficiently
 */
import React from 'react'

// Returns camera of form {id, }
function new_camera(id, name) {
    const f = false
    return { id, name, f };
}

// IDs
const Fisheye_id = -2;
const wrist_id = 1;
const elbow_id = 3;
const front_id = 25;
const r_hip_id = 26;
const l_hip_id = 21;
const rear_under_id = 12;
const front_under_id = 19;
const gimbal_id = 22;
const scoops_id = 33;
const carousel_id = 18;
const drill_id = 24;

// Names (rect elements)
const fisheye_cam_name = 'camera'+Fisheye_id;
const wrist_cam_name = 'camera'+wrist_id;
const elbow_cam_name = 'camera'+elbow_id;
const front_cam_name = 'camera'+front_id;
const r_hip_cam_name = 'camera'+r_hip_id;
const l_hip_cam_name = 'camera'+l_hip_id;
const rear_under_cam_name = 'camera'+rear_under_id;
const front_under_cam_name = 'camera'+front_under_id;
const gimbal_cam_name = 'camera'+gimbal_id;
const scoops_cam_name = 'camera'+scoops_id;
const carousel_cam_name = 'camera'+carousel_id;
const drill_cam_name = 'camera'+drill_id;

// Add camera information to this list as you figure them out
const cameras = [
  new_camera(Fisheye_id, 'Fisheye'),
  new_camera(wrist_id, 'Wrist Camera'),
  new_camera(elbow_id, 'Elbow'),
  new_camera(front_id, 'Front Bumper'),
  new_camera(r_hip_id, 'Right Hip'),
  new_camera(l_hip_id, 'Left Hip'),
  new_camera(rear_under_id, 'Rear view under'),
  new_camera(front_under_id, 'Front under'),
  new_camera(gimbal_id, 'Gimbal'),
  new_camera(scoops_id, 'Scoops'),
  new_camera(carousel_id, 'Carousel'),
  new_camera(drill_id, 'Drill Cam'),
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
  'Soulja (160x90, 5fps)', // Aliasing lowest as 'Soulja' (inside thing) for readability
  'low (320x180, 5fps)',
  'lowish (320x180, 10fps)',
  'okay (slow) (640x360, 5fps)',
  'okay (640x360, 10fps)',
  'okayer (640x360, 15fps)',
  'medium (1280x720, 10fps)',
  'medium-er (1280x720, 15fps)',
  'high (slow) (1920x1080, 5fps)',
  'high (1920x1080, 10fps)',
  'higher (1920x1080, 15fps)',
  'highest (1920x1080, 20fps)'
]

const CamControlHeader = ({streamUpdateFunc, camBarList}) => {
  const [selectedCameraId, setSelectedCameraId] = React.useState(cameras[0].id); // Default to the first camera (will be the one displayed in the list)
  const [currentQuality, setCurrentQuality] = React.useState(2);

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
          }}
          defaultValue={currentQuality} // Default to 'lowish'
        >
          {qualities.map((quality, index) => (
            <option
              key={quality}
              value={index}
            >
              {quality} {/* Display the quality description */}
            </option>
          ))}
        </select>
      </div>

      <div>
        <button onClick={() => {
          // Start the drive cameras
          streamUpdateFunc(l_hip_id, true, 2);
          streamUpdateFunc(front_under_id, true, 2);
          streamUpdateFunc(r_hip_id, true, 2);

          streamUpdateFunc(front_id, true, 2);

          streamUpdateFunc(Fisheye_id, true, 2);
          streamUpdateFunc(rear_under_id, true, 2);
          streamUpdateFunc(gimbal_id, true, 2);
        }}
          style={styles.presetButton}>
          Driver
        </button>
        <button onClick={() => {
          // Only do it right if we find one, otherwise do it scuffed because we don't know which canvas is right OR one is missing
          if (camBarList) {
            const frontRect = camBarList.find(obj => obj.name === front_cam_name);
            const leftRect = camBarList.find(obj => obj.name === l_hip_cam_name);
            const rightRect = camBarList.find(obj => obj.name === r_hip_cam_name);
            const frontUnderRect = camBarList.find(obj => obj.name === front_under_cam_name);
            const fisheyeRect = camBarList.find(obj => obj.name === fisheye_cam_name);
            const gimbalRect = camBarList.find(obj => obj.name === gimbal_cam_name);
            const rearUnderRect = camBarList.find(obj => obj.name === rear_under_cam_name);

            // Move all found elements
            if (frontRect) {
              frontRect.set({
                left: 200,  // Move right
                top: 220,   // Move down
                scaleX: 1.3, // Scale horizontally
                scaleY: 1.3  // Scale vertically
              });

              frontRect.fire('moving');
              frontRect.fire('scaling');
            }
            if (leftRect) {
              leftRect.set({
                left: 0,  // Move right
                top: 0,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              leftRect.fire('moving');
              leftRect.fire('scaling');
            }
            if (rightRect) {
              rightRect.set({
                left: 600,  // Move right
                top: 0,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              rightRect.fire('moving');
              rightRect.fire('scaling');
            }
            if (frontUnderRect) {
              frontUnderRect.set({
                left: 300,  // Move right
                top: 0,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              frontUnderRect.fire('moving');
              frontUnderRect.fire('scaling');
            }
            if (fisheyeRect) {
              fisheyeRect.set({
                left: 0,  // Move right
                top: 500,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              fisheyeRect.fire('moving');
              fisheyeRect.fire('scaling');
            }
            if (gimbalRect) {
              gimbalRect.set({
                left: 600,  // Move right
                top: 500,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              gimbalRect.fire('moving');
              gimbalRect.fire('scaling');
            }
            if (rearUnderRect) {
              rearUnderRect.set({
                left: 300,  // Move right
                top: 500,   // Move down
                scaleX: 0.85, // Scale horizontally
                scaleY: 0.85  // Scale vertically
              });

              rearUnderRect.fire('moving');
              rearUnderRect.fire('scaling');
            }
          }     
        }}
          style={styles.presetButton}>
          Adjust position
        </button>
      </div>


      <div>
        <div style={{ display: 'flex', flexDirection: 'row' }}>
          <button onClick={() => {
            // Start the delivery cameras
            streamUpdateFunc(wrist_id, true, 2);
            streamUpdateFunc(elbow_id, true, 2);
            streamUpdateFunc(front_under_id, true, 2);
            streamUpdateFunc(front_id, true, 1);
            streamUpdateFunc(Fisheye_id, true, 2);
          }}
            style={styles.presetButton}>
            Delivery
          </button>
          <button onClick={() => {
            // Start the delivery cameras (replace fisheye with gimbal)
            streamUpdateFunc(wrist_id, true, 2);
            streamUpdateFunc(elbow_id, true, 2);
            streamUpdateFunc(front_under_id, true, 2);
            streamUpdateFunc(front_id, true, 1);
            streamUpdateFunc(gimbal_id, true, 2);
          }}
            style={{ ...styles.presetButton, marginLeft: 'auto' }}>
            ES
            </button>
          </div>
          <button onClick={() => {
            // Only do it right if we find one, otherwise do it scuffed because we don't know which canvas is right OR one is missing
            if (camBarList) {
              const frontRect = camBarList.find(obj => obj.name === front_cam_name);
              const leftRect = camBarList.find(obj => obj.name === l_hip_cam_name);
              const rightRect = camBarList.find(obj => obj.name === r_hip_cam_name);
              const frontUnderRect = camBarList.find(obj => obj.name === front_under_cam_name);
              const fisheyeRect = camBarList.find(obj => obj.name === fisheye_cam_name);
              const gimbalRect = camBarList.find(obj => obj.name === gimbal_cam_name);
              const rearUnderRect = camBarList.find(obj => obj.name === rear_under_cam_name);

              // Move all found elements
              if (frontRect) {
                frontRect.set({
                  left: 200,  // Move right
                  top: 220,   // Move down
                  scaleX: 1.3, // Scale horizontally
                  scaleY: 1.3  // Scale vertically
                });

                frontRect.fire('moving');
                frontRect.fire('scaling');
              }
              if (leftRect) {
                leftRect.set({
                  left: 0,  // Move right
                  top: 0,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                leftRect.fire('moving');
                leftRect.fire('scaling');
              }
              if (rightRect) {
                rightRect.set({
                  left: 600,  // Move right
                  top: 0,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                rightRect.fire('moving');
                rightRect.fire('scaling');
              }
              if (frontUnderRect) {
                frontUnderRect.set({
                  left: 300,  // Move right
                  top: 0,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                frontUnderRect.fire('moving');
                frontUnderRect.fire('scaling');
              }
              if (fisheyeRect) {
                fisheyeRect.set({
                  left: 0,  // Move right
                  top: 500,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                fisheyeRect.fire('moving');
                fisheyeRect.fire('scaling');
              }
              if (gimbalRect) {
                gimbalRect.set({
                  left: 600,  // Move right
                  top: 500,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                gimbalRect.fire('moving');
                gimbalRect.fire('scaling');
              }
              if (rearUnderRect) {
                rearUnderRect.set({
                  left: 300,  // Move right
                  top: 500,   // Move down
                  scaleX: 0.85, // Scale horizontally
                  scaleY: 0.85  // Scale vertically
                });

                rearUnderRect.fire('moving');
                rearUnderRect.fire('scaling');
              }
            }     
          }}
            style={styles.presetButton}>
            Adjust position
        </button>
      </div>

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