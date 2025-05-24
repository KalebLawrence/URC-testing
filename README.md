# ros2-rover-gui

## Current State:
![image](image.png)

## Startup:
If in a conda environment, run
```
conda deactivate
```

```bash
# starting ros websocket with custom messages
cd <ros_workspace>
source install/setup.bash
ros2 launch rosbridge_server rosbridge_websocket_launch.xml 
```

```bash
# starting gui webserver
cd ros2-rover-gui
npm start
```

for cameras:

```bash
# start udp to websocket server
cd ros2-rover-gui
node src/components/Cameras/udp_to_ws.jsx
```

```bash
# start test camera udp server
cd ros2-rover-gui
python3 src/components/Cameras/test_webcam.py
```

for map:

```bash
npx http-server --cors
```

## To Do

### Features
 - Custom Map Layers
   - Slope Maps [ ]
 - Autonomy
   - Send Points to Rover [ ]
   - Points Can Have Multiple Children [ ]
   - Message System For Adding/Removing Points [ ]
   - Points Modifiable Via Text [ ]
 - Arm Representation 
   - Joint Position Graphic [ ]
   - Linear Rail Graphic [ ]
 - Arm Autonomy Interface
   - Ability to Record Points [ ]
   - Send LERP Points to Rover ? [ ]
 - Science Drill
   - Ask Jalen about What Need Do [ ]
 - Other Science Stuff
   - Spectrometer [ ]
   - All dynamixels connected and tested [ ]
   - Pico [ ]
 - Heading Fix
   - Check if Quaternion Break is correct [ ]
   - Remove additional rotation [ ]
 - Backup Drive / RFModem
   - 8 buttons []
     - Forward
     - Backward
     - Right-Forward
     - Left-Forward
     - Left-Backward
     - Right-Backward
     - Reset Arm
     - Reset Gripper
 - Map Offline [X]
 - Diagnostis
   - Signal Strength [ ]
   - Ping [ ]
- Layouts
  - [x] Tabs
  - [ ] Drag and drop windows with saveable configurations
- Data and all tabs
  - [x] current and voltage for all motors
  - [x] communication state - delay, signal strength
  - [x] individual device restart
  - [x] graph any numbered topic
  - [ ] map view with camera FOVs, add gps points
  - [ ] color scale for text on motors
- Cameras
  - [x] save images
  - [x] swap camera
  - [x] set resolution
- Autonomy
  - [x] add points
  - [ ] add points with meta data
  - [ ] autogenerate generate long path
  - [ ] as google-mapish as possible
  - [ ] success state
- Manipulator
  - [ ] visualize manipulator using urdf, three fiber
  - [ ] autonomy mode - click, plan, show, execute
- Science
  - Soil collection
    - [x] Linear rails
      - raise/lower 
      - visualize position
    - [x] Spinning soil collectors
      - dynamixel
      - speed, direction, on/off
      - visualizing position
      - move to home position
    - [x] Peristaltic pumps
      - dynamixel
      - directiom, speed, visualization
      - start/stop
  - Lab
    - [x] Carousel
      - Rotate to indices
      - Pump chemical agents
    - [x] Spectrometry
      - Collect data
      - Graph data 
      - Save data
      - bulb on and off
  - Drill soil collection
    - [x] Linear rails
      - raise/lower 
      - visualize position
    - [x] Drill
      - speed
      - direction
      - start/stop
