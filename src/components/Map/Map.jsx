import * as React from 'react';
import Map, { Layer, Marker, Popup, Source } from 'react-map-gl';
import Pin from './pin.png';
import 'mapbox-gl/dist/mapbox-gl.css';

const MapPage = () => {
    const [markerLocations, setMarkerLocations] = React.useState([]);
    const [selectedMarker, setSelectedMarker] = React.useState(-1);
    const [descriptions, setDescriptions] = React.useState([]);
    const [isLoaded, setIsLoaded] = React.useState(false);

    // MDRS: 38.406379360537635, -110.7916846144491

    const lines = {
        type: "Feature",
        properties: {},
        geometry: {
            type: "LineString",
            coordinates: markerLocations.map(marker => [marker.longitude, marker.latitude])
        }
    };

    function addMarker(event) {
        if(!event.originalEvent.ctrlKey) {
            return;
        }
        const newMarker = {
            longitude: event.lngLat.lng,
            latitude: event.lngLat.lat,
        }

        setMarkerLocations([...markerLocations, newMarker]);
    }

    function removeMarker() {
        if(selectedMarker >= 0) {
            const newMarkers = [...markerLocations];
            newMarkers.splice(selectedMarker, 1);
            setMarkerLocations(newMarkers);
            setSelectedMarker(-1);
        }
    }

    return (
        <Map
        mapboxAccessToken="pk.eyJ1IjoiY29ubm9yaGVyZnVydGh3dnUiLCJhIjoiY20zb3FhdDVoMDY2NzJ4b3BqZTlpMDVsZiJ9.gPxVivesQVZO96lGvdQCCQ"
        initialViewState={{
            longitude: -110.7916846144491,
            latitude: 38.406379360537635,
            zoom: 15
        }}
        style={{width: 500, height: 500}}    
        mapStyle="mapbox://styles/mapbox/standard-satellite"
        onClick = {addMarker}
        onLoad = {() => setIsLoaded(true)}>
            {console.log(isLoaded)}
            {markerLocations.map((marker, index) => (
                <Marker draggable={true} key={index} 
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
        </Map>
    );
}

export default MapPage;