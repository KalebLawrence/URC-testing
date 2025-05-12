/**
 * Component for starting cameras efficiently
 */
import React from 'react'

// Returns camera of form {id, }
function new_camera(id, name) {
    const f = false
    return { id, name, f };
}

// Add camera information to this list as you figure them out
const cameras = [
    new_camera(-2, 'Fisheye'),
    new_camera(-1, 'Wrist Camera'),
    new_camera(25, 'Front Bumper'),
    new_camera(26, 'Right Hip'),
    new_camera(21, 'Left Hip'),
    // TODO need the other cameras when people can get them on

    // XXX remove test cameras
    new_camera(31, 'Common lab test camera'),
]

// Copied from settings.hpp
// lowest, ///< 160x90, 5fps
//     low, ///< 320x180, 5fps
//     lowish, ///< 320x180, 10fps
//     okayish, ///< 640x360, 5fps
//     okay, ///< 640x360, 10fps
//     okayer, ///< 640x360, 15fps
//     medium, ///< 1280x720, 10fps
//     mediumish, ///< 1280x720, 15fps
//     highish, ///< 1920x1080, 5fps
//     high, ///< 1920x1080, 10fps
//     higher, ///< 1920x1080, 15fps
//     highest ///< 1920x1080, 20fps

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

const CamControlHeader = ({streamUpdateFunc}) => {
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
      {/* TODO need numeric warning Button for STREAM starting (quality based) */}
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
};

export default CamControlHeader;