import * as React from 'react';
import Map from 'react-map-gl/maplibre';
import { Layer, Marker, Popup, Source } from 'react-map-gl';
import Pin from './pin.png';
import Rover from './robot.png';
import Waypoint from './Waypoint'
import 'maplibre-gl/dist/maplibre-gl.css';
import ROSLIB from 'roslib';
import {useEffect, useRef} from 'react';
import satelliteStyle from './satellite.json';
import costmapStyle from './costmap.json';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const MapPage = () => {
    const [roverPosition, setRoverPosition] = React.useState({latitude: 0, longitude: 0});
    const [markerLocations, setMarkerLocations] = React.useState([]);
    const [roverPath, setRoverPath] = React.useState([]);
    const [selectedMarker, setSelectedMarker] = React.useState(-1);
    const [isLoaded, setIsLoaded] = React.useState(false);
    const [roverRotation, setRoverOrientation] = React.useState(0);
    const [viewState, setViewState] = React.useState({});
    const [mapStyle, setMapStyle] = React.useState(satelliteStyle);
    const [goalStatus, setGoalStatus] = React.useState(false);
    const [autonomyStatus, setAutonomyStatus] = React.useState(false);
    const [selectedAutonomyMode, setSelectedAutonomyMode] = React.useState(true);

    const desiredSpeed = useRef(1); // Percentage from 0 to 1, where 1 is full speed

    // MDRS: 38.406379360537635, -110.7916846144491

    const positionTopic = "/mavros/global_position/global"
    const rotationTopic = "/health_monitor/chassis_orientation";

    var positionListener = new ROSLIB.Topic({
        ros: ros,
        name: positionTopic,
        messageType: 'sensor_msgs/NavSatFix'
    });

    useEffect(() => {positionListener.subscribe((message) => {
        setRoverPosition({latitude: message.latitude, longitude: message.longitude});

        var newPath = roverPath;
        newPath.push([message.longitude, message.latitude]);
        setRoverPath(newPath);
    }
    )}, []);

    var rotationListener = new ROSLIB.Topic({
        ros: ros,
        name: rotationTopic,
        messageType: 'geometry_msgs/msg/Vector3'
    });

    useEffect(() => {rotationListener.subscribe((message) => {
        setRoverOrientation(message.z);
    })}, []);

    var waypointPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/autonomy/waypoint_append',
        messageType: 'robot_interfaces/msg/Waypoint'
    });

    const lines = {
        type: "Feature",
        properties: {},
        geometry: {
            type: "LineString",
            coordinates: markerLocations.map(marker => [marker.longitude, marker.latitude])
        }
    };

    console.log(lines);

    const roverLines = {
        type: "Feature",
        properties: {},
        geometry: {
            type: "LineString",
            coordinates: roverPath.map(position => position)
        }
    }

    console.log(roverLines);

    useEffect(() => {
        ros.on('connection', () => {
            console.log('Map Connected to ROS!');
        });

        ros.on('error', (error) => {
            console.error('Map Connection error:', error);
        });

        ros.on('close', () => {
            console.log('Map Connection closed');
        });

        return () => {
            // ros.close();
            console.log('Map ROS connection closed');
        };
    }, []);

    function addMarker(event) {
        if(!event.originalEvent.ctrlKey) {
            return;
        }

        const newMarker = {
            longitude: event.lngLat.lng,
            latitude: event.lngLat.lat,
            point_type: 2,
            radius: 10,
            parent: 0,
            children: []
        }

        // const waypointPublisher = new ROSLIB.Topic({
        //     ros: ros,
        //     name: waypointTopic,
        //     messageType: 'robot_interfaces/msg/Waypoint'
        // });

        // const msg = new ROSLIB.Message(newMarker);
        // waypointPublisher.publish(msg);

        if(markerLocations.length == 0) {
            setMarkerLocations([newMarker]);
            return;
        }
        setMarkerLocations([...markerLocations, newMarker]);
    }

    const updateMarker = (index, newMarker) => {
        const newMarkers = [...markerLocations];
        newMarkers[index] = newMarker;
        setMarkerLocations(newMarkers);
    }

    const moveMarker = (index, newIndex) => {
        if(newIndex > markerLocations.length - 1 || newIndex < 0) {
            return;
        }
        const temp = markerLocations[newIndex];
        const newMarkers = [...markerLocations];
        newMarkers[newIndex] = newMarkers[index];
        newMarkers[index] = temp;
        setMarkerLocations(newMarkers);
    }

    function removeMarker() {
        if(selectedMarker >= 0) {
            const newMarkers = [...markerLocations];
            newMarkers.splice(selectedMarker, 1);
            setMarkerLocations(newMarkers);
            setSelectedMarker(-1);
        }
    }

    function metersPerPixel(viewState) {
        viewState = viewState.viewState;
        const latitude = viewState.latitude;
        const zoom = viewState.zoom;
        const metersPerPixel = (Math.cos(latitude * 3.14/180) * 2 * 3.14 * 6378137) / (256 * Math.pow(2, zoom));
        return metersPerPixel;
    }

    const submitMarker = (index) => {
        var marker = markerLocations[index];
        
        const msg = {
            index: index,
            latitude: parseFloat(marker.latitude),
            longitude: parseFloat(marker.longitude),
            point_type: marker.point_type,
            radius: marker.radius,
            parent: marker.parent,
            children: marker.children
        }

        waypointPublisher.publish(new ROSLIB.Message(msg));
    }

    const submitMarkers = () => {
        let i = 0;
        markerLocations.forEach((marker) => {
            const msg = {
                index: i,
                latitude: parseFloat(marker.latitude),
                longitude: parseFloat(marker.longitude),
                point_type: marker.point_type,
                radius: marker.radius,
                parent: marker.parent,
                children: marker.children
            }

            waypointPublisher.publish(new ROSLIB.Message(msg));
            i++;
        });
    }

    const autonomyStatusSubscriber = new ROSLIB.Topic({
        ros: ros,
        name: '/autonomy/is_autonomous',
        messageType: 'std_msgs/msg/Bool'
    });
    const goalAlertSubscriber = new ROSLIB.Topic({
        ros: ros,
        name: '/autonomy/goal_alert',
        messageType: 'std_msgs/msg/Bool'
    });

    useEffect(() => {autonomyStatusSubscriber.subscribe((message) => {
        setAutonomyStatus(message.data);
    })}, []);
    useEffect(() => {goalAlertSubscriber.subscribe((message) => {
        setGoalStatus(message.data); 
    });}, []);

    // Takes the first waypoint in the future waypoints queue to the current waypoint
    const autonomyQueuePopPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/autonomy/waypoint_pop',
        messageType: 'std_msgs/msg/Empty'
    });
    const autonomyQueuePop = () => {
        autonomyQueuePopPublisher.publish(new ROSLIB.Message({}));
    }

    // Resets the autonomy queue
    const autonomyQueueClearPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/autonomy/waypoint_clear',
        messageType: 'std_msgs/msg/Empty'
    });
    const autonomyQueueClear = () => {
        autonomyQueueClearPublisher.publish(new ROSLIB.Message({}));
    };
    
    // Toggles between autonomy and teleop mode
    const autonomyDriveToAutoPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/drivetrain/indicator_cmd_vel',
        messageType: 'std_msgs/msg/Bool'
    });
    const autonomyDriveToAuto = () => {
        autonomyDriveToAutoPublisher.publish(new ROSLIB.Message({data: !selectedAutonomyMode}));
        setSelectedAutonomyMode(!selectedAutonomyMode);
    };
    const autonomySetSpeedPublisher = new ROSLIB.Topic({
        ros: ros,
        name: '/drivetrain/speed_multiplier',
        messageType: 'std_msgs/msg/Float32'
    });
    const autonomySetSpeed = () => {
        const speed = parseFloat(desiredSpeed.current.value);
        if(isNaN(speed) || speed < 0 || speed > 1) {
            console.error("Invalid speed value entered.");
            return;
        }
        autonomySetSpeedPublisher.publish(new ROSLIB.Message({data: speed}));
    };

    return (
        <div>
            <Map
            initialViewState={{
                longitude: -110.7916846144491,
                latitude: 38.406379360537635,
                zoom: 14
            }}
            onMove={(viewState) => setViewState(viewState.viewState)}
            style={{width: '75vh', height: '100vh',display: "inline-block"}}    
            mapStyle={mapStyle}
            onClick = {addMarker}
            dragRotate={false}
            onLoad = {() => setIsLoaded(true)}>
                {markerLocations.map((marker, index) => (
                    <Marker key={index} 
                            longitude={marker.longitude} latitude={marker.latitude}
                            onClick={() => setSelectedMarker(index)}>
                        <img src={Pin} height={32} style={{paddingbottom: 32}}></img>
                    </Marker>
                ))}
                <Marker longitude={roverPosition.longitude} latitude={roverPosition.latitude} rotation={ (-roverRotation * (180 / Math.PI) + 360) % 360 }>
                    <img src={Rover} height={32}></img>
                </Marker>
                {selectedMarker >= 0 && 
                    <Popup
                        longitude={markerLocations[selectedMarker].longitude}
                        latitude={markerLocations[selectedMarker].latitude}
                        closeButton={true}
                        closeOnClick={false}
                        onClose={() => setSelectedMarker(-1)}>
                        <h3>Marker #: {selectedMarker}</h3>
                        <div>Generic Description</div>
                        <button onClick={removeMarker}>Delete?</button>
                    </Popup>
                }
                {isLoaded && 
                    <Source id="polylineLayer" type="geojson" data={lines}>
                        <Layer
                            id="lineLayer"
                            type="line"
                            source="polylineLayer"
                            layout={{
                            "line-join": "round",
                            "line-cap": "round"
                            }}
                            paint={{
                            "line-color": "rgba(3, 170, 238, 1)",
                            "line-width": 5
                            }}
                        />
                    </Source>
                }
                {isLoaded &&
                 <Source id="roverLineSource" type="geojson" data={roverLines}>
                     <Layer
                         id="roverLineLayer"
                         type="line"
                         source="roverLineSource"
                         layout={{
                         "line-join": "round",
                         "line-cap": "round"
                         }}
                         paint={{
                         "line-color": "rgba(255, 0, 0, 1)",
                         "line-width": 5
                         }}
                     />
                 </Source> 
                 }
                {isLoaded && selectedMarker >= 0 &&
                    <Source id="point-source" type="geojson" data={{
                        type: 'FeatureCollection',
                        features: [{
                            type: 'Feature',
                            geometry: {
                                type: 'Point',
                                coordinates: [markerLocations[selectedMarker].longitude, 
                                              markerLocations[selectedMarker].latitude]
                            }
                        }]
                    }}>
                        <Layer id="point-layer" type="circle" paint={{
                            'circle-radius': markerLocations[selectedMarker].radius / metersPerPixel({viewState}),
                            'circle-color': '#007cbf',
                            'circle-opacity': 0.5
                        }}/>
                    </Source>
                }
            </Map>
            <div style={{width:"25vh", display: "inline-block", verticalAlign: "top"}}>
                <div>
                    <button onClick={() => setMapStyle(mapStyle === satelliteStyle ? costmapStyle : satelliteStyle)}>{mapStyle === satelliteStyle ? "Costmap" : "Satellite"}</button>
                </div>
                <div>
                    <h1>Autonomy Status: {autonomyStatus === false ? "Teleop" : goalStatus === false ? "Autonomy" : "Goal"}</h1>
                    <button onClick={autonomyQueuePop}>Pop From Queue</button>
                    <button onClick={autonomyQueueClear}>Clear Queue</button>
                    <button onClick={autonomyDriveToAuto}>Begin Autonomy</button><br/>
                    <label for="speed_input">Speed:</label>
                    <input type="number" id="speed_input" name="speed_input" min="0" max="1" step="0.01" ref={desiredSpeed} defaultValue={1}/>
                    <button onClick={autonomySetSpeed}>Speed</button>
                </div>
                <h1 style={{marginTop: '400px'}}>Waypoints:</h1>
                <ul>
                    {markerLocations.map((marker) => 
                    <li style={{listStyle: "none"}}>
                            <Waypoint props={{marker: marker, stateFunction: updateMarker, moveFunction: moveMarker, submitFunction: submitMarker, index:markerLocations.indexOf(marker)}}></Waypoint>
                    </li>)}
                </ul>
                <button onClick={submitMarkers}>Submit Markers</button>
                <div id="autonomy_indicator" style={{backgroundColor: goalStatus ? 'green' : 'rgba(0, 0, 0, 0)', position: 'absolute', top: '20vh'}}>
                        <h1 style={{fontSize: 100, paddingTop: '50px', paddingBottom: '50px'}}>{goalStatus ? 'ARRIVED' : ''}</h1>
                </div>
            </div>
        </div>
    );
}

export default MapPage;