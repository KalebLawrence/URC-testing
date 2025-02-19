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

## To Do

### Features
- Layouts
  - [x] Tabs
  - [ ] Drag and drop windows with saveable configurations
- Data and all tabs
  - [x] current and voltage for all motors
  - [x] communication state - delay, signal strength
  - [x] individual device restart
  - [ ] graph any numbered topic
  - [ ] map view with camera FOVs, add gps points
  - [ ] color scale for text on motors
- Cameras
  - [x] save images
  - [x] swap camera
  - [ ] set resolution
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
    - [ ] Linear rails
      - raise/lower 
      - visualize position
    - [ ] Spinning soil collectors
      - dynamixel
      - speed, direction, on/off
      - visualizing position
      - move to home position
    - [ ] Peristaltic pumps
      - dynamixel
      - directiom, speed, visualization
      - start/stop
  - Lab
    - [ ] Carousel
      - Rotate to indices
      - Pump chemical agents
    - [ ] Spectrometry
      - Collect data
      - Graph data 
      - Save data
      - bulb on and off
  - Drill soil collection
    - [ ] Linear rails
      - raise/lower 
      - visualize position
    - [ ] Drill
      - speed
      - direction
      - start/stop
