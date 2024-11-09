import React, { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import roslib from "roslib";

const SCROLLABLE_DATA_LENGTH = 100;
const VISIBLE_DATA_LENGTH = 50;  

const DataGraph = () => {
  const [data, setData] = useState([]); 
  const [visibleData, setVisibleData] = useState([]); 
  const [isLive, setIsLive] = useState(true);
  const [startIndex, setStartIndex] = useState(0);

  useEffect(() => {
    const ros = new roslib.Ros({
        url: 'ws://localhost:9090', 
      });
      
      ros.on('error', (error) => {
        console.error("ROS WebSocket error:", error);
      });
      
      ros.on('connection', () => {
        console.log("Connected to ROS WebSocket");
      });
      
      ros.on('close', () => {
        console.log("ROS WebSocket connection closed");
      });

    const cmdVelSubscriber = new roslib.Topic({
      ros: ros,
      name: '/cmd_vel',
      messageType: 'geometry_msgs/Twist',
    });

    const handleNewMessage = (message) => {
      const newDataPoint = {
        time: new Date().toLocaleTimeString(),
        value: message.linear.x,
      };

      setData((prevData) => {
        const updatedData = [...prevData, newDataPoint].slice(-SCROLLABLE_DATA_LENGTH); 
        if (isLive) {
          setVisibleData(updatedData.slice(-VISIBLE_DATA_LENGTH)); 
          setStartIndex(updatedData.length - VISIBLE_DATA_LENGTH);
        }
        return updatedData;
      });
    };

    cmdVelSubscriber.subscribe(handleNewMessage);

    return () => {
      cmdVelSubscriber.unsubscribe(handleNewMessage);
      ros.close();
    };
  }, [isLive]);

  const handleScroll = (event) => {
    const newStartIndex = Number(event.target.value);

    if (newStartIndex >= Math.max(data.length - VISIBLE_DATA_LENGTH, 0)) {
      handleBackToLive();
    } else {
      setVisibleData(data.slice(newStartIndex, newStartIndex + VISIBLE_DATA_LENGTH));
      setStartIndex(newStartIndex);
      setIsLive(false);
    }
  };

  const handleBackToLive = () => {
    setVisibleData(data.slice(-VISIBLE_DATA_LENGTH));
    setStartIndex(data.length - VISIBLE_DATA_LENGTH);
    setIsLive(true);
  };

  const getYDomain = (data) => {
    if (data.length === 0) return [0, 1];
    const min = Math.min(...data.map((d) => d.value));
    const max = Math.max(...data.map((d) => d.value));
    return [min - (max - min) * 0.1, max + (max - min) * 0.1];
  };

  return (
    <div style={{ padding: "20px" }}>
      <h3>Live /cmd_vel Data (Linear X)</h3>
      <LineChart
        width={100}
        height={50}
        data={visibleData}
        margin={{ top: 20, right: 20, bottom: 20, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={getYDomain(visibleData)} /> 
        <Tooltip />
        <Line type="monotone" dataKey="value" stroke="#8884d8" isAnimationActive={false} />
      </LineChart>

      <div style={{ marginTop: "20px" }}>
        <input
          type="range"
          min="0"
          max={Math.max(data.length - VISIBLE_DATA_LENGTH, 0)} 
          onChange={handleScroll}
          style={{ width: "100%" }}
        />
      </div>

      <div style={{ marginTop: "20px" }}>
        <button onClick={handleBackToLive}>Back to Live Data</button>
      </div>
    </div>
  );
};

export default DataGraph;