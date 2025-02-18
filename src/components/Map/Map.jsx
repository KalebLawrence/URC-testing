import * as React from 'react';
import Map, { Layer, Marker, Popup, Source } from 'react-map-gl';
import Pin from './pin.png';
import Waypoint from './Waypoint'
import 'mapbox-gl/dist/mapbox-gl.css';
import ROSLIB from 'roslib';
import {useEffect} from 'react';
import { pow3 } from 'three/tsl';

const ros = new ROSLIB.Ros({
    url: 'ws://localhost:9090',
});

const MapPage = () => {
    const [markerLocations, setMarkerLocations] = React.useState([]);
    const [selectedMarker, setSelectedMarker] = React.useState(-1);
    const [isLoaded, setIsLoaded] = React.useState(false);
    const [viewState, setViewState] = React.useState({});

    // MDRS: 38.406379360537635, -110.7916846144491

    const waypointTopic = "/autonomy/waypoint_receiver"

    const lines = {
        type: "Feature",
        properties: {},
        geometry: {
            type: "LineString",
            coordinates: markerLocations.map(marker => [marker.longitude, marker.latitude])
        }
    };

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
            console.log("short");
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

    return (
        <div>
            <Map
            mapboxAccessToken="pk.eyJ1IjoiY29ubm9yaGVyZnVydGh3dnUiLCJhIjoiY20zb3FhdDVoMDY2NzJ4b3BqZTlpMDVsZiJ9.gPxVivesQVZO96lGvdQCCQ"
            initialViewState={{
                longitude: -110.7916846144491,
                latitude: 38.406379360537635,
                zoom: 15
            }}
            onMove={(viewState) => setViewState(viewState.viewState)}
            style={{width: '75vh', height: '100vh',display: "inline-block"}}    
            mapStyle="mapbox://styles/mapbox/standard-satellite"
            onClick = {addMarker}
            onLoad = {() => setIsLoaded(true)}>
                {markerLocations.map((marker, index) => (
                    <Marker key={index} 
                            longitude={marker.longitude} latitude={marker.latitude}
                            onClick={() => setSelectedMarker(index)}>
                        <img src={Pin} height={32} style={{paddingbottom: 32}}></img>
                    </Marker>
                ))}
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
                            source="lines"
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
                <h1>Waypoints:</h1>
                <ul>
                    {markerLocations.map((marker) => 
                    <li style={{listStyle: "none"}}>
                            <Waypoint props={{marker: marker, stateFunction: updateMarker, index:markerLocations.indexOf(marker)}}></Waypoint>
                    </li>)}
                </ul>
            </div>
            {console.log(metersPerPixel({viewState}))}
        </div>
    );
}

export default MapPage;