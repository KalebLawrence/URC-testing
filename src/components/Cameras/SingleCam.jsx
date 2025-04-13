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

const SingleCam = ({camera_id}) => {
    const title = 'cam_' + camera_id

    return (
        <div style={styles.inline}>
            <iframe
                style={styles.frameStyle}
                title={title}
                src={getUrl(camera_id)}
            ></iframe>
        </div>
    )
}

const styles = {
    frameStyle: {
        width: '30%',
        height: '30%'
    },
    inline: {
        display: 'inline'
    }
}

export default SingleCam;