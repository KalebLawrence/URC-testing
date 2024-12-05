import * as React from 'react';
import Map, { Marker } from 'react-map-gl';
import Pin from './pin.png';
import 'mapbox-gl/dist/mapbox-gl.css'; 

const MapPage = () => {
    const [markerLocations, setMarkerLocations] = React.useState([]);

    function addMarker(event) {
        const newMarker = {
            longitude: event.lngLat.lng,
            latitude: event.lngLat.lat
        };

        setMarkerLocations([...markerLocations, newMarker]);
    }

    return (
        <Map
        mapboxAccessToken="pk.eyJ1IjoiY29ubm9yaGVyZnVydGh3dnUiLCJhIjoiY20zb3FhdDVoMDY2NzJ4b3BqZTlpMDVsZiJ9.gPxVivesQVZO96lGvdQCCQ"
        initialViewState={{
            longitude: -122.4,
            latitude: 37.8,
            zoom: 14
        }}
        style={{width: 600, height: 400}}    
        mapStyle="mapbox://styles/mapbox/standard-satellite"
        onClick = {addMarker}>
            {
            console.log(markerLocations)}{
            markerLocations.map((marker, index) => (
                <Marker draggable={true} key={index} longitude={marker.longitude} latitude={marker.latitude}>
                    <img src={Pin} height={32} style={{paddingbottom: 32}}></img>
                </Marker>
            ))}
        </Map>
    );
}

export default MapPage;