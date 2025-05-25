import * as React from 'react';
import Map from 'react-map-gl/maplibre';
import { Layer, Marker, Popup, Source } from 'react-map-gl';
import Pin from './pin.png';
import Rover from './robot.png';
import Waypoint from './Waypoint'
import 'maplibre-gl/dist/maplibre-gl.css';
import ROSLIB from 'roslib';
import {useEffect} from 'react';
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

    // MDRS: 38.406379360537635, -110.7916846144491

    const waypointTopic = "/autonomy/waypoint_receiver"
    const positionTopic = "/mavros/global_position/global"
    const rotationTopic = "/mavros/imu/data";

    var positionListener = new ROSLIB.Topic({
        ros: ros,
        name: positionTopic,
        messageType: 'sensor_msgs/NavSatFix'
    });

    positionListener.subscribe((message) => {
        setRoverPosition({latitude: message.latitude, longitude: message.longitude});

        if(roverPath.length === 0)
            setRoverPath([[message.latitude, message.longitude]])
        else
            setRoverPath([...roverPath, [message.longitude, message.latitude]]);
    }
    );

    var rotationListener = new ROSLIB.Topic({
        ros: ros,
        name: rotationTopic,
        messageType: 'sensor_msgs/msg/Imu'
    });

    rotationListener.subscribe((message) => {
        var z = Math.atan2(2 * (message.orientation.w * message.orientation.z + message.orientation.x * message.orientation.y), 1 - 2 * (message.orientation.y * message.orientation.y + message.orientation.z * message.orientation.z));
        setRoverOrientation(z);
    });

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

    const roverLines = {
        type: "Feature",
        properties: {},
        geometry: {
            type: "LineString",
            coordinates: roverPath.map(position => position)
        }
    }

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

    const customStyle = {
        "version": 8,
        "sources": {
          "number": {
            "type": "vector",
            "url": "http://localhost:8080/tiles/{z}/{x}/{y}.pbf",
          }
        },
        "layers": [
          {
            "id": "number",
            "type": "fill",
            "source": "number",
            "source-layer": "number",
            "layout": {},
            "paint": {
              "fill-color": "#888",
              "fill-opacity": 0.5
            }
          }
        ]
      }

    const submitMarkers = () => {
        let i = 0;
        markerLocations.forEach((marker) => {
            const msg = {
                index: i,
                latitude: marker.latitude,
                longitude: marker.longitude,
                point_type: marker.point_type,
                radius: marker.radius,
                parent: marker.parent,
                children: marker.children
            }

            waypointPublisher.publish(new ROSLIB.Message(msg));
            i++;
        });
    }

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
            onLoad = {() => setIsLoaded(true)}>
                {markerLocations.map((marker, index) => (
                    <Marker key={index} 
                            longitude={marker.longitude} latitude={marker.latitude}
                            onClick={() => setSelectedMarker(index)}>
                        <img src={Pin} height={32} style={{paddingbottom: 32}}></img>
                    </Marker>
                ))}
                <Marker longitude={roverPosition.longitude} latitude={roverPosition.latitude} rotation={((roverRotation + Math.PI/2) * 180 / Math.PI) % 360}>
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
                <h1>Waypoints:</h1>
                <ul>
                    {markerLocations.map((marker) => 
                    <li style={{listStyle: "none"}}>
                            <Waypoint props={{marker: marker, stateFunction: updateMarker, moveFunction: moveMarker, index:markerLocations.indexOf(marker)}}></Waypoint>
                    </li>)}
                </ul>
                <button onClick={submitMarkers}>Submit Markers</button>
            </div>
        </div>
    );
}

export default MapPage;