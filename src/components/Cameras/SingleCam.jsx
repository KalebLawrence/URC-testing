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

const SingleCam = ({camera_id, streamUpdateFunc, canvas}) => {
    const title = 'cam_' + camera_id
    console.log('SingleCam: ', camera_id)
    console.log(streamUpdateFunc)
    return (
        // FIXME needs wrapper
        <div id={'camera'+camera_id} style={styles.container}>
            <div>
                <iframe
                    style={styles.frameStyle}
                    title={title}
                    src={getUrl(camera_id)}
                    id={'camera'+camera_id+'_frame'}
                ></iframe>
            </div>
            <button styles='display:inline-block' onClick={() => streamUpdateFunc(camera_id, false)} style={styles.startButton}>
                Stop Stream
            </button>
        </div>
    )
}

const styles = {
    container: {
        position: 'absolute',
        left: 0,
        top: 0,  
        transform: 'translateY(55px)',
        pointerEvents: 'none',
    },
    frameStyle: {
        width: '300px',
        height: '200px'
    },
    startButton: {
        padding: '3px 8px',
        backgroundColor: '#FF4B10',
        color: '#fff',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        pointerEvents: 'auto',
    },
}

export default SingleCam;