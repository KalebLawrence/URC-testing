#!/bin/bash

# set -e

(ros2 launch rosbridge_server rosbridge_websocket_launch.xml) &

sleep 2

echo "Installing dependencies..."
(npm install) &

echo "Starting the webpage..."
(npm start)
