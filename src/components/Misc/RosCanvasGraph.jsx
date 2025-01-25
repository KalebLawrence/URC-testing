// Add:
// Screenshots every full period of data for canvas
// Checkboxes
// show relative timestamp for data 
// add customization for update rate for super slow topics (<1 hz pub rate)

import React, { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

const rosInstance = new ROSLIB.Ros({
  url: 'ws://localhost:9090'
});

const RosCanvasGraph = ({
  topics,
  colors,
  messageTypes,
  messageElements,
}) => {
  const canvasRef = useRef(null);
  const [topicData, setTopicData] = useState(
    topics.map((topic, index) => ({
      name: topic,
      color: colors[index],
      messageType: messageTypes[index],
      messageElement: messageElements[index],
      points: [],
      lastValue: null
    }))
  );
  const [hoverInfo, setHoverInfo] = useState(null);
  const [yMin, setYMin] = useState(0);
  const [yMax, setYMax] = useState(1);
  const [cursorPos, setCursorPos] = useState({ x: null, y: null });

  useEffect(() => {
    const subscriptions = topicData.map(topic => {
      const rosTopic = new ROSLIB.Topic({
        ros: rosInstance,
        name: topic.name,
        messageType: topic.messageType
      });

      rosTopic.subscribe((message) => {
        setTopicData(prev =>
          prev.map(t =>
            t.name === topic.name
              ? { ...t, lastValue: message[topic.messageElement] }
              : t
          )
        );
      });

      return rosTopic;
    });

    return () => subscriptions.forEach(sub => sub.unsubscribe());
  }, [topicData]);

  // Synchronized update at 1 Hz
  useEffect(() => {
    const interval = setInterval(() => {
      setTopicData(prev =>
        prev.map(topic => {
          const newPoints = [...topic.points];

          if (newPoints.length >= 100) newPoints.shift();
          newPoints.push(topic.lastValue);

          return {
            ...topic,
            points: newPoints,
            lastValue: null
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const allPoints = topicData.flatMap(topic =>
      topic.points.filter(p => p !== null)
    );

    if (allPoints.length > 0) {
      const maxValue = Math.max(...allPoints);
      const minValue = Math.min(...allPoints);

      setYMax(maxValue + Math.abs(maxValue - minValue) * 0.1);
      setYMin(minValue - Math.abs(maxValue - minValue) * 0.1);
    }
  }, [topicData]);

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
  
      const width = canvas.width - 10;
      const index = Math.floor((x / width) * 100);
  
      const hoveredTopics = topicData.map(topic => ({
        name: topic.name,
        value: topic.points[index] !== undefined ? topic.points[index] : null,
        color: topic.color
      }));

      // Sort topics by value (descending order)
      const sortedHoveredTopics = hoveredTopics.sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

      setHoverInfo({
        x,
        y,
        topics: sortedHoveredTopics
      });
    } else {
      setHoverInfo(null);
    }
  }, [cursorPos, topicData]);
  

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const width = canvas.width - 10;
      const height = canvas.height - 10;

      ctx.fillStyle = 'lightgray';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      topicData.forEach(topic => {
        ctx.beginPath();
        ctx.strokeStyle = topic.color;

        let lastValidPoint = null;

        topic.points.forEach((point, index) => {
          const x = (index / 100) * width + 5;

          if (point !== null) {
            const scaledY = height - ((point - yMin) / (yMax - yMin)) * height + 5;

            if (lastValidPoint !== null) {
              const lastX = ((index - 1) / 100) * width + 5;
              const lastScaledY = height - ((lastValidPoint - yMin) / (yMax - yMin)) * height + 5;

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
  }, [topicData, yMin, yMax, hoverInfo]);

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
          {hoverInfo.topics.map(topic => {
            return (
              <div
                key={topic.name}
                style={{
                  color: topic.color
                }}
              >
                {topic.name}: {topic.value !== null ? topic.value.toFixed(2) : 'N/A'}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RosCanvasGraph;
