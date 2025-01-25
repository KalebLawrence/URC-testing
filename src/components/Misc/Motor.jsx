import React, { useEffect, useRef, useState } from 'react';
import ROSLIB from 'roslib';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const Motor = ({ motorTopicPath, label }) => {
    const [dataType1, setDataType1] = useState({
        motorTemperatureC: 0.0,
        voltageVolts: 0.0,
        errorStatus: 0.0,
    });

    const [dataType2, setDataType2] = useState({
        currentAmps: 0.0,
        speedDps: 0.0,
    });

    const [error, setError] = useState(null);
    const [isHovered, setIsHovered] = useState(false);
    const [isClicked, setIsClicked] = useState(false);
    const [countdown, setCountdown] = useState(null);

    const countdownTimerRef = useRef(null);

    const status1Topic = `${motorTopicPath}/rcvd/status1`;
    const status2Topic = `${motorTopicPath}/rcvd/status2`;
    const resetTopic = `${motorTopicPath}/send/reset`;

    const handleResetButtonClick = () => {
        if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
        }

        const resetPub = new ROSLIB.Topic({
            ros: ros,
            name: resetTopic,
            messageType: 'controls_msgs/msg/SystemResetMsgSentParams',
        });

        const msg = new ROSLIB.Message({});
        resetPub.publish(msg);

        setIsClicked(true);
        setCountdown(1);

        setIsHovered(false);

        countdownTimerRef.current = setInterval(() => {
            setCountdown((prev) => {
                if (prev === 1) {
                    clearInterval(countdownTimerRef.current);
                    countdownTimerRef.current = null;
                    setIsClicked(false);
                    return null;
                }
                return prev - 1;
            });
        }, 1000);
    };

    useEffect(() => {
        if (!status1Topic || !status2Topic) {
            console.error("Both status1Topic and status2Topic must be provided.");
            setError("Missing topic names.");
            return;
        }

        ros.on('error', (err) => {
            console.error("ROS connection error:", err);
            setError("connection failed");
        });

        ros.on('connection', () => {
            console.log("Connected to ROS WebSocket");
            setError(null);
        });

        ros.on('close', () => {
            console.warn("ROS WebSocket connection closed.");
        });

        const topic1Sub = new ROSLIB.Topic({
            ros: ros,
            name: status1Topic,
            messageType: 'controls_msgs/msg/ReadMotorStatus1MsgRecvParams',
        });

        const topic2Sub = new ROSLIB.Topic({
            ros: ros,
            name: status2Topic,
            messageType: 'controls_msgs/msg/ReadMotorStatus2MsgRecvParams',
        });

        topic1Sub.subscribe((message) => {
            setDataType1({
                motorTemperatureC: message.motor_temperature_c,
                voltageVolts: message.voltage_volts,
                errorStatus: message.error_status,
            });
        });

        topic2Sub.subscribe((message) => {
            setDataType2({
                currentAmps: message.current_amps,
                speedDps: message.speed_dps,
            });
        });

        return () => {
            topic1Sub.unsubscribe();
            topic2Sub.unsubscribe();
        };
    }, [status1Topic, status2Topic]);

    const styles = {
        container: {
            backgroundColor: isClicked ? 'red' : 'gray',
            display: 'flex',
            color: 'white',
            flexDirection: 'column',
            fontSize: '16px',
            width: '100px',
            height: '100px',
            justifyContent: 'flex-start',
            alignItems: 'center',
            fontFamily: 'sans-serif',
        },
        label: {
            marginTop: '4px',
            fontSize: '14px',
            fontFamily: 'sans-serif',
        },
        value: {
            margin: '2px',
            textAlign: 'center',
            fontFamily: 'sans-serif',
        },
        content: {
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
        },
        button: {
            backgroundColor: isHovered ? '#b00000' : '#ff0000',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            height: '16px',
            width: '50px',
            display: 'flex',
            alignItems: 'center',
            marginBottom: '4px',
            transition: 'background-color 0.3s ease',
            fontFamily: 'sans-serif',
        },
    };

    return (
        <div style={styles.container}>
            {label && <div style={styles.label}>{label}</div>}

            <div style={styles.content}>
                {countdown !== null ? (
                    <div>
                        <div style={styles.value}>Resetting</div>
                    </div>
                ) : (
                    <div>
                        <div style={styles.value}>amps: {dataType2.currentAmps.toFixed(1)}</div>
                        <div style={styles.value}>volts: {dataType1.voltageVolts.toFixed(1)}</div>
                        <div style={styles.value}>temp: {dataType1.motorTemperatureC.toFixed(1)}</div>
                    </div>
                )}
            </div>

            {countdown === null && (
                <button
                    style={styles.button}
                    onClick={handleResetButtonClick}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    Reset
                </button>
            )}
        </div>
    );
};

export default Motor;
