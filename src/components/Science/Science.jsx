import * as React from 'react';
import ROSLIB from 'roslib';
import './Science.css';
import { useEffect, useState, useRef } from 'react';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const SciencePage = () => {

    const drillSpeedSlider = useRef(null);
    const drillSpeedInput = useRef(null);
    const soilCollectorPumpInput = useRef(null);
    const [actualDrillDepth, setActualDrillDepth] = useState(0);
    const [actualSoilCollectorDepth, setActualSoilCollectorDepth] = useState(0);

    // Questions to ask Science: 
    //// What should the Home buttons do?
    //// Actual numbers for the sliders and warning lines?

    // Questions to ask Programming for help:
    //// How to use a topic to publish multiple variables? (like a string + integer)
    //// Maybe able to use a custom message type?
    //// How to get rosbridge setup and working properly so I can test

    useEffect(() => {
        ros.on('connection', () => {
            console.log('Science connected to ROS');
        });
        ros.on('error', (error) => {
            console.error('Science connection error: ', error);
        });
        ros.on('close', () => {
            console.log('Science connection closed');
        });
        return () => {
            console.log('Science connection closed');
        };
    }, []);

    // Drill Depth Slider
    var drillDepthTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_depth',
        messageType: 'std_msgs/msg/Int32',
    });

    drillDepthTopic.subscribe((message) => {
        setActualDrillDepth(message);
    });

    const handleDrillDepthSliderChange = (event) => {
        // drillDepthTopic.publish(new ROSLIB.Message(event.target.value));
        //// temporarily manually call function until I can test with rosbridge
        setActualDrillDepth(event.target.value);
    }

    // Drill Speed Slider and Input
    var drillSpeedTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_speed',
        messageType: 'std_msgs/msg/Int32',
    });

    const handleDrillSpeedSliderChange = (event) => {
        //// temporarily manually call function until I can test with rosbridge
        // drillSpeedTopic.publish(new ROSLIB.Message(event.target.value));
    }

    const handleDrillSpeedButtonClick = () => {
        drillSpeedSlider.current.value = drillSpeedInput.current.value;
    }

    // Soil Collector Depth Slider
    var soilCollectorDepthTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/soil_collector_depth',
        messageType: 'std_msgs/msg/Int32',
    });

    soilCollectorDepthTopic.subscribe((message) => {
        setActualSoilCollectorDepth(message);
    });

    const handleSoilCollectorDepthSliderChange = (event) => {
        // soilCollectorDepthTopic.publish(new ROSLIB.Message(event.target.value));
        //// temporarily manually call function until I can test with rosbridge
        setActualSoilCollectorDepth(event.target.value);
    }

    // Soil Collector Pump
    var soilCollectorPumpTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/soil_collector_pump_ml',
        messageType: 'std_msgs/msg/Int32',
    });

    const handleSoilCollectorPumpToClick = () => {
        // soilCollectorPumpTopic.publish(new ROSLIB.Message(soilCollectorPumpInput.current.value));
    }

    const handleSoilCollectorPumpFromClick = () => {
        // soilCollectorPumpTopic.publish(new ROSLIB.Message(soilCollectorPumpInput.current.value));
    }

    return (
        <div id='container'>
            <div id='drill' className='section'>
                <div id='drill-depth-slider' className='vertical-slider vertical-flex'>
                    <label htmlFor='drill-depth-slider' className='label'>Drill Depth</label>
                    <div id='drill-depth-actual' style={{ height: `${actualDrillDepth/100*200}px`}}></div>
                    0 mm
                    <input name='drill-depth-slider' type='range' orient='vertical' defaultValue='10' min='0' max='100' onChange={handleDrillDepthSliderChange}></input>
                    100 mm
                    <div className='warning-line'></div>
                    <button type='button'>Home</button>
                </div>
                <div id='drill-speed' className='vertical-flex'>
                    <div id='drill-speed-slider' className='horizontal-slider vertical-flex'>
                        <label htmlFor='drill-speed-slider' className='label'>Drill Speed</label>
                        <div className='slider-left-label'>0 rpm</div>
                        <input name='drill-speed-slider' type='range' defaultValue='0' min='0' max='1000' onChange={handleDrillSpeedSliderChange} ref={drillSpeedSlider}></input>
                        <div className='slider-right-label'>1000 rpm</div>
                    </div>
                    <div id='drill-speed-input'>
                        <label htmlFor='drill-speed' className='label'>Target Drill Speed (RPM)</label>
                        <input type='number' name='drill-speed' min='0' max='5000' defaultValue='0' ref={drillSpeedInput}></input>
                        <button type='button' onClick={handleDrillSpeedButtonClick}>Set</button>
                    </div>
                    <div id='drill-speed-direction' className='vertical-flex'>
                        <div>
                            <input type='radio' name='drill-direction' value='forward' id='drill-forward' defaultChecked />
                            <label htmlFor='drill-forward' className='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='drill-direction' value='backwards' id='drill-backwards' />
                            <label htmlFor='drill-backwards' className='label'>Backwards</label>
                        </div>
                    </div>
                </div>
            </div>

            <div id='soil-collector-depth'>
                <div id='soil-collector-depth-slider' className='vertical-slider vertical-flex'>
                    <label htmlFor='soil-collector-depth-slider' className='label'>Soil Collector Depth</label>
                    <div id='soil-collector-depth-actual' style={{ height: `${actualSoilCollectorDepth/100*100}px`}}></div>
                    0 mm
                    <input name='soil-collector-depth-slider' type='range' orient='vertical' defaultValue='10' min='0' max='100' onChange={handleSoilCollectorDepthSliderChange}></input>
                    100 mm
                    <div className='warning-line'></div>
                    <button type='button'>Home</button>
                    <div id='soil-collector-direction'>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='forward' id='soil-collector-forward' defaultChecked />
                            <label htmlFor='soil-collector-forward' className='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='backwards' id='soil-collector-backwards' />
                            <label htmlFor='soil-collector-backwards' className='label'>Backwards</label>
                        </div>
                        <div>
                            <input type='checkbox' disabled name='soil-collector-on-indicator' id='soil-collector-on-indicator' />
                            <label htmlFor='soil-collector-on-indicator' className='label'>On</label>
                        </div>
                    </div>
                </div>
                <div id='collector'>
                    <div id='collector-input'>
                        <label htmlFor='collector-ml' className='label'>mL</label>
                        <input type='number' name='collector-ml' min='0' max='1000' defaultValue='0' ref={soilCollectorPumpInput}></input>
                    </div>
                    <div id='collector-choices' className='vertical-flex'>
                        <div>
                            <input type='radio' name='collector-choice' value='1' id='collector-1' defaultChecked />
                            <label htmlFor='collector-1' className='label'>Collector 1</label>
                        </div>
                        <div>
                            <input type='radio' name='collector-choice' value='2' id='collector-2' />
                            <label htmlFor='collector-2' className='label'>Collector 2</label>
                        </div>
                        <button type='button' id='collector-pump-to' onClick={handleSoilCollectorPumpToClick}>Pump to Collector</button>
                        <button type='button' id='collector-pump-from' onClick={handleSoilCollectorPumpFromClick}>Pump from Collector</button>
                    </div>
                </div>
            </div>
            <div id='cuvette'>
                <div>
                    <label className='label'>Cuvette</label>
                    <div id='cuvette-baeyer'>
                        <label htmlFor='cuvette-baeyer-ml' className='label'>mL</label>
                        <input type='number' name='cuvette-baeyer-ml' className='cuvette-input' min='0' max='1000' defaultValue='0'></input>
                        <button type='button' id='cuvette-baeyer-pump'>Pump Baeyer's Reagant to Cuvette</button>
                    </div>
                    <div id='cuvette-hcl'>
                        <label htmlFor='cuvette-hcl-ml' className='label'>mL</label>
                        <input type='number' name='cuvette-hcl-ml' className='cuvette-input' min='0' max='1000' defaultValue='0'></input>
                        <button type='button' id='cuvette-hcl-pump'>Pump HCl to Cuvette</button>
                    </div>
                </div>
                <div id='cuvette-rotation'>
                    <div id='cuvette-rotation-input'>
                        <label htmlFor='cuvette-degrees' className='label'>Degrees</label>
                        <input type='number' name='cuvette-degrees' min='0' max='180' defaultValue='1'></input>
                    </div>
                    <div className='vertical-flex'>
                        <button type='button' id='cuvette-rotate-forward'>Rotate Forward</button>
                        <button type='button' id='cuvette-rotate-backwards'>Rotate Backwards</button>
                    </div>
                </div>
            </div>
            <div id='spectrometer-buttons' className='vertical-flex'>
                <label className='label'>Spectrometer</label>
                <button type='button' id='spectrometer-collect-button'>Spectrometer Collect Data</button>
                <button type='button' id='spectrometer-graph-button'>Spectrometer Graph Data</button>
                <button type='button' id='spectrometer-save-button'>Spectrometer Save Data</button>
                <div id='lightbulb'>
                    <input type='checkbox' name='lightbulb-on-indicator' id='lightbulb-on-indicator' />
                    <label htmlFor='lightbulb-on-indicator' className='label'>Lightbulb On/Off</label>
                </div>
            </div>
        </div>
    );
}

export default SciencePage;