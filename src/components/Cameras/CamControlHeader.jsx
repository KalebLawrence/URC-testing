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

const ES_Indicator = 'ES'; // ES mode
const Delivery_Indicator = 'Delivery'; // Delivery mode

const CamControlHeader = ({streamUpdateFunc, camBarList}) => {
  const [selectedCameraId, setSelectedCameraId] = React.useState(cameras[0].id); // Default to the first camera (will be the one displayed in the list)
  const [currentQuality, setCurrentQuality] = React.useState(2);
  const [armMode, setArmMode] = React.useState(ES_Indicator); // Default to ES mode
  const [drillMode, setDrillMode] = React.useState(false); // Default to false, not in drill mode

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
        style={styles.startStreamButton}>
        Start Stream
      </button>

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
                left: 580,  // Move right
                top: 340,   // Move down
                scaleX: 2.3, // Scale horizontally
                scaleY: 2.3  // Scale vertically
              });

              frontRect.fire('moving');
              frontRect.fire('scaling');
            }
            if (leftRect) {
              leftRect.set({
                left: 100,  // Move right
                top: 0,   // Move down
                scaleX: 1.75, // Scale horizontally
                scaleY: 1.75  // Scale vertically
              });

              leftRect.fire('moving');
              leftRect.fire('scaling');
            }
            if (rightRect) {
              rightRect.set({
                left: 1240,  // Move right
                top: 0,   // Move down
                scaleX: 1.75, // Scale horizontally
                scaleY: 1.75  // Scale vertically
              });

              rightRect.fire('moving');
              rightRect.fire('scaling');
            }
            if (frontUnderRect) {
              frontUnderRect.set({
                left: 670,  // Move right
                top: 0,   // Move down
                scaleX: 1.75, // Scale horizontally
                scaleY: 1.75  // Scale vertically
              });

              frontUnderRect.fire('moving');
              frontUnderRect.fire('scaling');
            }
            if (fisheyeRect) {
              fisheyeRect.set({
                left: 0,  // Move right
                top: 450,   // Move down
                scaleX: 1.85, // Scale horizontally
                scaleY: 1.85  // Scale vertically
              });

              fisheyeRect.fire('moving');
              fisheyeRect.fire('scaling');
            }
            if (gimbalRect) {
              gimbalRect.set({
                left: 1330,  // Move right
                top: 355,   // Move down
                scaleX: 2.2, // Scale horizontally
                scaleY: 2.2  // Scale vertically
              });

              gimbalRect.fire('moving');
              gimbalRect.fire('scaling');
            }
            if (rearUnderRect) {
              rearUnderRect.set({
                left: 690,  // Move right
                top: 790,   // Move down
                scaleX: 1.5, // Scale horizontally
                scaleY: 1.5  // Scale vertically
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
            setArmMode(Delivery_Indicator); // Delivery mode
          }}
            style={styles.presetButton}>
            Delivery
          </button>
          <button onClick={() => {
            // Start the ES cameras (replace fisheye with gimbal)
            streamUpdateFunc(wrist_id, true, 2);
            streamUpdateFunc(elbow_id, true, 2);
            streamUpdateFunc(front_under_id, true, 2);
            streamUpdateFunc(front_id, true, 1);
            streamUpdateFunc(gimbal_id, true, 2);
            setArmMode(ES_Indicator); // ES mode
          }}
            style={{ ...styles.presetButton, marginLeft: 'auto' }}>
            ES
          </button>
          </div>
          <button onClick={() => {
            // Only do it right if we find one, otherwise do it scuffed because we don't know which canvas is right OR one is missing
            if (camBarList) {
              const wristRect = camBarList.find(obj => obj.name === wrist_cam_name);
              const elbowRect = camBarList.find(obj => obj.name === elbow_cam_name);
              const frontUnderRect = camBarList.find(obj => obj.name === front_under_cam_name);
              const frontRect = camBarList.find(obj => obj.name === front_cam_name);
              const fisheyeRect = camBarList.find(obj => obj.name === fisheye_cam_name);
              const gimbalRect = camBarList.find(obj => obj.name === gimbal_cam_name);

              // Move all found elements
              if (wristRect) {
                wristRect.set({
                  left: 0,  // Move right
                  top: 0,   // Move down
                  scaleX: 2.7, // Scale horizontally
                  scaleY: 2.7  // Scale vertically
                });

                wristRect.fire('moving');
                wristRect.fire('scaling');
              }
              if (elbowRect) {
                elbowRect.set({
                  left: 880,  // Move right
                  top: 0,   // Move down
                  scaleX: 2.7, // Scale horizontally
                  scaleY: 2.7  // Scale vertically
                });

                elbowRect.fire('moving');
                elbowRect.fire('scaling');
              }
              if (frontUnderRect) {
                frontUnderRect.set({
                  left: 0,  // Move right
                  top: 530,   // Move down
                  scaleX: 2.2, // Scale horizontally
                  scaleY: 2.2  // Scale vertically
                });

                frontUnderRect.fire('moving');
                frontUnderRect.fire('scaling');
              }
              if (frontRect) {
                frontRect.set({
                  left: 720,  // Move right
                  top: 530,   // Move down
                  scaleX: 2.2, // Scale horizontally
                  scaleY: 2.2  // Scale vertically
                });

                frontRect.fire('moving');
                frontRect.fire('scaling');
              }
              if (armMode === Delivery_Indicator) {
                if (fisheyeRect) {
                  fisheyeRect.set({
                    left: 1440,  // Move right
                    top: 530,   // Move down
                    scaleX: 1.8, // Scale horizontally
                    scaleY: 1.8  // Scale vertically
                  });

                  fisheyeRect.fire('moving');
                  fisheyeRect.fire('scaling');
                }
              } else {
                if (gimbalRect) {
                  gimbalRect.set({
                    left: 1440,  // Move right
                    top: 530,   // Move down
                    scaleX: 1.8, // Scale horizontally
                    scaleY: 1.8  // Scale vertically
                  });

                  gimbalRect.fire('moving');
                  gimbalRect.fire('scaling');
                }
              }
            }     
          }}
            style={styles.presetButton}>
            Adjust position
        </button>
      </div>

      <div styles={{}}>science →</div>
      <div>
        <div style={{ display: 'flex', flexDirection: 'row' }}>
          <button onClick={() => {
            // Start by opening any cameras that we want to drive with
            streamUpdateFunc(front_under_id, true, 4); // Front under, 640x360, 5fps
            streamUpdateFunc(front_id, true, 1); // Front, 320x180, 5fps
            streamUpdateFunc(gimbal_id, true, 2); // Gimbal, DOESNT MATTER (NOTE: DRIVER MUST CHANGE RESOLUTION MANUALLY)
            streamUpdateFunc(l_hip_id, true, 1); // Left hip, 320x180, 5fps
            streamUpdateFunc(r_hip_id, true, 1); // Right hip, 320x180, 5fps
            streamUpdateFunc(rear_under_id, true, 1); // Rear under, 320x180, 5fps
            streamUpdateFunc(scoops_id, true, 4); // 640x360, 10fps (need to see dirt moving)
            streamUpdateFunc(drill_id, true, 4); // Drill cam for lining up - will restart after - 320x180, 5fps
            // Going to just leave this be, no killing here - that way we can restore cameras after starting drill without losing them
            setDrillMode(false); // Not in drill mode
          }}
            style={styles.presetButton}>
            Drive
          </button>
          <button onClick={() => {
            // STOP some unimportant drive cameras (the rest can be killed manually - don't wanna kill vis too fast)
            streamUpdateFunc(l_hip_id, false, 1);
            streamUpdateFunc(r_hip_id, false, 1);
            streamUpdateFunc(scoops_id, false, 1);
            streamUpdateFunc(front_id, false, 1);
            streamUpdateFunc(rear_under_id, false, 1);

            // Start the drill procedure cameras. Note this may have some overlap - that's fine, i'll kill them myself
            streamUpdateFunc(carousel_id, true, 4);

            setDrillMode(true);
          }}
            style={{ ...styles.presetButton, marginLeft: 'auto' }}>
            Drill
          </button>
          </div>
          <button onClick={() => {
            // Only do it right if we find one, otherwise do it scuffed because we don't know which canvas is right OR one is missing
            if (camBarList) {
              // Find every single one - if we can't find it, we don't need it
              const frontRect = camBarList.find(obj => obj.name === front_cam_name);
              const frontUnderRect = camBarList.find(obj => obj.name === front_under_cam_name);
              const lHipRect = camBarList.find(obj => obj.name === l_hip_cam_name);
              const rHipRect = camBarList.find(obj => obj.name === r_hip_cam_name);
              const gimbalRect = camBarList.find(obj => obj.name === gimbal_cam_name);
              const rearRect = camBarList.find(obj => obj.name === rear_under_cam_name);
              const scoopsRect = camBarList.find(obj => obj.name === scoops_cam_name);
              const drillRect = camBarList.find(obj => obj.name === drill_cam_name);
              const carouselRect = camBarList.find(obj => obj.name === carousel_cam_name);

              if (drillMode) {
                // Drilling cams left, carousel right
                if (frontUnderRect) {
                  frontUnderRect.set({
                    left: 0,  // Move right
                    top: 0,   // Move down
                    scaleX: 2.8, // Scale horizontally
                    scaleY: 2.8  // Scale vertically
                  });

                  frontUnderRect.fire('moving');
                  frontUnderRect.fire('scaling');
                }
                if (drillRect) {
                  drillRect.set({
                    left: 0,  // Move right
                    top: 540,   // Move down
                    scaleX: 2.8, // Scale horizontally
                    scaleY: 2.8  // Scale vertically
                  });

                  drillRect.fire('moving');
                  drillRect.fire('scaling');
                }
                if (gimbalRect) {
                  gimbalRect.set({
                    left: 1100,  // Move right
                    top: 540,   // Move down
                    scaleX: 2.8, // Scale horizontally
                    scaleY: 2.8  // Scale vertically
                  });

                  gimbalRect.fire('moving');
                  gimbalRect.fire('scaling');
                }
                if (carouselRect) {
                  carouselRect.set({
                    left: 1100,  // Move right
                    top: 0,   // Move down
                    scaleX: 2.8, // Scale horizontally
                    scaleY: 2.8  // Scale vertically
                  });

                  carouselRect.fire('moving');
                  carouselRect.fire('scaling');
                }
              } else {
                // Prioritize ideal driving setup around front under (for ground clearance)
                if (frontRect) {
                  frontRect.set({
                    left: 1050,  // Move right
                    top: 0,   // Move down
                    scaleX: 1.2, // Scale horizontally
                    scaleY: 1.2  // Scale vertically
                  });

                  frontRect.fire('moving');
                  frontRect.fire('scaling');
                }
                if (lHipRect) {
                  lHipRect.set({
                    left: 650,  // Move right
                    top: 0,   // Move down
                    scaleX: 1.2, // Scale horizontally
                    scaleY: 1.2  // Scale vertically
                  });

                  lHipRect.fire('moving');
                  lHipRect.fire('scaling');
                }
                if (rHipRect) {
                  rHipRect.set({
                    left: 1450,  // Move right
                    top: 0,   // Move down
                    scaleX: 1.2, // Scale horizontally
                    scaleY: 1.2  // Scale vertically
                  });

                  rHipRect.fire('moving');
                  rHipRect.fire('scaling');
                }
                if (rearRect) {
                  rearRect.set({
                    left: 1000,  // Move right
                    top: 260,   // Move down (leaves some room for controls)
                    scaleX: 1.4, // Scale horizontally
                    scaleY: 1.4  // Scale vertically
                  });

                  rearRect.fire('moving');
                  rearRect.fire('scaling');
                }
                if (frontUnderRect) {
                  frontUnderRect.set({
                    left: 0,  // Move right
                    top: 550,   // Move down
                    scaleX: 2.9, // Scale horizontally
                    scaleY: 2.9  // Scale vertically
                  });

                  frontUnderRect.fire('moving');
                  frontUnderRect.fire('scaling');
                }
                if (gimbalRect) {
                  gimbalRect.set({
                    left: 950,  // Move right
                    top: 550,   // Move down
                    scaleX: 2.9, // Scale horizontally
                    scaleY: 2.9  // Scale vertically
                  });

                  gimbalRect.fire('moving');
                  gimbalRect.fire('scaling');
                }
                if (scoopsRect) {
                  scoopsRect.set({
                    left: 0,  // Move right
                    top: 0,   // Move down
                    scaleX: 2, // Scale horizontally
                    scaleY: 2  // Scale vertically
                  });

                  scoopsRect.fire('moving');
                  scoopsRect.fire('scaling');
                }
                if (drillRect) {
                  drillRect.set({
                    left: 1500,  // Move right
                    top: 250,   // Move down
                    scaleX: 1.45, // Scale horizontally
                    scaleY: 1.45  // Scale vertically
                  });

                  drillRect.fire('moving');
                  drillRect.fire('scaling');
                }
              }
            }     
          }}
            style={styles.presetButton}>
            Adjust position
        </button>
      </div>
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
  startStreamButton: {
    padding: '10px 20px',
    backgroundColor: '#CF9900',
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
