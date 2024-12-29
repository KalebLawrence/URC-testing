#!/bin/bash

set -e

# Launch ROS 2 in a new background terminal
(ros2 launch rosbridge_server rosbridge_websocket_launch.xml) &

# Wait a moment to ensure ROS 2 starts
sleep 2

# Install dependencies in another background terminal
echo "Installing dependencies..."
(npm install) &

# Start the webpage in another background terminal
echo "Starting the webpage..."
(npm start) &

wait
echo "All processes have been started in separate terminals."
