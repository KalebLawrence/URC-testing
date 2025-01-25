import React, { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

const depthShownSeconds = 30;
const updateFrequencyHz = 2;
const sortHoverInfo = false;
const dataPoints = updateFrequencyHz * depthShownSeconds;

const rosInstance = new ROSLIB.Ros({
  url: 'ws://localhost:9090',
});

const RosCanvasGraph = ({ topicData }) => {
  const canvasRef = useRef(null);
  const [topics, setTopics] = useState(
    topicData.map(topic => ({
      ...topic,
      points: [],
      timestamps: [],
      visible: true,
    }))
  );
  const [hoverInfo, setHoverInfo] = useState(null);
  const [yMin, setYMin] = useState(0);
  const [yMax, setYMax] = useState(1);
  const [cursorPos, setCursorPos] = useState({ x: null, y: null });

  const subscriptions = useRef([]);

  useEffect(() => {
    const parsedPath = topics.map(topic => topic.messageElement.split('.'));
    const rosTopics = topics.map((topic, index) => {
      const rosTopic = new ROSLIB.Topic({
        ros: rosInstance,
        name: topic.name,
        messageType: topic.messageType,
      });

      rosTopic.subscribe((message) => {
        const path = parsedPath[index];
        const value = path.reduce((acc, key) => acc && acc[key], message);

        setTopics(prev =>
          prev.map(t =>
            t.name === topic.name
              ? { 
                  ...t, 
                  lastValue: value,
                }
              : t
          )
        );
      });

      return rosTopic;
    });

    subscriptions.current = rosTopics;

    return () => {
      subscriptions.current.forEach(sub => sub.unsubscribe());
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTopics(prev =>
        prev.map(topic => {
          const newPoints = [...topic.points];
          const newTimestamps = [...topic.timestamps];

          if (newPoints.length >= dataPoints) {
            newPoints.shift();
            newTimestamps.shift();
          }

          newPoints.push(topic.lastValue);
          const now = new Date();
          const hours = now.getHours().toString().padStart(2, '0');
          const minutes = now.getMinutes().toString().padStart(2, '0');
          const seconds = now.getSeconds().toString().padStart(2, '0');
          const milliseconds = Math.floor(now.getMilliseconds() / 10);
          
          newTimestamps.push(`${hours}:${minutes}:${seconds}.${milliseconds}`);
          
          
          return {
            ...topic,
            points: newPoints,
            timestamps: newTimestamps,
            lastValue: null,
          };
        })
      );
    }, 1000 / updateFrequencyHz);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const allPoints = topics.flatMap(topic =>
      topic.points.filter(p => p !== null)
    );

    if (allPoints.length > 0) {
      const maxValue = Math.max(...allPoints);
      const minValue = Math.min(...allPoints);

      setYMax(maxValue + Math.abs(maxValue - minValue) * 0.1);
      setYMin(minValue - Math.abs(maxValue - minValue) * 0.1);
    }
  }, [topics]);

  const handleMouseMove = (event) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (x >= 0 && x <= canvas.width && y >= 0 && y <= canvas.height) {
      setCursorPos({ x, y });
    } else {
      setCursorPos({ x: null, y: null });
    }
  };

  const handleMouseLeave = () => {
    setCursorPos({ x: null, y: null });
  };

  const handleCheckboxChange = (index) => {
    setTopics(prev =>
      prev.map((topic, i) =>
        i === index ? { ...topic, visible: !topic.visible } : topic
      )
    );
  };

  useEffect(() => {
    if (cursorPos.x !== null && canvasRef.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const width = canvas.width;
  
      const index = Math.round((cursorPos.x / width) * (dataPoints - 1));
      const clampedIndex = Math.max(0, Math.min(index, dataPoints - 1));
  
      const snappedX = (clampedIndex / (dataPoints - 1)) * width;
  
      let hoveredTopics = topics.map(topic => ({
        name: topic.name,
        label: topic.label,
        value: topic.points[clampedIndex] !== undefined ? topic.points[clampedIndex] : null,
        timestamp: topic.timestamps[clampedIndex] || 'N/A',
        color: topic.color,
      }));
  
      if (sortHoverInfo) {
        hoveredTopics = hoveredTopics.sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
      }  
  
      setHoverInfo({
        x: snappedX,
        y: cursorPos.y,
        absoluteX: rect.left + snappedX / (canvas.width / rect.width),
        absoluteY: rect.top + cursorPos.y / (canvas.height / rect.height),
        topics: hoveredTopics,
      });
    } else {
      setHoverInfo(null);
    }
  }, [cursorPos, topics, sortHoverInfo]);
  
  

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      topics.forEach(topic => {
        if (!topic.visible) return;
        ctx.beginPath();
        ctx.strokeStyle = topic.color;

        let lastValidPoint = null;

        topic.points.forEach((point, index) => {
          const x = (index / (dataPoints - 1)) * width;

          if (point !== null) {
            const scaledY = height - ((point - yMin) / (yMax - yMin)) * height;

            if (lastValidPoint !== null) {
              const lastX = ((index - 1) / (dataPoints - 1)) * width;
              const lastScaledY = height - ((lastValidPoint - yMin) / (yMax - yMin)) * height;

              ctx.moveTo(lastX, lastScaledY);
              ctx.lineTo(x, scaledY);
            }

            lastValidPoint = point;
          } else {
            lastValidPoint = null;
          }
        });

        ctx.stroke();
      });

      if (hoverInfo) {
        ctx.beginPath();
        ctx.moveTo(hoverInfo.x, 0);
        ctx.lineTo(hoverInfo.x, canvas.height);
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.stroke();
      }
    }
  }, [topics, yMin, yMax, hoverInfo]);

  const styles = {
    container: {
        display: 'flex',
        // color: 'white',
    },
    checkboxContainer: {
        marginLeft: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    checkboxLabel: (color) => ({
        color: color,
    }),
    checkbox: {
      accentColor: 'gray', // Set checkmark to gray when checked
    },
  };

  return (
    <div style={styles.container}>
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        width={500}
        height={300}
      />
      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            left: `${hoverInfo.absoluteX}px`,
            top: `${hoverInfo.absoluteY}px`,
            background: 'white',
            border: '1px solid black',
            padding: '5px',
            pointerEvents: 'none',
            fontSize: '10px',
            width: '80px',
            height: '160px',
          }}
        >
          {hoverInfo.topics.map(topic => (
            <div key={topic.name} style={{ color: topic.color }}>
              {topic.label}: {topic.value !== null ? topic.value.toFixed(2) : 'N/A'}
            </div>
          ))}
          <div style={{ color: 'black', marginTop: '5px', textAlign: 'center' }}>
            {hoverInfo.topics.length > 0 && hoverInfo.topics[0].timestamp}
          </div>
        </div>
      )}
      <div style={styles.checkboxContainer}>
        {topics.map((topic, index) => (
          <label key={topic.name} style={styles.checkboxLabel(topic.color)}>
            <input
              type="checkbox"
              checked={topic.visible}
              onChange={() => handleCheckboxChange(index)}
              style={styles.checkbox}
            />
            {topic.label}
          </label>
        ))}
      </div>
    </div>
  );
};

export default RosCanvasGraph;
