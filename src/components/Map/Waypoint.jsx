import { type } from "@testing-library/user-event/dist/type";
import { Component } from "react";
import { useState } from "react";
import { int } from "three/tsl";

export default function Waypoint(props) {
    var typeEnum = ["GPS", "WAYPOINT", "ARUCO_0", "ARUCO_1", "ARUCO_2", "ARUCO_3", "BOTTLE", "HAMMER"];
    props = props.props;
    const [tempLatitude, setTempLatitude] = useState(props.marker.latitude);
    const [tempLongitude, setTempLongitude] = useState(props.marker.longitude);
    return (
        <div style={{fontSize: 15, padding: 5, border: "1px solid black"}}>
            <h4>Waypoint #: {props.index}</h4>
            <button onClick={() => props.moveFunction(props.index, props.index - 1)}>Move Up</button>
            <button onClick={() => props.moveFunction(props.index, props.index + 1)}>Move Down</button>
            <button onClick={() => props.submitFunction(props.index)}>Submit Marker</button><br/>
            <label for="latitude">Latitude:</label>
            <input onChange={(e) => setTempLatitude(e.target.value)} onBlur={(e) => {props.stateFunction(props.index, {...props.marker, latitude: tempLatitude})}} value={tempLatitude} type="text" name="latitude" style={{display: "inline-block", margin: 0}}/>
            <label for="longitude">Longitude:</label>
            <input onChange={(e) => setTempLongitude(e.target.value)} onBlur={(e) => props.stateFunction(props.index, {...props.marker, longitude: tempLongitude})} value={tempLongitude} type="text" for="longitude" style={{display: "inline-block", margin: 0}}/>
            <select value={props.marker.point_type} onChange={(e) => props.stateFunction(props.index, {...props.marker, point_type: Number(e.target.value)})}>    
                {
                    Object.entries(typeEnum)
                    .map((value, index) => {
                        return <option value={index+1}>{value.slice(1)}</option>
                    })
                }
            </select><br/>
            <label for="radius">Radius: </label>
            <input type="number" id="radius" name="radius" value={props.marker.radius} onChange={(e) => props.stateFunction(props.index, {...props.marker, radius: Number(e.target.value)})}></input>
        </div>
    )
}