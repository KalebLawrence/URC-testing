import React, { useEffect, useRef, useState } from 'react';
import { Joystick } from 'react-joystick-component';
import ROSLIB from 'roslib';

const publishRateHz = 10;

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
    const lastJoystickState = useRef({ linear: { x: 0, y: 0, z: 0 }, angular: { x: 0, y: 0, z: 0 } });
    const [isJoystickActive, setIsJoystickActive] = useState(false); // New state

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
                    setIsTimerExpired(true);
                }
            }, 100);
            return () => clearInterval(interval);
        }
    }, [timerActive, holdStartTime, timerDelay]);

    useEffect(() => {
        const publishInterval = setInterval(() => {
            if (isJoystickActive && cmdVel.current) {
                cmdVel.current.publish(new ROSLIB.Message(lastJoystickState.current));                
            }
        }, 1000 / publishRateHz);

        return () => clearInterval(publishInterval);
    }, [isJoystickActive]);

    const handleHoldStart = () => {
        setHoldStartTime(Date.now());
        setRemainingTime(timerDelay / 1000);
        setTimerActive(true);
        setIsTimerExpired(false);
    };

    const handleHoldEnd = () => {
        if (!isTimerExpired) {
            setRemainingTime(timerDelay / 1000);
            setTimerActive(false); 
        }
    };

    const handleMove = (data) => {
        if (!isJoystickEnabled) return;
    
        const x = data.x;
        const y = data.y;
    
        let yaw = -1 * Math.atan2(x, y);
        const distance = Math.sqrt(x ** 2 + y ** 2);
    
        if (Math.abs(yaw) < 0.1) {
            yaw = Math.sign(yaw) * 0.1;
        }
    
        lastJoystickState.current = {
            linear: { x: distance, y: 0, z: 0 },
            angular: { x: 0, y: 0, z: yaw }
        };
    
        setIsJoystickActive(true);
    };
    

    const handleStop = () => {
        if (!isJoystickEnabled || !cmdVel.current) return;
    
        const zeroMessage = {
            linear: { x: 0, y: 0, z: 0 },
            angular: { x: 0, y: 0, z: 0 },
        };
    
        cmdVel.current.publish(new ROSLIB.Message(zeroMessage));
    
        lastJoystickState.current = zeroMessage;
    
        setIsJoystickActive(false);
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
                    color: 'gray',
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
                            baseColor='#756899'
                            stickColor='#8D7FB3'
                            stickSize={60}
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
