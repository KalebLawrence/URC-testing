/**
 * Component for starting cameras efficiently
 */

// Returns camera of form {id, }
function new_camera(id, name) {
    const f = false
    return { id, name, f };
}

// Add camera information to this list as you figure them out
const cameras = [
    new_camera(-1, 'Wrist Camera'), // MUST BE FIRST
    new_camera(25, 'Front Bumper'),
    new_camera(26, 'Right Hip'),
    new_camera(21, 'Left Hip'),
    // TODO need the other cameras when people can get them on
]

const CamControlHeader = ({streamUpdateFunc}) => {
    var selectedCameraId = cameras[0].id; // Default to the first camera (will be the one displayed in the list)
    return (
        <div style={styles.headerContainer}>
            {/* Dropdown list of available cameras */}
            <select 
                onChange={(e) => {
                    selectedCameraId = e.target.value;
                }}>
                {cameras.map((camera, index) => (
                    <option key={index} value={camera.id}>
                        {camera.name + ' (' + camera.id + ')'}
                        {camera.f ? ' (on)' : ' (off)'}
                    </option>
                ))}
            </select>
            {/* Dropdown for camera quality */}
            {/* TODO need numeric warning Button for STREAM starting (quality based) */}
            <button onClick={() => streamUpdateFunc(selectedCameraId, true)} style={styles.startButton}>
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