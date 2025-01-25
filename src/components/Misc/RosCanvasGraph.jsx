// Add:
// Screenshots every full period of data for canvas
// Checkboxes
// show relative timestamp for data 
// add customization for update rate for super slow topics (<1 hz pub rate)

import React, { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

const dataPoints = 5
const updateFrequencyHz = 1

const rosInstance = new ROSLIB.Ros({
  url: 'ws://localhost:9090'
});

const RosCanvasGraph = ({
  topicData,
}) => {
  const canvasRef = useRef(null);
  const [topics, setTopics] = useState(topicData);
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
        messageType: topic.messageType
      });

      rosTopic.subscribe((message) => {
        const path = parsedPath[index];
        const value = path.reduce((acc, key) => acc && acc[key], message);

        setTopics(prev =>
          prev.map(t =>
            t.name === topic.name
              ? { ...t, lastValue: value }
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

          if (newPoints.length >= dataPoints) newPoints.shift();
          newPoints.push(topic.lastValue);

          return {
            ...topic,
            points: newPoints,
            lastValue: null
          };
        })
      );
    }, 1000/updateFrequencyHz);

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

  useEffect(() => {
    if (cursorPos.x !== null) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const x = cursorPos.x;
      const y = cursorPos.y;
  
      const width = canvas.width;
      const index = Math.floor((x / width) * (dataPoints-1));
  
      const hoveredTopics = topics.map(topic => ({
        name: topic.name,
        label: topic.label,  // Include the custom label
        value: topic.points[index] !== undefined ? topic.points[index] : null,
        color: topic.color
      }));

      const sortedHoveredTopics = hoveredTopics.sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

      setHoverInfo({
        x,
        y,
        topics: sortedHoveredTopics
      });
    } else {
      setHoverInfo(null);
    }
  }, [cursorPos, topics]);

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const width = canvas.width;
      const height = canvas.height;

      ctx.fillStyle = 'lightgray';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      topics.forEach(topic => {
        ctx.beginPath();
        ctx.strokeStyle = topic.color;

        let lastValidPoint = null;

        topic.points.forEach((point, index) => {
          const x = (index / (dataPoints-1)) * width;

          if (point !== null) {
            const scaledY = height - ((point - yMin) / (yMax - yMin)) * height;

            if (lastValidPoint !== null) {
              const lastX = ((index - 1) / (dataPoints-1)) * width;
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
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        ctx.stroke();
      }
    }
  }, [topics, yMin, yMax, hoverInfo]);

  return (
    <div style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width="520"
        height="320"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            left: `${hoverInfo.x + 10}px`,
            top: `${hoverInfo.y - 50}px`,
            background: 'white',
            border: '1px solid black',
            padding: '5px',
            pointerEvents: 'none'
          }}
        >
          {hoverInfo.topics.map(topic => (
            <div
              key={topic.name}
              style={{ color: topic.color }}
            >
              {topic.label}: {topic.value !== null ? topic.value.toFixed(2) : 'N/A'}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RosCanvasGraph;
