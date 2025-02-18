import { type } from "@testing-library/user-event/dist/type";
import { Component } from "react";
import { useState } from "react";
import { int } from "three/tsl";

export default function Waypoint(props) {
    var typeEnum = ["GPS", "WAYPOINT", "ARUCO_0", "ARUCO_1", "ARUCO_2", "ARUCO_3", "BOTTLE", "HAMMER"];
    props = props.props;
    return (
        <div style={{fontSize: 15, padding: 5, border: "1px solid black"}}>
            <p style={{display: "inline-block", margin: 0}}>Latitude: {props.marker.latitude.toFixed(6)}</p><br></br>
            <p style={{display: "inline-block", margin: 0}}>Longitude: {props.marker.longitude.toFixed(6)}</p><br></br>
            <select value={props.marker.point_type} onChange={(e) => props.stateFunction(props.index, {...props.marker, point_type: Number(e.target.value)})}>    
                {
                    Object.entries(typeEnum)
                    .map((value, index) => {
                        return <option value={index+1}>{value.slice(1)}</option>
                    })
                }
            </select>
            <label for="radius">Radius: </label>
            <input type="number" id="radius" name="radius" value={props.marker.radius} onChange={(e) => props.stateFunction(props.index, {...props.marker, radius: Number(e.target.value)})}></input>
        </div>
    )
}