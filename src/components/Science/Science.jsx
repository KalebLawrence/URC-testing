import * as React from 'react';
import ROSLIB from 'roslib';
import './Science.css';
import { useEffect, useState, useRef } from 'react';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const SciencePage = () => {
    const drillDepthSlider = useRef(null);
    const drillSpeedSlider = useRef(null);
    const drillSpeedInput = useRef(null);
    const drillForward = useRef(null);
    const collector1 = useRef(null);
    const soilCollectorDepthSlider = useRef(0);
    const soilCollectorSpeedSlider = useRef(0);
    const soilCollectorPumpInput = useRef(null);
    const soilCollectorOnIndicator = useRef(null);
    const soilCollectorForward = useRef(null);
    const baeyerInput = useRef(null);
    const hclInput = useRef(null);
    const cuvetteDegreesInput = useRef(null);
    const lightbulbOnIndicator = useRef(null);
    const [actualDrillDepth, setActualDrillDepth] = useState(0);
    const [actualSoilCollectorDepth, setActualSoilCollectorDepth] = useState(0);
    const [actualDrillSpeed, setActualDrillSpeed] = useState(0);
    const [actualCollectorSpeed, setActualCollectorSpeed] = useState(0);

    const [drillDepthMin, drillDepthMax] = [0, 100];
    const [drillSpeedMin, drillSpeedMax] = [0, 1000];
    const [collectorSpeedMin, collectorSpeedMax] = [-100, 100];
    const [soilCollectorDepthMin, soilCollectorDepthMax] = [0, 100];
    const [drillDepthWarning, soilCollectorWarning] = [50, 60];

    const [currentCollector, setCurrentCollector] = useState(7);

    // TODO: 
    // Validation
    // Spectrometer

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
    var drillDepthTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_depth/publisher',
        messageType: 'std_msgs/msg/Int64',
    });
    var drillDepthTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_depth/listener',
        messageType: 'std_msgs/msg/Int64',
    });
    drillDepthTopicListener.subscribe((message) => {
        setActualDrillDepth(message);
    });
    const handleDrillDepthSliderChange = (event) => {
        // drillDepthTopicSend.publish(new ROSLIB.Message(event.target.value));
        //// temporarily manually call function until I can test with rosbridge
        setActualDrillDepth(event.target.value);
        console.log(event.target.value);
    }
    const handleDrillDepthHomeClick = () => {
        drillDepthSlider.current.value = 0;
        handleDrillDepthSliderChange({target: {value: 0}});
        // Is this home button supposed to do anything else?...
    }

    // Drill Speed Slider and Input
    var drillSpeedTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_speed/publisher',
        messageType: 'robot_interfaces/msg/ScienceGui' // Int64 and Boolean (boolVal, 1/true = Forwards, 0/false = Backwards)
    });
    var drillSpeedTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill_speed/listener',
        messageType: 'std_msgs/msg/Int64',
    });
    // Listener only needs speed
    drillSpeedTopicListener.subscribe((message) => {
        setActualDrillSpeed(message);
    });
    const drillSpeedPublish = () => {
        const msg = {
            numVal: drillSpeedSlider.current.value,
            boolVal: drillForward.current.checked
        }
        console.log(msg);
        // drillSpeedTopicPublisher.publish(new ROSLIB.Message(msg));
        //// temporarily manually call function until I can test with rosbridge
        setActualDrillSpeed(drillSpeedSlider.current.value);
    }
    const handleDrillSpeedButtonClick = () => {
        drillSpeedSlider.current.value = drillSpeedInput.current.value;
        drillSpeedPublish();
    }

    // Soil Collector Depth Slider
    const soilCollectorDepthTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/actuator_pos',
        messageType: 'robot_interfaces/msg/STargetedFloat'
    });
    var soilCollectorDepthTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/actuator_pos/listener',
        messageType: 'std_msgs/msg/Int64',
    });
    soilCollectorDepthTopicListener.subscribe((message) => {
        setActualSoilCollectorDepth(message);
    });
    const handleSoilCollectorDepthSliderChange = (event) => {
        console.log("HELP ME OH MY GOD")
        const msg = {
            depth: soilCollectorDepthSlider.current.value,
            direction: soilCollectorForward.current.checked
        }
        // soilCollectorDepthTopicPublisher.publish(new ROSLIB.Message(event.target.value));
        //// temporarily manually call function until I can test with rosbridge
        setActualSoilCollectorDepth(event.target.value);
        
        soilCollectorDepthTopicPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleSoilCollectorHomeClick = () => {
        soilCollectorDepthSlider.current.value = 0;
        handleSoilCollectorDepthSliderChange({target: {value: 0}});
        // Is this home button supposed to do anything else?...
    }
    var soilCollectorOnTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/soil_collector_on',
        messageType: 'std_msgs/msg/Bool',
    });
    soilCollectorOnTopicListener.subscribe((message) => {
        soilCollectorOnIndicator.value = message;
    });

    // Soil Collector Speed
    var soilCollectorSpeedPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/front_back_scoop/collector_speed',
        messageType: 'robot_interfaces/msg/TargetedFloat'
    });
    var soilCollectorSpeedListener = new ROSLIB.Topic({
        ros: ros,
        name: '/front_back_scoop/collector_speed/listener',
        messageType: 'std_msgs/msg/Int64',
    });
    soilCollectorSpeedListener.subscribe((message) => {
        setActualCollectorSpeed(message);
    });
    const soilCollectorSpeedPublish = () => {
        const msg = {
            data: soilCollectorSpeedSlider.current.value / 100,
            target: currentCollector
        }
        soilCollectorSpeedPublisher.publish(new ROSLIB.Message(msg));
        setActualCollectorSpeed(soilCollectorSpeedSlider.current.value);
    }

    // Soil Collector Pumps
    var soilCollectorPumpToTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/soil_collector/pump_to',
        messageType: 'robot_interfaces/msg/ScienceGui' // Int64 and Boolean (boolVal, 0/false = Collector1, 1/true = Collector2)
    });
    var soilCollectorPumpFromTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/soil_collector/pump_from',
        messageType: 'robot_interfaces/msg/ScienceGui' // Int64 and Boolean (boolVal, 0/false = Collector1, 1/true = Collector2)
    });
    const handleSoilCollectorPumpToClick = () => {
        const msg = {
            numVal: soilCollectorPumpInput.current.value,
            boolVal: !collector1.current.checked
        }
        console.log(msg);
        // soilCollectorPumpToTopicPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleSoilCollectorPumpFromClick = () => {
        const msg = {
            numVal: soilCollectorPumpInput.current.value,
            boolVal: !collector1.current.checked
        }
        console.log(msg);
        // soilCollectorPumpFromTopicPublisher.publish(new ROSLIB.Message(msg));
    }

    // Cuvette
    var cuvetteBaeyerTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/cuvette/baeyer',
        messageType: 'std_msgs/msg/Int64',
    });
    var cuvetteHClTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/cuvette/hcl',
        messageType: 'std_msgs/msg/Int64',
    });
    const handleBaeyerClick = () => {
        console.log(baeyerInput.current.value);
        // cuvetteBaeyerTopicPublisher.publish(new ROSLIB.Message(baeyerInput.current.value));
    }
    const handleHClClick = () => {
        console.log(hclInput.current.value);
        // cuvetteHClTopicPublisher.publish(new ROSLIB.Message(hclInput.current.value));
    }
    var cuvetteRotationTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/cuvette/rotation',
        messageType: 'robot_interfaces/msg/ScienceGui' // Int64 and Boolean (boolVal, 0/false = forward, 1/true = backwards)
    });
    const handleCuvetteRotationForward = () => {
        const msg = {
            numVal: cuvetteDegreesInput.current.value,
            boolVal: false,
        }
        console.log(msg);
        // cuvetteRotationTopicPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleCuvetteRotationBackward = () => {
        const msg = {
            numVal: cuvetteDegreesInput.current.value,
            boolVal: true,
        }
        console.log(msg);
        // cuvetteRotationTopicPublisher.publish(new ROSLIB.Message(msg));
    }

    var lightbulbOnTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/lightbulb_on/publisher',
        messageType: 'std_msgs/msg/Bool',
    });
    var lightbulbOnTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/lightbulb_on/listener',
        messageType: 'std_msgs/msg/Bool',
    });
    lightbulbOnTopicListener.subscribe((message) => {
        lightbulbOnIndicator.current.value = message;
    });
    const handleLightbulbClick = () => {
        console.log(lightbulbOnIndicator.current.checked);
        // lightbulbOnTopicPublisher.publish(new ROSLIB.Message(lightbulbOnIndicator.current.value));
    }

    const handleCollectorChange = (e) => {
        soilCollectorSpeedSlider.current.value = 0;
        soilCollectorSpeedPublish();
        setCurrentCollector(parseInt(e.target.value) );
    }

    return (
        <div id='container'>
            <div id='drill' className='section'>
                <div id='drill-depth-slider' className='vertical-slider vertical-flex'>
                    <label htmlFor='drill-depth-slider' className='label'>Drill Depth</label>
                    <div id='drill-depth-actual' style={{ height: `${actualDrillDepth/100*200}px`}}></div>
                    <div id='drill-depth-actual-label'>Current Drill Depth: {actualDrillDepth} mm</div>
                    {drillDepthMin} mm
                    <input name='drill-depth-slider' type='range' orient='vertical' defaultValue='0' min={drillDepthMin} max={drillDepthMax} onChange={handleDrillDepthSliderChange} ref={drillDepthSlider}></input>
                    {drillDepthMax} mm
                    <div className='warning-line' style={{ top: `${48+drillDepthWarning/drillDepthMax*200}px` }}></div>
                    <button type='button' onClick={handleDrillDepthHomeClick}>Home</button>
                </div>
                <div id='drill-speed' className='vertical-flex'>
                    <div id='drill-speed-slider' className='horizontal-slider vertical-flex'>
                        <label htmlFor='drill-speed-slider' className='label'>Drill Speed</label>
                        <div className='slider-left-label'>{drillSpeedMin} rpm</div>
                        <div id='drill-speed-actual' style={{ width: `${actualDrillSpeed/drillSpeedMax*200}px`}}></div>
                        <div id='drill-speed-actual-label'>Current Drill Speed: {actualDrillSpeed} rpm</div>
                        <input name='drill-speed-slider' type='range' defaultValue='0' min={drillSpeedMin} max={drillSpeedMax} onChange={drillSpeedPublish} ref={drillSpeedSlider}></input>
                        <div className='slider-right-label'>{drillSpeedMax} rpm</div>
                    </div>
                    <div id='drill-speed-input'>
                        <label htmlFor='drill-speed' className='label'>Target Drill Speed (RPM)</label>
                        <input type='number' name='drill-speed' min={drillSpeedMin} max={drillSpeedMax} defaultValue='0' ref={drillSpeedInput}></input>
                        <button type='button' onClick={handleDrillSpeedButtonClick}>Set</button>
                    </div>
                    <div id='drill-speed-direction' className='vertical-flex'>
                        <div>
                            <input type='radio' name='drill-direction' value='forward' id='drill-forward' defaultChecked onClick={drillSpeedPublish} ref={drillForward} />
                            <label htmlFor='drill-forward' className='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='drill-direction' value='backwards' id='drill-backwards' onClick={drillSpeedPublish} />
                            <label htmlFor='drill-backwards' className='label'>Backwards</label>
                        </div>
                    </div>
                </div>
            </div>

            <div id='soil-collector-depth' className='section'>
                <div id='soil-collector-depth-slider' className='vertical-slider vertical-flex'>
                    <label htmlFor='soil-collector-depth-slider' className='label'>Soil Collector Depth</label>
                    <div id='soil-collector-depth-actual' style={{ height: `${actualSoilCollectorDepth/100*100}px`}}></div>
                    {soilCollectorDepthMin} mm
                    <input name='soil-collector-depth-slider' type='range' orient='vertical' defaultValue='0' min={soilCollectorDepthMin} max={soilCollectorDepthMax} onChange={handleSoilCollectorDepthSliderChange} ref={soilCollectorDepthSlider}></input>
                    {soilCollectorDepthMax} mm
                    <div className='warning-line' style={{ top: `${55+soilCollectorWarning/soilCollectorDepthMax*100}px` }}></div>
                    <button type='button' onClick={handleSoilCollectorHomeClick}>Home</button>
                    <div id='soil-collector-direction'>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='forward' id='soil-collector-forward' defaultChecked ref={soilCollectorForward}/>
                            <label htmlFor='soil-collector-forward' className='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='backwards' id='soil-collector-backwards' />
                            <label htmlFor='soil-collector-backwards' className='label'>Backwards</label>
                        </div>
                        <div>
                            <input type='checkbox' disabled name='soil-collector-on-indicator' id='soil-collector-on-indicator' ref={soilCollectorOnIndicator} />
                            <label htmlFor='soil-collector-on-indicator' className='label'>On</label>
                        </div>
                    </div>
                </div>
                <div id='collector-speed' className='vertical-flex'>
                    <div id='collector-speed-slider' className='horizontal-slider vertical-flex'>
                        <label htmlFor='collector-speed-slider' className='label'>Soil Collector Speed</label>
                        <div className='slider-left-label'>{collectorSpeedMin}</div>
                        <div id='collector-speed-actual' style={{ width: `${actualCollectorSpeed/collectorSpeedMax*200}px`}}></div>
                        <div id='collector-speed-actual-label'>Current Collector Speed: {actualCollectorSpeed/100}</div>
                        <input name='collector-speed-slider' type='range' defaultValue='0' min={collectorSpeedMin} max={collectorSpeedMax} onChange={soilCollectorSpeedPublish} ref={soilCollectorSpeedSlider}></input>
                        <div className='slider-right-label'>{collectorSpeedMax/100}</div>
                    </div>
                </div>
                <div id='collector'>
                    <div id='collector-input'>
                        <label htmlFor='collector-ml' className='label'>mL</label>
                        <input type='number' name='collector-ml' min='0' max='1000' defaultValue='0' ref={soilCollectorPumpInput}></input>
                    </div>
                    <div id='collector-choices' className='vertical-flex'>
                            <input checked={currentCollector === 7} onChange={handleCollectorChange} type='radio' name='collector-choice' value={7} id='collector-1'/>
                            <label htmlFor='collector-1' className='label'>Collector 1</label>
                            <input checked={currentCollector === 8} onChange={handleCollectorChange} type='radio' name='collector-choice' value={8} id='collector-2' />
                            <label htmlFor='collector-2' className='label'>Collector 2</label>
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
                        <input type='number' name='cuvette-baeyer-ml' className='cuvette-input' min='0' max='1000' defaultValue='0' ref={baeyerInput}></input>
                        <button type='button' id='cuvette-baeyer-pump' onClick={handleBaeyerClick}>Pump Baeyer's Reagant to Cuvette</button>
                    </div>
                    <div id='cuvette-hcl'>
                        <label htmlFor='cuvette-hcl-ml' className='label'>mL</label>
                        <input type='number' name='cuvette-hcl-ml' className='cuvette-input' min='0' max='1000' defaultValue='0' ref={hclInput}></input>
                        <button type='button' id='cuvette-hcl-pump' onClick={handleHClClick}>Pump HCl to Cuvette</button>
                    </div>
                </div>
                <div id='cuvette-rotation'>
                    <div id='cuvette-rotation-input'>
                        <label htmlFor='cuvette-degrees' className='label'>Degrees</label>
                        <input type='number' name='cuvette-degrees' min='0' max='180' defaultValue='1' ref={cuvetteDegreesInput}></input>
                    </div>
                    <div className='vertical-flex'>
                        <button type='button' id='cuvette-rotate-forward' onClick={handleCuvetteRotationForward}>Rotate Forward</button>
                        <button type='button' id='cuvette-rotate-backwards' onClick={handleCuvetteRotationBackward}>Rotate Backwards</button>
                    </div>
                </div>
            </div>
            <div id='spectrometer-buttons' className='vertical-flex'>
                <label className='label'>Spectrometer</label>
                <button type='button' id='spectrometer-collect-button'>Spectrometer Collect Data</button>
                <div id='lightbulb'>
                    <input type='checkbox' name='lightbulb-on-indicator' id='lightbulb-on-indicator' onClick={handleLightbulbClick} ref={lightbulbOnIndicator}/>
                    <label htmlFor='lightbulb-on-indicator' className='label'>Lightbulb On/Off</label>
                </div>
            </div>
            <div id='spectrometer-data' className='vertical-flex'>
                <img src={process.env.PUBLIC_URL + '/spectrometer_data.png'} alt="Spectrometer Data" />
            </div>
        </div>
    );
}

export default SciencePage;