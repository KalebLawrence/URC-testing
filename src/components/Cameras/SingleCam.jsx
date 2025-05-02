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

function flip(cid, axis) {
    let camera = document.getElementById('camera'+cid+'_frame');
    if (camera) {
        let scaley = Number(camera.getAttribute('data-scaley'));
        let scalex = Number(camera.getAttribute('data-scalex'));
        if (axis == 'y') {
            scaley *= -1;
            camera.setAttribute('data-scaley', scaley);
        }
        if (axis == 'x') {
            scalex *= -1;
            camera.setAttribute('data-scalex', scalex);
        }
        camera.style.transform = 'scaleY(' + scaley + ') scaleX(' + scalex + ')';
    }
}

function SingleCam({ camera_id, streamUpdateFunc, canvas }) {
    const title = 'cam_' + camera_id;

    return (
        // FIXME needs wrapper
        <div id={'camera' + camera_id} style={styles.container}>
            <div>
                <iframe
                    style={styles.frameStyle}
                    title={title}
                    src={getUrl(camera_id)}
                    id={'camera' + camera_id + '_frame'}
                    data-scalex='1'
                    data-scaley='1'
                ></iframe>
            </div>
            <button onClick={() => streamUpdateFunc(camera_id, false, 0)} style={styles.button}>
                Stop Stream
            </button>
            <button onClick={() => flip(camera_id, 'y')} style={styles.utilityButton}>
                FlipY
            </button>
            <button onClick={() => flip(camera_id, 'x')} style={styles.utilityButton}>
                FlipX
            </button>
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
    },
    frameStyle: {
        width: '300px',
        height: '200px',
        background: 'linear-gradient(90deg,rgba(42, 123, 155, 1) 0%, rgba(87, 199, 133, 1) 50%, rgba(237, 221, 83, 1) 100%)',
    },
    button: {
        display: 'inline-block',
        padding: '3px 8px',
        backgroundColor: '#FF4B10',
        color: '#fff',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        pointerEvents: 'auto',
        marginRight: '5px',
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