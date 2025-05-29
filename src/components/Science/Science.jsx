import * as React from 'react';
import ROSLIB from 'roslib';
import './Science.css';
import { useEffect, useState, useRef } from 'react';
import { type } from '@testing-library/user-event/dist/type';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const SciencePage = () => {
    const drillDepthSlider = useRef(null);
    const drillSpeedSlider = useRef(null);
    const drillSpeedInput = useRef(null);
    const drillForward = useRef(null);
    const soilCollectorDepthSlider = useRef(0);
    const soilCollectorSpeedSlider = useRef(0);
    const soilCollectorPumpInput = useRef(null);
    const soilCollectorOnIndicator = useRef(null);
    const baeyerInput = useRef(null);
    const cuvetteDegreesInput = useRef(null);
    const lightbulbOnIndicator = useRef(null);
    const u2d2OnIndicator = useRef(true);
    const probeDepthSlider = useRef(0);
    const drillCacheClosed = useRef(true);
    const [actualDrillDepth, setActualDrillDepth] = useState(0);
    const [actualSoilCollectorDepth, setActualSoilCollectorDepth] = useState(0);
    const [actualDrillSpeed, setActualDrillSpeed] = useState(0);
    const [actualCollectorSpeed, setActualCollectorSpeed] = useState(0);
    const [probeTemp, setProbeTemp] = useState("INVALID");
    const [probeMoisture, setProbeMoisture] = useState("INVALID");
    const [spectrometerFiles, setSpectrometerFiles] = useState(['file1', 'file2']);
    const [selectedSpectrometerFiles, setSelectedSpectrometerFiles] = useState([]);

    const [drillDepthMin, drillDepthMax] = [0, 100];
    const [drillSpeedMin, drillSpeedMax] = [-1000, 1000];
    const [collectorSpeedMin, collectorSpeedMax] = [-100, 100];
    const [soilCollectorDepthMin, soilCollectorDepthMax] = [0, 100];
    const [drillDepthWarning, soilCollectorWarning] = [50, 60];
    
    const [pumpVisibleCountdown, setPumpVisibleCountdown] = useState(0);

    const [currentCollector, setCurrentCollector] = useState(7);

    const [gimbalFolderName, setGimbalFolderName] = useState("");
    const handleGimbalFolderChange = (e) => {
        if (typeof e.target.value === 'string') {
            setGimbalFolderName(e.target.value);
        }
    }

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

    // Gimbal control elements
    const gimbalPictureControlTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/pano',
        messageType: 'std_msgs/msg/Int32'
    })

    const gimbalRequestPanoTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/request_image',
        messageType: 'std_msgs/msg/Empty'
    })

    const gimbalNewFolderTopic = new ROSLIB.Topic({
        ros: ros,
        name: '/science/new_file',
        messageType: 'std_msgs/msg/String'
    })

    // Support 0 for take picture, 1 for make panorama
    const controlPicture = (intData) => {
        if (intData === 0 || intData === 1) {
            gimbalPictureControlTopic.publish(new ROSLIB.Message({data: intData}));
        }
    }

    // Empty, requests pano to computer
    const requestPano = () => {
        gimbalRequestPanoTopic.publish(new ROSLIB.Message({}));
    }

    // Makes new pano folder on rover to build pano
    const newFolder = (folderName) => {
        if (typeof folderName === 'string' && folderName.length > 0) {
            gimbalNewFolderTopic.publish(new ROSLIB.Message({data: folderName}));
        }
    }

    // Pico Probe
    var picoTempTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/picoTemp',
        messageType: 'std_msgs/msg/Float32'
    })
    picoTempTopicListener.subscribe((message) => {
        setProbeTemp(message.data);
    })
    var picoMoistureTopicListener = new ROSLIB.Topic({
        ros: ros,
        name: '/science/picoMoisture',
        messageType: 'std_msgs/msg/Float32'
    })
    picoMoistureTopicListener.subscribe((message) => {
        let utahMoistureParameter = 515 / 48315; // Soil sample test vs Utah Dry Soil
        setProbeMoisture(message.data * utahMoistureParameter);
    })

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
        const msg = {
            target: "drill",
            data: event.target.value / 100
        }
        setActualDrillDepth(event.target.value);
        console.log(event.target.value / 100);
        soilCollectorDepthTopicPublisher.publish(msg);
    }
    const handleDrillDepthHomeClick = () => {
        drillDepthSlider.current.value = 0;
        handleDrillDepthSliderChange({target: {value: 0}});
    }

    // Drill Speed Slider and Input
    var drillSpeedTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/drill/send/speed_control',
        messageType: 'controls_msgs/msg/SpeedClosedLoopControlMsgSentParams'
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
            speed_dps: drillSpeedSlider.current.value * -1
        }
        console.log(msg);
        drillSpeedTopicPublisher.publish(new ROSLIB.Message(msg));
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
    const handleSoilCollectorDepthSliderChange = (event) => {
        console.log(event.target.value / 100);
        const msg = {
            data: soilCollectorDepthSlider.current.value / 100,
            target: currentCollector === 7 ? "sc1" : "sc2"
        }
        // soilCollectorDepthTopicPublisher.publish(new ROSLIB.Message(event.target.value));
        //// temporarily manually call function until I can test with rosbridge
        console.log(msg);
        setActualSoilCollectorDepth(event.target.value);
        
        soilCollectorDepthTopicPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleProbeDepthSliderChange = () => {
        const msg = {
            data: probeDepthSlider.current.value / 100,
            target: "probe"
        }
        soilCollectorDepthTopicPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleProbeHomeClick = () => {
        probeDepthSlider.current.value = 0;
        handleProbeDepthSliderChange();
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
    var soilCollectorPumpTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/pump_in_out/milliliters',
        messageType: 'robot_interfaces/msg/TargetedFloat'
    });

    /**
     * Little note on these three - do not use the soilCollectorOn flag to prevent setting another value.
     * Users are able to set a value of 0 at any time to stop pumping.
     * This functionality must be kept in for safety.
     * @example you accidentally pump 21mL. This is BAD. You set 0mL to pump. The pump stops.
     * This may work for any value, just overriding (e.g. asking for 1 while 4 are left will only pump 1 more).
     * Needs to be tested.
     */
    const handleSoilCollectorPumpToClick = () => {
        console.log(typeof soilCollectorPumpInput.current.value);
        const msg = {
            data: parseFloat(soilCollectorPumpInput.current.value),
            target: currentCollector === 7 ? 2 : 3
        }
        soilCollectorPumpTopicPublisher.publish(new ROSLIB.Message(msg));
        setPumpVisibleCountdown(soilCollectorPumpInput.current.value * pumpTimePerML);
    }
    const handleSoilCollectorPumpFromClick = () => {
        const msg = {
            data: parseFloat(soilCollectorPumpInput.current.value),
            target: currentCollector === 7 ? 4 : 6
        }
        soilCollectorPumpTopicPublisher.publish(new ROSLIB.Message(msg));
        setPumpVisibleCountdown(soilCollectorPumpInput.current.value * pumpTimePerML);
    }
    const pumpTimePerML = 7;

    useEffect(() => {
        const countdownInterval = setInterval(() => {
            setPumpVisibleCountdown((prevCountdown) => {
                if (prevCountdown <= 0.1) {
                    setPumpVisibleCountdown(0);
                    return 0;
                }
                return prevCountdown - 0.1;
            });
        }, 100);

        return () => {
            clearInterval(countdownInterval);
        }
    }, [pumpVisibleCountdown]);
    

    const handleBaeyerClick = () => {
        const msg = {
            data: parseFloat(baeyerInput.current.value),
            target: 1
        }
        soilCollectorPumpTopicPublisher.publish(new ROSLIB.Message(msg));
    }

    var cuvetteRotationTopicPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/carousel/curr_cuvette',
        messageType: 'std_msgs/msg/Int32' // Int64 and Boolean (boolVal, 0/false = forward, 1/true = backwards)
    });
    const handleCuvetteRotationForward = () => {
        const msg = {
            data: parseInt(cuvetteDegreesInput.current.value)
        }
        console.log(msg);
        cuvetteRotationTopicPublisher.publish(new ROSLIB.Message(msg));
    }

    var relayPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/relay_status',
        messageType: 'robot_interfaces/msg/STargetedBool',
    });
    const handleLightbulbClick = () => {
        console.log(lightbulbOnIndicator.current.checked);
        const msg = {
            target: "hb",
            data: lightbulbOnIndicator.current.checked
        }
        relayPublisher.publish(new ROSLIB.Message(msg));
    }
    const handleU2D2Click = () => {
        const msg = {
            target: "u2d2",
            data: u2d2OnIndicator.current.checked
        }
        relayPublisher.publish(new ROSLIB.Message(msg));
    }

    const handleCollectorChange = (e) => {
        soilCollectorSpeedSlider.current.value = 0;
        soilCollectorSpeedPublish();
        setCurrentCollector(parseInt(e.target.value) );
    }

    const handleSpectrometerCheckbox = (e) => {
        if(e.target.checked) {
            setSelectedSpectrometerFiles([...selectedSpectrometerFiles, e.target.value]);
        } else {
            setSelectedSpectrometerFiles(selectedSpectrometerFiles.filter((item) => item !== e.target.value));
        }
    }

    var spectroFolderRequestPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/base_station/spectro_folder_req',
        type: 'std_msgs/msg/Empty'
    });
    var spectroFolderReceiveSubscriber = new ROSLIB.Topic({
        ros: ros,
        name: '/base_station/spectro_graph_list',
        type: 'robot_interfaces/msg/StringArray'
    });
    spectroFolderReceiveSubscriber.subscribe((message) => {
        console.log(message);
        console.log(typeof message);
        setSpectrometerFiles(message.data);
    })

    const requestSpectrometerFiles = () => {
        spectroFolderRequestPublisher.publish();
    }

    var cacheClosePublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/cache_closed',
        type: 'std_msgs/msg/Bool'
    })
    const handleCacheClose = (e) => {
        cacheClosePublisher.publish(new ROSLIB.Message({data: e.target.checked}));
    }

    var spectrometerRequestPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/science/spectrometer/request',
        type: 'std_msgs/msg/Int32'
    })
    var spectrometerGeneratePublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/base_station/spectro_graph_gen',
        type: 'robot_interfaces/msg/StringArray'
    })
    const handleSpectrometerCollectData = () => {
        var msg = {
            data: 10000
        }
        spectrometerRequestPublisher.publish(msg)
    }
    const handleSpectrometerGenerate = () => {
        var msg = {
            data: selectedSpectrometerFiles
        }
        spectrometerGeneratePublisher.publish(msg);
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
                        <div className='slider-left-label'>Full Back</div>
                        <div id='drill-speed-actual' style={{ width: `${actualDrillSpeed/drillSpeedMax*200}px`}}></div>
                        <div id='drill-speed-actual-label'>Current Drill Speed: {actualDrillSpeed} rpm</div>
                        <input name='drill-speed-slider' type='range' defaultValue='0' min={drillSpeedMin} max={drillSpeedMax} onChange={drillSpeedPublish} ref={drillSpeedSlider}></input>
                        <div className='slider-right-label'>Full Forward</div>
                    </div>
                    <div id='drill-speed-input'>
                        <label htmlFor='drill-speed' className='label'>Target Drill Speed (RPM)</label>
                        <input type='number' name='drill-speed' min={drillSpeedMin} max={drillSpeedMax} defaultValue='0' ref={drillSpeedInput}></input>
                        <button type='button' onClick={handleDrillSpeedButtonClick}>Set</button>
                        <input type="checkbox" name='drill-cache-checkbox' defaultChecked ref={drillCacheClosed} onChange={handleCacheClose}></input>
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
                        <div style={{display:'inline', marginLeft: '10px'}}>{Math.abs(pumpVisibleCountdown.toFixed(1))}</div>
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
                </div>
                <div id='cuvette-rotation'>
                    <div id='cuvette-rotation-input'>
                        <label htmlFor='cuvette-degrees' className='label'>Cuvette #</label>
                        <input type='number' name='cuvette-degrees' min='0' max='7' defaultValue='1' ref={cuvetteDegreesInput}></input>
                    </div>
                    <div className='vertical-flex'>
                        <button type='button' id='cuvette-rotate-forward' onClick={handleCuvetteRotationForward}>Rotate To Cuvette</button>
                    </div>
                </div>
            </div>
            <div id='spectrometer-buttons' className='vertical-flex'>
                <label className='label'>Spectrometer</label>
                <button type='button' id='spectrometer-collect-button' onClick={handleSpectrometerCollectData}>Spectrometer Collect Data</button>
                <button type='button' id='spectromter-generate-button' onClick={handleSpectrometerGenerate}>Spectrometer Generate Image</button>
                <div id='lightbulb'>
                    <input type='checkbox' name='lightbulb-on-indicator' id='lightbulb-on-indicator' onClick={handleLightbulbClick} ref={lightbulbOnIndicator}/>
                    <label htmlFor='lightbulb-on-indicator' className='label'>Lightbulb On/Off</label>
                </div>
                <div id='u2d2'>
                    <input type='checkbox' name='u2d2-on-indicator' id='u2d2-on-indicator' onClick={handleU2D2Click} defaultChecked ref={u2d2OnIndicator}/>
                    <label htmlFor='u2d2-on-indicator' className='label'>U2D2 On/Off</label>
                </div>
                <div id='spectrometer-file-select'>
                    <h5>Spectrometer Options</h5>
                    <button onClick={requestSpectrometerFiles}>Refresh</button>
                    <ul className='vertical-flex'>
                        {spectrometerFiles.map((file) => {
                            return <label>
                                <input type="checkbox" value={file} onChange={handleSpectrometerCheckbox}/>
                                {file}
                            </label>
                        })}
                    </ul>
                    <ul>
                        {selectedSpectrometerFiles.map((file) => {
                            return <li>{file}</li>
                        })}
                    </ul>
                </div>
            </div>
            <div id='spectrometer-data' className='vertical-flex'>
                <img src={process.env.PUBLIC_URL + '/gui_graph.png'} alt="Spectrometer Data" />
            </div>
            <div id='probe-depth-slider' className='vertical-slider vertical-flex'>
                <label htmlFor='probe-depth-slider' className='label'>Soil Collector Depth</label>
                <div id='probe-depth-actual' style={{ height: `${actualSoilCollectorDepth/100*100}px`}}></div>
                {soilCollectorDepthMin} mm
                <input name='probe-depth-slider' type='range' orient='vertical' defaultValue='0' min={0} max={100} onChange={handleProbeDepthSliderChange} ref={probeDepthSlider}></input>
                {soilCollectorDepthMax} mm
                <button type='button' onClick={handleProbeHomeClick}>Home</button>
            </div>
            <div id='probe-info'>
                <h3>Probe Temp: {probeTemp}</h3>
                <h3>Probe Moisture: {probeMoisture}</h3>
            </div>

            {/* Gimbal pano control */}
            <div style={{padding: '0 0 50px 0', display: 'flex', flexDirection: 'column', marginRight: 'auto', }}>
                {/* TODO add feedback */}
                <h2>Gimbal Pano Control</h2>
                <button onClick={() => controlPicture(0)}>Take Picture</button>
                <button onClick={() => controlPicture(1)}>Make Panorama</button>
                <button onClick={requestPano}>Request Pano</button>
                <label htmlFor='gimbal-folder-name'>Folder Name</label>
                <input type='text' name='gimbal-folder-name' id='gimbal-folder-name' placeholder='Folder Name' onChange={handleGimbalFolderChange} />
                <button onClick={() => newFolder(gimbalFolderName)}>New Folder</button>
            </div>
        </div>
    );
}

export default SciencePage;