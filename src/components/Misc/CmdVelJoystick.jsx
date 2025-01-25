import React, { useEffect, useRef, useState } from 'react';
import { Joystick } from 'react-joystick-component';
import ROSLIB from 'roslib';

const CmdVelJoystick = ({ timerDelay, topicPath }) => {
    if (!timerDelay) {
        throw new Error("The 'timerDelay' prop is required for CmdVelJoystick.");
    }
    if (!topicPath) {
        throw new Error("The 'topicPath' prop is required for CmdVelJoystick.");
    }

    const ros = useRef(null);
    const cmdVel = useRef(null);
    const [isJoystickEnabled, setIsJoystickEnabled] = useState(false);
    const [holdStartTime, setHoldStartTime] = useState(null);
    const [remainingTime, setRemainingTime] = useState(timerDelay / 1000);
    const [timerActive, setTimerActive] = useState(false);
    const [isTimerExpired, setIsTimerExpired] = useState(false);

    useEffect(() => {
        ros.current = new ROSLIB.Ros();

        try {
            ros.current.connect('ws://localhost:9090');
        } catch (error) {
            console.error('Failed to connect to ROS:', error);
        }

        ros.current.on('connection', () => {
            console.log('Connected to ROS!');
            cmdVel.current = new ROSLIB.Topic({
                ros: ros.current,
                name: topicPath,
                messageType: 'geometry_msgs/Twist'
            });
        });

        ros.current.on('error', (error) => {
            console.error('Connection error:', error);
        });

        ros.current.on('close', () => {
            console.log('Connection closed');
        });

        return () => {
            if (ros.current) {
                ros.current.close();
                console.log('ROS connection closed');
            }
        };
    }, [topicPath]);

    useEffect(() => {
        if (timerActive && holdStartTime) {
            const interval = setInterval(() => {
                const elapsedTime = Date.now() - holdStartTime;
                const newRemainingTime = Math.max(0, (timerDelay - elapsedTime) / 1000);
                setRemainingTime(newRemainingTime);

                if (elapsedTime >= timerDelay) {
                    clearInterval(interval);
                    setIsJoystickEnabled(true);
                    setIsTimerExpired(true); // Mark timer as expired
                }
            }, 100);
            return () => clearInterval(interval);
        }
    }, [timerActive, holdStartTime, timerDelay]);

    const handleHoldStart = () => {
        setHoldStartTime(Date.now());
        setRemainingTime(timerDelay / 1000); // Reset the visual timer display
        setTimerActive(true);
        setIsTimerExpired(false); // Reset the expired flag
    };

    const handleHoldEnd = () => {
        // Reset timer visually when mouse is released or leaves the area
        if (!isTimerExpired) {
            setRemainingTime(timerDelay / 1000); // Reset the visual timer
            setTimerActive(false); // Stop the timer
        }
    };

    const handleMove = (data) => {
        if (!isJoystickEnabled) return;

        const yaw = -1 * Math.atan2(data.x, data.y);
        const distance = Math.sqrt(data.x ** 2 + data.y ** 2);

        const twist = new ROSLIB.Message({
            linear: { x: distance, y: 0, z: 0 },
            angular: { x: 0, y: 0, z: yaw }
        });

        if (cmdVel.current) {
            cmdVel.current.publish(twist);
        } else {
            console.error('cmdVel topic not initialized');
        }
    };

    const handleStop = () => {
        if (!isJoystickEnabled) return;

        const twist = new ROSLIB.Message({
            linear: { x: 0, y: 0, z: 0 },
            angular: { x: 0, y: 0, z: 0 }
        });

        if (cmdVel.current) {
            cmdVel.current.publish(twist);
        } else {
            console.error('cmdVel topic not initialized');
        }
    };

    const remainingTimeText = isJoystickEnabled
        ? ''
        : `Press and hold for ${remainingTime.toFixed(1)}s for backup drivetrain controls`;

    return (
        <div>
            <div
                onMouseDown={handleHoldStart}
                onMouseUp={handleHoldEnd}
                onMouseLeave={handleHoldEnd}
                style={{
                    backgroundColor: "#dfd2ff",
                    borderRadius: '80px',
                    padding: "30px",
                    width: '80px',
                    height: '80px',
                    cursor: "pointer",
                    textAlign: 'center',
                    color: '#a097b8',
                    fontSize: '14px',
                    justifyContent: 'center'
                }}
            >
                {isJoystickEnabled ? (
                    <div style={styles.joystickContainer}>
                        <Joystick
                            size={80}
                            move={handleMove}
                            stop={handleStop}
                            baseColor='#bdb3d9'
                            stickColor='#a097b8'

                        />
                    </div>
                ) : (
                    <div>{remainingTimeText}</div>
                )}
            </div>
        </div>
    );
};

const styles = {
    joystickContainer: {
        zIndex: 1000,
    },
};

export default CmdVelJoystick;
