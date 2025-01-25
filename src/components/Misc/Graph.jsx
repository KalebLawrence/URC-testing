import React, { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

const rosInstance = new ROSLIB.Ros({
  url: 'ws://localhost:9090'
});

const RosCanvasGraph = () => {
  const canvasRef = useRef(null);
  const [topicData, setTopicData] = useState([
    { name: '/topic1', color: 'blue', points: [], lastValue: null },
    { name: '/topic2', color: 'red', points: [], lastValue: null }
  ]);

  const [yMin, setYMin] = useState(0);
  const [yMax, setYMax] = useState(1);

  // Initialize ROS subscriptions
  useEffect(() => {
    const subscriptions = topicData.map(topic => {
      const rosTopic = new ROSLIB.Topic({
        ros: rosInstance,
        name: topic.name,
        messageType: 'std_msgs/Float64'
      });

      rosTopic.subscribe((message) => {
        setTopicData(prev => 
          prev.map(t => 
            t.name === topic.name 
              ? { ...t, lastValue: message.data }
              : t
          )
        );
      });

      return rosTopic;
    });

    return () => subscriptions.forEach(sub => sub.unsubscribe());
  }, []);

  // Synchronized update at 1 Hz
  useEffect(() => {
    const interval = setInterval(() => {
      setTopicData(prev => 
        prev.map(topic => {
          const newPoints = [...topic.points];
          
          // Add last received value or null if no new data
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

  // Y-axis scaling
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

  // Canvas drawing
  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const width = canvas.width - 10;
      const height = canvas.height - 10;

      ctx.fillStyle = '#D3D3D3';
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
    }
  }, [topicData, yMin, yMax]);

  return <canvas ref={canvasRef} width="520" height="320" />;
};

export default RosCanvasGraph;