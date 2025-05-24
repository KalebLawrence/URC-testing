import React, { useEffect, useState, useRef } from "react";
import ROSLIB from "roslib";

const ros = new ROSLIB.Ros({ url: "ws://localhost:9090" });

const RosTopicCanvasGraph = ({ topicInfo, title, canvasHeight, canvasWidth }) => {
  const updateFrequencyHz = 1;
  const dataDepthSeconds = 60;
  const dataPoints = dataDepthSeconds * updateFrequencyHz;

  const [messageHistory, setMessageHistory] = useState(
    topicInfo.reduce((acc, { topic }) => ({ ...acc, [topic]: Array(dataPoints).fill(null) }), {})
  );
  const [timestamps, setTimestamps] = useState(Array(dataPoints).fill(null));
  const [hoveredTimeStep, setHoveredTimeStep] = useState(null);
  const [hoveredValues, setHoveredValues] = useState({});
  const [hoveredTopic, setHoveredTopic] = useState(null);
  const [isMouseOnCanvas, setIsMouseOnCanvas] = useState(false);
  const [visibleGraphs, setVisibleGraphs] = useState(
    topicInfo.reduce((acc, { topic }) => ({ ...acc, [topic]: true }), {})
  );
  const [isCheckAll, setIsCheckAll] = useState(true);
  const canvasRef = useRef(null);
  const buffer = useRef({});
  const timeoutRefs = useRef({});

  const getNestedValue = (msg, attributePath) => {
    const attributes = attributePath.split('.');
    let value = msg;
  
    for (let i = 0; i < attributes.length; i++) {
      if (value && value[attributes[i]] !== undefined) {
        value = value[attributes[i]];
      } else {
        return null;
      }
    }
    return value !== undefined ? value : null;
  };

  useEffect(() => {
    const topicObjects = topicInfo.map(({ topic, label, color, messageType, messageAttribute }) => {
      const rosTopic = new ROSLIB.Topic({
        ros,
        name: topic,
        messageType: messageType || "std_msgs/msg/Float32",
      });

      rosTopic.subscribe((message) => {
        buffer.current[topic] = message;

        if (timeoutRefs.current[topic]) clearTimeout(timeoutRefs.current[topic]);

        timeoutRefs.current[topic] = setTimeout(() => {
          buffer.current[topic] = null;
        }, 1000 / updateFrequencyHz);
      });

      return { rosTopic, label, color, messageAttribute };
    });

    const intervalId = setInterval(() => {
      const timestamp = new Date();
      const formattedTime = `${timestamp.getHours().toString().padStart(2, "0")}:${timestamp
        .getMinutes()
        .toString()
        .padStart(2, "0")}:${timestamp.getSeconds().toString().padStart(2, "0")}.${timestamp
        .getMilliseconds()
        .toString()
        .padStart(3, "0")}`;

      setMessageHistory((prevHistory) => {
        const newHistory = { ...prevHistory };
        topicInfo.forEach(({ topic, messageAttribute }) => {
          let value = null;
          if (buffer.current[topic]) {
            value = messageAttribute
              ? getNestedValue(buffer.current[topic], messageAttribute)
              : buffer.current[topic].data;
          }
          newHistory[topic] = [
            ...(newHistory[topic] || []).slice(1),
            value !== null ? value.toFixed(2) : null,
          ];
        });
        return newHistory;
      });

      setTimestamps((prevTimestamps) => [
        ...prevTimestamps.slice(1),
        formattedTime,
      ]);
    }, 1000 / updateFrequencyHz);

    return () => {
      topicObjects.forEach(({ rosTopic }) => rosTopic.unsubscribe());
      clearInterval(intervalId);
      Object.values(timeoutRefs.current).forEach((timeoutId) => clearTimeout(timeoutId));
    };
  }, [topicInfo]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const visibleDataPoints = Object.entries(messageHistory)
      .filter(([topic]) => visibleGraphs[topic])
      .flatMap(([_, data]) => data);

    const validPoints = visibleDataPoints.filter(d => d !== null);
    if (validPoints.length === 0) return;  // No valid data to draw

    const maxData = Math.max(...validPoints);
    const minData = Math.min(...validPoints);
    const range = maxData - minData;

    topicInfo.forEach(({ topic, label, color }) => {
      if (visibleGraphs[topic] && (hoveredTopic === null || hoveredTopic === topic)) {
        const history = messageHistory[topic];
        ctx.strokeStyle = (hoveredTopic === topic) ? "red" : color;
        ctx.lineWidth = 1;

        let start = 0;
        while (start < history.length) {
          // Find next valid data point to start a new line segment
          while (start < history.length && history[start] === null) {
            start++;
          }
          
          if (start >= history.length) break;

          // Draw line segment until we hit a null or end
          ctx.beginPath();
          const startX = (start / (history.length - 1)) * canvasWidth;
          const startY = canvasHeight - ((history[start] - minData) / range * canvasHeight);
          ctx.moveTo(startX, startY);

          let current = start + 1;
          while (current < history.length && history[current] !== null) {
            const x = (current / (history.length - 1)) * canvasWidth;
            const y = canvasHeight - ((history[current] - minData) / range * canvasHeight);
            ctx.lineTo(x, y);
            current++;
          }
          
          ctx.stroke();
          start = current;  // Continue from where we left off
        }
      }
    });

    if (isMouseOnCanvas && hoveredTimeStep !== null) {
      const hoveredX = (hoveredTimeStep / (dataPoints - 1)) * canvasWidth;
      ctx.beginPath();
      ctx.moveTo(hoveredX, 0);
      ctx.lineTo(hoveredX, canvasHeight);
      ctx.strokeStyle = "black";
      ctx.stroke();
    }
  };

  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    const canvasWidth = canvas.width;
    const mouseX = e.nativeEvent.offsetX;
    const timeStep = Math.floor(mouseX * dataPoints / canvasWidth);

    setHoveredTimeStep(timeStep);

    const values = {};
    const timestampsAtTime = timestamps[timeStep];
    topicInfo.forEach(({ topic }) => {
      const data = messageHistory[topic][timeStep];
      values[topic] = data !== null ? data : "no data";
    });

    setHoveredValues({ values, timestamp: timestampsAtTime });
  };

  const handleMouseEnter = () => { setIsMouseOnCanvas(true) };
  const handleMouseLeave = () => { setIsMouseOnCanvas(false); setHoveredTimeStep(null); };

  useEffect(() => {
    if (hoveredTimeStep !== null) {
      const values = {};
      const timestampsAtTime = timestamps[hoveredTimeStep];
      topicInfo.forEach(({ topic }) => {
        const data = messageHistory[topic][hoveredTimeStep];
        values[topic] = data !== null ? data : "no data";
      });
      setHoveredValues({ values, timestamp: timestampsAtTime });
    } else if (!isMouseOnCanvas) {
      const liveValues = {};
      topicInfo.forEach(({ topic }) => {
        const latestData = messageHistory[topic][messageHistory[topic].length - 1];
        liveValues[topic] = latestData !== null ? latestData : "no data";
      });
      setHoveredValues({ values: liveValues, timestamp: timestamps[timestamps.length - 1] });
    }
  }, [messageHistory, hoveredTimeStep, timestamps, isMouseOnCanvas]);

  useEffect(() => { drawCanvas(); }, [messageHistory, hoveredTimeStep, hoveredTopic, isMouseOnCanvas, visibleGraphs]);

  const handleCheckboxChange = (topic) => {
    setVisibleGraphs((prevState) => ({
      ...prevState,
      [topic]: !prevState[topic],
    }));
  };

  const handleToggleCheckAll = () => {
    const newCheckAllState = !isCheckAll;
    setIsCheckAll(newCheckAllState);
    setVisibleGraphs(
      topicInfo.reduce((acc, { topic }) => ({ ...acc, [topic]: newCheckAllState }), {})
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "row" }}>
      <div style={{ flex: 1 }}>
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        ></canvas>
      </div>
      {/* Sorry for the magic # here on width -  */}
      <div style={{ marginLeft: "5px", marginRight: '5px', whiteSpace: 'nowrap', overflow: 'hidden', width: '140px' }}>
        <div style={{ color: 'black', fontSize: '20px' }}>{title}</div>
        <div style={{ color: 'black', fontSize: '16px'}}>time: {hoveredValues.timestamp ? hoveredValues.timestamp : "N/A"}</div>
        {hoveredValues?.values &&
          Object.entries(hoveredValues.values).map(([topic, value]) => (
            <div key={topic} style={{ color: topicInfo.find(({ topic: t }) => t === topic)?.color, display: "flex", alignItems: "center" }}>
              <input
                className="custom-checkbox"
                type="checkbox"
                checked={visibleGraphs[topic]}
                onChange={() => handleCheckboxChange(topic)}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  backgroundColor: visibleGraphs[topic] ? 'gray' : 'white', 
                  appearance: 'none',
                  cursor: 'pointer',
                }}
              />
              <div style={{ marginLeft: "5px", fontSize: '16px'}}>
                {topicInfo.find(({ topic: t }) => t === topic)?.label}: {value}
              </div>
            </div>
          ))}
        <div style={{ marginTop: "5px" }}>
          <button style={{height: '20px', width: '100px',border: 'none', backgroundColor:"gray", color: 'white', fontSize: '16px'}}onClick={handleToggleCheckAll}>
            {isCheckAll ? "select none" : "select all"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RosTopicCanvasGraph;