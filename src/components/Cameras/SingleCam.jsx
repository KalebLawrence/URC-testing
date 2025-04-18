/**
 * Component for a singular camera that is to be displayed by Cameras.jsx
 */

function getUrl(cid) {
    if (cid >= 0) {
        return "http://192.168.1.69:8889/logi" + cid
    } else {
        return "http://192.168.1.69:8889/wrist"
    }
}

const SingleCam = ({camera_id, streamUpdateFunc}) => {
    const title = 'cam_' + camera_id
    console.log('SingleCam: ', camera_id)
    console.log(streamUpdateFunc)
    return (
        // FIXME needs wrapper
        <div>
            <div>
                <iframe
                    style={styles.frameStyle}
                    title={title}
                    src={getUrl(camera_id)}
                ></iframe>
            </div>
            <button styles='display:block' onClick={() => streamUpdateFunc(camera_id, false)} style={styles.startButton}>
                Stop Stream
            </button>
        </div>
    )
}

const styles = {
    frameStyle: {
        width: '30%',
        height: '100%'
    },
    inline: {
        display: 'inline',
        width: '30%',
        height: '30%'
    },
    startButton: {
        padding: '3px 8px',
        backgroundColor: '#FF4B10',
        color: '#fff',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
    },
}

export default SingleCam;