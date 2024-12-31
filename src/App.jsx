import React from 'react';
import MotorData from './components/MotorData/MotorData'

const MotorDataList = () => {
    // Array of motor data configurations
    const drivebaseConfig = [
        { label: 'front (L)', motorTopicPath: '/drivetrain/front_left' },
        { label: 'front (R)', motorTopicPath: '/drivetrain/front_right' },
        { label: 'back (L)', motorTopicPath: '/drivetrain/back_left' },
        { label: 'back (R)', motorTopicPath: '/drivetrain/back_right' },
    ];

    const manipulatorConfig = [
        { label: 'rail', motorTopicPath: '/manipulator/linear_rail' },
        { label: 'shoulder', motorTopicPath: '/manipulator/shoulder' },
        { label: 'elbow', motorTopicPath: '/manipulator/elbow' },
        { label: 'pitch', motorTopicPath: '/manipulator/wrist_pitch' },
        { label: 'roll', motorTopicPath: '/manipulator/wrist_roll' },
        { label: 'claw', motorTopicPath: '/manipulator/claw' },
    ];

    return (
        <div style={{
            width: '205px',
            display: 'flex',
            justifyContent: 'space-between',
            margin: '5px',
            position: 'absolute',   // Place it at the far right
            right: '0',             // Align it to the right side of the screen
        }}>
            {/* Drivebase Group */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {drivebaseConfig.map((config, index) => (
                    <MotorData 
                        key={index} 
                        label={config.label} 
                        motorTopicPath={config.motorTopicPath} 
                    />
                ))}
            </div>

            {/* Manipulator Group */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {manipulatorConfig.map((config, index) => (
                    <MotorData 
                        key={index} 
                        label={config.label} 
                        motorTopicPath={config.motorTopicPath} 
                    />
                ))}
            </div>
        </div>
    );
};

export default MotorDataList;
