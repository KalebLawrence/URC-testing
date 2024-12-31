import React, { useEffect, useRef } from 'react';
import { Joystick } from 'react-joystick-component';
import ROSLIB from 'roslib';

const CmdVelJoystick = () => {
    const ros = useRef(null);
    const cmdVel = useRef(null); 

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
                name: '/turtle1/cmd_vel',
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
    }, []);

    const handleMove = (data) => {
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

    return (
        <div>
            <div style={styles.joystickContainer}>
                <Joystick 
                    size={100} 
                    baseColor="#888" 
                    stickColor="#BBB" 
                    move={handleMove}
                    stop={handleStop} 
                />
            </div>
                <div style={styles.textLabel}>Backup Drivebase Controls</div>

        </div>

    );
};

const styles = {
    joystickContainer: {
        zIndex: 1000,
        padding: '35px',
        // textAlign: 'left',
    },
    textLabel: {
        textAlign: 'center',
        fontSize: '12px'
    }
};

export default CmdVelJoystick;
