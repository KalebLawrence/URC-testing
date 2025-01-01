import React, { useEffect, useRef, useState } from 'react';
import Draggable from 'react-draggable'; // Ensure proper import

const Cameras = ({ label, url }) => {
  const [imageSrc, setImageSrc] = useState(null);
  const wsRef = useRef(null);
  const cameraRef = useRef(null);

  // Throw an error if label or url is not provided
  if (!label || !url) {
    throw new Error('Both "label" and "url" are required props for Cameras component');
  }

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connection opened');
    };

    ws.onmessage = (event) => {
      console.log('Received frame data');
      const blob = new Blob([event.data], { type: 'image/jpeg' });
      const objectUrl = URL.createObjectURL(blob);
      setImageSrc(objectUrl);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket closed');
    };

    // Cleanup WebSocket on component unmount
    return () => {
      ws.close();
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc); // Revoke the object URL when the component unmounts
      }
    };
  }, [url]); // Only watch `url`

  const handleDrag = (e, data) => {
    const parentRect = cameraRef.current.parentElement.getBoundingClientRect();
    const cameraRect = cameraRef.current.getBoundingClientRect();

    let newX = data.x;
    let newY = data.y;

    // Constrain the movement to within the parent element
    if (newX < 0) newX = 0;
    if (newY < 0) newY = 0;
    if (newX + cameraRect.width > parentRect.width) newX = parentRect.width - cameraRect.width;
    if (newY + cameraRect.height > parentRect.height) newY = parentRect.height - cameraRect.height;

    // Returning modified position to ensure correct movement constraints
    return { x: newX, y: newY };
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Draggable bounds="parent" onDrag={handleDrag}>
        <div ref={cameraRef} style={styles.cameraContainer}>
          {imageSrc && (
            <>
              <img
                src={imageSrc}
                alt=""
                style={styles.cameraView}
              />
              <div style={styles.label}>{label}</div>
            </>
          )}
        </div>
      </Draggable>
    </div>
  );
};

const styles = {
  cameraContainer: {
    width: '400px',

    backgroundColor: 'gray',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    textAlign: 'center',
    cursor: 'move',
    // position: 'absolute', // Make sure the container is positioned absolutely within its parent
  },
  cameraView: {
    objectFit: 'cover',
    width: '100%', // Adjust the image size
    height: '100%', // Adjust the image size
  },
  label: {
    fontSize: '14px',
    color: 'white',
    marginTop: '4px',
  },
};

export default Cameras;
